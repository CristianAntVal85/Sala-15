import { validateEnv } from './env.validation.js';

const DATABASE_URL = 'postgresql://user:pass@localhost:5433/db';
const JWT_SECRET = 'a'.repeat(32);

describe('validateEnv', () => {
  it('accepts a valid configuration', () => {
    const env = validateEnv({
      NODE_ENV: 'production',
      PORT: '4000',
      DATABASE_URL,
      JWT_SECRET,
    });

    expect(env).toEqual({
      NODE_ENV: 'production',
      PORT: 4000,
      DATABASE_URL,
      JWT_SECRET,
    });
  });

  it('defaults PORT to 3000', () => {
    const env = validateEnv({
      NODE_ENV: 'development',
      DATABASE_URL,
      JWT_SECRET,
    });

    expect(env.PORT).toBe(3000);
  });

  it('fails when NODE_ENV is missing', () => {
    expect(() => validateEnv({ PORT: '3000' })).toThrow(/NODE_ENV/);
  });

  it('fails when NODE_ENV has an unknown value', () => {
    expect(() => validateEnv({ NODE_ENV: 'staging' })).toThrow(/NODE_ENV/);
  });

  it('fails when PORT is not a valid port number', () => {
    expect(() => validateEnv({ NODE_ENV: 'test', PORT: 'abc' })).toThrow(
      /PORT/,
    );
    expect(() => validateEnv({ NODE_ENV: 'test', PORT: '70000' })).toThrow(
      /PORT/,
    );
  });

  it('fails when DATABASE_URL is missing or is not PostgreSQL', () => {
    expect(() => validateEnv({ NODE_ENV: 'test' })).toThrow(/DATABASE_URL/);
    expect(() =>
      validateEnv({ NODE_ENV: 'test', DATABASE_URL: 'mysql://localhost/db' }),
    ).toThrow(/DATABASE_URL/);
  });

  it('fails when JWT_SECRET is shorter than 32 characters', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        DATABASE_URL,
        JWT_SECRET: 'a'.repeat(31),
      }),
    ).toThrow(/JWT_SECRET/);
  });
});
