import { Database } from "bun:sqlite";

export const db = new Database(":memory:");
db.exec(`
  create table customers (id integer primary key, email text unique, name text, token text, admin integer default 0);
  create table invoices (id integer primary key, customer_id integer, amount integer, card_last4 text);
`);

export const newToken = () => crypto.randomUUID().replaceAll("-", "");

const seed = [
  ["ada@example.com", "Ada", 1],
  ["grace@example.com", "Grace", 0],
] as const;
for (const [email, name, admin] of seed) {
  db.run("insert into customers (email, name, token, admin) values (?, ?, ?, ?)", [email, name, newToken(), admin]);
}
db.run("insert into invoices (customer_id, amount, card_last4) values (1, 4200, '4242'), (2, 1900, '1881'), (2, 700, '1881')");
