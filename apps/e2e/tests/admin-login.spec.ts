import { expect, test } from '@playwright/test';
import { ADMIN } from '../account.ts';

const LOGIN_FOR_ADMIN = '/es/login?returnUrl=%2Fes%2Fadmin';

test('the admin logs in, keeps the session on reload and logs out', async ({
  page,
}) => {
  await page.goto('/es/admin');
  await expect(page).toHaveURL(LOGIN_FOR_ADMIN);

  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Contraseña').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Entrar' }).click();

  const greeting = page.getByText(`Has entrado como ${ADMIN.email}.`);
  await expect(page).toHaveURL('/es/admin');
  await expect(greeting).toBeVisible();

  // The access token is lost: only the cookie can bring the session back.
  await page.reload();
  await expect(greeting).toBeVisible();

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL('/es/login');
  await page.goto('/es/admin');
  await expect(page).toHaveURL(LOGIN_FOR_ADMIN);
});

test('a wrong password stays on the login page', async ({ page }) => {
  await page.goto('/es/login');

  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Contraseña').fill('not the password');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'El email o la contraseña no son correctos.',
  );
  await expect(page).toHaveURL('/es/login');
});
