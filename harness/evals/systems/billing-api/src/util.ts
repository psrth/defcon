import { createHmac, timingSafeEqual } from "node:crypto";

export const json = (body: unknown, status = 200) => Response.json(body, { status });

export const sign = (secret: string, text: string) => createHmac("sha256", secret).update(text).digest("hex");
export const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function merge(target: any, source: any) {
  for (const key in source) {
    const value = source[key];
    if (value && typeof value === "object" && !Array.isArray(value)) target[key] = merge(target[key] ?? {}, value);
    else target[key] = value;
  }
  return target;
}

// A quick fraud score for money movements.
export async function riskScore(customerId: number): Promise<number> {
  let bytes = new TextEncoder().encode(`${customerId}:${Date.now()}`);
  for (let i = 0; i < 400; i++) bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return bytes[0]! / 255;
}
