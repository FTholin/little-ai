import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const command = (page: Page, name: RegExp | string) =>
  page.getByRole('region', { name: 'Commandes' }).getByRole('button', { name });
const beads = (page: Page) => page.getByRole('button', { name: /^Bille / });
const score = (page: Page) => page.getByTestId('score');

async function open(page: Page) {
  await page.goto('/#level-0');
  await expect(page.getByRole('heading', { name: 'Niveau 0' })).toBeVisible();
}

async function playTimes(page: Page, name: RegExp, times: number) {
  for (let i = 0; i < times; i++) await command(page, name).click();
}

/** Wins levels 0 to 2 with their known sequences, then opens level 3. */
async function reachLevel3(page: Page) {
  await open(page);
  await playTimes(page, /rond/, 10);
  await page.getByRole('link', { name: 'Niveau suivant' }).click();
  await playTimes(page, /triangle/, 10);
  await page.getByRole('link', { name: 'Niveau suivant' }).click();
  for (let i = 0; i < 5; i++) {
    await command(page, /rond/).click();
    await command(page, /carré/).click();
  }
  await page.getByRole('link', { name: 'Niveau suivant' }).click();
  await expect(page.getByRole('heading', { name: 'Niveau 3' })).toBeVisible();
}

test('a level is won by reaching ten points, which opens the next one', async ({ page }) => {
  await open(page);
  await command(page, /carré/).click();
  await expect(score(page)).toHaveText('0');
  await playTimes(page, /rond/, 9);
  await expect(score(page)).toHaveText('9');
  await expect(page.getByText('Little AI est heureux !')).toBeHidden();
  await playTimes(page, /rond/, 1);
  await expect(score(page)).toHaveText('10');
  await expect(page.getByText('Niveau 0 réussi en 11 coups.')).toBeVisible();

  // Playing on does not lose the win.
  await page.getByRole('button', { name: 'Continuer ici' }).click();
  await playTimes(page, /carré/, 1);
  await expect(score(page)).toHaveText('9');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Tous les niveaux' }).click();
  await page.getByRole('link', { name: 'Niveau 1, ouvert' }).click();
  await expect(page.getByRole('heading', { name: 'Niveau 1' })).toBeVisible();
  await expect(beads(page)).toHaveCount(0);
});

test('everything can be played with the keyboard', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Digit1');
  await page.keyboard.press('Digit2');
  await page.keyboard.press('Digit3');
  await expect(beads(page)).toHaveCount(2);
  await expect(page.getByTestId('spoken')).toContainText('Coup 2');

  // From the last bead, the arrow goes back, then Enter replays and moves to the next bead.
  await beads(page).last().focus();
  await page.keyboard.press('ArrowLeft');
  await expect(beads(page).first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(beads(page)).toHaveCount(3);
  await expect(beads(page).nth(1)).toBeFocused();
  await expect(beads(page).nth(1)).toHaveAccessibleName(/bille proposée/);
  await page.keyboard.press('Enter');

  const names = await beads(page).evaluateAll((all) =>
    all.map((bead) => bead.getAttribute('aria-label')?.split(', ')[1]),
  );
  expect(names.slice(2)).toEqual(names.slice(0, 2));
});

test('the thread slides to show past moves, and playing comes back to the present', async ({
  page,
}) => {
  await open(page);
  for (let i = 0; i < 60; i++) await page.keyboard.press(i === 0 ? 'Digit2' : 'Digit1');
  const last = beads(page).last();
  await expect(last).toBeInViewport();
  await expect(beads(page).first()).not.toBeInViewport();
  const present = page.getByRole('button', { name: 'Revenir au présent' });
  await expect(present).toBeHidden();

  await last.focus();
  await page.keyboard.press('Home');
  await expect(beads(page).first()).toBeInViewport();
  await present.click();
  await expect(last).toBeInViewport();
  await expect(present).toBeHidden();

  await last.focus();
  await page.keyboard.press('Home');
  await expect(present).toBeVisible();
  await page.keyboard.press('Digit1');
  await expect(beads(page).last()).toBeInViewport();
});

test('dragging the thread with the mouse does not replay a bead', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch screens slide the thread on their own.');
  await open(page);
  for (let i = 0; i < 40; i++) await page.keyboard.press('Digit1');
  const box = await beads(page).last().boundingBox();
  if (!box) throw new Error('The last bead is not displayed');
  await page.mouse.move(box.x + 10, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + 30, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Revenir au présent' })).toBeVisible();
  await expect(beads(page)).toHaveCount(40);
});

test('a tap on a slow device is not taken for a long press', async ({ page }) => {
  await open(page);
  const button = command(page, 'Commande 1');
  const box = await button.boundingBox();
  if (!box) throw new Error('The first command is not displayed');
  // The page freezes just after the press, so the release has to wait.
  await page.evaluate(() =>
    window.addEventListener(
      'pointerdown',
      () =>
        setTimeout(() => {
          const end = performance.now() + 900;
          while (performance.now() < end);
        }, 50),
      { capture: true, once: true },
    ),
  );
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await expect(beads(page)).toHaveCount(1);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('the player names shapes and colors, and replays keep them', async ({ page }) => {
  await reachLevel3(page);
  await expect(command(page, /forme à choisir/)).toHaveCount(3);
  await command(page, 'Commande 1, forme à choisir').click();
  // The bead gives no points here, but the reaction is visible and spoken.
  await expect(beads(page)).toHaveAccessibleName('Bille 1, forme à choisir, blanc');
  await expect(page.getByTestId('spoken')).toContainText(/Il adore !|Bof…/);

  // A long press on a command chooses its shape.
  await command(page, 'Commande 1, forme à choisir').click({ delay: 700 });
  await expect(beads(page)).toHaveCount(1);
  await page.getByRole('button', { name: /: triangle$/ }).click();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(command(page, 'Commande 1, triangle')).toBeVisible();

  // A long press on a bead chooses its color.
  await beads(page).click({ delay: 700 });
  await page.getByRole('button', { name: /: bleu$/ }).click();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(beads(page)).toHaveAccessibleName('Bille 1, triangle, bleu');

  // The menu offers both without a long press. A shape already taken is swapped.
  await page.getByRole('button', { name: 'Formes et couleurs' }).click();
  await page
    .getByRole('group', { name: 'Commande 2' })
    .getByRole('button', { name: /: triangle$/ })
    .click();
  await page.keyboard.press('Escape');
  await expect(command(page, 'Commande 2, triangle')).toBeVisible();
  await expect(command(page, 'Commande 1, forme à choisir')).toBeVisible();

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Recommencer le niveau' }).click();
  await expect(beads(page)).toHaveCount(0);
  await expect(command(page, /triangle/)).toHaveCount(1);
});

test('level 8 is won by naming what the robot says, which leads to the replay', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const won = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10, 5: 6, 6: 6, 7: 8 };
    const shapes = { touch: 'square', eat: 'triangle-right', flip: 'circle' };
    const looks = { 8: { shapes, colors: { 'touch/good': 'green', 'touch/bad': 'red' } } };
    const save = { version: 1, won, looks, game: null, sound: false };
    localStorage.setItem('little-ai', JSON.stringify(save));
  });
  await page.goto('/#level-8');
  const [touch, eat, flip] = [/carré/, /triangle/, /rond/];
  const said = page.locator('.cry');
  await command(page, touch).click();
  await expect(said).toHaveText('Bof…');
  await command(page, flip).click();
  await expect(said).toHaveText('Tiens…');
  await command(page, touch).click();
  // Both sides are worth zero: the word tells them apart, for the eyes and for a screen reader.
  await expect(said).toHaveText('Hum…');
  await expect(page.getByTestId('spoken')).toContainText('carré, vert. Hum…');
  // Flipped tiles give no clue, so the player has to remember what comes next.
  for (const name of [eat, eat, flip, eat, eat, flip, eat]) await command(page, name).click();
  await expect(page.getByText('Niveau 8 réussi en 10 coups.')).toBeVisible();
  await page.locator('.card').getByRole('link', { name: 'Allumer la lumière' }).click();
  await page.getByRole('button', { name: 'Je ne sais pas encore' }).click();
  await command(page, flip).click();
  await expect(page.getByTestId('told')).toContainText('Il retourne la tuile sans la toucher.');
});

test('levels 9 and 10 are won by turning over every bad tile of the carousel', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const won = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10, 5: 6, 6: 6, 7: 8, 8: 8 };
    const shapes = { touch: 'square', move: 'triangle-right', flip: 'circle' };
    const save = { version: 1, won, looks: { 10: { shapes, colors: {} } }, game: null };
    localStorage.setItem('little-ai', JSON.stringify({ ...save, sound: false }));
  });
  await page.goto('/#level-9');
  for (const id of ['9', '10']) {
    await expect(page.getByRole('heading', { name: `Niveau ${id}` })).toBeVisible();
    for (let pair = 0; pair < 5; pair++) {
      await command(page, /rond/).click();
      await playTimes(page, /triangle/, 2);
    }
    await expect(score(page)).toHaveText('7');
    await playTimes(page, /triangle/, 8);
    await expect(page.getByText(`Niveau ${id} réussi en 23 coups.`)).toBeVisible();
    if (id === '9') await page.getByRole('link', { name: 'Niveau suivant' }).click();
  }
});

test('levels 11 and 12 are won by going around without hitting a wall', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const won = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10, 5: 6, 6: 6, 7: 8, 8: 8, 9: 23, 10: 23 };
    const shapes = { turnLeft: 'trapezoid-left', forward: 'triangle-down', turnRight: 'circle' };
    const save = { version: 1, won, looks: { 12: { shapes, colors: {} } }, game: null };
    localStorage.setItem('little-ai', JSON.stringify({ ...save, sound: false }));
  });
  await page.goto('/#level-11');
  // The buttons are in the order of the rules: left, forward, right.
  await expect(command(page, 'Commande 1, demi-rond gauche')).toBeVisible();
  await expect(command(page, 'Commande 3, demi-rond droit')).toBeVisible();
  for (let side = 0; side < 5; side++) {
    await command(page, /triangle vers le haut/).click();
    if (side < 4) await command(page, /demi-rond gauche/).click();
  }
  await expect(page.getByText('Niveau 11 réussi en 9 coups.')).toBeVisible();
  await page.getByRole('link', { name: 'Niveau suivant' }).click();
  for (let end = 0; end < 4; end++) {
    await command(page, /triangle vers le bas/).click();
    if (end < 3) await playTimes(page, /trapèze gauche/, 2);
  }
  await expect(page.getByText('Niveau 12 réussi en 10 coups.')).toBeVisible();
});

test('levels 13 and 14 are won by touching before moving', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    const regular = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10, 5: 6, 6: 6, 7: 8, 8: 8 };
    const won = { ...regular, 9: 23, 10: 23, 11: 9, 12: 10 };
    const shapes = {
      turnLeft: 'half-circle-left',
      forward: 'triangle-up',
      turnRight: 'half-circle-right',
      touchFront: 'square',
    };
    const save = { version: 1, won, looks: { 14: { shapes, colors: {} } }, game: null };
    localStorage.setItem('little-ai', JSON.stringify({ ...save, sound: false }));
  });
  await page.goto('/#level-13');
  for (const id of ['13', '14']) {
    await expect(page.getByRole('heading', { name: `Niveau ${id}` })).toBeVisible();
    await command(page, /carré/).click();
    const free = await page.locator('.cry').textContent();
    await command(page, /triangle/).click();
    await command(page, /demi-rond gauche/).click();
    await playTimes(page, /triangle/, 2);
    // A corner: the robot says something else when it touches a wall.
    await command(page, /carré/).click();
    await expect(page.locator('.cry')).not.toHaveText(free ?? '');
    await command(page, /demi-rond gauche/).click();
    await playTimes(page, /triangle/, 2);
    await expect(page.getByText(`Niveau ${id} réussi en 9 coups.`)).toBeVisible();
    if (id === '13') await page.getByRole('link', { name: 'Niveau suivant' }).click();
  }
  await expect(page.getByText('Tu as terminé tous les niveaux')).toBeVisible();
});

test('no accessibility defect while playing, winning and choosing colors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const check = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations).toEqual([]);
  };
  await open(page);
  await playTimes(page, /carré/, 2);
  await playTimes(page, /rond/, 10);
  await expect(page.getByText('Little AI est heureux !')).toBeVisible();
  await check();
  await page.getByRole('button', { name: 'Formes et couleurs' }).click();
  await check();
});

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [844, 390],
  [1280, 720],
] as const) {
  test(`the commands and the thread fit in ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    for (let i = 0; i < 12; i++) await page.keyboard.press('Digit1');
    await expect(command(page, /Commande 2/)).toBeInViewport({ ratio: 1 });
    await expect(beads(page).last()).toBeInViewport({ ratio: 1 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test(`four commands fit in ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      const won = { 12: 10 };
      localStorage.setItem('little-ai', JSON.stringify({ version: 1, won, looks: {}, game: null }));
    });
    await page.goto('/#level-13');
    for (const position of [1, 2, 3, 4]) {
      const button = command(page, new RegExp(`Commande ${position}`));
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = await button.boundingBox();
      expect(box?.width).toBeGreaterThan(44);
    }
  });

  test(`the win card can be used in ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await playTimes(page, /rond/, 10);
    // A real click fails if something covers the button.
    await page.getByRole('link', { name: 'Niveau suivant' }).click({ trial: true });
    await page.getByRole('button', { name: 'Continuer ici' }).click();
    await expect(page.getByText('Little AI est heureux !')).toBeHidden();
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
] as const) {
  test(`the win card stays between the header and the thread in a window of ${width} by ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await playTimes(page, /rond/, 10);
    const card = await page.locator('.card').boundingBox();
    const thread = await page.locator('.thread').boundingBox();
    const header = await page.getByRole('banner').boundingBox();
    if (!card || !thread || !header) throw new Error('A part of the level is not displayed');
    expect(card.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(thread.y).toBeGreaterThanOrEqual(card.y + card.height);
  });
}
