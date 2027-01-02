/** Runs the real VR path against Meta's WebXR emulator. Not a device result. */
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const emulator = join(createRequire(import.meta.url).resolve('iwer'), '../../build/iwer.min.js');

/* eslint-disable @typescript-eslint/no-explicit-any */
async function wearHeadset(page: Page): Promise<void> {
  await page.addInitScript({ path: emulator });
  await page.addInitScript(() => {
    const IWER = (window as any).IWER;
    const device = new IWER.XRDevice(IWER.metaQuest2);
    device.installRuntime({ forceInstall: true });
    (window as any).headset = device;
    // Keep the drawn picture readable, and count sounds that are playing.
    const getContext = HTMLCanvasElement.prototype.getContext as any;
    (HTMLCanvasElement.prototype as any).getContext = function (type: string, options: object) {
      if (type === 'webgl2') (window as any).drawn = this;
      return getContext.call(this, type, { ...options, preserveDrawingBuffer: true });
    };
    const playing = new Set<AudioBufferSourceNode>();
    (window as any).playing = playing;
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...args) {
      playing.add(this);
      (window as any).seconds = this.buffer?.duration;
      start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      playing.delete(this);
      stop.apply(this, args);
    };
  });
}

/** There is no graphics chip here, so use the small picture and allow time. */
async function open(page: Page): Promise<void> {
  test.setTimeout(120_000);
  page.on('console', (message) => console.log(`[page] ${message.text()}`));
  page.on('pageerror', (error) => console.log(`[page error] ${error.message}`));
  await wearHeadset(page);
  await page.goto('/');
  await page.getByRole('checkbox', { name: /Sharper picture/ }).uncheck();
}

const playing = (page: Page) => page.evaluate(() => (window as any).playing.size as number);

/** Aims the right controller from the eyes, in degrees, then pulls the trigger. */
async function press(page: Page, right: number, down: number): Promise<void> {
  await page.evaluate(
    async ([right, down]) => {
      const device = (window as any).headset;
      const controller = device.controllers.right;
      const half = (degrees: number) => (degrees * Math.PI) / 360;
      const [y, x] = [half(-right!), half(-down!)];
      const { position } = device;
      controller.position.set(position.x, position.y, position.z);
      // Yaw, then pitch.
      controller.quaternion.set(
        Math.cos(y) * Math.sin(x),
        Math.sin(y) * Math.cos(x),
        -Math.sin(y) * Math.sin(x),
        Math.cos(y) * Math.cos(x),
      );
      const frames = () => new Promise((resolve) => setTimeout(resolve, 150));
      await frames();
      controller.updateButtonValue('trigger', 1);
      await frames();
      controller.updateButtonValue('trigger', 0);
      await frames();
    },
    [right, down],
  );
}

test('plays one loop in VR and leaves from the panel', async ({ page }, info) => {
  await open(page);
  const enter = page.getByRole('button', { name: 'Enter VR' });

  for (let visit = 0; visit < 2; visit++) {
    await enter.click();
    await expect(page.getByRole('status')).toContainText('You are in VR');
    await expect.poll(() => playing(page)).toBe(1);
    expect(await page.evaluate(() => (window as any).seconds)).toBeCloseTo(75, 1);

    await press(page, 0, 0); // opens the panel
    const view = await page.evaluate(() => (window as any).drawn.toDataURL() as string);
    await writeFile(info.outputPath(`panel-${visit}.png`), view.split(',')[1]!, 'base64');
    await press(page, 9, 12); // the right-hand button

    await expect(page.getByRole('status')).toContainText('Ready when you are');
    expect(await playing(page)).toBe(0);
  }
});

test('stays silent in VR with sound switched off', async ({ page }) => {
  await open(page);
  await page.getByRole('checkbox', { name: 'Sound' }).uncheck();
  await page.getByRole('button', { name: 'Enter VR' }).click();
  await expect(page.getByRole('status')).toContainText('You are in VR');
  expect(await playing(page)).toBe(0);
});
