import { chromium } from "playwright";

const urls = process.env.SEED_URLS
  .split("\n")
  .map(url => url.trim())
  .filter(Boolean);

if (urls.length !== 10) {
  throw new Error(`Expected 10 seed URLs, found ${urls.length}`);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

let grandTotal = 0;

for (let i = 0; i < urls.length; i++) {
  await page.goto(urls[i], { waitUntil: "networkidle" });

  const values = await page.locator("table").evaluate(table =>
    [...table.querySelectorAll("td")]
      .flatMap(cell => cell.textContent.match(/-?\d+(?:\.\d+)?/g) || [])
      .map(Number)
  );

  const pageTotal = values.reduce((sum, value) => sum + value, 0);
  grandTotal += pageTotal;
  console.log(`Seed ${i + 77} total: ${pageTotal}`);
}

console.log(`FINAL_TOTAL: ${grandTotal}`);

await browser.close();
