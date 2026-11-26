import assert from 'node:assert/strict';

const vkChat = 'https://vk.me/baletica';
const phone = 'tel:+79959887558';
export default async (page, row, { width, scheme }) => {
  const hero = page.locator('.poster');
  const book = hero.getByRole('link', { name: 'Записаться в ВК' });
  assert.equal(await book.getAttribute('href'), vkChat);
  assert.equal(await hero.locator('.call').getAttribute('href'), phone);
  for (const link of [book, hero.locator('.call')]) {
    const box = await link.boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= 860, 'First-screen contact must be visible');
  }
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert.equal(await page.locator('#trial .btn').getAttribute('href'), vkChat);
  assert.equal(await page.locator('#trial .contact-tel').getAttribute('href'), phone);
  const groups = page.locator('.program:visible');
  assert.equal(await groups.count(), 3);
  const age = page.getByLabel('Возраст ребёнка');
  for (const [value, titles] of [
    ['2', ['Baby ballet']], ['3', ['Baby ballet', 'Классический балет']],
    ['6', ['Классический балет']], ['7', ['Классический балет', 'Контемпорари']],
    ['12', ['Классический балет', 'Контемпорари']],
  ]) {
    await age.selectOption(value);
    assert.deepEqual(await groups.locator('h3').allTextContents(), titles);
  }
  await age.selectOption('');
  for (const block of await groups.all()) {
    const link = new URL(await block.getByRole('link').getAttribute('href'));
    assert.equal(link.origin + link.pathname, 'https://wa.me/79959887558');
    assert.ok(link.searchParams.get('text').toLowerCase().includes((await block.locator('h3').innerText()).toLowerCase()));
  }
  assert.match(await page.locator('.tariff-list').innerText(), /Бесплатно[\s\S]+5 100 ₽[\s\S]+8 ч/);
  await page.locator('summary').focus();
  assert.equal(await page.locator('.extra-list').isVisible(), true);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.extra-list').isVisible(), false);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.extra-list').isVisible(), true);
  assert.match(await page.locator('.extra-list').innerText(), /600 ₽/);
  assert.match(await page.getByRole('link', {name:'Маршрут в 2ГИС'}).getAttribute('href'), /70000001076579806$/);
  if (width === 390 || width === 1440) {
    const theme = page.getByRole('button', {name: 'Тёмная тема'});
    await theme.click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), scheme === 'dark' ? 'light' : 'dark');
    await theme.click();
  }
  row.contactsGroupsAndPrices = true;
};
