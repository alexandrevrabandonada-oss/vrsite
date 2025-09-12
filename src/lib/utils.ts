
import { headers } from "next/headers";

export function getBaseUrl() {
  const h = headers();
  const host = h.get("host") || "localhost:3000";
  const protocol = process.env.VERCEL ? "https" : "http";
  return `${protocol}://${host}`;
}
