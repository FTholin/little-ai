import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
const beads = (page: Page) => page.getByRole('button', { name: /^Bille / });
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('little-ai') ?? '{}'));

/** A browser with some progress already. */
async function open(page: Page, address: string, progress: object) {
  await page.addInitScript((given) => {
    if (localStorage.getItem('little-ai')) return;
    const empty = { won: {}, looks: {}, game: null, theories: {}, hints: {}, challenges: {} };
    localStorage.setItem(
      'little-ai',
      JSON.stringify({ version: 2, sound: false, ...empty, ...given }),
    );
  }, progress);
  await page.goto(address);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

const UP_TO_4 = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10 };
const ALL = { ...UP_TO_4, 5: 6 };

async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations).toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

test('hints open one by one, every three moves, with the shapes of the player', async ({
  page,
}) => {
  const shapes = { touch: 'triangle-right', eat: 'circle', flip: 'square' };
  await open(page, '/#level-5', { won: UP_TO_4, looks: { 5: { shapes, colors: {} } } });
  const hints = page.getByRole('dialog').getByRole('listitem');
  await button(page, 'Indice').click();
  await expect(hints).toHaveCount(1);
  await expect(page.getByText('Joue encore 3 coups')).toBeVisible();
  await expect(button(page, 'Encore un indice')).toBeHidden();
  // A digit typed while a window is open is not a move.
  await page.keyboard.press('Digit1');
  await button(page, 'Je continue').click();
  await expect(button(page, 'Indice')).toBeFocused();
  await expect(beads(page)).toHaveCount(0);

  await page.keyboard.press('Digit1');
  await page.keyboard.press('Digit1');
  await button(page, 'Indice').click();
  await expect(page.getByText('Joue encore 1 coup pour')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Digit1');
  // The count survives a reload.
  await page.reload();
  await button(page, 'Indice').click();
  await button(page, 'Encore un indice').click();
  await expect(hints).toHaveCount(2);
  await expect(hints.nth(1)).toContainText('Joue le triangle');
  await expect(hints.nth(1)).toContainText('puis essaie le rond');
});

test('level 0 has no hint and no challenge', async ({ page }) => {
  await open(page, '/#level-0', {});
  await expect(button(page, /^Commande 1/)).toBeVisible();
  await expect(button(page, 'Indice')).toBeHidden();
  await page.goto('/#challenge-0');
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeVisible();
});

test('the theory is asked once, shown as text, compared and changed', async ({ page }) => {
  const requests: string[] = [];
  await open(page, '/#level-0', {});
  page.on('request', (request) => requests.push(request.url() + (request.postData() ?? '')));
  for (let i = 0; i < 10; i++) await button(page, /^Commande \d, rond/).click();
  await page.locator('.card').getByRole('link', { name: 'Allumer la lumière' }).click();

  const hostile = '<img src=x onerror="document.title=1"> &amp;';
  const field = page.getByRole('textbox', { name: 'Le rond' });
  await field.fill('x'.repeat(89));
  await field.press('End');
  await field.pressSequentially('123');
  await expect(field).toHaveValue(`${'x'.repeat(89)}1`);
  await field.fill(hostile);
  await field.press('Enter');
  await expect(page).toHaveURL(/#replay-0$/);
  await expect(beads(page)).toHaveCount(10);

  // The comparison waits until every command has been tried.
  await expect(button(page, 'Ma théorie')).toBeHidden();
  await page.keyboard.press('Digit1');
  await page.keyboard.press('Digit2');
  await button(page, 'Ma théorie').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText(`Tu pensais : « ${hostile} »`);
  await expect(dialog).toContainText('Tu n’avais pas encore d’idée.');
  await expect(dialog).toContainText('En vrai : il avance et pousse la tuile ronde.');
  await expect(dialog.locator('img')).toHaveCount(0);

  await button(page, 'Changer ma théorie').click();
  await expect(field).toHaveValue(hostile);
  await field.fill('Il avance');
  await button(page, 'Garder ma théorie').click();
  await expect(dialog).toContainText('Tu pensais : « Il avance »');
  await button(page, 'Fermer').click();

  // It is not asked again.
  await link(page, 'Éteindre la lumière').click();
  await page.getByRole('navigation').getByRole('link', { name: 'Allumer la lumière' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/#replay-0$/);
  expect((await saved(page)).theories).toEqual({ 0: { forward: 'Il avance' } });
  expect(requests.filter((request) => /img|avance|\?/.test(request))).toEqual([]);
});

test('a challenge comes after the replay and never changes the game', async ({ page }) => {
  const game = { level: '5', seed: 3, commands: ['touch', 'flip', 'eat'] };
  await open(page, '/#replay-5', { won: ALL, game });
  await expect(link(page, 'Relever le défi')).toBeHidden();
  for (const key of ['Digit1', 'Digit2', 'Digit3']) await page.keyboard.press(key);
  await link(page, 'Relever le défi').click();
  await expect(page.getByRole('heading', { name: 'Défi du niveau 5' })).toBeFocused();
  const before = await saved(page);

  for (let question = 1; question <= 3; question++) {
    const asked = page.getByRole('region', { name: `Question ${question} sur 3` });
    await expect(asked).toBeVisible();
    await asked.locator('.choices button').first().focus();
    await page.keyboard.press('Enter');
    await expect(asked.locator('.asked')).toBeFocused();
    // Right or wrong, the answer is explained.
    await expect(asked.locator('.asked')).toHaveText(/^(Oui !|Pas cette fois\.) .{30,}/);
    await expect(asked.locator('.choices')).toBeHidden();
    await button(page, question < 3 ? 'Question suivante' : 'Voir mon résultat').click();
  }
  await expect(page.locator('.asked')).toBeFocused();
  await expect(page.locator('.asked')).toContainText(/^[0-3] sur 3\./);
  // Whatever the result, nothing is blocked.
  await expect(link(page, 'Tous les niveaux').last()).toBeVisible();
  const after = await saved(page);
  expect(after.challenges).toEqual({ 5: expect.any(Number) });
  expect({ ...after, challenges: {} }).toEqual(before);

  await button(page, 'Refaire le défi').click();
  await expect(page.getByRole('region', { name: 'Question 1 sur 3' })).toBeVisible();
  await page.goBack();
  await expect(beads(page)).toHaveCount(6);
});

test('the challenge can be won, and tells apart results that had the same color', async ({
  page,
}) => {
  // Level 2 is simple enough to be solved here: the right tile is always the other one.
  const colors = { 'leftTile/pleasant': 'blue', 'leftTile/unpleasant': 'blue' };
  const shapes = { leftTile: 'circle', rightTile: 'square' };
  await open(page, '/#challenge-2', { won: ALL, looks: { 2: { shapes, colors } } });
  await expect(page.getByText('Deux réactions différentes avaient la même couleur.')).toBeVisible();
  for (let question = 1; question <= 3; question++) {
    const asked = page.getByRole('region', { name: `Question ${question} sur 3` });
    const last = (await asked.getByRole('img').first().getAttribute('aria-label')) ?? '';
    const text = (await asked.locator('.asked').textContent()) ?? '';
    const stood = last.startsWith('le rond') ? 'le rond' : 'le carré';
    const other = stood === 'le rond' ? 'le carré' : 'le rond';
    if (text.includes('deux coups')) {
      await asked.getByRole('button', { name: other }).click();
    } else {
      const same = text.includes(`joues ${stood}`);
      await asked.getByRole('button', { name: same ? /Aïe !/ : /Il adore !/ }).click();
    }
    await expect(asked.locator('.asked')).toContainText('Oui !');
    await button(page, question < 3 ? 'Question suivante' : 'Voir mon résultat').click();
  }
  await expect(page.getByText('3 sur 3.')).toBeVisible();
  await link(page, 'Niveau suivant').click();
  await expect(page.getByRole('heading', { name: 'Niveau 3' })).toBeVisible();
});

test('a challenge cannot be opened before the win', async ({ page }) => {
  await open(page, '/#challenge-1', { won: { 0: 10 } });
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  await page.goto('/#challenge-3');
  await expect(page.getByRole('status')).toContainText('Le niveau 3 est encore fermé.');
});

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [844, 390],
  [1280, 720],
] as const) {
  test(`hints, theory and challenge fit in ${width} by ${height}, without accessibility defect`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/#level-5', { won: UP_TO_4 });
    await button(page, 'Indice').click();
    await accessible(page);
    await button(page, 'Je continue').click();

    // Levels 3 and 4 start without any shape: their commands are told apart by their number.
    await page.goto('/#level-4');
    await link(page, 'Allumer la lumière').click();
    await accessible(page);
    await button(page, /^Allumer la lumière/).click();
    for (const key of ['Digit1', 'Digit2']) await page.keyboard.press(key);
    await button(page, 'Ma théorie').click();
    await accessible(page);
    await button(page, 'Fermer').click();
    await link(page, 'Relever le défi').click();
    for (let question = 1; question <= 3; question++) {
      const first = page.locator('.choices button').first();
      await expect(first).toBeInViewport({ ratio: 1 });
      await accessible(page);
      await first.click();
      await expect(page.locator('.question .main')).toBeInViewport({ ratio: 1 });
      await accessible(page);
      await page.locator('.question .main').click();
    }
    await accessible(page);
  });
}
