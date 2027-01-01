import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('stores an argon2id hash, never the password', async () => {
    const hash = await hashPassword('correct horse battery');

    expect(hash).toMatch(/^\$argon2id\$/);
    expect(hash).not.toContain('correct horse battery');
  });

  it('salts each hash, so equal passwords look different', async () => {
    const first = await hashPassword('correct horse battery');
    const second = await hashPassword('correct horse battery');

    expect(first).not.toBe(second);
  });

  it('verifies the right password only', async () => {
    const hash = await hashPassword('correct horse battery');

    await expect(verifyPassword(hash, 'correct horse battery')).resolves.toBe(
      true,
    );
    await expect(verifyPassword(hash, 'wrong horse battery')).resolves.toBe(
      false,
    );
  });
});
