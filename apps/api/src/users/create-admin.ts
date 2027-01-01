import { isEmail } from 'class-validator';
import { Prisma, PrismaClient } from '../generated/prisma/client.js';
import { hashPassword } from './password.js';

export const MIN_PASSWORD_LENGTH = 12;

// Returns the stored email. Never updates an account that already exists: a typo
// must not turn a user into an admin or replace their password.
export async function createAdmin(
  prisma: PrismaClient,
  credentials: { email: string; password: string },
): Promise<string> {
  const email = credentials.email.trim().toLowerCase();

  if (!isEmail(email)) {
    throw new Error('Invalid email address.');
  }
  if (credentials.password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `The password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
    );
  }

  try {
    await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword(credentials.password),
        role: 'admin',
        // Whoever runs the command vouches for the address.
        emailVerifiedAt: new Date(),
      },
    });
  } catch (error) {
    // The unique constraint decides, so two concurrent runs cannot both win.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new Error('A user with this email already exists.');
    }
    throw error;
  }
  return email;
}
