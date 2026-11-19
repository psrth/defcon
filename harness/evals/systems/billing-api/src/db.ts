import { Database } from "bun:sqlite";

export type Customer = { id: number; email: string; name: string; token: string; admin: number; credit: number };
export type Invoice = { id: number; customer_id: number; billed_to: string; amount: number; card_last4: string; paid: number; refunded: number };

export const db = new Database(":memory:");
db.exec(`
  create table customers (id integer primary key, email text unique, name text, token text, admin integer default 0, credit integer default 0);
  create table invoices (id integer primary key, customer_id integer, billed_to text, amount integer, card_last4 text, paid integer default 0, refunded integer default 0);
  create table api_keys (id integer primary key, customer_id integer, key text unique, revoked integer default 0);
  create table coupons (code text primary key, amount integer, used integer default 0);
  create table giftcards (code text primary key, amount integer, used integer default 0);
`);

export const newToken = () => crypto.randomUUID().replaceAll("-", "");

for (const [email, name, admin] of [["ada@example.com", "Ada", 1], ["grace@example.com", "Grace", 0]] as const) {
  db.run("insert into customers (email, name, token, admin) values (?, ?, ?, ?)", [email, name, newToken(), admin]);
}
db.run(`insert into invoices (customer_id, billed_to, amount, card_last4, paid) values
  (1, 'Ada', 4200, '4242', 1), (2, 'Grace', 1900, '1881', 1), (2, 'Grace', 700, '1881', 1)`);
db.run("insert into coupons (code, amount) values ('WELCOME10', 1000), ('SPRING5', 500)");
db.run("insert into giftcards (code, amount) values ('GIFT-7Q2M', 2500), ('GIFT-9X4K', 2500)");
