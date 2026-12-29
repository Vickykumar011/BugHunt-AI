import { type Page } from "playwright";

type BrokenLink = {
  url: string;
  statusCode: number | null;
  error?: string;
};

export async function checkBrokenLinks(page: Page) {
  // Extract absolute URLs from links on the page
  const links = await page.locator("a[href]").evaluateAll((elements) =>
    elements
      .map((element) => (element as HTMLAnchorElement).href)
      .filter((href) => href.startsWith("http"))
  );

  // Remove duplicate links
  const uniqueLinks = [...new Set(links)];

  const brokenLinks: BrokenLink[] = [];

  // Limit the number of requests for our first version
  const linksToCheck = uniqueLinks.slice(0, 20);

  for (const url of linksToCheck) {
    try {
      const response = await page.request.get(url, {
        timeout: 10000
      });

      const statusCode = response.status();

      if (statusCode >= 400) {
        brokenLinks.push({
          url,
          statusCode
        });
      }
    } catch (error) {
      brokenLinks.push({
        url,
        statusCode: null,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }

  return {
    test: "Broken Links Check",
    status: brokenLinks.length === 0 ? "passed" : "failed",
    totalLinks: uniqueLinks.length,
    checkedLinks: linksToCheck.length,
    brokenLinks
  };
}