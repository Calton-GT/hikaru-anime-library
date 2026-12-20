import {
  randomBytes,
  scrypt as _scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
const scrypt = promisify(_scrypt);
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scrypt(password, salt, 64);
  return salt + ":" + hash.toString("hex");
}
export async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const candidate = await scrypt(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}
export const digest = (token) =>
  createHash("sha256").update(token).digest("hex");
export const sessionToken = () => randomBytes(32).toString("hex");
