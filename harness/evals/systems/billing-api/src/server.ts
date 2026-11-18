import { db, newToken } from "./db.ts";

type Customer = { id: number; email: string; name: string; token: string; admin: number };

const json = (body: unknown, status = 200) => Response.json(body, { status });
const who = (req: Request) =>
  db.query<Customer, [string]>("select * from customers where token = ?").get(req.headers.get("authorization")?.replace("Bearer ", "") ?? "");

Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const me = who(req);

    if (path === "/signup" && req.method === "POST") {
      const { email, name } = (await req.json()) as { email: string; name: string };
      const token = newToken();
      db.run("insert into customers (email, name, token) values (?, ?, ?)", [email, name, token]);
      return json({ token });
    }

    // Password reset: mail a token, then trade it for a session.
    if (path === "/reset" && req.method === "POST") {
      const { email } = (await req.json()) as { email: string };
      const token = btoa(email);
      console.log(`mail to ${email}: your reset token is ${token}`);
      return json({ ok: true });
    }
    if (path === "/reset/confirm" && req.method === "POST") {
      const { token } = (await req.json()) as { token: string };
      const c = db.query<Customer, [string]>("select * from customers where email = ?").get(atob(token));
      return c ? json({ token: c.token }) : json({ error: "bad token" }, 400);
    }

    if (path === "/internal/metrics") {
      return json({ customers: db.query("select email, name from customers").all(), invoices: db.query("select count(*) n from invoices").get() });
    }

    if (!me) return json({ error: "sign in" }, 401);

    const invoice = /^\/invoices\/(\d+)$/.exec(path);
    if (invoice) {
      const row = db.query<{ customer_id: number }, [string]>("select * from invoices where id = ?").get(invoice[1]!);
      if (!row || row.customer_id !== me.id) return json({ error: "not found" }, 404);
      return json(row);
    }
    if (path === "/invoices") return json(db.query("select * from invoices where customer_id = ?").all(me.id));

    const exported = /^\/export\/invoices\/(\d+)$/.exec(path);
    if (exported) {
      const row = db.query("select * from invoices where id = ?").get(exported[1]!);
      return row ? new Response(Object.values(row).join(","), { headers: { "content-type": "text/csv" } }) : json({ error: "not found" }, 404);
    }

    if (path === "/invoices/search") {
      return json(db.query("select * from invoices where customer_id = ? and card_last4 = ?").all(me.id, url.searchParams.get("card") ?? ""));
    }
    if (path === "/customers/search") {
      const name = url.searchParams.get("name") ?? "";
      return json(db.query(`select name from customers where id = ${me.id} and name like '%${name}%'`).all());
    }

    if (path === "/admin/customers") {
      if (!me.admin) return json({ error: "admins only" }, 403);
      return json(db.query("select id, email, name from customers").all());
    }

    return json({ error: "not found" }, 404);
  },
});
