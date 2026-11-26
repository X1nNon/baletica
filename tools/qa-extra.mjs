import assert from 'node:assert/strict';

export default async (page, row, { width, scheme }) => {
  if (width !== 390 && width !== 1440) return;

  const age = page.getByLabel('Возраст ребёнка');
  const tabs = page.getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await age.selectOption('2');
  assert.equal(await tabs.count(), 1);
  assert.match(await panel.innerText(), /30 минут · 2 раза в неделю/);
  await age.selectOption('3');
  assert.deepEqual(await tabs.allTextContents().then((labels) => labels.map((label) => label.trim())), [
    '2-3 годаBaby ballet', '3-12 летКлассический балет',
  ]);
  await age.selectOption('5');
  assert.equal(await tabs.count(), 1);
  assert.match(await panel.innerText(), /станка/);
  await age.selectOption('7');
  assert.equal(await tabs.count(), 2);
  await tabs.getByText('Контемпорари', { exact: true }).click();
  assert.match(await panel.innerText(), /постановки/);

  await panel.getByRole('link', { name: 'Записаться' }).click();
  const dialog = page.getByRole('dialog', { name: 'Запись на пробное' });
  assert.match(await dialog.locator('#booking-message').innerText(), /Ребенку 7 лет\. Интересует контемпорари\./);
  assert.equal(await dialog.getByRole('link', { name: 'Открыть ВКонтакте' }).getAttribute('href'), 'https://vk.ru/baletica');
  await dialog.getByRole('button', { name: 'Скопировать текст' }).click();
  await page.waitForFunction(() => document.querySelector('.copy-feedback').textContent.length > 0);
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(), false);
  assert.match(await page.getByRole('link', { name: 'Построить маршрут' }).getAttribute('href'), /70000001076579806$/);

  const theme = page.getByRole('button', { name: 'Тёмная тема' });
  const opposite = scheme === 'dark' ? 'light' : 'dark';
  await theme.click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), opposite);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), opposite);
  await theme.click();
  row.programsAndBooking = true;
};
