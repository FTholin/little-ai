import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const link = (page: Page, name: string | RegExp) => page.getByRole('link', { name });
const menu = (page: Page) => page.getByRole('button', { name: 'Menu' });
const beads = (page: Page) => page.getByRole('button', { name: /^Bille / });

async function winLevel0(page: Page) {
  await page.goto('/#level-0');
  const circle = page.getByRole('button', { name: /^Commande \d, rond/ });
  for (let i = 0; i < 10; i++) await circle.click();
  await expect(page.getByText('Little AI est heureux !')).toBeVisible();
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('a first visit goes from the presentation to the story, then to level 0', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Un bébé robot, un monde voilé, et toi.',
  );
  // The same button is in the header, on the first screen and at the end of the page.
  await expect(link(page, 'Jouer')).toHaveCount(3);
  await link(page, 'Jouer').last().click();
  await expect(page.getByRole('heading', { name: 'Little AI vient de naître.' })).toBeFocused();
  await expect(page).toHaveTitle('Little AI vient de naître. · Little AI');
  await link(page, 'Suivant').click();
  await link(page, 'Suivant').click();

  // The back button of the browser goes back one scene.
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Toi non plus, tu ne vois rien.' })).toBeVisible();
  await page.goForward();
  await link(page, 'Commencer le niveau 0').click();
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the story can be skipped, using only the keyboard', async ({ page }) => {
  await page.goto('/#home');
  await expect(link(page, 'Tous les niveaux')).toBeHidden();
  await link(page, 'Commencer').focus();
  await page.keyboard.press('Enter');
  await link(page, 'Passer').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeFocused();
  await page.keyboard.press('Digit1');
  await expect(beads(page)).toHaveCount(1);
});

test('the game goes on at the same move after a reload and from the home screen', async ({
  page,
}) => {
  await winLevel0(page);
  await link(page, 'Niveau suivant').click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  for (const key of ['Digit1', 'Digit2', 'Digit3', 'Digit1']) await page.keyboard.press(key);
  await page.getByRole('button', { name: 'Cris' }).click();
  const names = () =>
    page
      .getByRole('button', { name: /^(Bille|Commande) / })
      .evaluateAll((all) => all.map((button) => button.getAttribute('aria-label')));
  const before = await names();
  expect(before).toHaveLength(7);

  await page.reload();
  await expect(beads(page)).toHaveCount(4);
  expect(await names()).toEqual(before);
  await expect(page.getByRole('button', { name: 'Cris' })).toHaveAttribute('aria-pressed', 'false');

  await menu(page).click();
  await link(page, 'Retour à l’accueil').click();
  // Seeing the story again does not lose the game.
  await link(page, 'Revoir l’histoire').click();
  await expect(link(page, 'Passer')).toHaveAttribute('href', '#level-1');
  await page.goBack();
  await link(page, 'Continuer, niveau 1').click();
  await expect(beads(page)).toHaveCount(4);
});

test('the presentation recognizes a player who comes back', async ({ page }) => {
  await winLevel0(page);
  await link(page, 'Niveau suivant').click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  await page.keyboard.press('Digit1');
  await expect(beads(page)).toHaveCount(1);

  await page.goto('/#welcome');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Little AI t’attendait.');
  await expect(link(page, 'Jouer')).toHaveCount(0);
  await link(page, 'Accueil du jeu').click();
  await expect(link(page, 'Tous les niveaux')).toBeVisible();
  await page.goBack();
  await link(page, 'Continuer, niveau 1').first().click();
  await expect(beads(page)).toHaveCount(1);
});

test('the button to play stays in sight all along the presentation', async ({ page }) => {
  await page.goto('/');
  const picture = page.getByRole('img', { name: 'Le robot en 3D dans une pièce' });
  await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole('heading', { name: 'Un bébé ne reçoit pas' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Jouer' })).toBeInViewport();
});

test('the map shows what is won, open, closed or coming', async ({ page }) => {
  await winLevel0(page);
  await page.goto('/#levels');
  await expect(link(page, 'Niveau 0, gagné, record de 10 coups, en cours')).toBeVisible();
  await expect(link(page, 'Niveau 1, ouvert')).toBeVisible();
  await expect(link(page, /Niveau/)).toHaveCount(2);
  await expect(page.getByRole('listitem').filter({ hasText: 'Niveau 2' }).first()).toContainText(
    'fermé',
  );
  await expect(page.getByRole('listitem').filter({ hasText: 'Niveau 17' })).toContainText(
    'à venir',
  );
  await expect(page.getByRole('listitem')).toHaveCount(23);
});

test('a link to a closed or unknown level explains why it does not open', async ({ page }) => {
  await page.goto('/#level-3');
  await expect(page.getByRole('status')).toHaveText(
    'Le niveau 3 est encore fermé. Gagne le niveau 2 pour l’ouvrir.',
  );
  await page.goto('/#level-99');
  await expect(page.getByRole('status')).toHaveText('Ce niveau n’est pas encore disponible.');
});

test('the game can be played and warns the player when the browser keeps nothing', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByText('Ce navigateur ne garde pas ta progression.')).toBeVisible();
  await winLevel0(page);
  await expect(page.getByText('Ce navigateur ne garde pas ta progression.')).toBeVisible();
  await link(page, 'Niveau suivant').click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
});

test('two open tabs do not erase each other’s progress', async ({ page, context }) => {
  await page.goto('/#level-0');
  const other = await context.newPage();
  await winLevel0(other);
  await page.keyboard.press('Digit1');
  await expect(beads(page)).toHaveCount(1);
  await menu(page).click();
  await link(page, 'Tous les niveaux').click();
  await expect(link(page, 'Niveau 1, ouvert')).toBeVisible();
});

for (const [width, height] of [
  [360, 640],
  [844, 390],
  [1280, 720],
] as const) {
  test(`no accessibility defect or horizontal scrolling in ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const check = async (address: string) => {
      await page.goto(address);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations, address).toEqual([]);
      expect(await overflow(page), address).toBe(0);
    };
    await check('/');
    await check('/#home');
    for (const scene of [1, 2, 3]) await check(`/#story-${scene}`);
    await check('/#about');
    await check('/#level-3');
    await winLevel0(page);
    await check('/#welcome');
    await check('/#home');
    await check('/#levels');
  });
}
