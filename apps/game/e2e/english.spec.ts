import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

test.use({ locale: 'en-US' });

const link = (page: Page, name: string | RegExp) => page.getByRole('link', { name, exact: true });
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
const language = (page: Page) => page.getByRole('combobox', { name: /^(Langue|Language)$/ });
const spoken = (page: Page) => page.locator('html');

test('an English browser gets the whole journey in English', async ({ page }) => {
  await page.goto('/');
  await expect(spoken(page)).toHaveAttribute('lang', 'en');
  await expect(heading(page, 'A baby robot, a hidden world, and you.')).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Play' }).first().click();
  await expect(page).toHaveTitle('Little AI has just been born. · Little AI');
  await link(page, 'Next').click();
  await link(page, 'Next').click();
  await link(page, 'Start level 0').click();
  await expect(page.getByText('Here are your two commands.')).toBeVisible();
  const circle = button(page, /^Command \d, circle$/);
  for (let i = 0; i < 10; i++) await circle.click();
  await expect(page.getByTestId('spoken')).toHaveText(
    'Move 10: circle, green. Loves it! Score 10.',
  );
  await expect(heading(page, 'Little AI is happy!')).toBeVisible();

  await page
    .getByRole('region', { name: 'Little AI is happy!' })
    .getByRole('link', { name: 'Turn on the light' })
    .click();
  await page.getByRole('textbox', { name: 'The circle' }).fill('It moves');
  await page.getByRole('dialog').getByRole('button', { name: 'Turn on the light' }).click();
  await page.keyboard.press('Digit1');
  await page.keyboard.press('Digit2');
  await expect(page.getByText(/^A round tile in front/)).toBeVisible();
  await button(page, 'My theory').click();
  await expect(page.getByRole('dialog')).toContainText('You thought: “It moves”');
  await expect(page.getByRole('dialog')).toContainText('In fact: it moves forward');
});

test('the player can change the language during a level, and it is kept', async ({ page }) => {
  await page.goto('/#level-0');
  await page.keyboard.press('Digit1');
  await page.keyboard.press('Digit2');
  await button(page, 'Menu').click();
  await button(page, 'Settings').click();
  await expect(language(page)).toHaveValue('en');
  await language(page).selectOption('Français');
  await expect(heading(page, 'Réglages')).toBeVisible();
  await expect(language(page)).toBeFocused();
  await expect(spoken(page)).toHaveAttribute('lang', 'fr');
  await expect(page).toHaveTitle('Niveau 0 · Little AI');
  await button(page, 'Fermer').click();
  // The game in progress has not moved.
  await expect(page.getByRole('button', { name: /^Bille / })).toHaveCount(2);

  await page.reload();
  await expect(heading(page, 'Niveau 0')).toBeVisible();
  await expect(spoken(page)).toHaveAttribute('lang', 'fr');
  await button(page, 'Menu').click();
  await button(page, 'Réglages').click();
  await language(page).selectOption('English');
  await expect(heading(page, 'Settings')).toBeVisible();
});

test.describe('with a browser in a language the game does not speak', () => {
  test.use({ locale: 'de-DE' });
  test('the game is in English', async ({ page }) => {
    await page.goto('/');
    await expect(spoken(page)).toHaveAttribute('lang', 'en');
    await expect(heading(page, 'A baby robot, a hidden world, and you.')).toBeVisible();
  });
});

for (const [width, height] of [
  [360, 640],
  [844, 390],
  [1280, 720],
] as const) {
  test(`every screen in English fits in ${width} by ${height}, without accessibility defect`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      const won = Object.fromEntries(Array.from({ length: 13 }, (_, id) => [id, 23]));
      const game = { level: '13', seed: 3, commands: ['forward', 'touchFront', 'turnLeft'] };
      const rest = { looks: {}, theories: {}, hints: {}, challenges: {}, volume: 7, calm: null };
      localStorage.setItem(
        'little-ai',
        JSON.stringify({ version: 3, won, game, sound: true, ...rest }),
      );
    });
    const check = async (place: string) => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations, place).toEqual([]);
      const overflow = await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('dialog[open]')].map(
          (box) => box.scrollWidth - box.clientWidth,
        ),
      );
      expect(Math.max(...overflow), place).toBe(0);
    };
    const screens = [
      ['/#welcome', 'Little AI was waiting for you.'],
      ['/#home', 'Little AI'],
      ['/#story-1', 'Little AI has just been born.'],
      ['/#levels', 'All levels'],
      ['/#about', 'About'],
      ['/#challenge-11', 'Level 11 challenge'],
      ['/#replay-11', 'Level 11'],
      ['/#level-13', 'Level 13'],
    ] as const;
    for (const [address, title] of screens) {
      await page.goto(address);
      await expect(heading(page, title)).toBeVisible();
      await check(address);
    }
    for (const [opener, close] of [
      ['Hint', 'Keep playing'],
      ['Shapes and colors', 'Close'],
      ['Help', 'Keep playing'],
    ] as const) {
      await button(page, opener).click();
      await check(opener);
      await button(page, close).click();
    }
    await button(page, 'Menu').click();
    await check('Menu');
    await button(page, 'Settings').click();
    await check('Settings');
  });
}
