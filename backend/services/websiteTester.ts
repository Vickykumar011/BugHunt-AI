import { chromium } from "playwright";
import { checkPageTitle } from "../checks/titleCheck.js";
import { checkBrokenLinks } from "../checks/linksCheck.js";
import { checkBrokenImages } from "../checks/imageCheck.js";


export async function testWebsite(url: string) {
  const browser = await chromium.launch({
    headless: true
  });

  try {
    const page = await browser.newPage();

    const startTime = Date.now();

    const response = await page.goto(url, {
      waitUntil: "load",
      timeout: 30000
    });

    const loadTime = Date.now() - startTime;
    const title = await page.title();
    const titleCheck = await checkPageTitle(page);
    const linksCheck = await checkBrokenLinks(page);
    const imageCheck = await checkBrokenImages(page);
    const statusCode = response?.status() ?? null;

    return {
      status:
        statusCode !== null && statusCode >= 200 && statusCode < 400
          ? "passed"
          : "failed",
      url,
      title,
      statusCode,
      loadTime,
      checks: [titleCheck, linksCheck, imageCheck]
    };
  } finally {
    await browser.close();
  }
}