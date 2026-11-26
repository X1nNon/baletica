import assert from 'node:assert/strict';

export default async (page, row, { width, scheme }) => {
  if (width !== 390 && width !== 1440) return;

  await page.getByRole('tab', { name: '3-12 лет' }).click();
  assert.equal(await page.locator('#group-little').isVisible(), false);
  assert.match(await page.getByRole('tabpanel').innerText(), /Детский балет/);

  await page.locator('.ticket').getByRole('link', { name: 'Записаться' }).click();
  const dialog = page.getByRole('dialog', { name: 'Запись на пробное' });
  assert.match(await dialog.locator('#booking-message').innerText(), /"Детский балет" \(3-12 лет\)/);
  assert.equal(await dialog.getByRole('link', { name: 'Открыть ВКонтакте' }).getAttribute('href'), 'https://vk.ru/baletica');
  await dialog.getByRole('button', { name: 'Скопировать текст' }).click();
  await page.waitForFunction(() => document.querySelector('.copy-feedback').textContent.length > 0);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(), false);

  const theme = page.getByRole('button', { name: 'Тёмная тема' });
  const opposite = scheme === 'dark' ? 'light' : 'dark';
  await theme.click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), opposite);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), opposite);
  await theme.click();

  await page.getByText('Ребёнку три года. Какую группу выбрать?', { exact: true }).click();
  assert.equal(await page.locator('details[open]').count(), 1);
  row.bookingAndTheme = true;
};
