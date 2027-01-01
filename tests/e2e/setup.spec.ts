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
