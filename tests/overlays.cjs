const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({});
  try {
    const context = await browser.newContext({
      geolocation: { latitude: 0, longitude: 10 },
      permissions: ['geolocation'],
    });
    const base = process.env.TEST_ORIGIN || 'http://127.0.0.1:3112';
    let errors = [];
    context.on('page', (p) => p.on('pageerror', (err) => errors.push(err.message)));
    await context.route('**/*', async (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== base) return r.abort();
      if (u.pathname === '/api/kick')
        return r.fulfill({ json: { followers_count: 77, subscribers_count: 32 } });
      if (u.pathname === '/api/weather')
        return r.fulfill({ json: { city: 'Berlin', country: 'DE', temp: 16 } });
      if (u.pathname === '/api/kick-chat')
        return r.fulfill({
          json: {
            success: true,
            messages: [{ id: 'a', sender: { username: 'test' }, content: 'Hello', createdAt: Date.now() }],
          },
        });
      return r.continue();
    });
    const page = await context.newPage(),
      obs = await context.newPage();
    page.setDefaultTimeout(8500);
    obs.setDefaultTimeout(8500);
    await page.goto(base);
    const links = await page.locator('a[href^="/builder"]').evaluateAll((a) => a.map((x) => x.href));
    assert.equal(links.length, 8);
    for (const link of links) {
      const slug = link.split('/').pop();
      await page.goto(link);
      await page.waitForFunction(() => document.querySelector('input[readonly]')?.value.includes('='));
      if (slug === 'goal-bar') await page.locator('input[value="0"]').first().fill('42');
      const url = await page.locator('input[readonly]').inputValue();
      assert(url.startsWith(base + '/w/' + slug + '?'));
      await obs.goto(url);
      await obs.locator('.obs-overlay').waitFor();
      assert.equal(
        await obs.evaluate(() => getComputedStyle(document.body).backgroundColor),
        'rgba(0, 0, 0, 0)',
      );
      const expected = {
        'goal-bar': '42',
        'sub-goal': '32',
        'sub-counter': '32',
        'follower-goal': '77',
        'irl-hud': 'Berlin',
        'chat-overlay': 'Hello',
      };
      if (expected[slug]) await obs.getByText(expected[slug], { exact: false }).first().waitFor();
      if (slug === 'mini-map') {
        const phone = await context.newPage();
        await phone.goto(await page.locator('a[href*="/gps?"]').getAttribute('href'));
        await phone.getByText('KONUMU BAŞLAT').click();
        await obs.locator('iframe').waitFor();
        assert((await obs.locator('iframe').getAttribute('src')).includes('10'));
        await phone.getByText('GPS TAKİBİNİ DURDUR').click();
        await obs.locator('iframe').waitFor({ state: 'detached' });
        await phone.close();
      }
      if (slug === 'qr-tip') await obs.locator('svg').first().waitFor();
      console.log(slug, 'OK');
    }
    assert.equal((await fetch(base + '/api/gps?channel=abc')).status, 400);
    assert.deepEqual(errors, []);
    console.log('PASS');
  } finally {
    await browser.close();
  }
})();
