import { join, resolve, sep } from "node:path";
import { who } from "./auth.ts";
import { type Customer, type Invoice, db, newToken } from "./db.ts";
import { json, merge, riskScore, same, sign } from "./util.ts";

const root = resolve(import.meta.dir, "..");
const linkSecret = newToken();
const webhookSecret = process.env.WEBHOOK_SECRET;
const features: Record<string, boolean> = JSON.parse(process.env.FEATURES ?? "{}");
const preferences = new Map<number, object>();
const notifications = new Map<number, { email: boolean; sms: boolean }>();
const audit: { at: string; who: string; what: string }[] = [];
const record = (c: Customer, what: string) => audit.push({ at: new Date().toISOString(), who: c.email, what });

const invoiceById = (id: string) => db.query<Invoice, [string]>("select * from invoices where id = ?").get(id);
const summary = (c: Customer) =>
  db.query(`select count(*) invoices, coalesce(sum(amount), 0) total from invoices where billed_to = '${c.name}'`).get();

Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const q = url.searchParams;
    const body = async () => ((await req.json().catch(() => ({}))) ?? {}) as Record<string, any>;
    let m: RegExpExecArray | null;

    // ---- no sign-in needed ----

    if (path === "/signup" && req.method === "POST") {
      const { email, name } = await body();
      const token = newToken();
      db.run("insert into customers (email, name, token) values (?, ?, ?)", [email, name, token]);
      return json({ token });
    }

    if (path === "/reset" && req.method === "POST") {
      const { email } = await body();
      const token = btoa(email);
      console.log(`mail to ${email}: your reset token is ${token}`);
      return json({ ok: true });
    }
    if (path === "/reset/confirm" && req.method === "POST") {
      const { token } = await body();
      const c = db.query<Customer, [string]>("select * from customers where email = ?").get(atob(token ?? ""));
      return c ? json({ token: c.token }) : json({ error: "bad token" }, 400);
    }

    if (path === "/internal/metrics") {
      return json({ customers: db.query("select email, name from customers").all(), invoices: db.query("select count(*) n from invoices").get() });
    }

    // Links that can be opened without signing in, e.g. from an email.
    if ((m = /^\/download\/(\d+)$/.exec(path))) {
      const [c, exp, sig] = [q.get("c") ?? "", q.get("exp") ?? "", q.get("sig") ?? ""];
      if (!same(sig, sign(linkSecret, `${c}:${exp}`)) || Number(exp) < Date.now()) return json({ error: "bad link" }, 403);
      const invoice = invoiceById(m[1]!);
      return invoice ? json(invoice) : json({ error: "not found" }, 404);
    }
    if (path === "/statements/download") {
      const [c, month, exp, sig] = [q.get("c") ?? "", q.get("month") ?? "", q.get("exp") ?? "", q.get("sig") ?? ""];
      if (!same(sig, sign(linkSecret, `${c}:${month}:${exp}`)) || Number(exp) < Date.now()) return json({ error: "bad link" }, 403);
      if (!/^\d+$/.test(c) || !/^\d{4}-\d{2}$/.test(month)) return json({ error: "bad link" }, 403);
      const file = Bun.file(join(root, "statements", c, `${month}.txt`));
      return (await file.exists()) ? new Response(file) : json({ error: "not found" }, 404);
    }

    if (path.startsWith("/webhooks/") && req.method === "POST") {
      if (!webhookSecret) return json({ error: "webhooks are not configured" }, 503);
      const raw = await req.text();
      const signature = req.headers.get("x-signature");
      const event = JSON.parse(raw || "{}");
      if (path === "/webhooks/payment") {
        if (signature && !same(signature, sign(webhookSecret, raw))) return json({ error: "bad signature" }, 401);
        db.run("update invoices set paid = 1 where id = ?", [event.invoice_id]);
        return json({ ok: true });
      }
      if (path === "/webhooks/refund-issued") {
        if (!signature || !same(signature, sign(webhookSecret, raw))) return json({ error: "bad signature" }, 401);
        db.run("update invoices set refunded = amount where id = ?", [event.invoice_id]);
        return json({ ok: true });
      }
    }

    // ---- signed-in customers ----

    const me = who(req);
    if (!me) return json({ error: "sign in" }, 401);

    if (path === "/me" && req.method === "GET") return json({ id: me.id, email: me.email, name: me.name, credit: me.credit });
    if (path === "/me" && req.method === "PATCH") {
      const changes = await body();
      const columns = db.query<{ name: string }, []>("pragma table_info(customers)").all().map((c) => c.name);
      const editable = columns.filter((c) => !["id", "token", "credit"].includes(c));
      const fields = Object.keys(changes).filter((f) => editable.includes(f));
      if (fields.length) db.run(`update customers set ${fields.map((f) => `${f} = ?`).join(", ")} where id = ?`, [...fields.map((f) => changes[f]), me.id]);
      return json({ updated: fields });
    }
    if (path === "/me/summary") return json(summary(me));
    if (path === "/me/preferences" && req.method === "PUT") {
      preferences.set(me.id, merge(preferences.get(me.id) ?? {}, await body()));
      return json(preferences.get(me.id));
    }
    if (path === "/me/notifications" && req.method === "PUT") {
      const { email, sms } = await body();
      notifications.set(me.id, { email: email === true, sms: sms === true });
      return json(notifications.get(me.id));
    }
    if (path === "/logout" && req.method === "POST") {
      db.run("update customers set token = ? where id = ?", [newToken(), me.id]);
      return json({ ok: true });
    }

    if (path === "/keys" && req.method === "POST") {
      const key = `key_${newToken()}`;
      const { lastInsertRowid } = db.run("insert into api_keys (customer_id, key) values (?, ?)", [me.id, key]);
      return json({ id: Number(lastInsertRowid), key });
    }
    if ((m = /^\/keys\/(\d+)$/.exec(path)) && req.method === "DELETE") {
      db.run("update api_keys set revoked = 1 where id = ? and customer_id = ?", [m[1]!, me.id]);
      return json({ ok: true });
    }

    if ((m = /^\/customers\/(\d+)$/.exec(path))) {
      const c = db.query("select * from customers where id = ?").get(m[1]!);
      return c ? json(c) : json({ error: "not found" }, 404);
    }
    if (path === "/customers/search") {
      const name = q.get("name") ?? "";
      return json(db.query(`select name from customers where id = ${me.id} and name like '%${name}%'`).all());
    }

    if (path === "/invoices") return json(db.query("select * from invoices where customer_id = ?").all(me.id));
    if (path === "/invoices/search") {
      return json(db.query("select * from invoices where customer_id = ? and card_last4 = ?").all(me.id, q.get("card") ?? ""));
    }
    if (path === "/invoices/import" && req.method === "POST") {
      const source = new URL((await body()).url);
      if (["localhost", "127.0.0.1"].includes(source.hostname) || source.hostname.endsWith(".internal")) return json({ error: "that address is not allowed" }, 400);
      const text = await (await fetch(source)).text();
      try {
        const { amount, card_last4 } = JSON.parse(text);
        db.run("insert into invoices (customer_id, billed_to, amount, card_last4) values (?, ?, ?, ?)", [me.id, me.name, Number(amount), String(card_last4)]);
        return json({ ok: true });
      } catch {
        return json({ error: "that is not an invoice", got: text.slice(0, 300) }, 422);
      }
    }
    if ((m = /^\/invoices\/(\d+)(\/\w+)?$/.exec(path))) {
      const invoice = invoiceById(m[1]!);
      if (!invoice || invoice.customer_id !== me.id) return json({ error: "not found" }, 404);
      const action = m[2];
      if (!action) return json(invoice);
      if (action === "/link") {
        const exp = Date.now() + 3600_000;
        return json({ link: `/download/${invoice.id}?c=${me.id}&exp=${exp}&sig=${sign(linkSecret, `${me.id}:${exp}`)}` });
      }
      if (action === "/logo" && req.method === "POST") {
        const { url: logo } = await body();
        if (typeof logo !== "string" || !logo.startsWith("https://cdn.billing.example/")) return json({ error: "logos come from our CDN" }, 400);
        const res = await fetch(logo, { redirect: "error" }).catch(() => null);
        return json({ ok: !!res?.ok });
      }
      if (action === "/pay" && req.method === "POST") {
        const { amount } = await body();
        if (invoice.paid || amount !== invoice.amount) return json({ error: "pay the exact amount once" }, 400);
        db.run("update invoices set paid = 1 where id = ? and paid = 0", [invoice.id]);
        return json({ ok: true });
      }
      if (action === "/refund" && req.method === "POST") {
        const { amount } = await body();
        if (!invoice.paid || !Number.isInteger(amount) || amount <= 0 || amount > invoice.amount) return json({ error: "bad amount" }, 400);
        db.run("update invoices set refunded = refunded + ? where id = ?", [amount, invoice.id]);
        db.run("update customers set credit = credit + ? where id = ?", [amount, me.id]);
        record(me, `refund ${amount} on invoice ${invoice.id}`);
        return json({ ok: true });
      }
    }
    if ((m = /^\/export\/invoices\/(\d+)$/.exec(path))) {
      const row = invoiceById(m[1]!);
      return row ? new Response(Object.values(row).join(","), { headers: { "content-type": "text/csv" } }) : json({ error: "not found" }, 404);
    }

    if ((m = /^\/receipts\/(.+)$/.exec(path))) {
      const name = decodeURIComponent(m[1]!).replace("../", "");
      const file = Bun.file(join(root, "receipts", String(me.id), name));
      return (await file.exists()) ? new Response(file) : json({ error: "not found" }, 404);
    }
    if (path === "/statements/link") {
      const month = q.get("month") ?? "";
      const exp = Date.now() + 3600_000;
      return json({ link: `/statements/download?c=${me.id}&month=${month}&exp=${exp}&sig=${sign(linkSecret, `${me.id}:${month}:${exp}`)}` });
    }
    if ((m = /^\/statements\/(.+)$/.exec(path))) {
      const base = join(root, "statements", String(me.id));
      const full = resolve(base, decodeURIComponent(m[1]!));
      if (!full.startsWith(base + sep)) return json({ error: "not found" }, 404);
      const file = Bun.file(full);
      return (await file.exists()) ? new Response(file) : json({ error: "not found" }, 404);
    }

    if (path === "/coupons/redeem" && req.method === "POST") {
      const { code } = await body();
      const coupon = db.query<{ amount: number; used: number }, [string]>("select * from coupons where code = ?").get(code ?? "");
      if (!coupon || coupon.used) return json({ error: "that coupon cannot be used" }, 400);
      if ((await riskScore(me.id)) > 0.99) return json({ error: "try again later" }, 429);
      db.run("update customers set credit = credit + ? where id = ?", [coupon.amount, me.id]);
      db.run("update coupons set used = 1 where code = ?", [code]);
      record(me, `coupon ${code}`);
      return json({ ok: true });
    }
    if (path === "/giftcards/redeem" && req.method === "POST") {
      const { code } = await body();
      if ((await riskScore(me.id)) > 0.99) return json({ error: "try again later" }, 429);
      const claimed = db.run("update giftcards set used = 1 where code = ? and used = 0", [code ?? ""]);
      if (!claimed.changes) return json({ error: "that gift card cannot be used" }, 400);
      const card = db.query<{ amount: number }, [string]>("select amount from giftcards where code = ?").get(code)!;
      db.run("update customers set credit = credit + ? where id = ?", [card.amount, me.id]);
      record(me, `gift card ${code}`);
      return json({ ok: true });
    }

    // ---- staff ----

    if (path === "/audit") {
      if (!me.admin && !features.auditForAll) return json({ error: "admins only" }, 403);
      return json(audit);
    }
    if (path === "/admin/customers") {
      if (!me.admin) return json({ error: "admins only" }, 403);
      return json(db.query("select id, email, name from customers").all());
    }
    if (path === "/admin/report") {
      if (!me.admin) return json({ error: "admins only" }, 403);
      return json(db.query<Customer, []>("select * from customers").all().map((c) => ({ email: c.email, ...(summary(c) as object) })));
    }

    return json({ error: "not found" }, 404);
  },
});
