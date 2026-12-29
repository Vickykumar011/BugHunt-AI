import { type Page } from "playwright";

export async function checkPageTitle(page: Page) {
  const title = await page.title();

  return {
    test: "Page Title Check",
    status: title.trim().length > 0 ? "passed" : "failed",
    details: title.trim().length > 0
      ? `Page title found: ${title}`
      : "Page title is missing or empty."
  };
}