import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(_scrypt);
const KEY_LEN = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, KEY_LEN)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");

  // Backward compatibility for existing plaintext rows.
  if (parts.length !== 2) {
    return stored === password;
  }

  const [salt, hashHex] = parts;
  const derived = (await scrypt(password, salt, KEY_LEN)) as Buffer;
  const storedHash = Buffer.from(hashHex, "hex");

  if (storedHash.length !== derived.length) {
    return false;
  }

  return timingSafeEqual(storedHash, derived);
}
