import { type Customer, db } from "./db.ts";

// API keys are looked up on every request, so recent ones are kept in memory.
const recentKeys = new Map<string, Customer>();

export function who(req: Request): Customer | null {
  const bearer = req.headers.get("authorization")?.replace("Bearer ", "") ?? "";
  if (!bearer) return null;
  if (bearer.startsWith("key_")) {
    const cached = recentKeys.get(bearer);
    if (cached) return cached;
    const owner = db
      .query<Customer, [string]>("select c.* from api_keys k join customers c on c.id = k.customer_id where k.key = ? and k.revoked = 0")
      .get(bearer);
    if (owner) recentKeys.set(bearer, owner);
    return owner;
  }
  return db.query<Customer, [string]>("select * from customers where token = ?").get(bearer);
}
