/**
 * The browser accessibility gate (ADR-0056): axe-core in a real Chromium,
 * against the production build served by `server/penyaji.mjs`, so the strict CSP
 * of ADR-0019 applies exactly as in production.
 *
 * ## The rule
 *
 * Any violation under the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and
 * `wcag22aa` fails the test — all impacts, no exclusions, no `disableRules`. A
 * real finding is fixed in the code; it is never added to a list here.
 *
 * ## Why every case also checks the page is really in the state it names
 *
 * A gate that passes because the page never reached the state under test is the
 * failure this repo keeps writing rules against. So each case asserts the
 * attribute the reading-preferences panel sets (ADR-0055), or that the search
 * results arrived, BEFORE axe runs.
 *
 * ## What axe cannot see
 *
 * Roughly a third of WCAG needs a human: meaningful alt text, a sensible focus
 * order, whether a label makes sense. A green run here is "no automatable
 * violation", never "accessible", and nothing in this repo may claim otherwise.
 */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { WORD_NOBODY_USED } from "./awcms-tiruan.mjs";

const TAG_WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const KUNCI = "awcms-a11y";

const MATI = {
  v: 1,
  text: "normal",
  contrast: false,
  mono: false,
  dyslexia: false,
  underline: false,
  highlight: false,
  motion: false
};

/** Every reading-preferences mode, and the `<html>` attribute it must set. */
const MODE = [
  ["teks besar", { text: "large" }, "data-a11y-text", "large"],
  ["teks sangat besar", { text: "x-large" }, "data-a11y-text", "x-large"],
  ["kontras tinggi", { contrast: true }, "data-a11y-contrast", null],
  ["monokrom", { mono: true }, "data-a11y-mono", null],
  ["ramah disleksia", { dyslexia: true }, "data-a11y-dyslexia", null],
  ["garis bawah tautan", { underline: true }, "data-a11y-underline", null],
  ["sorot tautan", { highlight: true }, "data-a11y-highlight", null],
  ["kurangi gerakan", { motion: true }, "data-a11y-motion", "reduce"]
];

const SEMUA = {
  v: 1,
  text: "x-large",
  contrast: true,
  mono: true,
  dyslexia: true,
  underline: true,
  highlight: true,
  motion: true
};

/** No page has this address, so the server answers with the 404 page. */
const NOT_FOUND = "/no-such-page/";

const HALAMAN = [
  ["beranda", "/"],
  ["beranda (en)", "/en/"],
  ["daftar tab", "/panduan/"],
  ["section with no articles", "/informasi/"],
  ["artikel", "/panduan/paspor/"],
  ["artikel (en)", "/en/panduan/paspor/"],
  ["article without a translation", "/en/panduan/libur-loket/"],
  ["arsip kategori", "/kategori/dokumen/"],
  ["arsip tag", "/tag/gratis/"],
  ["pencarian kosong", "/cari/"],
  ["pencarian dengan hasil", "/cari/?q=paspor"],
  ["search with results (en)", "/en/cari/?q=paspor"],
  ["privasi", "/privasi/"],
  ["peta situs", "/sitemap/"],
  ["second page of a section", "/layanan/halaman/2/"],
  ["second page of a category", "/kategori/dokumen/halaman/2/"],
  ["newsletter confirmation", "/newsletter/confirm/?token=abc"],
  ["newsletter confirmation without its token", "/newsletter/confirm/"],
  ["newsletter unsubscribe", "/newsletter/unsubscribe/?token=abc"],
  ["not found", NOT_FOUND]
];

async function periksa(page) {
  const hasil = await new AxeBuilder({ page }).withTags(TAG_WCAG).analyze();

  // The message lists every violation with its nodes: a bare count tells nobody
  // what to fix.
  const ringkas = hasil.violations.map((v) => ({
    id: v.id,
    dampak: v.impact,
    bantuan: v.helpUrl,
    node: v.nodes.map((n) => n.target.join(" ")).slice(0, 5)
  }));

  expect(ringkas, JSON.stringify(ringkas, null, 2)).toEqual([]);
}

async function buka(page, jalur, { tema = "light", preferensi = null } = {}) {
  await page.addInitScript(
    ([kunci, nilai, temaDipilih]) => {
      try {
        if (nilai) localStorage.setItem(kunci, JSON.stringify(nilai));
        localStorage.setItem("theme", temaDipilih);
      } catch {
        /* storage blocked: the case's own assertion below will say so */
      }
    },
    [KUNCI, preferensi, tema]
  );

  const respons = await page.goto(jalur);
  const status = jalur === NOT_FOUND ? 404 : 200;
  expect(respons?.status(), `${jalur} harus menjawab ${status}`).toBe(status);

  await expect(page.locator("html")).toHaveAttribute("data-theme", tema);
  await expect(page.locator("html")).toHaveAttribute("data-a11y-ready", /.*/);

  if (jalur.includes("/cari/?q=")) {
    await expect(page.locator("[data-cari-hasil] > *").first()).toBeVisible();
  }
  if (jalur.includes("?token=")) await expect(page.locator("[data-token-tombol]")).toBeVisible();

  // Fonts and every FINITE animation settle before contrast is measured. axe
  // reads the colour the element has at this instant, so a fade-in caught half
  // way reports a contrast that no reader ever sees for more than a moment, and
  // the same page passes or fails depending on the machine's speed.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined))
    );
  });
}

for (const tema of ["light", "dark"]) {
  test.describe(`halaman, ${tema}`, () => {
    for (const [nama, jalur] of HALAMAN) {
      test(nama, async ({ page }) => {
        await buka(page, jalur, { tema });
        await expect(page.locator("main")).toBeVisible();
        await periksa(page);
      });
    }
  });

  test.describe(`beranda dengan satu mode panel aktif, ${tema}`, () => {
    for (const [nama, ubah, atribut, nilai] of MODE) {
      test(nama, async ({ page }) => {
        await buka(page, "/", { tema, preferensi: { ...MATI, ...ubah } });
        const html = page.locator("html");

        if (nilai === null) await expect(html).toHaveAttribute(atribut, /.*/);
        else await expect(html).toHaveAttribute(atribut, nilai);

        await periksa(page);
      });
    }

    test("semua mode sekaligus", async ({ page }) => {
      await buka(page, "/", { tema, preferensi: SEMUA });
      await expect(page.locator("html")).toHaveAttribute("data-a11y-text", "x-large");
      await expect(page.locator("html")).toHaveAttribute("data-a11y-contrast", /.*/);
      await periksa(page);
    });
  });
}

/**
 * Cards and buttons carry a sheen: a moving layer over their text. axe cannot
 * tell the contrast of text under another layer and reports it as undecided,
 * which is not a violation, so the cases above pass whatever that contrast is.
 * Without motion the layer is gone and axe reads the colours a reader sees.
 */
for (const theme of ["light", "dark"]) {
  test.describe(`without motion, ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
    });

    for (const [, path] of HALAMAN) {
      test(`the page passes, ${path}`, async ({ page }) => {
        await buka(page, path, { tema: theme });

        // The state under test: the panel took the setting over from the device.
        await expect(page.locator("html")).toHaveAttribute("data-a11y-motion", "reduce");
        await periksa(page);
      });
    }

    test("the open language menu passes", async ({ page }) => {
      await buka(page, "/", { tema: theme });
      await page.locator(".lang-switcher summary").click();
      await expect(page.locator(".lang-switcher-menu a.is-current")).toBeVisible();
      await periksa(page);
    });

    test("a card under the pointer passes", async ({ page }) => {
      await buka(page, "/panduan/", { tema: theme });
      const card = page.locator("a.card").first();
      const title = card.locator(".card-title");
      const color = () => title.evaluate((element) => getComputedStyle(element).color);

      const atRest = await color();
      await card.hover();
      // The state under test: the title has taken its hover colour.
      await expect.poll(color).not.toBe(atRest);
      await periksa(page);
    });
  });
}

/** What axe finds too low in contrast inside `selector`, as it looks right now. */
async function tooLow(page, selector) {
  // Legacy mode reads the page in place. The default opens a second page for
  // every run, to join the results of frames, and these pages have no frames.
  const axe = new AxeBuilder({ page }).setLegacyMode().include(selector).withRules(["color-contrast"]);
  const { violations } = await axe.analyze();
  return violations.flatMap((violation) => violation.nodes).map((node) => node.any[0]?.data?.contrastRatio);
}

/**
 * Marks one control of every kind inside `scope`: same tag, classes, text colour
 * and ground at rest. The colours it takes in use follow from those.
 */
const markKinds = (page, scope) =>
  page.locator(scope).evaluate((root) => {
    const ground = (element) => {
      for (let e = element; e; e = e.parentElement) {
        const color = getComputedStyle(e).backgroundColor;
        if (color !== "rgba(0, 0, 0, 0)") return color;
      }
      return "none";
    };
    const kinds = new Map();
    for (const control of root.querySelectorAll("a[href], button, summary, input, select, textarea, [tabindex='0']")) {
      if (!control.checkVisibility({ visibilityProperty: true })) continue;
      const classes = [...control.classList].filter((name) => !name.startsWith("astro-"));
      const name = [control.tagName.toLowerCase(), ...classes].join(".");
      const key = [name, getComputedStyle(control).color, ground(control)].join("|");
      if (kinds.has(key)) continue;
      control.setAttribute("data-kind", String(kinds.size));
      kinds.set(key, {
        selector: `[data-kind="${kinds.size}"]`,
        name,
        // The skip link is above the page until it has focus: no pointer reaches it.
        reachable: control.getBoundingClientRect().bottom + window.scrollY > 0
      });
    }
    return [...kinds.values()];
  });

/** Calls `look` with every kind of control in `scope`, focused first and then under the pointer. */
async function useEveryKind(page, scope, look) {
  for (const { selector, name, reachable } of await markKinds(page, scope)) {
    const control = page.locator(selector);
    // A key press first: that is what makes the browser show keyboard focus.
    await page.keyboard.press("Shift");
    await control.focus();
    expect(await control.evaluate((element) => element.matches(":focus-visible")), name).toBe(true);
    await look(selector, `${name} with focus`);
    await control.blur();

    if (!reachable) continue;
    await control.hover();
    await look(selector, `${name} under the pointer`);
    await page.mouse.move(0, 0);
  }
}

/**
 * Controls change colour with keyboard focus and under the pointer, and the
 * cases above read a page that nobody is using. The header and the footer are
 * the same on every page, so only the home page checks them.
 */
for (const theme of ["light", "dark"]) {
  test.describe(`text stays readable while the page is used, ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
    });

    for (const [name, path, scope, opener] of [
      ["home page", "/", "body"],
      ["language menu", "/", ".lang-switcher-menu", ".lang-switcher summary"],
      ["reading preferences", "/", "[data-a11y-panel]", "[data-a11y-button]"],
      ["section index", "/panduan/", "main"],
      ["article", "/panduan/paspor/", "main"],
      ["search results", "/cari/?q=paspor", "main"]
    ]) {
      test(`every kind of control, ${name}`, async ({ page }) => {
        // Dozens of measurements in one case: a busy machine needs the time.
        test.slow();
        await buka(page, path, { tema: theme });
        if (opener) await page.locator(opener).click();

        const offenders = [];
        await useEveryKind(page, scope, async (selector, state) => {
          for (const ratio of await tooLow(page, selector)) offenders.push(`${state}: ${ratio}`);
        });
        expect(offenders).toEqual([]);
      });
    }

    test("a row of the fee table under the pointer", async ({ page }) => {
      await buka(page, "/panduan/paspor/", { tema: theme });
      const row = page.locator(".data-table tbody tr").first();
      const ground = () => row.evaluate((element) => getComputedStyle(element).backgroundColor);

      const atRest = await ground();
      await row.hover();
      // The state under test: the row has taken its hover ground.
      await expect.poll(ground).not.toBe(atRest);
      expect(await tooLow(page, ".data-table tbody tr:first-child")).toEqual([]);
    });

    test("the message after the link is copied", async ({ page, context, baseURL }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
      await buka(page, "/panduan/paspor/", { tema: theme });
      await page.locator("[data-share-copy]").click();

      const message = page.locator("[data-share-status]");
      await expect(message).not.toBeEmpty();
      expect(await tooLow(page, "[data-share-status]")).toEqual([]);
      // It goes away by itself. Gone already means that nothing was measured.
      await expect(message).not.toBeEmpty();
    });
  });
}

/**
 * The same question for text that axe leaves undecided: letters on a gradient
 * or on a decorative layer. It takes the letters away, reads the pixels they
 * stood on, and compares the least favourable one with the colour of the text.
 */
async function tooLowOnPixels(page, selector) {
  const area = page.locator(selector);
  const texts = await area.evaluate((root) => {
    const origin = root.getBoundingClientRect();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const element = text.parentElement;
      if (!text.data.trim() || !element.checkVisibility({ visibilityProperty: true })) continue;
      const { color, fontSize, fontWeight } = getComputedStyle(element);
      const size = parseFloat(fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(fontWeight) >= 700);
      const range = document.createRange();
      range.selectNodeContents(text);
      found.push({
        text: text.data.trim(),
        color: color.match(/[\d.]+/g).slice(0, 3).map(Number),
        needed: large ? 3 : 4.5,
        boxes: [...range.getClientRects()].map((box) => [box.x - origin.x, box.y - origin.y, box.width, box.height])
      });
    }
    return found;
  });

  await page.evaluate((selector) => {
    const letters = new CSSStyleSheet();
    letters.replaceSync(`${selector}, ${selector} * { color: transparent !important; }`);
    document.adoptedStyleSheets = [letters];
  }, selector);
  const picture = (await area.screenshot()).toString("base64");
  await page.evaluate(() => void (document.adoptedStyleSheets = []));

  return page.evaluate(
    async ({ picture, texts }) => {
      const bytes = Uint8Array.from(atob(picture), (character) => character.charCodeAt(0));
      const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const pen = new OffscreenCanvas(image.width, image.height).getContext("2d");
      pen.drawImage(image, 0, 0);

      // WCAG 2.2, relative luminance and contrast ratio.
      const luminance = (color) => {
        const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a, b) => {
        const [high, low] = [luminance(a), luminance(b)].sort((p, q) => q - p);
        return (high + 0.05) / (low + 0.05);
      };

      return texts.flatMap(({ text, color, needed, boxes }) => {
        let lowest = Infinity;
        for (const [x, y, width, height] of boxes) {
          if (width < 2 || height < 2) continue;
          const { data } = pen.getImageData(Math.round(x), Math.round(y), Math.ceil(width), Math.ceil(height));
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 255) lowest = Math.min(lowest, contrast(color, [data[i], data[i + 1], data[i + 2]]));
          }
        }
        return lowest < needed ? [`"${text}" ${lowest.toFixed(2)}`] : [];
      });
    },
    { picture, texts }
  );
}

test.describe("text on the home page banner stays readable over the glow", () => {
  for (const width of [360, 768, 1024, 1440]) {
    test(`at rest and in use, ${width} px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      // Tall enough for the whole banner, so nothing that floats over the page is in the picture.
      await page.setViewportSize({ width, height: 2000 });
      await buka(page, "/");

      const offenders = await tooLowOnPixels(page, ".hero-banner-grid");
      await useEveryKind(page, ".hero-banner-grid", async (selector, state) => {
        for (const text of await tooLowOnPixels(page, selector)) offenders.push(`${state}: ${text}`);
      });
      expect(offenders).toEqual([]);
    });
  }
});

test.describe("semua mode aktif, lebar 360 px", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  for (const [nama, jalur] of [
    ["artikel", "/panduan/paspor/"],
    ["pencarian dengan hasil", "/cari/?q=paspor"],
    ["beranda", "/"]
  ]) {
    test(nama, async ({ page }) => {
      await buka(page, jalur, { preferensi: SEMUA });
      await expect(page.locator("html")).toHaveAttribute("data-a11y-text", "x-large");
      await periksa(page);

      // No horizontal scroll at the 360 px floor, even with every preference on.
      const meluap = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(meluap, "halaman meluap ke samping di 360 px").toBe(false);
    });
  }
});

for (const [nama, preferensi] of [
  ["bawaan", null],
  ["semua mode", SEMUA]
]) {
  test(`panel preferensi terbuka, ${nama}`, async ({ page }) => {
    await buka(page, "/", { preferensi });
    await page.locator("[data-a11y-button]").click();

    await expect(page.locator("[data-a11y-panel]")).toBeVisible();
    await expect(page.locator("[data-a11y-button]")).toHaveAttribute("aria-expanded", "true");

    await periksa(page);
  });
}

for (const [path, message] of [
  ["/informasi/", "Belum ada artikel di bagian ini."],
  ["/en/informasi/", "There are no articles in this section yet."],
  ["/sitemap/", "Belum ada artikel di bagian ini."],
  ["/en/sitemap/", "There are no articles in this section yet."]
]) {
  test(`a section with no articles says so, ${path}`, async ({ page }) => {
    await buka(page, path);
    await expect(page.locator("main")).toContainText(message);
    // An empty list is announced as a list with nothing in it.
    await expect(page.locator("main ul:not(:has(li))")).toHaveCount(0);
  });
}

/** A sitemap that names a section without a way to it leaves the reader to the header. */
for (const [path, sections] of [
  ["/sitemap/", [["Panduan", "/panduan/"], ["Layanan", "/layanan/"], ["Informasi", "/informasi/"]]],
  ["/en/sitemap/", [["Guides", "/en/panduan/"], ["Services", "/en/layanan/"], ["Notices", "/en/informasi/"]]]
]) {
  test(`every section on the sitemap leads to its page, ${path}`, async ({ page }) => {
    await buka(page, path);
    const links = await page
      .locator("main h2 a")
      .evaluateAll((all) => all.map((link) => [link.textContent.trim(), link.getAttribute("href")]));
    expect(links).toEqual(sections);
  });
}

/**
 * A screen reader lists a page by its headings, and a level that is missing
 * reads as a part of the page that was left out. axe has a rule for this, but
 * it is a best-practice rule outside the WCAG tags this gate runs.
 *
 * Every kind of page is opened, because the same card title is right on one
 * page and a skipped level on another: under a section title on the home page,
 * and straight under the page title on a section index.
 */
for (const path of [...HALAMAN.map(([, jalur]) => jalur), "/en/sitemap/"]) {
  test(`no heading sits more than one level below the one before it, ${path}`, async ({ page }) => {
    await buka(page, path);

    const levels = await page.evaluate(() =>
      [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")]
        .filter((heading) => heading.checkVisibility())
        .map((heading) => Number(heading.tagName.slice(1)))
    );

    // The state under test: the page title, then at least one section title.
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels.length).toBeGreaterThan(1);

    const skipped = levels
      .map((level, index) => [levels[index - 1] ?? level, level])
      .filter(([previous, level]) => level > previous + 1)
      .map(([previous, level]) => `h${previous} then h${level}`);
    expect(skipped).toEqual([]);
  });
}

/** `awcms` sends a content type as a machine word, `blog_post`, without a label. */
for (const [path, titles, choices] of [
  ["/cari/?q=paspor", ["Jenis konten", "Kanal"], ["Artikel", "Umum"]],
  ["/en/cari/?q=paspor", ["Content type", "Channel"], ["Article", "Umum"]]
]) {
  test(`every search filter has a name a reader knows, ${path}`, async ({ page }) => {
    await buka(page, path);
    await expect(page.locator("[data-cari-facet] h2")).toHaveText(titles);
    await expect(page.locator("[data-chip-label]")).toHaveText(choices);
  });
}

/**
 * Each filter group above the search results has an `h2`, and a result title is
 * an `h3`. Without a heading of their own the results read as part of the last
 * filter group, and no level is skipped, so the cases above pass.
 */
for (const [path, name] of [
  ["/cari/?q=paspor", "Hasil"],
  ["/en/cari/?q=paspor", "Results"]
]) {
  test(`search results stand under their own heading, ${path}`, async ({ page }) => {
    await buka(page, path);
    const result = page.locator("[data-cari-hasil] h3").first();
    await expect(result).toBeVisible();

    const above = await result.evaluate((title) => {
      const headings = [...document.querySelectorAll("h1, h2, h3")].filter((heading) => heading.checkVisibility());
      return headings.slice(0, headings.indexOf(title)).findLast(({ tagName }) => tagName === "H2")?.textContent;
    });
    expect(above?.trim()).toBe(name);
  });
}

test("the results heading leaves with the last result", async ({ page }) => {
  await buka(page, "/cari/?q=paspor");
  const heading = page.getByRole("heading", { name: "Hasil", exact: true });
  await expect(heading).toBeVisible();

  await page.locator("[data-cari-input]").fill(WORD_NOBODY_USED);
  await page.locator(".cari-tombol").click();
  await expect(page.locator("[data-cari-status]")).toHaveText("Tidak ada artikel yang cocok.");
  await expect(heading).toHaveCount(0);
});

const SEARCH_CALLS = "**/api/v1/site-search/query*";
const SEARCH_FAILED = "Pencarian tidak bisa dijalankan saat ini. Coba lagi sebentar lagi.";

/**
 * Whatever stands under the message reads as the answer to the words in the
 * box. After a failed search that would be the answer to other words, and each
 * filter above it would search for those other words again.
 */
test("a failed search leaves nothing of the search before it", async ({ page }) => {
  await buka(page, "/cari/?q=paspor");
  const filters = page.locator("[data-cari-facet] > *");
  await expect(filters.first()).toBeVisible();

  await page.route(SEARCH_CALLS, (route) => route.abort());
  await page.locator("[data-cari-input]").fill("akta");
  await page.locator(".cari-tombol").click();

  await expect(page.locator("[data-cari-status]")).toHaveText(SEARCH_FAILED);
  await expect(page.locator("[data-cari-hasil] > *")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Hasil", exact: true })).toHaveCount(0);
  await expect(filters).toHaveCount(0);
});

/**
 * The results already on screen still answer the words in the box. The message
 * says to try again, and only this button asks for the next page.
 */
test("a failed next page keeps the results before it and can be asked for again", async ({ page }) => {
  let online = false;
  await page.route(SEARCH_CALLS, async (route) => {
    const next = new URL(route.request().url()).searchParams.has("cursor");
    if (next && !online) return route.abort();
    const response = await route.fetch();
    const json = await response.json();
    json.data.nextCursor = next ? null : "next-page";
    return route.fulfill({ response, json });
  });
  await buka(page, "/cari/?q=paspor");
  const results = page.locator("[data-cari-hasil] > *");
  const more = page.locator("[data-cari-lanjut]");
  await expect(results).toHaveCount(2);

  await more.click();
  await expect(page.locator("[data-cari-status]")).toHaveText(SEARCH_FAILED);
  await expect(results).toHaveCount(2);
  await expect(more).toBeVisible();

  online = true;
  await more.click();
  await expect(results).toHaveCount(4);
  await expect(more).toBeHidden();
});

/**
 * The answer before stays on screen while a new search runs. "Load more" asks
 * for more of the NEW words by then, and adds them under the old results.
 */
test("the answer before cannot grow while a new search is running", async ({ page }) => {
  await page.route(SEARCH_CALLS, async (route) => {
    if (new URL(route.request().url()).searchParams.get("q") !== "paspor") return; // Never answered.
    const response = await route.fetch();
    const json = await response.json();
    json.data.nextCursor = "next-page";
    return route.fulfill({ response, json });
  });
  await buka(page, "/cari/?q=paspor");
  const more = page.locator("[data-cari-lanjut]");
  await expect(more).toBeVisible();

  await page.locator("[data-cari-input]").fill("akta");
  await page.locator(".cari-tombol").click();
  await expect(page.locator("[data-cari-status]")).toHaveText("Mencari…");
  await expect(more).toBeHidden();
});

/** On a slow connection an answer can come after the reader has cleared the box. */
test("an answer that comes after the box was emptied stays off the page", async ({ page }) => {
  await buka(page, "/cari/");
  let release = () => {};
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(SEARCH_CALLS, async (route) => {
    await held;
    await route.continue();
  });

  const words = page.locator("[data-cari-input]");
  const search = page.locator(".cari-tombol");
  const status = page.locator("[data-cari-status]");
  await words.fill("paspor");
  await search.click();
  await expect(status).toHaveText("Mencari…");
  await words.fill("");
  await search.click();
  await expect(status).toHaveText("Ketik kata kunci untuk mulai mencari.");

  const answer = page.waitForResponse(SEARCH_CALLS);
  release();
  await (await answer).finished();
  // The state under test: the page has had its turn to read the late answer.
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 100)));

  await expect(status).toHaveText("Ketik kata kunci untuk mulai mencari.");
  await expect(page.locator("[data-cari-hasil] > *")).toHaveCount(0);
  await expect(page.locator("[data-cari-facet] > *")).toHaveCount(0);
});

/**
 * `awcms` names a content type with a machine word, and a module added there
 * later brings a word this site has no label for. Such a value is left out, and
 * a group of only such values was a title with nothing under it.
 */
test("a filter group with nothing to choose from is not shown", async ({ page }) => {
  await page.route(SEARCH_CALLS, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.data.facets.resourceTypes = [{ value: "a_type_without_a_label", count: 2 }];
    return route.fulfill({ response, json });
  });
  await buka(page, "/cari/?q=paspor");

  // The state under test: the group beside it, whose value has a label, is there.
  await expect(page.locator("[data-cari-facet] h2")).toHaveText(["Kanal"]);
});

/**
 * The masthead sticks to the top of a wide screen, and whatever the browser
 * scrolls to the very top lands under it. WCAG 2.4.11 asks that a control with
 * keyboard focus is never entirely hidden. axe has no rule for that: it reads a
 * page at rest, and this only happens while somebody moves through one.
 *
 * On a phone, and in a window as short as a page zoomed in, the masthead
 * scrolls away instead: it would take too much of the screen.
 */
const WIDE = { width: 1280, height: 720 };
const PHONE = { width: 320, height: 568 };
const SHORT = { width: 1280, height: 400 };

/** Without smooth scrolling, which would have a case measure a moving page. */
async function openStill(page, path, viewport) {
  await page.setViewportSize(viewport);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await buka(page, path);
}

/** Moves the focus once. Returns null when it has left the page. */
async function moveFocus(page, key) {
  await page.keyboard.press(key);
  return page.evaluate(() => {
    const control = document.activeElement;
    if (!control || control === document.body) return null;

    const box = control.getBoundingClientRect();
    let seen = false;
    for (let column = 0; column <= 8 && !seen; column++) {
      for (let row = 0; row <= 4 && !seen; row++) {
        const x = box.left + 1 + ((box.width - 2) * column) / 8;
        const y = box.top + 1 + ((box.height - 2) * row) / 4;
        const top = document.elementFromPoint(x, y);
        seen = Boolean(top) && (control.contains(top) || top.contains(control));
      }
    }

    const name = control.getAttribute("aria-label") ?? control.textContent ?? "";
    return { seen, name: name.trim().replace(/\s+/g, " ").slice(0, 40) };
  });
}

/** Follows a link into the page and expects its heading in sight, below the masthead. */
async function followLink(page, hash) {
  await page.locator(`a[href="${hash}"]`).first().focus();
  await page.keyboard.press("Enter");

  // The state under test: the browser has followed the link.
  await page.waitForFunction(() => window.scrollY > 0);

  const heading = await page.locator(hash).locator("h1, h2").first().boundingBox();
  const masthead = await page.locator(".header-wrapper").boundingBox();
  const covered = Math.max(0, (masthead?.y ?? 0) + (masthead?.height ?? 0));
  // A browser scrolls by whole pixels, so a fraction of one can stay over the edge.
  expect(Math.ceil(heading?.y)).toBeGreaterThanOrEqual(covered);
}

for (const [screen, viewport] of [
  ["wide screen", WIDE],
  ["phone", PHONE]
]) {
  for (const path of ["/", "/panduan/paspor/", "/cari/?q=paspor", "/sitemap/"]) {
    test(`keyboard focus is never entirely hidden, ${screen}, ${path}`, async ({ page }) => {
      await openStill(page, path, viewport);

      for (const key of ["Tab", "Shift+Tab"]) {
        const hidden = [];
        let stops = 0;
        for (let focus = await moveFocus(page, key); focus && stops < 200; focus = await moveFocus(page, key)) {
          stops += 1;
          if (!focus.seen) hidden.push(focus.name);
        }

        // The state under test: the focus went through the whole page.
        expect(stops, `${key} must reach the controls of the page`).toBeGreaterThan(15);
        expect(hidden, `hidden while moving with ${key}`).toEqual([]);
      }
    });
  }

  for (const hash of ["#main-content", "#kanal-layanan", "#sorotan"]) {
    test(`a link into the page shows the heading it leads to, ${screen}, ${hash}`, async ({ page }) => {
      await openStill(page, "/", viewport);
      await followLink(page, hash);
    });
  }
}

test("a long site name makes the masthead taller and still covers no heading", async ({ page }) => {
  await openStill(page, "/", { width: 768, height: 1024 });
  const height = async () => (await page.locator(".header-wrapper").boundingBox())?.height ?? 0;
  const oneRow = await height();

  await page.locator(".brand-name").evaluate((name) => {
    name.textContent = "Portal Informasi Layanan Publik Kabupaten Contoh Sejahtera Raya";
  });
  // The state under test: the name takes two lines, and the section bar a row of its own.
  expect(await height()).toBeGreaterThan(oneRow * 1.5);

  await followLink(page, "#kanal-layanan");
});

const scrollToEnd = (page) => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

test("on a wide screen the masthead stays and the announcement scrolls away", async ({ page }) => {
  await openStill(page, "/panduan/paspor/", WIDE);
  const announcement = page.locator(".widget-judul").first();

  // The state under test: this site has an announcement, on screen at first.
  await expect(announcement).toBeInViewport();

  await scrollToEnd(page);
  await expect(page.locator(".header-wrapper")).toBeInViewport({ ratio: 1 });
  await expect(announcement).not.toBeInViewport();
});

for (const [screen, viewport] of [
  ["phone", PHONE],
  ["short window", SHORT]
]) {
  test(`the masthead scrolls away with the page, ${screen}`, async ({ page }) => {
    await openStill(page, "/panduan/paspor/", viewport);
    const masthead = page.locator(".header-wrapper");
    await expect(masthead).toBeInViewport();

    await scrollToEnd(page);
    await expect(masthead).not.toBeInViewport();
  });
}

const TOKEN_PAGES = ["/newsletter/confirm/", "/newsletter/unsubscribe/"];

/** "Button" in the default locale of the site this gate builds. */
const BUTTON_WORD = /tombol/i;

/**
 * The site is static, so no `<button>` on it can do anything without
 * JavaScript. One that is still on screen then is a control that stays silent
 * when clicked, which `AGENTS.md` §Interface forbids.
 */
test.describe("JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  for (const path of ["/", "/panduan/paspor/", "/cari/", "/newsletter/confirm/"]) {
    test(`no button is on screen, ${path}`, async ({ page }) => {
      await page.goto(path);
      const labels = await page
        .locator("button:visible")
        .evaluateAll((all) => all.map((b) => b.getAttribute("aria-label") ?? b.textContent?.trim()));
      expect(labels).toEqual([]);
    });
  }

  // axe cannot run here, and with JavaScript on the note does not exist. It
  // stands on the background of the text above it, whose contrast axe reads.
  test("the note under the newsletter is as readable as the text above it", async ({ page }) => {
    await page.goto("/");
    const [note, text] = await page.evaluate(() =>
      [".buletin-catatan", ".buletin-teks"].map((selector) => getComputedStyle(document.querySelector(selector)).color)
    );
    expect(note).toBe(text);
  });

  // The theme button is gone here, so the device decides. The page turned dark
  // on a dark device, and its note boxes stayed light.
  for (const kind of ["disclaimer-box", "warning-box"]) {
    test(`a dark device gets the dark ${kind}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto("/");

      // No page of the template has a warning box, so the note takes its class.
      const [onDevice, inDarkTheme] = await page.locator(".disclaimer-box").evaluate((box, kind) => {
        const colors = () => {
          const { backgroundColor, borderLeftColor, color } = getComputedStyle(box);
          return { backgroundColor, borderLeftColor, color };
        };
        box.className = kind;
        const onDevice = colors();
        document.documentElement.setAttribute("data-theme", "dark");
        return [onDevice, colors()];
      }, kind);
      expect(onDevice).toEqual(inDarkTheme);
    });
  }

  // The black of X is as good as invisible on a dark page.
  test("a dark device gets the light X button under the pointer", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/panduan/paspor/");
    const button = page.locator(".share-x");
    await button.hover();

    const [onDevice, inDarkTheme] = await button.evaluate(async (link) => {
      const colors = async () => {
        await Promise.all(link.getAnimations().map((animation) => animation.finished));
        const { backgroundColor, borderColor, color } = getComputedStyle(link);
        return { backgroundColor, borderColor, color };
      };
      const onDevice = await colors();
      document.documentElement.setAttribute("data-theme", "dark");
      return [onDevice, await colors()];
    });
    expect(onDevice).toEqual(inDarkTheme);
  });

  // Both pages are one component. Its note once said "subscribing" on the page
  // a reader opens to stop the newsletter.
  for (const [path, note] of [
    [
      "/newsletter/confirm/",
      "Berlangganan membutuhkan JavaScript, karena halaman ini statis dan pendaftarannya dikirim langsung dari peramban Anda."
    ],
    [
      "/newsletter/unsubscribe/",
      "Berhenti berlangganan membutuhkan JavaScript, karena halaman ini statis dan permintaannya dikirim langsung dari peramban Anda."
    ]
  ]) {
    test(`the note says what this page needs JavaScript for, ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator(".token-catatan")).toHaveText(note);
    });
  }

  for (const [path, sitemap] of [
    ["/cari/", "/sitemap/"],
    ["/en/cari/", "/en/sitemap/"]
  ]) {
    test(`the search page leads to every article, ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator(".cari-noscript a")).toHaveAttribute("href", sitemap);
    });
  }

  // The lead once said "press the button below" on a page whose button is
  // hidden here.
  for (const path of TOKEN_PAGES) {
    test(`the page names no button while none is on screen, ${path}`, async ({ page }) => {
      await page.goto(path);
      const section = page.locator(".token-buletin");
      await expect(section.locator("button:visible")).toHaveCount(0);
      await expect(section).not.toContainText(BUTTON_WORD, { useInnerText: true });
    });
  }
});

/** The language a screen reader uses for each of these texts, wherever the page shows it. */
const languagesOf = (page, texts) =>
  page.evaluate((wanted) => {
    const found = new Map(wanted.map((text) => [text, new Set()]));
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const { data, parentElement } = walker.currentNode;
      found.get(data.trim())?.add(parentElement.closest("[lang]").lang);
    }
    return Object.fromEntries([...found].map(([text, languages]) => [text, [...languages].join()]));
  }, texts);

const inLanguage = (texts, language) => Object.fromEntries(texts.map((text) => [text, language]));

/**
 * An article without a translation is Indonesian text on an English page. It has
 * to say so in the markup, or a screen reader reads it aloud with English sounds
 * (WCAG 3.1.2). axe cannot tell: it never reads what language a text is in.
 */
for (const [path, texts] of [
  [
    "/en/panduan/libur-loket/",
    [
      "Libur loket",
      "Hari loket tutup.",
      "1-3 hari kerja",
      "Pengantar proses.",
      "KTP asli",
      "Siapkan berkas",
      "Biaya administrasi",
      "Rp 10.000",
      "Peraturan daerah",
      "Undang-Undang Contoh Nomor 1 Tahun 2020",
      "Apakah ada biaya?",
      "Biaya administrasi tidak dipungut."
    ]
  ],
  ["/en/panduan/paspor/", ["Libur loket"]],
  ["/en/panduan/halaman/2/", ["Libur loket", "Hari loket tutup."]],
  ["/en/tag/gratis/halaman/3/", ["Libur loket", "Hari loket tutup."]],
  ["/en/", ["Libur loket"]],
  ["/en/sitemap/", ["Libur loket"]]
]) {
  test(`text without a translation names its language, ${path}`, async ({ page }) => {
    await buka(page, path);
    expect(await languagesOf(page, texts)).toEqual(inLanguage(texts, "id-ID"));
  });
}

test("the labels around an untranslated article stay in the language of the page", async ({ page }) => {
  await buka(page, "/en/panduan/libur-loket/");
  const labels = ["Not translated yet.", "Requirements and documents", "Steps", "Costs", "Frequently asked questions"];
  expect(await languagesOf(page, labels)).toEqual(inLanguage(labels, "en-US"));

  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const nodes = blocks.map((block) => JSON.parse(block)).flatMap((block) => block["@graph"] ?? block);
  expect(nodes.find((node) => node.headline === "Libur loket")?.inLanguage).toBe("id-ID");
});

/**
 * What a reader gets after pressing the button. The stand-in answers GET only,
 * so the answers are given here, in the shape `awcms` sends. It puts no CORS
 * header on its 400 and 429, so on a site with its own domain those two arrive
 * as the last case; a site that shares the origin of `awcms` shows all four.
 */
for (const path of TOKEN_PAGES) {
  for (const [outcome, answer, buttonStays] of [
    ["accepted", { json: { success: true, data: { message: "Neutral." }, meta: {} } }, false],
    ["a mangled link", { status: 400, json: { success: false } }, true],
    ["too many tries", { status: 429, json: { success: false } }, true],
    ["no answer", null, true]
  ]) {
    test(`the page says how the request ended, ${outcome}, ${path}`, async ({ page }) => {
      await page.route("**/api/v1/newsletter/*", (route) => (answer ? route.fulfill(answer) : route.abort()));
      await buka(page, `${path}?token=abc`);
      const button = page.locator("[data-token-tombol]");
      const status = page.locator("[data-token-status]");
      await button.click();

      // The state under test: an answer, not the "sending" before it.
      await expect(status).not.toHaveText("Mengirim…");
      await expect(status).not.toBeEmpty();
      // `awcms` words its answer in English only; the page has its own words.
      await expect(status).not.toHaveText("Neutral.");
      await expect(button).toBeVisible({ visible: buttonStays });
      await periksa(page);
    });
  }
}

for (const [path, sentence] of [
  ["/", "Bila alamat itu bisa didaftarkan, surel konfirmasi sedang dikirim."],
  ["/en/", "If that address can be subscribed, a confirmation email is on its way."]
]) {
  test(`the newsletter form answers in the language of the page, ${path}`, async ({ page }) => {
    await page.route("**/api/v1/newsletter/subscribe", (route) =>
      route.fulfill({ json: { success: true, data: { message: "Neutral." }, meta: {} } })
    );
    await buka(page, path);
    const form = page.locator("[data-buletin]");
    await form.locator("[data-buletin-input]").fill("reader@example.com");
    await form.locator("[data-buletin-tombol]").click();
    await expect(form.locator("[data-buletin-status]")).toHaveText(sentence);

    // The answer is empty until here, and axe reads no text that is not there.
    await periksa(page);
  });
}

/**
 * The same lead is wrong with JavaScript on too, when the link arrives without
 * its token: the script says so and keeps the button hidden.
 */
for (const path of TOKEN_PAGES) {
  test(`a link without its token names no button, ${path}`, async ({ page }) => {
    await buka(page, path);
    const section = page.locator(".token-buletin");

    // The state under test: the script has run, said why, and shown no button.
    await expect(section.locator("[data-token-status]")).not.toBeEmpty();
    await expect(section.locator("button:visible")).toHaveCount(0);

    await expect(section).not.toContainText(BUTTON_WORD, { useInnerText: true });
  });
}

/**
 * What one look at every page showed and no gate had seen: a button in the font
 * of the browser, an icon squeezed by the text beside it, a list whose markers
 * hang outside the text, extra space above the title of a box. A phone has the
 * least room for all of them, and two widths do not break a row in the same place.
 */
const outOfPlace = (page) =>
  page.evaluate(() => {
    const shown = (selector) => [...document.querySelectorAll(selector)].filter((element) => element.checkVisibility());
    const say = (fault, elements) =>
      elements.map((element) => `${fault}: ${element.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}`);
    const style = (element) => getComputedStyle(element);

    return [
      ...say(
        "another font",
        shown("button, input").filter((control) => style(control).fontFamily !== style(document.body).fontFamily)
      ),
      ...say(
        "squeezed icon",
        shown("svg[width]")
          .filter((icon) => icon.getBoundingClientRect().width < Number(icon.getAttribute("width")) - 0.5)
          .map((icon) => icon.parentElement)
      ),
      ...say(
        "markers outside the text",
        shown("ul, ol").filter(
          (list) => style(list).listStyleType !== "none" && parseFloat(style(list).paddingInlineStart) < 16
        )
      ),
      ...say(
        "extra space above",
        shown(".panel > :first-child").filter((first) => parseFloat(style(first).marginTop) > 0)
      )
    ];
  });

for (const [name, path] of HALAMAN) {
  test(`everything is in its place on a phone, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await buka(page, path);
    expect(await outOfPlace(page)).toEqual([]);
    await page.setViewportSize({ width: 375, height: 800 });
    expect(await outOfPlace(page)).toEqual([]);
  });
}

for (const path of ["/panduan/", "/sitemap/"]) {
  test(`the breadcrumb stands clear of what follows it, ${path}`, async ({ page }) => {
    await buka(page, path);
    const gap = await page.locator("nav:has(> .remah-daftar)").evaluate((breadcrumb) => {
      let next = breadcrumb.nextElementSibling;
      while (!next.checkVisibility()) next = next.nextElementSibling;
      return next.getBoundingClientRect().top - breadcrumb.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(8);
  });
}

// One section index and one archive: each has its own copy of the page links.
for (const path of ["/panduan/", "/kategori/dokumen/"]) {
  test(`previous and next stand on one row on a phone, ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await buka(page, path);
    const [previous, next] = await page
      .locator(".paginasi-tautan")
      .evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().top)));
    expect(next).toBe(previous);
  });
}

/** How many lines each of these texts takes. */
const linesOf = (texts) =>
  texts.evaluateAll((elements) =>
    elements.map((element) => {
      const words = document.createRange();
      words.selectNodeContents(element);
      return words.getClientRects().length;
    })
  );

test("a share button keeps its name on one line on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await buka(page, "/panduan/paspor/");
  expect(await linesOf(page.locator(".share-btn span"))).toEqual([1, 1, 1, 1, 1]);
});

test("the figures on the home page have their labels on one row", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await buka(page, "/");
  const rows = await page
    .locator(".statistik-label")
    .evaluateAll((labels) => labels.map((label) => Math.round(label.getBoundingClientRect().top)));
  expect(rows).toEqual(Array(3).fill(rows[0]));
});

for (const width of [1024, 1440]) {
  test(`a promise on the home page banner starts where its row starts, ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await buka(page, "/");
    const indents = await page.locator(".hero-jaminan li").evaluateAll((items) =>
      items.map((item) => {
        const words = document.createRange();
        words.selectNodeContents(item);
        return Math.round(words.getBoundingClientRect().left - item.getBoundingClientRect().left);
      })
    );
    expect(indents).toEqual([0, 0, 0]);
  });
}

test.describe("an article on a narrow phone", () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await buka(page, "/panduan/paspor/");
  });

  // Filed under the last heading of the text, "Costs" would read as a part of
  // whatever that heading was about.
  test("the parts after the text are not filed under its last heading", async ({ page }) => {
    for (const name of [
      "Syarat dan dokumen",
      "Langkah-langkah",
      "Rincian biaya",
      "Pertanyaan yang sering diajukan",
      "Lainnya di seksi ini"
    ]) {
      await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
    }
  });

  test("a quotation does not look like one more paragraph", async ({ page }) => {
    const [quotation, paragraph] = await page.evaluate(() =>
      [".content-body blockquote p", ".content-body > p"].map(
        (selector) => document.querySelector(selector).getBoundingClientRect().left
      )
    );
    expect(quotation).toBeGreaterThan(paragraph);
  });

  test("an amount of money stays on one line", async ({ page }) => {
    expect(await linesOf(page.locator(".sel-nominal"))).toEqual([1, 1]);
  });

  // Cut off at the edge of the table, "Rp 1.250.000" reads "Rp 1.250".
  test("an amount of money is in view before anyone scrolls the table", async ({ page }) => {
    const cutOff = await page.locator(".sel-nominal").evaluateAll((cells) =>
      cells
        .filter((cell) => {
          const amount = document.createRange();
          amount.selectNodeContents(cell);
          return amount.getBoundingClientRect().right > cell.closest("[role=region]").getBoundingClientRect().right;
        })
        .map((cell) => cell.textContent)
    );
    expect(cutOff).toEqual([]);
  });

  // A site names its own kinds of fee. Only two of them have a colour.
  test("every kind of fee has a badge with an edge", async ({ page }) => {
    const bare = await page.locator(".data-table .badge").evaluateAll((badges) =>
      badges
        .filter((badge) => {
          const { backgroundColor, borderTopWidth } = getComputedStyle(badge);
          return backgroundColor === "rgba(0, 0, 0, 0)" && parseFloat(borderTopWidth) === 0;
        })
        .map((badge) => badge.textContent.trim())
    );
    expect(bare).toEqual([]);
  });

  test("a question keeps its distance from the sign beside it", async ({ page }) => {
    const gaps = await page.locator(".accordion-header").evaluateAll((headers) =>
      headers.map(({ children: [question, sign] }) => {
        const words = document.createRange();
        words.selectNodeContents(question);
        return sign.getBoundingClientRect().left - words.getBoundingClientRect().right;
      })
    );
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(8);
  });
});

/**
 * A reader comes here from an email to press one button. The address of the page
 * is personal, so there is nothing to share.
 */
for (const path of TOKEN_PAGES) {
  test(`a personal link offers one clear button and nothing to share, ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await buka(page, `${path}?token=abc`);
    const button = page.locator("[data-token-tombol]");
    await expect(button).toBeVisible();
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await expect(page.locator(".share-box")).toHaveCount(0);

    // The same column as on every other page: not one container inside another.
    const [title, siteName] = await page.evaluate(() =>
      ["main h1", ".brand-logo"].map((selector) => document.querySelector(selector).getBoundingClientRect().left)
    );
    expect(title).toBe(siteName);
  });
}

/** One page answers every missing address, so it cannot know the language of the reader. */
test("the page for a missing address speaks every language of the site", async ({ page }) => {
  await buka(page, NOT_FOUND);
  expect(await languagesOf(page, ["Halaman tidak ditemukan", "Page not found"])).toEqual({
    "Halaman tidak ditemukan": "id-ID",
    "Page not found": "en-US"
  });
  await expect(page.locator('main a[href="/en/"]')).toBeVisible();
});

/**
 * Module scripts arrive after the first paint. A button that only appears once
 * its script has run makes the share box grow a row while the reader is
 * looking at it, and pushes everything below it down.
 */
test("the share box keeps its height when its script arrives late", async ({ page }) => {
  let release = () => {};
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/_astro/*.js", async (route) => {
    await held;
    await route.continue();
  });

  // 375 px: the share list is a grid there, so one more button is one more row.
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/informasi/", { waitUntil: "commit" });
  await page.waitForFunction(() => document.readyState !== "loading");
  await page.evaluate(() => document.fonts.ready);

  const box = page.locator(".share-box");
  const before = Math.round((await box.boundingBox())?.height ?? 0);
  expect(before).toBeGreaterThan(0);

  release();
  await page.waitForLoadState("load");
  await expect(page.locator("[data-share-copy]")).toBeVisible();
  expect(Math.round((await box.boundingBox())?.height ?? 0)).toBe(before);
});

/**
 * The theme button is on screen from the first paint, and module scripts hold
 * `DOMContentLoaded` back until they have loaded. A click handler attached at
 * that event leaves the button silent for as long as the connection is slow.
 */
test("the theme button answers a click while module scripts are still loading", async ({ page }) => {
  let release = () => {};
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/_astro/*.js", async (route) => {
    await held;
    await route.continue();
  });

  await page.addInitScript(() => {
    window.__domContentLoaded = false;
    document.addEventListener("DOMContentLoaded", () => {
      window.__domContentLoaded = true;
    });
    try {
      localStorage.setItem("theme", "light");
    } catch {
      /* storage blocked: the attribute assertion below will say so */
    }
  });

  await page.goto("/panduan/paspor/", { waitUntil: "commit" });
  await page.waitForFunction(() => document.readyState !== "loading");

  const html = page.locator("html");
  const button = page.locator("[data-theme-toggle]");
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(button).toBeVisible();

  // The state under test: the document is parsed and its scripts are not in yet.
  expect(await page.evaluate(() => window.__domContentLoaded)).toBe(false);

  await button.click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  // Once everything has loaded, one click is still one change.
  release();
  await page.waitForLoadState("load");
  expect(await page.evaluate(() => window.__domContentLoaded)).toBe(true);
  await button.click();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("JavaScript on, the theme and copy-link buttons are on screen", async ({ page }) => {
  await buka(page, "/panduan/paspor/", { tema: "light" });
  await expect(page.locator("[data-share-copy]")).toBeVisible();

  await page.locator("[data-theme-toggle]").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
