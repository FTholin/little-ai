import { expect, test } from '@playwright/test';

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
