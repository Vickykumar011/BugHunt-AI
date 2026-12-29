import { Router, type Request, type Response } from "express";
import { testWebsite } from "../services/websiteTester.js";

const router = Router();

router.post("/run-test", async (req: Request, res: Response) => {
  const { url } = req.body ?? {};

  if (typeof url !== "string") {
    return res.status(400).json({
      error: "A website URL is required."
    });
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch {
    return res.status(400).json({
      error: "Please provide a valid URL."
    });
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return res.status(400).json({
      error: "Only HTTP and HTTPS URLs are supported."
    });
  }

  try {
    const result = await testWebsite(parsedUrl.toString());

    return res.status(200).json(result);
  } catch (error) {
    console.error("Website test failed:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to complete the website test."
    });
  }
});

export default router;