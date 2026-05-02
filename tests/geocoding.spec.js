const { test, expect } = require('@playwright/test')

test.beforeEach(async ({ page }) => {
  await page.goto('http://localhost:3000')
})


test('should show geocoding tab by default', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Search by Location' })).toBeVisible()
  await expect(page.getByPlaceholder('Enter an address or place name...')).toBeVisible()
})

test('should search for Colombo and return coordinates', async ({ page }) => {
  await page.getByPlaceholder('Enter an address or place name...').fill('Colombo, Sri Lanka')
  await page.getByRole('button', { name: 'Search', exact: true }).click()

  await expect(page.getByText('Latitude')).toBeVisible({ timeout: 10000 })
  await expect(page.getByText('Longitude')).toBeVisible()
})

test('should show error for invalid location', async ({ page }) => {
  await page.getByPlaceholder('Enter an address or place name...').fill('xyzabc123invalid')
  await page.getByRole('button', { name: 'Search', exact: true }).click()

  await expect(page.getByText(/not found/i)).toBeVisible({ timeout: 10000 })
})

test('should not search when input is empty', async ({ page }) => {
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByText('Latitude')).not.toBeVisible()
})

test('should add search to history', async ({ page }) => {
  await page.getByPlaceholder('Enter an address or place name...').fill('Paris, France')
  await page.getByRole('button', { name: 'Search', exact: true }).click()

  await expect(page.getByText('Recent Searches')).toBeVisible({ timeout: 10000 })
  await expect(page.getByText('Paris, France')).toBeVisible()
})


test('should switch to reverse geocoding tab', async ({ page }) => {
  // Updated to match the actual text label in page.js
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()
  await expect(page.getByPlaceholder('Latitude (e.g. 6.9271)')).toBeVisible()
  await expect(page.getByPlaceholder('Longitude (e.g. 79.8612)')).toBeVisible()
})

test('should return address for valid coordinates', async ({ page }) => {
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()

  await page.getByPlaceholder('Latitude (e.g. 6.9271)').fill('6.9271')
  await page.getByPlaceholder('Longitude (e.g. 79.8612)').fill('79.8612')
  await page.getByRole('button', { name: 'Search', exact: true }).click()

  await expect(page.getByText('Full Address')).toBeVisible({ timeout: 10000 })
})

// ─── VALIDATION ──────────────────────────────────────────────

test('should show error for latitude out of range', async ({ page }) => {
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()
  await page.getByPlaceholder('Latitude (e.g. 6.9271)').fill('200')

  await expect(page.getByText('Must be between -90 and 90')).toBeVisible()
})

test('should show error for longitude out of range', async ({ page }) => {
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()
  await page.getByPlaceholder('Longitude (e.g. 79.8612)').fill('999')

  await expect(page.getByText('Must be between -180 and 180')).toBeVisible()
})

test('should disable search button when inputs are invalid', async ({ page }) => {
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()
  await page.getByPlaceholder('Latitude (e.g. 6.9271)').fill('200')

  const button = page.getByRole('button', { name: 'Search', exact: true })
  await expect(button).toBeDisabled()
})

test('should show green border for valid coordinates', async ({ page }) => {
  await page.getByRole('button', { name: 'Search by Coordinates' }).click()
  await page.getByPlaceholder('Latitude (e.g. 6.9271)').fill('6.9271')

  await expect(page.getByText('✅ Valid latitude')).toBeVisible()
})



test('should load the map', async ({ page }) => {
  await expect(page.locator('.leaflet-container')).toBeVisible({ timeout: 10000 })
})