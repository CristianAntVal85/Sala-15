import { hash, verify } from 'argon2';

// argon2id with the library defaults. Salt and parameters travel inside the
// returned string, so they can be raised later without breaking old hashes.
export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  return verify(passwordHash, password);
}
