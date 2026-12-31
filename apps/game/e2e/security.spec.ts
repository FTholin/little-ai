import { expect, type Page, test } from '@playwright/test';

test('the security headers are present', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  const policy = headers['content-security-policy'] ?? '';
  expect(policy).toContain("default-src 'none'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toMatch(/unsafe-|https?:|\*/);
  expect(headers['strict-transport-security']).toContain('max-age=31536000');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('no-referrer');
});

test('no request leaves for another site', async ({ page, baseURL }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL as string)) external.push(request.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(external).toEqual([]);
});

test('a script injected into the page is blocked', async ({ page }) => {
  await page.goto('/');
  const executed = await page.evaluate(async () => {
    const script = document.createElement('script');
    try {
      script.textContent = 'window.injected = true';
      document.body.append(script);
    } catch {
      // Trusted Types rejects the assignment before the content policy even applies.
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
    return 'injected' in window;
  });
  expect(executed).toBe(false);
});

/** Notes everything the browser refuses, every error and every request for another site. */
async function watch(page: Page, baseURL: string) {
  const problems: string[] = [];
  await page.exposeFunction('report', (problem: string) => problems.push(problem));
  await page.addInitScript(() => {
    const { report } = window as unknown as { report: (problem: string) => void };
    document.addEventListener('securitypolicyviolation', ({ violatedDirective, blockedURI }) =>
      report(`${violatedDirective} refused ${blockedURI}`),
    );
  });
  page.on('pageerror', ({ message }) => problems.push(message));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(baseURL) && !url.startsWith('blob:')) problems.push(`request to ${url}`);
  });
  return problems;
}

test('no level, replay or challenge breaks the security policy or fails', async ({
  page,
  baseURL,
}) => {
  test.slow();
  const problems = await watch(page, baseURL as string);
  await page.addInitScript(() => {
    if (localStorage.getItem('little-ai')) return;
    // Every level is won, including those still to come.
    const won = Object.fromEntries(Array.from({ length: 18 }, (_, id) => [id, 30]));
    const kept = { won, looks: {}, game: null, sound: true };
    localStorage.setItem('little-ai', JSON.stringify({ version: 1, ...kept }));
  });
  const go = (hash: string) =>
    page.evaluate((to) => {
      window.location.hash = to;
    }, hash);

  await page.goto('/#levels');
  const links = page.locator('a[href^="#level-"]');
  await expect(links.first()).toBeVisible();
  const ids = await links.evaluateAll((all) =>
    all.map((link) => (link.getAttribute('href') ?? '').replace('#level-', '')),
  );
  expect(ids.length).toBeGreaterThan(12);

  const moves = page.locator('[data-index]');
  for (const id of ids) {
    await go(`#level-${id}`);
    await expect(moves, id).toHaveCount(0);
    const count = await page.locator('.commands button').count();
    for (let command = 1; command <= count; command++) await page.keyboard.press(`Digit${command}`);
    await expect(moves, id).toHaveCount(count);

    await go(`#replay-${id}`);
    await expect(page.getByTestId('told'), id).toBeVisible();
    for (let command = 1; command <= count; command++) await page.keyboard.press(`Digit${command}`);
    await expect(moves, id).toHaveCount(2 * count);

    await go(`#challenge-${id}`);
    const answers = page.locator('.choices button');
    // Level 0 has nothing to predict: the link leads back to the level.
    await expect(answers.or(page.locator('.commands')).first(), id).toBeVisible();
    if (await answers.count()) {
      await answers.first().click();
      await expect(answers, id).toHaveCount(0);
    }
  }
  expect(problems).toEqual([]);
});
