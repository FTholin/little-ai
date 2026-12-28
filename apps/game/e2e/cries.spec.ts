import { expect, type Page, test } from '@playwright/test';

interface Cry {
  /** Tells one sound from another. */
  print: number;
  /** Milliseconds between the press and the start of the sound. */
  delay: number;
}

const KEYS = ['Digit1', 'Digit2', 'Digit3'];

const heard = (page: Page) =>
  page.evaluate(() => (window as unknown as { heard: Cry[] }).heard.splice(0));

/** Opens level 1 and notes each cry that starts. */
async function open(page: Page) {
  await page.addInitScript(() => {
    const heard: Cry[] = [];
    Object.assign(window, { heard });
    let pressed = 0;
    const onPress = (event: Event) => {
      pressed = event.timeStamp;
    };
    window.addEventListener('keydown', onPress, true);
    const original = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when, offset) {
      const print = this.buffer?.getChannelData(0).reduce((sum, x, i) => sum + Math.abs(x) * i, 0);
      heard.push({ print: Math.round(print ?? 0), delay: performance.now() - pressed });
      return original.call(this, when, offset);
    };
    const game = { level: '1', seed: 3, commands: [] };
    const kept = { won: { 0: 10 }, looks: {}, game };
    localStorage.setItem('little-ai', JSON.stringify({ version: 1, sound: true, ...kept }));
  });
  await page.goto('/#level-1');
}

test('each interaction has its own cry, right after the press', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  const cries = new Map<string, number>();
  for (const key of [...KEYS, ...KEYS, ...KEYS]) {
    await page.keyboard.press(key);
    const [cry, ...others] = await heard(page);
    expect(others).toEqual([]);
    expect(cry?.delay).toBeLessThan(100);
    // The spoken sentence names the shape and the color of the bead: the interaction.
    const spoken = (await page.getByTestId('spoken').textContent()) ?? '';
    const interaction = /: (.*?)\./.exec(spoken)?.[1] ?? '';
    expect(cry?.print).toBe(cries.get(interaction) ?? cry?.print);
    cries.set(interaction, cry?.print ?? 0);
  }
  expect(cries.size).toBe(5);
  expect(new Set(cries.values()).size).toBe(5);
});
