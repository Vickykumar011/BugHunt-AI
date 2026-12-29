const form = document.getElementById("testForm");
const urlInput = document.getElementById("websiteUrl");
const runButton = document.getElementById("runButton");
const message = document.getElementById("message");
const results = document.getElementById("results");
const summary = document.getElementById("summary");
const checksContainer = document.getElementById("checks");

function createMetric(label, value) {
  const card = document.createElement("div");
  card.className = "metric";

  const title = document.createElement("span");
  title.textContent = label;

  const number = document.createElement("strong");
  number.textContent = String(value);

  card.append(title, number);
  return card;
}

function createCheck(check) {
  const card = document.createElement("article");
  const status = ["passed", "failed", "error"].includes(check.status)
    ? check.status
    : "error";

  card.className = `check ${status}`;

  const heading = document.createElement("h3");
  heading.textContent = `${check.test}: ${status.toUpperCase()}`;
  card.appendChild(heading);

  if (check.details) {
    const details = document.createElement("p");
    details.textContent = check.details;
    card.appendChild(details);
  }

  if (typeof check.totalLinks === "number") {
    const linkCount = document.createElement("p");
    linkCount.textContent =
      `Links checked: ${check.checkedLinks} of ${check.totalLinks}`;
    card.appendChild(linkCount);
  }

  if (Array.isArray(check.brokenLinks) && check.brokenLinks.length > 0) {
    const list = document.createElement("ul");

    for (const link of check.brokenLinks) {
      const item = document.createElement("li");
      item.textContent =
        `${link.url} | HTTP ${link.statusCode ?? "Unknown"}`
        + (link.error ? ` | ${link.error}` : "");

      list.appendChild(item);
    }

    card.appendChild(list);
  }

  if (typeof check.totalImages === "number") {
  const imageCount = document.createElement("p");

  imageCount.textContent =
    `Total images: ${check.totalImages}`;

  card.appendChild(imageCount);
}

if (
  Array.isArray(check.brokenImages) &&
  check.brokenImages.length > 0
) {
  const list = document.createElement("ul");

  for (const image of check.brokenImages) {
    const item = document.createElement("li");

    item.textContent = `${image.url} | ${image.reason}`;

    list.appendChild(item);
  }

  card.appendChild(list);
}


  return card;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = urlInput.value.trim();

  if (!url) {
    message.textContent = "Please enter a website URL.";
    return;
  }

  runButton.disabled = true;
  runButton.textContent = "Running...";
  message.textContent = "Playwright is testing your website...";
  results.hidden = true;

  try {
    const response = await fetch("/api/run-test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || "Test failed.");
    }

    summary.replaceChildren();
    checksContainer.replaceChildren();

    const checks = Array.isArray(data.checks) ? data.checks : [];

    const passed = checks.filter(
      (check) => check.status === "passed"
    ).length;

    const failed = checks.filter(
      (check) => check.status === "failed"
    ).length;

    summary.append(
      createMetric("Website Status", data.status.toUpperCase()),
      createMetric("HTTP Status", data.statusCode ?? "N/A"),
      createMetric("Load Time", `${data.loadTime} ms`),
      createMetric("Passed Checks", passed),
      createMetric("Failed Checks", failed)
    );

    for (const check of checks) {
      checksContainer.appendChild(createCheck(check));
    }

    results.hidden = false;
    message.textContent = "Testing completed.";
  } catch (error) {
    message.textContent =
      error instanceof Error ? error.message : "Unexpected error.";
  } finally {
    runButton.disabled = false;
    runButton.textContent = "Run Tests";
  }
});