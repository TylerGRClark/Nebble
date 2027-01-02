import { expect, test, type Page } from '@playwright/test';

/** Replaces the browser's WebXR with one whose session request is refused. */
async function fakeXr(page: Page, supported: boolean): Promise<void> {
  await page.addInitScript((supported) => {
    Object.defineProperty(navigator, 'xr', {
      value: {
        isSessionSupported: async () => supported,
        requestSession: async () => {
          throw new Error('refused');
        },
      },
    });
  }, supported);
}

test('keeps VR disabled where it is not supported', async ({ page }) => {
  await fakeXr(page, false);
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('VR is not available here');
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeDisabled();
});

test('offers another try when VR does not start', async ({ page }) => {
  await fakeXr(page, true);
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter VR' }).click();
  await expect(page.getByRole('status')).toContainText('VR did not start');
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeEnabled();
});

test('lists the places and waits for the picture before offering VR', async ({ page }) => {
  await fakeXr(page, true);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/{standard,high}.webp', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');
  await expect(page.getByRole('radio')).toHaveCount(3);
  await expect(page.getByRole('status')).toContainText('Loading the place');
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeDisabled();
  release();
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeEnabled();
});

test('refuses a picture that does not match and recovers on another choice', async ({ page }) => {
  await fakeXr(page, true);
  await page.route('**/forest-slope/{standard,high}.webp', (route) => route.fulfill({ body: 'wrong' }));
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('did not load');
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeDisabled();
  await page.getByRole('radio', { name: 'Beach at sunrise' }).check();
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeEnabled();
});

test('offers VR without waiting for a stalled recording', async ({ page }) => {
  await fakeXr(page, true);
  await page.route('**/loop.ogg', () => {});
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Enter VR' })).toBeEnabled();
});
