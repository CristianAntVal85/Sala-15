import { PassThrough } from 'node:stream';
import { askCredentials } from './ask-credentials.js';

// Runs the prompts against in-memory streams. Each chunk is what the terminal
// delivers at once: one keystroke, or a whole paste.
async function run(...chunks: string[]) {
  const input = new PassThrough();
  const output = new PassThrough();
  let screen = '';
  output.on('data', (data: Buffer) => (screen += data.toString()));

  const result = askCredentials(input, output);
  result.catch(() => {});
  for (const chunk of chunks) input.write(chunk);

  return { result, screen: () => screen };
}

describe('askCredentials', () => {
  it('shows the email and hides both passwords', async () => {
    const { result, screen } = await run(
      'ana@example.com\r',
      'secret-password\r',
      'secret-password\r',
    );

    await expect(result).resolves.toEqual({
      email: 'ana@example.com',
      password: 'secret-password',
    });
    expect(screen()).toContain('ana@example.com');
    expect(screen()).not.toContain('secret');
  });

  it('hides the passwords when everything is pasted at once', async () => {
    const { result, screen } = await run(
      'ana@example.com\rsecret-password\rsecret-password\r',
    );

    await expect(result).resolves.toMatchObject({
      password: 'secret-password',
    });
    expect(screen()).not.toContain('secret');
  });

  it('does not recall earlier answers with the up arrow', async () => {
    const { result } = await run(
      'ana@example.com\r',
      'secret-password\r',
      '\u001b[A',
      '\r',
    );

    await expect(result).rejects.toThrow('The passwords do not match.');
  });

  it('fails when the input ends before the last answer', async () => {
    const input = new PassThrough();
    const result = askCredentials(input, new PassThrough());
    input.end('ana@example.com\r');

    await expect(result).rejects.toThrow('Aborted.');
  });
});
