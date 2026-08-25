import "server-only";
import { randomBytes } from "crypto";

/** `wap_live_` + 64 hex chars — same shape the 0008 migration's SQL backfill produces. */
export function generateApiKey(): string {
  return `wap_live_${randomBytes(32).toString("hex")}`;
}
