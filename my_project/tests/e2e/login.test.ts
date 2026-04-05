import { test, expect, Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function fillLoginForm(page: Page, email: string, password: string): Promise<void> {
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill(password);
}

test.describe('Login flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await expect(page.getByRole('form', { name: 'Login form' })).toBeVisible();
  });

  test('should redirect to dashboard on successful login', async ({ page }) => {
    await fillLoginForm(page, 'test@example.com', 'Passw0rd!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(`${BASE_URL}/dashboard`);
    await expect(page.getByRole('main', { name: 'Dashboard' })).toBeVisible();
  });

  test('should show an inline error for an invalid email format', async ({ page }) => {
    await fillLoginForm(page, 'not-an-email', 'Passw0rd!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'valid email' })).toBeVisible();
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('should show an error when required fields are empty', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('should show a form-level error on invalid credentials', async ({ page }) => {
    await fillLoginForm(page, 'wrong@example.com', 'Wr0ngPa$$word');
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Supabase returns a 400 for invalid credentials
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(`${BASE_URL}/login`);
  });

  test('should disable the submit button while logging in', async ({ page }) => {
    await fillLoginForm(page, 'test@example.com', 'Passw0rd!');

    // Intercept the network request to keep it pending long enough to check button state
    await page.route('**/auth/v1/token**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    const button = page.getByRole('button', { name: /sign in/i });
    await button.click();
    await expect(button).toBeDisabled();
    await expect(button).toContainText('Signing in');
  });

  test('should be keyboard-navigable', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Email address')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Password')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeFocused();
  });
});
