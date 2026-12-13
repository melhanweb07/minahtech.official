import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function completeForm(page: Page) {
  await page.getByLabel("Full Name").fill("Browser Test");
  await page.getByLabel("Business / Company").fill("Test Fixture Only");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Phone Number").fill("+91 9600159063");
  await page.getByLabel("Service Required").selectOption("Website Development");
  await page
    .getByLabel("Project Description")
    .fill(
      "This is an automated browser test enquiry. It must not be delivered.",
    );
}

async function revealPage(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 650) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 45));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(150);
}

test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title !== "opening video can be skipped before website appears") {
    await page.addInitScript(() => {
      sessionStorage.setItem("minahtech-opening-seen", "true");
    });
  }
});

test("opening video can be skipped before website appears", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const intro = page.getByRole("dialog", { name: "MINAH TECH" });
  await expect(intro).toBeVisible();
  await expect(intro).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(intro.locator("video")).toHaveCSS("border-top-width", "0px");
  await expect(intro.locator("video")).toHaveCSS("box-shadow", "none");
  await expect(intro.locator(".opening-intro-top p")).toHaveCSS(
    "color",
    "rgb(23, 45, 34)",
  );
  await expect(intro.locator("video")).toHaveAttribute(
    "src",
    "/images/opening.mp4",
  );
  const desktopVideoBounds = await intro.locator("video").boundingBox();
  expect(desktopVideoBounds).not.toBeNull();
  expect(desktopVideoBounds!.width / desktopVideoBounds!.height).toBeCloseTo(
    9 / 16,
    1,
  );
  await expect(intro.getByRole("button", { name: "Skip intro" })).toBeVisible();
  await expect(
    intro.getByRole("button", { name: /Pause intro video|Play intro video/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Driven by Innovation. Dedicated to Your Growth.",
    }),
  ).toBeHidden();
  await intro.getByRole("button", { name: "Skip intro" }).click();
  await expect(intro).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "Driven by Innovation. Dedicated to Your Growth.",
    }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        sessionStorage.getItem("minahtech-opening-seen"),
      ),
    )
    .toBe("true");
  await page.reload();
  await expect(page.getByRole("dialog", { name: "MINAH TECH" })).toHaveCount(0);
});

test("opening video layout fits mobile screens and keeps controls visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    sessionStorage.removeItem("minahtech-opening-seen");
  });
  await page.goto("/");
  const intro = page.getByRole("dialog", { name: "MINAH TECH" });
  const videoBounds = await intro.locator("video").boundingBox();
  const introBounds = await intro.boundingBox();
  expect(videoBounds).not.toBeNull();
  expect(introBounds).not.toBeNull();
  expect(videoBounds!.x).toBe(0);
  expect(videoBounds!.y).toBe(0);
  expect(videoBounds!.width).toBe(375);
  expect(videoBounds!.height).toBe(812);
  await expect(intro.getByRole("button", { name: "Skip intro" })).toBeInViewport();
  await expect(
    intro.getByRole("button", { name: /Pause intro video|Play intro video/ }),
  ).toBeInViewport();
  const taglineBounds = await intro.locator(".opening-intro-bottom > p").boundingBox();
  expect(taglineBounds).not.toBeNull();
  expect(taglineBounds!.y).toBeGreaterThan(812 / 2);
});

test("intro stays unmuted when audible autoplay is blocked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    sessionStorage.removeItem("minahtech-opening-seen");
    HTMLMediaElement.prototype.play = function () {
      return Promise.reject(new DOMException("Autoplay blocked", "NotAllowedError"));
    };
  });
  await page.goto("/");

  const intro = page.getByRole("dialog", { name: "MINAH TECH" });
  const video = intro.locator("video");
  await expect(video).toHaveJSProperty("muted", false);
  await expect(video).toHaveJSProperty("muted", false);
  await expect(
    intro.getByRole("button", { name: "Mute intro sound" }),
  ).toBeVisible();
});

test("shows the supplied projects and filters the work", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole(
      "heading",
      { name: "Driven by Innovation. Dedicated to Your Growth." },
    ),
  ).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(8);
  await page.getByRole("button", { name: "Websites", exact: true }).click();
  await expect(page.locator(".project-card")).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: "Websites", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Web Applications", exact: true })
    .click();
  await expect(page.locator(".project-card")).toHaveCount(3);
  await expect(page.locator(".project-card").filter({
    hasText: "Sahara Enterprises Billing System",
  })).toHaveCount(1);
  await expect(page.locator(".project-card").filter({
    hasText: "Nadeem Beef Center",
  })).toHaveCount(1);
  await expect(page.locator(".project-card").filter({
    hasText: "PressPilot",
  })).toHaveCount(1);
  await page.getByRole("button", { name: "E-commerce", exact: true }).click();
  await expect(page.locator(".project-card")).toHaveCount(1);
  await expect(page.locator(".project-card")).toContainText(
    "Swag Shopping Mall",
  );
  await page.getByRole("button", { name: /All Work/ }).click();
  await expect(page.locator(".project-card")).toHaveCount(8);
  const liveLinks = [
    ["Al-Wafa Interiors", "https://al-wafa-interior.web.app/"],
    ["NMF Global Services", "https://nmfglobalservice.com/"],
    ["Growmore Edtechnologies", "https://growmoretech-a3fb5.web.app/"],
    ["AIRONIX", "https://aironix-26.web.app/"],
  ];
  for (const [name, url] of liveLinks) {
    const projectCard = page.locator(".project-card").filter({
      hasText: name,
    });
    await expect(projectCard.getByRole("link", { name: `Open ${name} website in a new tab` })).toHaveAttribute("href", url);
  }
  expect(errors).toEqual([]);
});

test("project dialogs are keyboard accessible and identify illustrative imagery", async ({
  page,
}) => {
  await page.goto("/");
  const opener = page.getByRole("button", {
    name: "Al-Wafa Interiors",
    exact: true,
  });
  await opener.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    "This photograph is an illustrative cover",
  );
  await expect(dialog.getByRole("link", { name: "View Live Website" })).toHaveAttribute(
    "href",
    "https://al-wafa-interior.web.app/",
  );
  await expect(
    page.getByRole("button", { name: "Close dialog" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("link", { name: "Discuss a similar project" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Close dialog" }),
  ).toBeFocused();
  const scan = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  const liveProjectUrl = "https://swag-shopping-mall.vercel.app/";
  await page.route(liveProjectUrl, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "Live site" }),
  );
  const liveProjectOpener = page.getByRole("link", {
    name: "Open Swag Shopping Mall website in a new tab",
  });
  await expect(liveProjectOpener).toHaveAttribute("href", liveProjectUrl);
  const popupPromise = page.waitForEvent("popup");
  await liveProjectOpener.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(liveProjectUrl);
  await popup.close();
  await expect(page.locator("#root")).not.toHaveAttribute("inert", "");
});

test("navigation, service details, and contact links work", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Services" })
    .click();
  await expect(page).toHaveURL(/#services$/);
  await page.getByRole("button", { name: "Page 6: UI/UX Design" }).click();
  const service = page
    .locator(".service-item")
    .filter({ has: page.getByRole("heading", { name: "UI/UX Design" }) });
  await expect(service.getByRole("heading", { name: "What we do" })).toBeVisible();
  await expect(service).toContainText("Interactive prototypes");
  await expect(page.locator("#about-title")).toContainText("Built for business.");
  await expect(page.locator("#about-title")).toContainText("Designed for impact.");
  await expect(page.locator("#about-mission-title")).toBeVisible();
  await expect(page.locator("#about-vision-title")).toBeVisible();
  await expect(page.locator(".about-values > div")).toHaveCount(3);
  await service.getByRole("link", { name: "Let's talk about it" }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator(".contact-form-wrap")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tell us about your project" })).toBeVisible();
  await expect(page.locator(".contact-gallery-card")).toHaveCount(8);
  await expect(page.getByLabel("Service Required")).toHaveValue("UI/UX Design");
  await expect(page.getByRole("link", { name: "minahtech26@gmail.com" })).toBeVisible();
  await expect(page.getByRole("link", { name: "+91 9600159063" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "MINAH TECH social media" }).getByRole("link")).toHaveCount(4);
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Testimonials" })
    .click();
  await expect(
    page
      .getByRole("region", { name: "Trusted by Businesses" })
      .getByText("Nadeem Beef Center", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Back to top of selected work", exact: true })
    .click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator(".desktop-nav a").first()).toHaveAttribute(
    "aria-current",
    "location",
  );
});

test("contact project gallery shows a hover photo trail and restores the circle", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#contact");
  const gallery = page.getByRole("group", { name: "MINAH TECH project gallery" });
  const ring = gallery.locator(".contact-gallery-ring");
  await expect(gallery.locator(".contact-gallery-card")).toHaveCount(8);
  await expect(ring).toHaveCSS("animation-name", "contact-gallery-rotate");

  const bounds = await gallery.boundingBox();
  if (!bounds) throw new Error("Contact project gallery is not visible");
  await gallery.dispatchEvent("pointermove", {
    pointerType: "mouse",
    clientX: bounds.x + bounds.width * 0.35,
    clientY: bounds.y + bounds.height * 0.45,
  });
  await expect(gallery.locator(".contact-gallery-trail-photo")).toHaveCount(1);
  await page.waitForTimeout(130);
  await gallery.dispatchEvent("pointermove", {
    pointerType: "mouse",
    clientX: bounds.x + bounds.width * 0.55,
    clientY: bounds.y + bounds.height * 0.6,
  });
  await expect(gallery.locator(".contact-gallery-trail-photo")).toHaveCount(2);
  await expect(gallery.locator(".contact-gallery-card")).toHaveCount(8);

  await gallery.dispatchEvent("pointerleave");
  await expect(gallery.locator(".contact-gallery-trail-photo")).toHaveCount(0);
  await expect(gallery.locator(".contact-gallery-card")).toHaveCount(8);
  await expect(ring).toHaveCSS("animation-name", "contact-gallery-rotate");
});

test("contact form silk sheen follows hover and touch, then fades when released", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#contact");
  const silk = page.locator(".contact-form-silk");
  await silk.scrollIntoViewIfNeeded();
  await expect(silk).toHaveAttribute("data-silk-active", "false");

  const desktopBounds = await silk.boundingBox();
  if (!desktopBounds) throw new Error("Contact form panel is not visible");
  await page.mouse.move(
    desktopBounds.x + desktopBounds.width * 0.7,
    desktopBounds.y + desktopBounds.height * 0.35,
  );
  await expect(silk).toHaveAttribute("data-silk-active", "true");
  expect(
    Number.parseFloat(
      await silk.evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--silk-x"),
      ),
    ),
  ).toBeCloseTo(70);
  await page.mouse.move(0, 0);
  await expect(silk).toHaveAttribute("data-silk-active", "false");

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileBounds = await silk.boundingBox();
  if (!mobileBounds) throw new Error("Mobile contact form panel is not visible");
  await silk.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: mobileBounds.x + mobileBounds.width * 0.3,
    clientY: mobileBounds.y + mobileBounds.height * 0.6,
  });
  await expect(silk).toHaveAttribute("data-silk-active", "true");
  expect(
    Number.parseFloat(
      await silk.evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--silk-x"),
      ),
    ),
  ).toBeCloseTo(30);
  await silk.dispatchEvent("pointerup", { pointerType: "touch" });
  await expect(silk).toHaveAttribute("data-silk-active", "false");
});

test("contact form validates required enquiry fields before submitting", async ({
  page,
}) => {
  await page.goto("/#contact");
  await page.getByRole("button", { name: /Let's Discuss Your Project/ }).click();
  await expect(page.locator(".field-error")).toHaveCount(5);
  await expect(page.getByLabel("Full Name")).toBeFocused();
  await completeForm(page);
  await page.getByLabel("Email Address").fill("invalid-email");
  await page.getByLabel("Phone Number").fill("abc");
  await page.getByRole("button", { name: /Let's Discuss Your Project/ }).click();
  await expect(page.locator(".field-error")).toHaveCount(2);
  await expect(page.getByLabel("Email Address")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Phone Number")).toHaveAttribute("aria-invalid", "true");
});

test("admin route opens a protected sign-in page without the opening intro", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Enquiry inbox" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "MINAH TECH" })).toHaveCount(0);
  await expect(page.locator(".site-content")).toHaveCount(0);
  const scan = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(scan.violations).toEqual([]);
});

test("footer admin link opens the protected inbox from the website", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Footer navigation" })
    .getByRole("link", { name: "Admin" })
    .click();

  await expect(page).toHaveURL(/\/admin\/?$/);
  await expect(page.getByRole("heading", { name: "Enquiry inbox" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("each service explains its work and business value", async ({ page }) => {
  await page.goto("/#services");
  const pages = page.locator(".services-book-pages button");
  await expect(pages).toHaveCount(6);
  await expect(page.locator(".service-item")).toHaveCount(1);
  for (let index = 0; index < 6; index += 1) {
    if (index > 0) {
      await page.getByRole("button", { name: "Next service" }).click();
    }
    const card = page.locator(".service-item");
    await expect(card.locator(".service-top > span")).toHaveText(
      `0${index + 1}`,
    );
    await expect(
      card.getByRole("heading", { name: "What we do" }),
    ).toBeVisible();
    await expect(
      card.getByRole("heading", { name: "How it helps your business" }),
    ).toBeVisible();
    await expect(card.locator(".service-impact .service-point-list li")).toHaveCount(2);
    await expect(card.getByRole("heading", { name: "Included" })).toBeVisible();
    await expect(card.getByRole("link", { name: "Let's talk about it" })).toBeVisible();
    await expect(card.getByRole("button", { name: /Explore service|A little less detail/ })).toHaveCount(0);
  }
  await expect(page.getByRole("button", { name: "Next service" })).toBeDisabled();
  await page.getByRole("button", { name: "Page 1: Website Development" }).click();
  await expect(page.locator(".service-top > span")).toHaveText("01");
  await expect(page.getByRole("button", { name: "Previous service" })).toBeDisabled();
});

test("services book flips and can be swiped on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 307, height: 844 });
  await page.goto("/#services");
  const book = page.locator(".services-book");
  await expect(book.locator(".service-item")).toHaveCount(1);
  const serviceCard = page.locator(".service-item");
  await expect
    .poll(() =>
      serviceCard.evaluate((card) =>
        getComputedStyle(card).gridTemplateColumns.trim().split(/\s+/).length,
      ),
    )
    .toBe(1);
  const contentFits = await serviceCard
    .locator(".service-book-right")
    .evaluate((content) => content.scrollWidth <= content.clientWidth + 1);
  expect(contentFits).toBe(true);
  await page.getByRole("button", { name: "Next service" }).click();
  await expect(page.locator(".service-top > span")).toHaveText("02");
  await page.getByRole("button", { name: "Previous service" }).click();
  await expect(page.locator(".service-top > span")).toHaveText("01");

  await book.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: 310,
    clientY: 400,
  });
  await book.dispatchEvent("pointerup", {
    pointerType: "touch",
    clientX: 220,
    clientY: 405,
  });
  await expect(page.locator(".service-top > span")).toHaveText("02");
  await book.dispatchEvent("pointerdown", {
    pointerType: "touch",
    clientX: 220,
    clientY: 405,
  });
  await book.dispatchEvent("pointerup", {
    pointerType: "touch",
    clientX: 310,
    clientY: 400,
  });
  await expect(page.locator(".service-top > span")).toHaveText("01");
});

test("About trust points do not overlap at mobile widths", async ({ page }) => {
  for (const width of [320, 375, 540, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#about");
    const points = page.locator(".about-values > div");
    await expect(points).toHaveCount(3);
    for (const point of await points.all()) {
      const title = await point.locator("strong").boundingBox();
      const description = await point.locator("p").boundingBox();
      expect(title, `trust-point title at ${width}px`).not.toBeNull();
      expect(description, `trust-point description at ${width}px`).not.toBeNull();
      expect(description!.y, `trust-point text at ${width}px`).toBeGreaterThanOrEqual(
        title!.y + title!.height,
      );
    }
  }
});

test("project cards respond to mouse movement with 3D tilt", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator(".project-card").first();
  await card.hover();
  await page.waitForTimeout(250);
  const centeredTransform = await card.evaluate(
    (element) => getComputedStyle(element).transform,
  );
  const bounds = await card.boundingBox();
  if (!bounds) throw new Error("Project card is not visible");
  await page.mouse.move(
    bounds.x + bounds.width * 0.85,
    bounds.y + bounds.height * 0.2,
  );
  await expect
    .poll(() =>
      card.evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe(centeredTransform);
});

test("mobile project previews show 3D motion without hover", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const visual = page.locator(".project-visual").first();
  await expect
    .poll(() =>
      visual.evaluate(
        (element) => getComputedStyle(element, "::before").animationName,
      ),
    )
    .toBe("mobile-project-orbit");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      visual.evaluate(
        (element) => getComputedStyle(element, "::before").animationDuration,
      ),
    )
    .toBe("1e-05s");
});

test("pond ripple follows mouse movement and clicks, and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.mouse.move(380, 260);
  await expect(page.locator(".pond-ripple")).toHaveCount(1);
  await page.mouse.click(400, 280);
  await expect(page.locator(".pond-ripple.is-click")).toHaveCount(1);
  await expect
    .poll(() => page.locator(".pond-ripple").count())
    .toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pond-ripple-layer")).toBeHidden();
  await page.mouse.move(500, 300);
  await expect(page.locator(".pond-ripple.is-click")).toHaveCount(0);
});

test("pond ripple responds to touch taps and finger movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => {
    document.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerType: "touch",
        pointerId: 1,
        clientX: 120,
        clientY: 180,
        bubbles: true,
      }),
    );
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "touch",
        pointerId: 1,
        clientX: 160,
        clientY: 210,
        bubbles: true,
      }),
    );
  });
  await expect(page.locator(".pond-ripple.is-click.is-touch")).toHaveCount(1);
  await expect(page.locator(".pond-ripple.is-touch")).toHaveCount(2);
});

test("projects headline follows pointer and touch movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const heading = page.getByRole("heading", {
    name: "Driven by Innovation. Dedicated to Your Growth.",
  });
  const bounds = await heading.boundingBox();
  if (!bounds) throw new Error("Projects heading is not visible");

  await heading.dispatchEvent("pointermove", {
    pointerType: "mouse",
    clientX: bounds.x + bounds.width * 0.9,
    clientY: bounds.y + bounds.height * 0.2,
  });
  await expect(heading).toHaveCSS("transform", /matrix\(/);
  await expect(heading).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");

  await heading.dispatchEvent("pointerdown", {
    pointerType: "touch",
    buttons: 1,
    clientX: bounds.x + bounds.width * 0.1,
    clientY: bounds.y + bounds.height * 0.8,
  });
  await expect(heading).not.toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await heading.dispatchEvent("pointerup", {
    pointerType: "touch",
    buttons: 0,
    clientX: bounds.x + bounds.width * 0.1,
    clientY: bounds.y + bounds.height * 0.8,
  });
});

test("genuine-review carousel infrastructure and on-demand videos work with test-only fixtures", async ({
  page,
}) => {
  const fixtures = [
    {
      id: "test-mp4",
      name: "Test Fixture One",
      company: "Not Published",
      review:
        "Synthetic fixture used only to verify the video player in automated tests.",
      approved: true,
      video: {
        type: "mp4",
        url: "https://example.com/browser-test.mp4",
        thumbnail: "/images/interiors.webp",
      },
    },
    {
      id: "test-youtube",
      name: "Test Fixture Two",
      company: "Not Published",
      review:
        "Synthetic fixture used only to verify carousel navigation in automated tests.",
      approved: true,
      video: {
        type: "youtube",
        url: "https://www.youtube.com/watch?v=abcdefghijk",
        thumbnail: "/images/education.webp",
      },
    },
    {
      id: "unapproved",
      name: "Unapproved Fixture",
      company: "Hidden",
      review: "This fixture must not be visible.",
      approved: false,
    },
  ];
  await page.route("**/src/data/testimonials.js*", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `export const testimonials = ${JSON.stringify(fixtures)};`,
    }),
  );
  let videoRequests = 0;
  await page.route("https://example.com/browser-test.mp4", (route) => {
    videoRequests += 1;
    return route.fulfill({ status: 404 });
  });
  await page.route("https://www.youtube-nocookie.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<html><body>Test-only embedded player</body></html>",
    }),
  );
  await page.goto("/#testimonials");
  await expect(
    page.getByText("Test Fixture One", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Unapproved Fixture")).toHaveCount(0);
  expect(videoRequests).toBe(0);
  await page
    .getByRole("button", {
      name: "In their own words: watch the testimonial from Test Fixture One",
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByText("This video cannot be played here."),
  ).toBeVisible();
  expect(videoRequests).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Next testimonial" }).click();
  await expect(
    page.getByText("Test Fixture Two", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "In their own words: watch the testimonial from Test Fixture Two",
    })
    .click();
  await expect(page.locator(".video-player iframe")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&rel=0",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Previous testimonial" }).click();
  await expect(
    page.getByText("Test Fixture One", { exact: true }),
  ).toBeVisible();
});

test("mobile menu, responsive layouts, and direct contact links work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  const menuScan = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(menuScan.violations).toEqual([]);
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Start a Project" })
    .click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toHaveCount(0);
  const whatsapp = page.getByRole("link", { name: /Let's Talk on WhatsApp/ });
  await expect(whatsapp).toHaveAttribute(
    "href",
    "https://wa.me/919600159063?text=Hello%20MINAH%20TECH%2C%20I%20am%20interested%20in%20your%20services.",
  );
  await expect(page.locator(".contact-information a").nth(0)).toHaveAttribute(
    "href",
    "mailto:minahtech26@gmail.com",
  );
  await expect(page.locator(".contact-information a").nth(1)).toHaveAttribute(
    "href",
    "tel:+919600159063",
  );
  for (const width of [320, 375, 390, 540, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect
      .poll(
        () =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        { message: `No overflow at ${width}px` },
      )
      .toBe(true);
  }
  const socialProfiles = [
    [
      "Instagram",
      "https://www.instagram.com/minahtech.official?dmpr=MWFpMXYybHpoc3dmeA==",
    ],
    ["LinkedIn", "https://www.linkedin.com/company/minah-tech/"],
    ["YouTube", "https://youtube.com/@minah-tech?si=THcY70LoinG7ILnL"],
    ["Facebook", "https://www.facebook.com/share/1Mg8RcpeRi/"],
  ];
  for (const [name, url] of socialProfiles) {
    const profileLink = page.getByRole("link", { name, exact: true });
    await expect(profileLink).toHaveAttribute("href", url);
    await expect(profileLink.locator("svg.social-mark")).toHaveCount(1);
  }
  await expect(page.locator(".social-unavailable")).toContainText("GitHub");
  await expect(
    page.locator(".social-unavailable svg.social-mark"),
  ).toHaveCount(1);
});

test("page has no detectable WCAG A/AA violations and all local images load", async ({
  page,
}) => {
  await page.goto("/");
  await revealPage(page);
  await page.waitForLoadState("networkidle");
  const scan = await new AxeBuilder({ page }).analyze();
  expect(scan.violations).toEqual([]);
  const images = await page.locator("img").evaluateAll((elements) =>
    elements.map((image) => ({
      src: image.getAttribute("src"),
      loaded: image.complete && image.naturalWidth > 0,
    })),
  );
  expect(
    images.every((image) => image.loaded),
    JSON.stringify(images),
  ).toBe(true);
  await expect(page).toHaveTitle(
    "MINAH TECH | Software Development & Digital Solutions",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://minah-tech.web.app/og-image.png",
  );
});
