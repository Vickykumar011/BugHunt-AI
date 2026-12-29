import { type Page } from "playwright";

type BrokenImage = {
  url: string;
  reason: string;
};

export async function checkBrokenImages(page: Page) {
  const images = await page.locator("img").evaluateAll((elements) =>
    elements.map((element) => {
      const image = element as HTMLImageElement;

      return {
        url: image.currentSrc || image.src,
        loaded: image.complete && image.naturalWidth > 0
      };
    })
  );

  const brokenImages: BrokenImage[] = images
    .filter((image) => !image.loaded)
    .map((image) => ({
      url: image.url,
      reason: "Image did not load successfully"
    }));

  return {
    test: "Broken Images Check",
    status: brokenImages.length === 0 ? "passed" : "failed",
    totalImages: images.length,
    brokenImages
  };
}