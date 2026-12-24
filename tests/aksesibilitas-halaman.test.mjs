/**
 * Gate for the pre-existing public-page accessibility defects axe found
 * (issue #179, WCAG 2.2 AA). Static by design: the contrast of the real tokens
 * in `src/styles/global.css`, and the markup that carried each defect. The pages
 * themselves are tested in a browser by `e2e/a11y.axe.mjs` (ADR-0056). The last
 * two groups check how CI runs that gate, and what it runs on the build it leaves.
 */
import { describe, expect, spyOn, test } from "bun:test";
import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";

import browserTests from "../e2e/playwright.config.mjs";
import { hasBuild } from "./build-output.mjs";

const read = (path) => readFileSync(path, "utf8");
const css = read("src/styles/global.css");
const home = read("src/components/views/Home.astro");
const layout = read("src/layouts/BaseLayout.astro");
const buletin = read("src/components/FormBuletin.astro");
const lang = read("src/components/LangSwitcher.astro");

/** Token value declared inside the first block opened by `selector`. */
function token(selector, name) {
  const start = css.indexOf(`${selector} {`);
  expect(start).not.toBe(-1);
  const block = css.slice(start, css.indexOf("}", start));
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  expect(match).not.toBeNull();
  return match[1];
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The rule body of `.selector { ... }` inside a component or stylesheet. */
function rule(source, selector) {
  const start = source.indexOf(`${selector} {`);
  expect(start).not.toBe(-1);
  return source.slice(start, source.indexOf("}", start));
}

const themes = [
  [":root", "light"],
  ['[data-theme="dark"]', "dark"]
];

describe("1.4.3 contrast of the text colours these rules actually use", () => {
  test("`.seksi-tautan` uses --accent-hover, not --accent-primary", () => {
    expect(rule(home, ".seksi-tautan")).toContain("color: var(--accent-hover)");
  });

  test("no rule draws text in --accent-primary, in any stylesheet or component", () => {
    // That colour is 3.57 to 4.10:1 on the light surfaces. The browser gate
    // cannot see all of it: axe leaves text under a sheen undecided, and most
    // hover states are never opened. So this reads the rules themselves.
    const offenders = [];
    for (const path of new Bun.Glob("src/**/*.{css,astro}").scanSync(".")) {
      for (const [index, line] of read(path).split("\n").entries()) {
        if (/(^|[\s;{])color:\s*var\(--accent-primary\)/.test(line)) offenders.push(`${path}:${index + 1}`);
      }
    }
    expect(offenders.sort()).toEqual([]);
  });

  test("`.prinsip-nomor` uses --accent-hover on --accent-subtle", () => {
    const body = rule(home, ".prinsip-nomor");
    expect(body).toContain("background: var(--accent-subtle)");
    expect(body).toContain("color: var(--accent-hover)");
  });

  test("text in the panel on the home page banner reaches 4.5:1 wherever it lands", () => {
    // The panel stands on a gradient with a glow over it. The width of the
    // window, the number of articles and the length of a section name decide
    // where a line lands, so this takes the lightest ground it can ever get.
    const channels = (color) =>
      color.startsWith("#")
        ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
        : color.match(/[\d.]+/g).map(Number);
    const over = (layer, ground) => {
      const [r, g, b, alpha] = channels(layer);
      const mixed = channels(ground).map((c, i) => Math.round([r, g, b][i] * alpha + c * (1 - alpha)));
      return `#${mixed.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    };
    const colors = (selector) => rule(home, selector).match(/#[0-9a-f]{6}|rgba\([^)]+\)/g);

    const [glow] = colors(".hero-banner-grid::after");
    const [panel] = colors(".hero-panel");
    const [inUse] = colors(".panel-terbaru-daftar a:focus-visible");
    const tooLow = [];
    for (const stop of colors(".hero-banner-grid")) {
      const atRest = over(panel, over(glow, stop));
      for (const [text, ground] of [
        ["--gelap-teks-redup", over(inUse, atRest)],
        ["--gelap-emerald", over(inUse, atRest)],
        ["--gelap-aksen", atRest]
      ]) {
        const ratio = contrast(token(":root", text), ground);
        if (ratio < 4.5) tooLow.push(`${text} on ${ground}: ${ratio.toFixed(2)}`);
      }
    }
    expect(tooLow).toEqual([]);
  });

  for (const [selector, name] of themes) {
    test(`${name}: --accent-hover reaches 4.5:1 on every surface it is drawn on`, () => {
      const text = token(selector, "--accent-hover");
      for (const surface of ["--bg-primary", "--accent-subtle"]) {
        const ratio = contrast(text, token(selector, surface));
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

describe("name of `.cari-tautan` (4.1.2 / 2.4.4)", () => {
  test("the narrow-screen rule hides the label visually, never with display:none", () => {
    const narrow = css.slice(css.indexOf("@media (max-width: 480px)"));
    const body = rule(narrow, ".cari-tautan span");
    expect(body).not.toMatch(/display:\s*none/);
    expect(body).toContain("clip-path");
  });
});

describe("2.5.3 label in name on the language <summary>", () => {
  test("the aria-label contains the visible ISO code", () => {
    const summary = lang.match(/<summary class[\s\S]*?>/)[0];
    expect(summary).toContain("localeMeta[locale].iso.toUpperCase()");
    expect(summary).toMatch(/aria-label=\{`\$\{t\(locale, 'lang\.switch\.label'\)\}: /);
  });
});

describe("heading order of the footer (1.3.1)", () => {
  test("footer column titles are <h2>, never <h4> under a missing <h3>", () => {
    for (const source of [layout, buletin]) {
      expect(source).not.toMatch(/<h4 class="footer-judul/);
      expect(source).toMatch(/<h2 class="footer-judul/);
    }
  });

  test("`.footer-judul` cancels the global h2 top margin", () => {
    expect(rule(layout, ".footer-judul")).toContain("margin-top: 0");
  });
});

describe("1.1.1 no emoji as an icon", () => {
  test("a screen reader reads the name of an emoji aloud before the label it decorates", () => {
    const emoji = /\p{Emoji_Presentation}|\uFE0F/u;
    const found = [...new Bun.Glob("src/{components,layouts}/**/*.astro").scanSync()].flatMap((path) =>
      read(path)
        .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "")
        .split("\n")
        .flatMap((line) => (emoji.test(line) ? [`${path}: ${line.trim().slice(0, 60)}`] : []))
    );
    expect(found).toEqual([]);
  });
});

describe("3.1.2 an article without a translation names its language", () => {
  test("every element that prints an article's title or summary can carry `lang`", () => {
    const printed = /<\w+([^<>]*)>\{[\w.]*\bdata\.(?:title|description)\}/g;
    const elements = [...new Bun.Glob("src/{components,layouts}/**/*.astro").scanSync()].flatMap((path) =>
      [...read(path).matchAll(printed)].map(([element, attributes]) => ({ place: `${path}: ${element}`, attributes }))
    );

    // Without any element this would pass and check nothing.
    expect(elements.length).toBeGreaterThan(5);
    expect(elements.filter(({ attributes }) => !attributes.includes("lang={")).map(({ place }) => place)).toEqual([]);
  });
});

const { steps } = Bun.YAML.parse(read(".github/workflows/ci.yml")).jobs.check;
const gate = steps.findIndex((step) => step.run === "bun run test:a11y");

/**
 * The recording is what explains a browser test that fails only in CI. Until
 * 24 December 2026 CI never kept one: its folder starts with a dot, the upload
 * action skips hidden files unless told not to, and `ignore` kept that quiet.
 */
describe("CI keeps the recording of a failed browser test (ADR-0056)", () => {
  const upload = steps
    .slice(gate + 1)
    .find((step) => step.uses?.startsWith("actions/upload-artifact@"));

  test("the upload follows the browser tests, and runs when they fail", () => {
    expect(gate).not.toBe(-1);
    expect(steps[gate].id).toBeString();
    expect(upload?.if).toBe(`failure() && steps.${steps[gate].id}.outcome == 'failure'`);
  });

  test("it takes the folder Playwright writes to, although that is hidden", () => {
    const folder = relative(".", resolve("e2e", browserTests.outputDir));

    expect(browserTests.use.trace).toBe("retain-on-failure");
    expect(upload?.with.path).toBe(folder);
    expect(folder).toStartWith(".");
    expect(upload?.with["include-hidden-files"]).toBe(true);
  });

  test("a missing recording is reported, not ignored", () => {
    expect(upload?.with["if-no-files-found"]).toBe("warn");
  });
});

describe("CI runs the tests that read a build (ADR-0056)", () => {
  test("they run after the browser tests, which build the site", () => {
    const again = steps.slice(gate + 1).find((step) => step.run === "bun test");

    expect(gate).not.toBe(-1);
    expect(again).toBeDefined();
    expect(again.if).toBeUndefined();
    expect(again["continue-on-error"]).toBeUndefined();
    expect(again.env).toEqual({ REQUIRE_BUILD: "1" });
  });

  test("without a build they skip themselves and say so, and there they fail", () => {
    const missing = "dist/no-such-build";
    const log = spyOn(console, "log").mockImplementation(() => {});

    try {
      expect(hasBuild(missing, {})).toBe(false);
      expect(log.mock.calls.flat().join("\n")).toContain(missing);
      expect(() => hasBuild(missing, { REQUIRE_BUILD: "1" })).toThrow(missing);
    } finally {
      log.mockRestore();
    }
  });

  test("every test that can skip itself asks hasBuild", () => {
    const skipping = [...new Bun.Glob("*.test.mjs").scanSync("tests")].filter((name) =>
      /^\s*(describe|test)\.skipIf\(/m.test(read(`tests/${name}`))
    );

    expect(skipping).not.toEqual([]);
    expect(skipping.filter((name) => !read(`tests/${name}`).includes("= hasBuild("))).toEqual([]);
  });
});
