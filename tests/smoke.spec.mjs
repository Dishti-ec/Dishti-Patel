import { test, expect } from '@playwright/test';

const base='http://localhost:4173/';
const routes=['#/','#/workshop/home','#/workshop/cloudforge','#/observatory','#/observatory/midnight-fragments','#/field-notes','#/cosy-desk'];
for(const route of routes)test(`no console errors: ${route}`,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(base+route);await page.waitForTimeout(800);expect(errors).toEqual([]);
});
test('observatory scrolls natively',async({page})=>{await page.goto(base+'#/observatory');await page.waitForTimeout(500);expect(await page.evaluate(()=>getComputedStyle(document.body).overflow)).not.toBe('hidden')});
test('shooting star can be summoned',async({page})=>{await page.goto(base+'#/observatory');await page.evaluate(()=>window.Sky.shootNow());await expect(page.locator('.shooting-star')).toHaveCount(1)});
test('project links open directly and from directory cards',async({page})=>{
  await page.goto(base+'#/workshop/cloudforge');
  await expect(page).toHaveURL(/#\/workshop\/cloudforge$/);
  await expect(page.locator('.project-cover-heading h2')).toHaveText('CloudForge');
  const preview=page.locator('.project-cover-art iframe');
  await preview.scrollIntoViewIfNeeded();
  await expect((await preview.contentFrame()).locator('canvas')).toHaveCount(1);
  await page.goto(base+'#/workshop/home');
  await page.locator('.workspace-project-card.project-cloudforge .workspace-project-hitarea').click();
  await expect(page).toHaveURL(/#\/workshop\/cloudforge$/);
  await expect(page.locator('.project-cover-heading h2')).toHaveText('CloudForge');
});
test('résumé copy renders with the intended characters',async({page})=>{
  await page.goto(base+'#/');
  await expect(page.getByRole('link',{name:'Download résumé'})).toBeVisible();
  await page.goto(base+'#/cosy-desk');
  await expect(page.locator('.cosy-caption')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.fonts.check('600 16px Caveat'))).toBe(true);
});
test('hero has no role selector and the now note shows its pin and current activity',async({page})=>{
  await page.goto(base+'#/');
  await expect(page.locator('.stamp')).toHaveCount(0);
  await expect(page.locator('[data-persona-slot],.persona-picker,.persona-chip')).toHaveCount(0);
  await expect(page.locator('.now-note')).toBeVisible();
  await expect(page.locator('.now-note h2')).toHaveText('What am I up to?');
  await expect(page.locator('.now-note')).toContainText('Exploring the world of Backend Implementation');
  await expect(page.locator('.now-note .now-pin')).toBeVisible();
  await expect(page.locator('.now-note .washi')).toHaveCount(0);
});
