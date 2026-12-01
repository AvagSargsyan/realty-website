import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

/**
 * The main visitor flows, against a server with seeded data (pnpm seed): search → results → property,
 * filters (daily rent), currency, the contact button and "Find me a property". Test leads are removed.
 */
const BASE = 'http://localhost:3000/en'
const PREFIX = 'E2E Flows'

test.afterAll(async () => {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'leads', where: { name: { like: PREFIX } } })
})

test('header search turns text into filters and leads to a property', async ({ page }) => {
  // networkidle: typed before React has hydrated, the text was reset and Enter searched for nothing (flaky in CI)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  // The desktop header's search box (the phone menu has its own)
  const search = page.locator('#header-search')
  await search.fill('2 rooms in Kentron')
  await expect(search).toHaveValue('2 rooms in Kentron')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/en\/listings\?.*district=kentron/)
  await expect(page).toHaveURL(/rooms=2/)

  const first = page.locator('main article h3 a').first()
  await expect(first).toBeVisible()
  const title = (await first.textContent())?.trim()
  await first.click()
  await expect(page).toHaveURL(/\/en\/property\/\d+\//)
  await expect(page.locator('h1')).toHaveText(title!)
})

test('the deal filter shows daily rentals priced per day', async ({ page }) => {
  await page.goto(`${BASE}/listings`)
  await page.getByRole('group', { name: 'Deal' }).getByRole('button', { name: 'Daily rent' }).click()
  await expect(page).toHaveURL(/deal=daily/)
  await expect(page.locator('main article').first()).toContainText('/ day')
})

test('switching the currency to EUR changes the prices', async ({ page }) => {
  await page.goto(`${BASE}/listings?deal=sale`)
  await page.getByRole('button', { name: /^Currency/ }).click()
  await page.getByRole('menuitem', { name: /EUR/ }).click()
  await expect(page.locator('main article').first()).toContainText('€')
})

test('the contact button offers WhatsApp, and property pages use their own panel instead', async ({ page }) => {
  await page.goto(BASE)
  await page.getByRole('button', { name: 'Contact us' }).click()
  await expect(page.getByRole('menuitem', { name: 'WhatsApp' })).toHaveAttribute('href', /wa\.me/)
  await page.keyboard.press('Escape')

  await page.goto(`${BASE}/listings`)
  await page.locator('main article h3 a').first().click()
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Contact us' })).toHaveCount(0)
})

test('"Find me a property" saves the wish as a lead', async ({ page }) => {
  const name = `${PREFIX} ${Date.now()}`
  await page.goto(`${BASE}/find`)
  await page.getByRole('radio', { name: 'Rent by the day' }).click()
  await page.getByLabel('Property type').selectOption('apartment')
  await page.getByLabel('Where').selectOption('district:kentron')
  await page.getByLabel(/^Your name/).fill(name)
  await page.getByLabel(/^Phone/).fill('+374 99 123456')
  await page.getByRole('button', { name: 'Send my request' }).click()
  await expect(page.getByText('Thank you, we’ve got your request!')).toBeVisible({ timeout: 20_000 })

  const payload = await getPayload({ config })
  const lead = (await payload.find({ collection: 'leads', where: { name: { equals: name } } })).docs[0]
  expect(lead?.kind).toBe('brief')
  expect(lead?.message).toContain('Rent by the day · Apartments · Kentron')
})
