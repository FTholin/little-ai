import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const told = (page: Page) => page.getByTestId('told');
const world = (page: Page) => page.getByRole('img', { name: 'Le robot et son monde' });
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const command = (page: Page, name: RegExp) => page.getByRole('button', { name });

/** A browser where levels 0 to 14 have already been won. */
async function open(page: Page, id: string) {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const won = {
      0: 10,
      1: 10,
      2: 10,
      3: 10,
      4: 10,
      5: 6,
      6: 6,
      7: 8,
      8: 8,
      9: 23,
      10: 23,
      11: 9,
      12: 10,
      13: 7,
      14: 7,
    };
    localStorage.setItem(
      'little-ai',
      JSON.stringify({ version: 1, won, looks: {}, game: null, sound: false }),
    );
  });
  await page.goto(`/#replay-${id}`);
  await expect(page.getByRole('heading', { name: `Niveau ${id}` })).toBeVisible();
}

const without3d = (page: Page) =>
  page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });

/** Some test machines have no 3D: the game must then show its drawing. */
const has3d = (page: Page) =>
  page.evaluate(() => document.createElement('canvas').getContext('webgl2') !== null);

test('the first win turns the light on, and understanding leads to the next level', async ({
  page,
}) => {
  const files: string[] = [];
  page.on('request', (request) => files.push(request.url()));
  await page.goto('/#level-0');
  await expect(link(page, 'Allumer la lumière')).toBeHidden();
  for (let i = 0; i < 10; i++) await command(page, /^Commande \d, rond/).click();
  expect(files.filter((url) => url.includes('replay3d'))).toEqual([]);

  await page
    .getByRole('region', { name: 'Little AI est heureux !' })
    .getByRole('link', { name: 'Allumer la lumière' })
    .click();
  // The first time, the player is asked for a theory.
  await page.getByRole('button', { name: 'Je ne sais pas encore' }).click();
  await expect(page).toHaveURL(/#replay-0$/);
  await expect(told(page)).toContainText('La lumière est allumée.');
  await expect(command(page, /^J’ai compris/)).toBeDisabled();
  await expect(
    page.getByText(/^À essayer encore : le (rond et le carré|carré et le rond)\.$/),
  ).toBeVisible();
  expect(files.filter((url) => url.includes('replay3d')).length).toBeGreaterThan(0);

  await command(page, /^Commande \d, rond/).click();
  await expect(told(page)).toHaveText('Il avance et pousse la tuile ronde. C’est tout doux.');
  await expect(page.getByText('À essayer encore : le carré.')).toBeVisible();
  await command(page, /^Commande \d, carré/).click();
  await expect(told(page)).toHaveText('Il recule contre la tuile plate. Elle ne lui fait rien.');
  await expect(page.getByText('Une tuile ronde devant, une tuile plate derrière')).toBeVisible();
  // It is the same game: the replay adds beads to the thread.
  await expect(page.getByRole('button', { name: /^Bille / })).toHaveCount(12);

  await link(page, 'J’ai compris').click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  await expect(link(page, 'Éteindre la lumière')).toBeHidden();
});

test('the light stays off before the win', async ({ page }) => {
  await page.goto('/#replay-0');
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeVisible();
  await expect(world(page)).toBeHidden();
  await expect(link(page, 'Éteindre la lumière')).toBeHidden();
});

test('the back button turns the light off and keeps the game', async ({ page }) => {
  await open(page, '2');
  await page.goto('/#level-2');
  await page.keyboard.press('Digit1');
  await link(page, 'Allumer la lumière').click();
  await page.getByRole('button', { name: 'Je ne sais pas encore' }).click();
  await expect(told(page)).toContainText('La lumière est allumée.');
  await page.keyboard.press('Digit1');
  // The world goes on from where it was: this tile was already lowered.
  await expect(told(page)).toContainText('déjà enfoncée');
  await page.goBack();
  await expect(world(page)).toBeHidden();
  await expect(page.getByRole('button', { name: /^Bille / })).toHaveCount(2);
});

test('the replay can be used with the keyboard only', async ({ page }) => {
  // The last level so far leads back to the map.
  await open(page, '14');
  for (const key of ['Digit1', 'Digit2', 'Digit3', 'Digit4']) await page.keyboard.press(key);
  await expect(told(page)).toContainText(/^Il (avance|fait|touche)/);
  await page.getByRole('region', { name: 'Explication' }).focus();
  await link(page, 'J’ai compris').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Tous les niveaux' })).toBeFocused();
});

test('the 3D world moves, turns and can be seen by the robot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '1');
  test.skip(!(await has3d(page)), 'This machine has no 3D. The drawing is tested below.');
  const canvas = page.locator('.world canvas');
  await expect(canvas).toBeVisible();
  let before = await canvas.screenshot();
  const changes = async (action: () => Promise<unknown>) => {
    await action();
    await expect(async () => {
      expect((await canvas.screenshot()).equals(before)).toBe(false);
    }).toPass();
    before = await canvas.screenshot();
  };
  await changes(() => page.keyboard.press('Digit1'));
  await changes(() => page.getByRole('button', { name: 'Tourner vers la gauche' }).click());
  await changes(async () => {
    const box = await canvas.boundingBox();
    if (!box) throw new Error('The world is not displayed');
    await page.mouse.move(box.x + 100, box.y + 50);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, box.y + 60, { steps: 4 });
    await page.mouse.up();
  });
  await changes(() => page.getByRole('button', { name: 'Vue du robot' }).click());
  await expect(page.getByRole('button', { name: 'Vue du robot' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('a move is animated, not only shown once it is over', async ({ page }) => {
  // Counts the pictures drawn: comparing screenshots would be too slow on a small machine.
  await page.addInitScript(() => {
    const { clear } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.clear = function (mask) {
      document.documentElement.dataset.pictures = String(pictures++);
      clear.call(this, mask);
    };
    let pictures = 1;
  });
  await open(page, '1');
  test.skip(!(await has3d(page)), 'This machine has no 3D.');
  await expect(page.locator('.world canvas')).toBeVisible();
  const pictures = () => page.evaluate(() => Number(document.documentElement.dataset.pictures));
  await expect.poll(pictures).toBeGreaterThan(0);
  const before = await pictures();
  await page.keyboard.press('Digit1');
  await expect(told(page)).not.toContainText('La lumière est allumée.');
  // An animation draws many pictures. Jumping to the result draws one or two, and a blink two more.
  await expect.poll(pictures, { timeout: 3000 }).toBeGreaterThan(before + 6);
});

test('moves played while the 3D is loading are kept, and the 3D then follows', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let load = () => {};
  const asked = new Promise<void>((resolve) => {
    load = resolve;
  });
  await page.route(/replay3d/, async (route) => {
    await asked;
    await route.continue();
  });
  // In a room, the first move can show a cell that the 3D has never drawn.
  // Some browsers wait for the 3D before they call a page loaded: the light turns on afterwards.
  await page.addInitScript(() => {
    const won = Object.fromEntries(Array.from({ length: 12 }, (_, id) => [id, 30]));
    const kept = { won, looks: {}, game: null, sound: false };
    localStorage.setItem('little-ai', JSON.stringify({ version: 1, ...kept }));
  });
  await page.goto('/#level-11');
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => {
    window.location.hash = '#replay-11';
  });
  await expect(told(page)).toBeVisible();
  for (const key of ['Digit1', 'Digit3', 'Digit2']) await page.keyboard.press(key);
  const text = (await told(page).textContent()) ?? '';
  load();
  // Without 3D on the machine, the drawing takes over.
  const canvas = page.locator('.world canvas');
  await expect(canvas.or(page.locator('.world svg')).first()).toBeVisible();
  await expect(told(page)).toHaveText(text);
  await page.keyboard.press('Digit2');
  await expect(told(page)).not.toHaveText(text);
  expect(errors).toEqual([]);
});

test('without 3D, a drawing shows the world and nothing is blocked', async ({ page }) => {
  await without3d(page);
  await open(page, '0');
  await expect(page.getByText('Pas de 3D ici')).toBeVisible();
  const tiles = world(page).locator('.slab');
  await expect(tiles).toHaveCount(0);
  await command(page, /^Commande \d, rond/).click();
  await expect(tiles).toHaveCount(1);
  await command(page, /^Commande \d, carré/).click();
  await expect(tiles).toHaveCount(2);
  await link(page, 'J’ai compris').click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
});

test('without 3D, the drawing shows the ten places of the carousel', async ({ page }) => {
  await without3d(page);
  await open(page, '9');
  await expect(world(page).locator('.place')).toHaveCount(10);
  await command(page, /^Commande \d, triangle/).click();
  await expect(told(page)).toContainText('Le carrousel tourne');
  await expect(world(page).locator('.place')).toHaveCount(9);
});

test('without 3D, the drawing shows the cells of a room as the robot meets them', async ({
  page,
}) => {
  await without3d(page);
  await open(page, '11');
  await expect(world(page).locator('rect.ground')).toHaveCount(1);
  await command(page, /demi-rond droit/).click();
  await command(page, /triangle vers le haut/).click();
  await expect(told(page)).toHaveText('Il avance et se cogne au mur. Il reste sur place.');
  await expect(world(page).locator('.bricks')).toHaveCount(1);
});

test('the drawing takes over when the 3D cannot be downloaded or stops', async ({ page }) => {
  await page.route(/replay3d/, (route) => route.abort());
  await open(page, '0');
  await expect(page.getByText('Pas de 3D ici')).toBeVisible();
  await page.unroute(/replay3d/);

  await page.reload();
  test.skip(!(await has3d(page)), 'This machine has no 3D.');
  const canvas = page.locator('.world canvas');
  await expect(canvas).toBeVisible();
  await canvas.evaluate((element) => element.dispatchEvent(new Event('webglcontextlost')));
  await expect(page.getByText('Pas de 3D ici')).toBeVisible();
});

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [844, 390],
  [1280, 720],
] as const) {
  for (const drawn of [false, true]) {
    test(`the ${drawn ? 'drawing' : 'replay'} fits in ${width} by ${height}, without accessibility defect`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      if (drawn) await without3d(page);
      await open(page, '5');
      const check = async () => {
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      };
      await expect(page.getByText('La lumière s’allume…')).toBeHidden();
      await check();
      for (const key of ['Digit1', 'Digit2', 'Digit3']) await page.keyboard.press(key);
      await check();
      // A real click fails if something covers the link.
      await link(page, 'J’ai compris').click({ trial: true });
      await expect(link(page, 'J’ai compris')).toBeInViewport({ ratio: 1 });
      await expect(command(page, /^Commande 3/)).toBeInViewport({ ratio: 1 });
      const text = await page.getByRole('region', { name: 'Explication' }).boundingBox();
      const box = await world(page).boundingBox();
      if (width < 760) expect(box?.y).toBeGreaterThanOrEqual((text?.y ?? 0) + (text?.height ?? 0));
      expect(text?.height).toBeGreaterThan(40);
      expect(box?.height).toBeGreaterThan(80);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
}

for (const [width, height] of [
  [844, 390],
  [667, 375],
] as const) {
  test(`nothing overlaps at ${width} by ${height} while the font is missing`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route(/woff2/, (route) => route.abort());
    await open(page, '5');
    await expect(page.getByText('La lumière s’allume…')).toBeHidden();
    // The replacement font depends on the machine: wider letters stand for the widest one.
    await page.evaluate(() => {
      for (const element of document.querySelectorAll<HTMLElement>('button, a, p')) {
        element.style.letterSpacing = '0.06em';
      }
    });
    // Real clicks fail if something covers the buttons.
    for (const name of ['Menu', 'Cris', 'Aide']) {
      await page.getByRole('button', { name }).click({ trial: true, timeout: 5000 });
    }
    const header = await page.getByRole('banner').boundingBox();
    const actions = await page.locator('.acts').boundingBox();
    expect(actions?.y).toBeGreaterThanOrEqual((header?.y ?? 0) + (header?.height ?? 0));
  });
}

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [667, 375],
  [740, 360],
  [844, 390],
  [761, 521],
  [1024, 600],
  [1248, 540],
  [1366, 650],
] as const) {
  test(`nothing covers the score or the buttons in a window of ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Four commands without a shape yet: the longest list of what is left to try.
    await open(page, '14');
    await expect(page.getByText('La lumière s’allume…')).toBeHidden();
    const apart = async () => {
      // A phone has no room for the score: the buttons then come after the header.
      const score = page.locator('.score');
      const above = (await score.isVisible()) ? score : page.getByRole('banner');
      const top = await above.boundingBox();
      const actions = await page.locator('.acts').boundingBox();
      const thread = await page.locator('.thread').boundingBox();
      if (!top || !actions || !thread) throw new Error('A part of the replay is not displayed');
      expect(actions.y).toBeGreaterThanOrEqual(top.y + top.height);
      expect(thread.y).toBeGreaterThanOrEqual(actions.y + actions.height);
    };
    await apart();
    for (let i = 0; i < 24; i++) await page.keyboard.press(`Digit${(i % 4) + 1}`);
    await apart();
    // Looking at the past adds a button, which must leave the others free.
    await page
      .getByRole('button', { name: /^Bille / })
      .last()
      .focus();
    await page.keyboard.press('Home');
    await expect(command(page, /^Revenir au présent/)).toBeVisible();
    for (const name of ['J’ai compris', 'Relever le défi']) {
      await link(page, name).click({ trial: true, timeout: 5000 });
    }
  });
}
