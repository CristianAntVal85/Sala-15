import { validateEnv } from './env.validation.js';

describe('validateEnv', () => {
  it('accepts a valid configuration', () => {
    const env = validateEnv({ NODE_ENV: 'production', PORT: '4000' });

    expect(env).toEqual({ NODE_ENV: 'production', PORT: 4000 });
  });

  it('defaults PORT to 3000', () => {
    const env = validateEnv({ NODE_ENV: 'development' });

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
});
