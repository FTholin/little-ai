import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const link = (page: Page, name: string | RegExp) => page.getByRole('link', { name });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });
const beads = (page: Page) => page.getByRole('button', { name: /^Bille / });
const dialog = (page: Page, name: string) => page.getByRole('dialog', { name });
const calm = (page: Page) => page.getByRole('switch', { name: 'Moins d’animations' });
const isCalm = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('calm'));

/** Level 1 with three moves played. */
async function open(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const game = { level: '1', seed: 3, commands: ['goLeft', 'turnAround', 'goLeft'] };
    const kept = { won: { 0: 10 }, looks: {}, game, theories: {}, hints: {}, challenges: {} };
    localStorage.setItem('little-ai', JSON.stringify({ version: 2, sound: true, ...kept }));
  });
  await page.goto('/#level-1');
  await expect(beads(page)).toHaveCount(3);
}

async function openSettings(page: Page) {
  await button(page, 'Menu').click();
  await button(page, 'Réglages').click();
  await expect(dialog(page, 'Réglages')).toBeVisible();
}

test('the menu pauses and resumes with the keyboard, without losing the game', async ({ page }) => {
  await open(page);
  await button(page, 'Menu').focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page, 'Pause')).toBeVisible();
  await expect(button(page, 'Reprendre')).toBeFocused();
  // A digit typed while a window is open is not a move.
  await page.keyboard.press('Digit1');
  await page.keyboard.press('Enter');
  await expect(dialog(page, 'Pause')).toBeHidden();
  await expect(button(page, 'Menu')).toBeFocused();
  await expect(beads(page)).toHaveCount(3);

  await page.keyboard.press('Enter');
  await button(page, 'Réglages').focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page, 'Réglages')).toBeVisible();
  await expect(dialog(page, 'Pause')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(dialog(page, 'Réglages')).toBeHidden();
  await expect(button(page, 'Menu')).toBeFocused();
  await page.keyboard.press('Digit1');
  await expect(beads(page)).toHaveCount(4);
});

test('the menu leads to the map and to the home screen, and starts the level again', async ({
  page,
}) => {
  await open(page);
  await button(page, 'Menu').click();
  await link(page, 'Tous les niveaux').click();
  await expect(page.getByRole('heading', { name: 'Tous les niveaux' })).toBeFocused();
  await link(page, /^Niveau 1/).click();
  await expect(beads(page)).toHaveCount(3);
  await button(page, 'Menu').click();
  await link(page, 'Retour à l’accueil').click();
  await link(page, 'Continuer, niveau 1').click();
  await expect(beads(page)).toHaveCount(3);
  await button(page, 'Menu').click();
  await button(page, 'Recommencer le niveau').click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(beads(page)).toHaveCount(0);
});

test('the settings apply right away and are kept after a reload', async ({ page }) => {
  await open(page);
  await openSettings(page);
  const sound = page.getByRole('switch', { name: 'Cris du robot' });
  const volume = page.getByRole('slider', { name: 'Volume' });
  await expect(sound).toBeChecked();
  await expect(volume).toHaveAttribute('aria-valuetext', /^70/);
  await volume.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(volume).toHaveAttribute('aria-valuetext', /^60/);
  await sound.focus();
  await page.keyboard.press('Space');
  await expect(volume).toBeDisabled();
  await expect(calm(page)).not.toBeChecked();
  await calm(page).click();
  expect(await isCalm(page)).toBe(true);

  await page.reload();
  await expect(beads(page)).toHaveCount(3);
  await expect(button(page, 'Cris')).toHaveAttribute('aria-pressed', 'false');
  expect(await isCalm(page)).toBe(true);
  // The home screen opens the same settings.
  await page.goto('/#home');
  await button(page, 'Réglages').click();
  await expect(sound).not.toBeChecked();
  await expect(volume).toHaveAttribute('aria-valuetext', /^60/);
  await expect(calm(page)).toBeChecked();
});

test('animations follow the system until the player chooses', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  expect(await isCalm(page)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => isCalm(page)).toBe(false);
  await openSettings(page);
  await calm(page).click();
  await calm(page).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(calm(page)).not.toBeChecked();
  expect(await isCalm(page)).toBe(false);
});

test('the volume changes the strength of the cries', async ({ page }) => {
  await page.addInitScript(() => {
    const heard: number[] = [];
    Object.assign(window, { heard });
    const original = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (value, time) {
      heard.push(value);
      return original.call(this, value, time);
    };
  });
  const heard = () => page.evaluate(() => (window as unknown as { heard: number[] }).heard);
  await open(page);
  await page.keyboard.press('Digit1');
  await openSettings(page);
  await page.getByRole('slider').focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Digit1');
  await expect.poll(heard).toHaveLength(3);
  const [before = 0, sample = 1, after = 1] = await heard();
  expect(sample).toBeLessThan(before / 10);
  expect(after).toBe(sample);
});

test('the help gives the gestures and the instructions of the level', async ({ page }) => {
  await open(page);
  await button(page, 'Aide').click();
  const help = dialog(page, 'Aide');
  await expect(help).toContainText('Niveau 1');
  await expect(help).toContainText('les dix dernières billes totalisent 10 points');
  await expect(help).toContainText('chaque bille porte ses points');
  await expect(help.getByRole('listitem')).toHaveCount(5);
  await button(page, 'Je continue').click();
  await expect(button(page, 'Aide')).toBeFocused();
  await expect(beads(page)).toHaveCount(3);
});

test('the progress can be exported, erased and imported again, even during a level', async ({
  page,
}) => {
  await open(page);
  await openSettings(page);
  await calm(page).click();
  const status = dialog(page, 'Réglages').getByRole('status');
  const downloading = page.waitForEvent('download');
  await button(page, 'Exporter').click();
  const path = await (await downloading).path();

  await button(page, 'Tout effacer').click();
  await button(page, 'Annuler').click();
  await expect(button(page, 'Tout effacer')).toBeFocused();
  await button(page, 'Tout effacer').click();
  await button(page, 'Oui, tout effacer').click();
  await expect(status).toHaveText('Ta progression est effacée.');
  // The settings are not part of the progress.
  await expect(calm(page)).toBeChecked();
  await button(page, 'Fermer').click();
  await expect(link(page, 'Commencer')).toBeVisible();
  // The erased level does not come back.
  await page.goto('/#level-1');
  await expect(page.getByRole('status')).toContainText('Le niveau 1 est encore fermé.');

  await page.goto('/#level-0');
  await page.keyboard.press('Digit1');
  await openSettings(page);
  const file = page.locator('input[type=file]');
  await file.setInputFiles({
    name: 'other.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1,"won":{"0":"<img src=x>"}}'),
  });
  await expect(status).toContainText('Rien n’a changé');
  await expect(page).toHaveURL(/#level-0$/);
  await file.setInputFiles(path);
  await expect(status).toHaveText('Ta progression est importée.');
  await button(page, 'Fermer').click();
  await link(page, 'Continuer, niveau 1').click();
  await expect(beads(page)).toHaveCount(3);
  await page.reload();
  await expect(beads(page)).toHaveCount(3);
});

test('changing the animations with the light on keeps the replay', async ({ page }) => {
  await open(page);
  await page.goto('/#replay-0');
  // Until the screen changes, the key would still play in level 1.
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeVisible();
  await page.keyboard.press('Digit1');
  const told = page.getByTestId('told');
  await expect(told).toContainText(/Il (avance|recule)/);
  const before = await told.textContent();
  await openSettings(page);
  await calm(page).click();
  await button(page, 'Fermer').click();
  await expect(page.getByText('La lumière s’allume…')).toBeHidden();
  await expect(told).toHaveText(before ?? '');
  await expect(page.locator('.world > *')).toHaveCount(1);
  await expect(beads(page)).toHaveCount(1);
});

for (const [width, height] of [
  [360, 640],
  [844, 390],
  [1280, 720],
] as const) {
  test(`menu, settings and help fit in ${width} by ${height}, without accessibility defect`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    const check = async () => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations).toEqual([]);
      const overflow = await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('dialog[open]')].map(
          (box) => box.scrollWidth - box.clientWidth,
        ),
      );
      expect(Math.max(...overflow)).toBe(0);
    };
    // The same windows with the light off, then on.
    for (const address of ['/#level-1', '/#replay-0']) {
      await page.goto(address);
      await button(page, 'Menu').click();
      await expect(link(page, 'Retour à l’accueil')).toBeInViewport({ ratio: 1 });
      await check();
      await button(page, 'Réglages').click();
      await check();
      await button(page, 'Tout effacer').click();
      await check();
      await button(page, 'Annuler').click();
      await button(page, 'Fermer').click();
      await button(page, 'Aide').click();
      // A long text opens at its beginning.
      await expect(page.getByRole('heading', { name: 'Aide' })).toBeInViewport({ ratio: 1 });
      await check();
      await button(page, 'Je continue').click();
    }
  });
}
