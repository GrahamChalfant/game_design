// Drives every user action in the web build at phone size and saves a screenshot of each step.
// Start the app first: npx expo start --web --port 8081   then: node e2e/walkthrough.js
const { chromium } = require('playwright');
const OUT = require('path').join(__dirname, '..', 'screenshots');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  let n = 0;
  const shot = async (name) => { n++; const f = `${OUT}/${String(n).padStart(2, '0')}-${name}.png`; await page.waitForTimeout(450); await page.screenshot({ path: f }); console.log('shot', f); };
  const tap = async (loc) => { await loc.click(); await page.waitForTimeout(250); };

  await page.goto('http://localhost:8081');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText('No habits yet').waitFor({ timeout: 60000 });
  await shot('empty-state');

  const addHabit = async (name, days, time, shots) => {
    await tap(page.getByLabel('Add a habit'));
    await page.getByText('New habit').waitFor();
    if (shots) await shot('create-screen-blank');
    await page.getByPlaceholder('e.g. Stretch for 10 minutes').fill(name);
    if (days) {
      await tap(page.getByText(days.preset, { exact: true }));
      for (const i of days.toggle || []) await tap(page.getByRole('checkbox').nth(i));
    }
    await page.getByLabel('Reminder time').fill(time);
    if (shots) await shot('create-screen-filled');
    await tap(page.getByText('Save', { exact: true }));
    await page.getByText(name).first().waitFor();
  };

  await addHabit('Morning run', { preset: 'Weekdays', toggle: [2, 4] }, '07:30', true); // Mon, Wed, Fri
  await shot('first-habit-saved');
  await addHabit('Read 20 pages', { preset: 'Every day' }, '21:00');
  await addHabit('Drink water', { preset: 'Every day' }, '09:00');
  await addHabit('Meal prep', { preset: 'Weekends' }, '16:00');
  await shot('four-habits');

  // Check off
  await tap(page.getByLabel('Mark Read 20 pages done today'));
  await tap(page.getByLabel('Mark Drink water done today'));
  await shot('two-checked-off');
  await tap(page.getByLabel('Mark Drink water done today'));
  await shot('uncheck-works');
  await tap(page.getByLabel('Mark Drink water done today'));

  const center = async (text) => {
    const b = await page.getByText(text, { exact: true }).first().boundingBox();
    return { x: 200, y: b.y + 20 };
  };
  const swipe = async (text, dx) => {
    const c = await center(text);
    await page.mouse.move(c.x, c.y);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(c.x + (dx * i) / 12, c.y); await page.waitForTimeout(16); }
    await page.mouse.up();
    await page.waitForTimeout(500);
  };

  // Swipe right-to-left -> Edit
  await swipe('Morning run', -180);
  await shot('swipe-left-reveals-edit');
  { const c = await center('Morning run'); await page.mouse.click(330, c.y); await page.waitForTimeout(300); }
  await page.getByText('Edit habit').waitFor();
  await shot('edit-screen-prefilled');
  await page.getByPlaceholder('e.g. Stretch for 10 minutes').fill('Morning run (5k)');
  await page.getByLabel('Reminder time').fill('06:45');
  await tap(page.getByText('Save', { exact: true }));
  await page.getByText('Morning run (5k)').waitFor();
  await shot('edited-habit-saved');

  // Swipe left-to-right -> Delete
  await swipe('Meal prep', 180);
  await shot('swipe-right-reveals-delete');
  const sw = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollLeft, window.scrollX]);
  console.log('page width / scroll after swipe', sw);
  { const c = await center('Meal prep'); await page.mouse.click(60, c.y); await page.waitForTimeout(300); }
  await page.getByText('Delete "Meal prep"?').waitFor();
  await shot('confirm-delete-dialog');
  await tap(page.getByText('Cancel', { exact: true }));
  await shot('cancel-keeps-habit');
  if (!(await page.getByText('Meal prep', { exact: true }).isVisible())) throw new Error('Meal prep vanished after cancel');
  await swipe('Meal prep', 180);
  { const c = await center('Meal prep'); await page.mouse.click(60, c.y); await page.waitForTimeout(300); }
  await page.getByText('Delete "Meal prep"?').waitFor();
  await tap(page.getByRole('alert').getByText('Delete', { exact: true }));
  await page.waitForTimeout(500);
  if (await page.getByText('Meal prep', { exact: true }).count()) throw new Error('Meal prep still there after delete');
  await shot('habit-deleted');

  // Hold and drag: move "Drink water" (3rd) to the top.
  const order = async () => page.evaluate(() => JSON.parse(localStorage.getItem('habits:v1')).map((h) => h.name));
  console.log('order before drag', await order());
  const c = await center('Drink water');
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.move(c.x, c.y - 5);
  await shot('hold-lifts-row');
  for (let i = 1; i <= 20; i++) { await page.mouse.move(c.x, c.y - 5 - (200 * i) / 20); await page.waitForTimeout(20); }
  await shot('dragging-row-floats');
  await page.mouse.up();
  await page.waitForTimeout(700);
  await shot('dropped-new-order');
  console.log('order after drag', await order());

  await page.reload();
  await page.getByText('Drink water').waitFor();
  await shot('order-kept-after-reload');
  console.log('order after reload', await order());

  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await browser.close();
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
