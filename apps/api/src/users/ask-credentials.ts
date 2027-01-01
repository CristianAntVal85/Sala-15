import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const QUESTIONS = ['Email: ', 'Password: ', 'Repeat password: '];

export function askCredentials(
  input: NodeJS.ReadableStream,
  screen: NodeJS.WritableStream,
): Promise<{ email: string; password: string }> {
  // readline echoes what is typed through its output: muting it hides passwords.
  let muted = false;
  const echo = new Writable({
    write(chunk, encoding, callback) {
      if (!muted) screen.write(chunk, encoding);
      callback();
    },
  });
  const reader = createInterface({
    input,
    output: echo,
    terminal: true,
    prompt: '',
    // No history: the up arrow would bring back the first password.
    historySize: 0,
  });
  // Without this, Ctrl+C would not end the process.
  reader.on('SIGINT', () => process.exit(130));

  return new Promise((resolve, reject) => {
    const answers: string[] = [];
    screen.write(QUESTIONS[0]);

    // A paste delivers several lines at once: the echo has to be muted here,
    // before readline handles the next character.
    reader.on('line', (line) => {
      if (answers.length === QUESTIONS.length) return;
      if (muted) screen.write('\n');
      muted = true;
      answers.push(line);

      if (answers.length < QUESTIONS.length) {
        screen.write(QUESTIONS[answers.length]);
        return;
      }
      const [email, password, repeated] = answers;
      if (password === repeated) resolve({ email, password });
      else reject(new Error('The passwords do not match.'));
      reader.close();
    });
    // Ignored if the promise is already settled.
    reader.on('close', () => reject(new Error('Aborted.')));
  });
}
