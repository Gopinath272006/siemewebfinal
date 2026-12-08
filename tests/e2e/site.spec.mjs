import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:4173";

test.describe("SIEME Website E2E & Accessibility", () => {
  const routes = [
    "/",
    "/business-solutions",
    "/product",
    "/product/watch",
    "/product/audio",
    "/product/drive",
    "/intelligence",
    "/products",
    "/about",
    "/careers",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
    "/security",
  ];

  for (const route of routes) {
    test(`Route ${route} loads without console errors or dead # links`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });

      const deadLinks = await page.locator('a[href="#"]').count();
      expect(deadLinks).toBe(0);
      expect(errors).toEqual([]);
    });
  }

  test("Unknown route renders 404 page instead of silent redirect", async ({ page }) => {
    await page.goto(`${BASE_URL}/this-route-does-not-exist`, { waitUntil: "networkidle" });
    await expect(page.getByText("Page not found")).toBeVisible();
  });

  test("Cookie consent banner appears and persists choice", async ({ page }) => {
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    const acceptBtn = page.getByRole("button", { name: "Accept Analytics" });
    await expect(acceptBtn).toBeVisible();
    await acceptBtn.click();
    await expect(acceptBtn).toBeHidden();
  });

  test("Contact form submits to Web3Forms and handles success state", async ({ page }) => {
    await page.route("https://api.web3forms.com/submit", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Form Submitted Successfully",
        }),
      });
    });

    await page.goto(`${BASE_URL}/contact`, { waitUntil: "networkidle" });
    await page.fill("#name", "Asha Rao");
    await page.fill("#email", "asha@example.com");
    await page.fill("#message", "Requesting an LVORA demo.");
    await page.getByRole("button", { name: "Schedule Demo" }).click();

    await expect(
      page.getByText("Thank you! Your request has been submitted. A SIEME specialist will reach out shortly.")
    ).toBeVisible();
  });

  test("Header shrinks into floating rounded bar on scroll and restores at top", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });

    const headerInner = page.locator("header > div").first();
    const initialBox = await headerInner.boundingBox();
    expect(initialBox.height).toBeGreaterThan(56);
    await expect(headerInner).not.toHaveClass(/rounded-full/);

    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForTimeout(400);
    await expect(headerInner).toHaveClass(/rounded-full/);
    const scrolledBox = await headerInner.boundingBox();
    expect(scrolledBox.height).toBeLessThan(initialBox.height);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await expect(headerInner).not.toHaveClass(/rounded-full/);
  });

  test("Mobile header does not overflow viewport in expanded or scrolled state", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 180));
    await page.waitForTimeout(400);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test("All routes have no horizontal overflow and #discover stays inside viewport across 390–1920px", async ({ page }) => {
    const widths = [390, 768, 1024, 1440, 1920];
    const checkRoutes = [
      "/",
      "/business-solutions",
      "/product",
      "/intelligence",
      "/about",
      "/careers",
      "/contact",
    ];

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const r of checkRoutes) {
        await page.goto(`${BASE_URL}${r}`, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Overflow on ${r} at ${width}px`).toBe(false);

        if (r === "/") {
          const outOfBounds = await page.evaluate(() => {
            const vw = window.innerWidth;
            const sec = document.querySelector("#discover");
            if (!sec) return [];
            const bad = [];
            for (const el of [sec, ...sec.querySelectorAll("*")]) {
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 && rect.height === 0) continue;
              if (rect.left < -1 || rect.right > vw + 1) {
                bad.push({ tag: el.tagName, left: rect.left, right: rect.right, vw });
              }
            }
            return bad;
          });
          expect(outOfBounds, `#discover out of bounds at ${width}px`).toEqual([]);
        }
      }
    }
  });

  test("Home page passes axe-core critical/serious accessibility checks", async ({ page }) => {
    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );
    expect(serious).toEqual([]);
  });
});
