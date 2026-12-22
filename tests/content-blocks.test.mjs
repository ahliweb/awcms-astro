/**
 * The block renderer is the one place where content authored by someone else,
 * in another repo, becomes HTML on this site. Two things can go wrong there and
 * neither raises an error:
 *
 *   1. **Drift.** The vocabulary is defined in awcms and re-implemented here.
 *      When they disagree, a block renders wrongly or not at all — and the
 *      build is green either way. This file already shipped with three such
 *      disagreements (see `content-blocks.ts`'s header); these tests exist
 *      because reviewing the code did not catch them.
 *   2. **Injection.** Every guarantee this renderer makes rests on the claim
 *      that nothing reaches the output except through `escapeHtml` and a fixed
 *      tag. That claim needs adversarial input, not sunny-day input.
 *
 * Run with `bun test`.
 */
import { test, describe } from "bun:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  AWCMS_BLOCK_TYPES,
  escapeHtml,
  renderContentBlocks
} from "../src/lib/content-blocks.ts";

function render(...blocks) {
  return renderContentBlocks({ blocks });
}

/**
 * What an injected script tag may look like in the OUTPUT — not what the test
 * payload was written as.
 *
 * The three assertions below used to be `/<script>/`, and that is narrower than
 * the claim they are making. A negative assertion is only as strong as the
 * widest thing it refuses: `<SCRIPT>`, `< script`, `<script src=…>` and
 * `<script\n>` are all a script tag to a browser and none of them matched.
 * The tests passed because the renderer really does escape everything — so the
 * gap was invisible, and would have stayed invisible on exactly the day the
 * renderer stopped escaping something.
 *
 * `<` then optional whitespace then `script` covers every spelling a parser
 * accepts, and refuses to depend on the closing bracket at all. Flagged by
 * CodeQL as `js/bad-tag-filter`.
 */
const TAG_SKRIP = /<\s*\/?\s*script/i;

describe("vocabulary", () => {
  test("matches awcms's ContentBlock union exactly", () => {
    // Pinned to awcms's `blog-content/domain/content-block-rendering.ts`. If
    // awcms adds a type, this fails and someone teaches the renderer about it —
    // rather than the type quietly rendering as a placeholder on a live site.
    assert.deepEqual([...AWCMS_BLOCK_TYPES].sort(), [
      "gallery",
      "heading",
      "list",
      "paragraph",
      "quote",
      "video_news"
    ]);
  });

  test("every declared type renders something non-empty", () => {
    // The bug this catches is the one that shipped: `gallery` and `video_news`
    // fell through to the paragraph branch, which returns "" for a block with
    // no `text` field — so the two block types carrying media were the two that
    // disappeared. A type in the vocabulary that renders nothing is a hole.
    const samples = {
      paragraph: { type: "paragraph", text: "Halo" },
      heading: { type: "heading", level: 2, text: "Judul" },
      list: { type: "list", items: ["satu"] },
      quote: { type: "quote", text: "Kutipan" },
      gallery: { type: "gallery", items: [{ url: "https://x.test/a.jpg" }] },
      video_news: {
        type: "video_news",
        provider: "youtube",
        videoId: "abcdefghijk"
      }
    };

    for (const type of AWCMS_BLOCK_TYPES) {
      assert.ok(samples[type], `no sample for declared type "${type}"`);
      assert.notEqual(render(samples[type]), "", `"${type}" rendered nothing`);
    }
  });
});

describe("list", () => {
  test("ordering is a FIELD, not a separate type", () => {
    // awcms emits `{ type: "list", ordered: true }`. The first version of this
    // renderer looked for a `ordered_list` type that awcms never emits, so
    // every numbered list came out bulleted with nothing to indicate it.
    assert.match(render({ type: "list", ordered: true, items: ["a"] }), /^<ol>/);
    assert.match(
      render({ type: "list", ordered: false, items: ["a"] }),
      /^<ul>/
    );
    assert.match(render({ type: "list", items: ["a"] }), /^<ul>/);
  });

  test("a type awcms never emits is not silently treated as a list", () => {
    const html = render({ type: "ordered_list", items: ["a"] });
    assert.doesNotMatch(html, /<ol>/);
    assert.match(html, /belum didukung/);
  });

  test("empty and non-string items are dropped, not rendered as blanks", () => {
    assert.equal(render({ type: "list", items: [] }), "");
    assert.equal(render({ type: "list", items: ["  ", null, 42] }), "");
  });
});

describe("gallery", () => {
  test("an item with a direct URL renders an image", () => {
    const html = render({
      type: "gallery",
      items: [{ url: "https://media.test/a.jpg", caption: "Keterangan" }]
    });

    assert.match(html, /<img src="https:\/\/media\.test\/a\.jpg"/);
    assert.match(html, /alt="Keterangan"/);
    assert.match(html, /<figcaption>Keterangan<\/figcaption>/);
  });

  test("an unresolvable registry id renders a visible placeholder, not nothing", () => {
    // This site cannot resolve a `mediaObjectId` — that needs a media endpoint
    // it does not call. Rendering nothing would make the gap invisible until a
    // reader found it; a placeholder makes it a page-review finding.
    const html = render({
      type: "gallery",
      items: [{ mediaObjectId: "11111111-1111-1111-1111-111111111111" }]
    });

    assert.match(html, /blok-tak-tersedia/);
    assert.notEqual(html, "");
  });

  test("a javascript: URL never reaches src", () => {
    const html = render({
      type: "gallery",
      items: [{ url: "javascript:alert(1)" }]
    });

    assert.doesNotMatch(html, /javascript:/);
    assert.match(html, /blok-tak-tersedia/);
  });

  test("a data: URL never reaches src", () => {
    const html = render({
      type: "gallery",
      items: [{ url: "data:text/html,<script>alert(1)</script>" }]
    });

    assert.doesNotMatch(html, /data:/);
    assert.doesNotMatch(html, TAG_SKRIP);
  });

  test("an empty gallery says so rather than collapsing", () => {
    assert.match(render({ type: "gallery", items: [] }), /Galeri kosong/);
  });
});

describe("video_news", () => {
  test("renders a link, never an embed", () => {
    // An embedded player is a third-party surface that sees the reader before
    // the reader chose to watch anything — the exact thing AGENTS.md §Keamanan
    // rules out. awcms embeds because it serves a different product.
    const html = render({
      type: "video_news",
      provider: "youtube",
      videoId: "dQw4w9WgXcQ",
      title: "Judul video"
    });

    assert.doesNotMatch(html, /<iframe/);
    assert.match(html, /<a href="https:\/\/www\.youtube\.com\/watch\?v=dQw4w9WgXcQ"/);
    assert.match(html, /rel="noopener noreferrer"/);
    assert.match(html, />Judul video</);
  });

  test("an unknown provider is not guessed at", () => {
    const html = render({
      type: "video_news",
      provider: "vimeo",
      videoId: "123456",
      title: "Judul"
    });

    assert.doesNotMatch(html, /<a href/);
    assert.match(html, /blok-tak-tersedia/);
  });

  test("a malformed video id never goes into a URL", () => {
    // The id lands inside an href. An unvalidated one is a link to somewhere
    // nobody chose — and `../` or a full URL in that field would leave the
    // intended host entirely.
    for (const videoId of [
      "short",
      "../../evil",
      "https://evil.test/x",
      "abcdefghijk!"
    ]) {
      const html = render({
        type: "video_news",
        provider: "youtube",
        videoId
      });

      assert.doesNotMatch(html, /<a href/, `id "${videoId}" produced a link`);
    }
  });
});

describe("escaping", () => {
  test("markup in text is escaped everywhere text appears", () => {
    const payload = '<script>alert("x")</script>';

    for (const block of [
      { type: "paragraph", text: payload },
      { type: "heading", level: 2, text: payload },
      { type: "quote", text: payload },
      { type: "list", items: [payload] }
    ]) {
      const html = render(block);
      assert.doesNotMatch(html, TAG_SKRIP, `unescaped in ${block.type}`);
      assert.match(html, /&lt;script&gt;/);
    }
  });

  test("markup in a gallery caption is escaped in BOTH the alt attribute and the figcaption", () => {
    const html = render({
      type: "gallery",
      items: [{ url: "https://media.test/a.jpg", caption: '"><img onerror=x>' }]
    });

    assert.doesNotMatch(html, /onerror=x>/);
    assert.match(html, /&quot;&gt;&lt;img/);
  });

  test("markup in a video title is escaped", () => {
    const html = render({
      type: "video_news",
      provider: "youtube",
      videoId: "dQw4w9WgXcQ",
      title: '</a><script>alert(1)</script>'
    });

    assert.doesNotMatch(html, TAG_SKRIP);
  });

  test("escapeHtml covers every character the renderer relies on it for", () => {
    assert.equal(
      escapeHtml(`&<>"'`),
      "&amp;&lt;&gt;&quot;&#39;"
    );
  });
});

describe("shape tolerance", () => {
  test("missing or malformed contentJson yields an empty string, never a throw", () => {
    assert.equal(renderContentBlocks(undefined), "");
    assert.equal(renderContentBlocks({}), "");
    assert.equal(renderContentBlocks({ blocks: null }), "");
    assert.equal(renderContentBlocks({ blocks: "not an array" }), "");
  });

  test("a null block does not take the whole article down", () => {
    const html = renderContentBlocks({
      blocks: [null, { type: "paragraph", text: "Selamat" }]
    });

    assert.match(html, /Selamat/);
  });

  test("a heading level outside 2-4 is clamped, never emitted raw", () => {
    // `<h1>` belongs to the page title alone; a content-authored one gives the
    // document two top-level headings and breaks the outline for screen readers.
    for (const level of [1, 5, 6, 0, -1, 99, "2"]) {
      const html = render({ type: "heading", level, text: "Judul" });
      assert.match(html, /^<h[234]>/, `level ${level} was not clamped`);
    }
  });
});

describe("galeri: id registri diresolusi, bukan diganti placeholder (awcms #597 butir 7)", () => {
  const OBJEK = new Map([
    [
      "11111111-1111-4111-8111-111111111111",
      {
        publicUrl: "https://media.test/foto.jpg",
        altText: "Banjir merendam jalan",
        width: 1200,
        height: 800
      }
    ]
  ]);

  const galeri = (items) => ({ blocks: [{ type: "gallery", items }] });

  test("id yang resolve menjadi <img> sungguhan", () => {
    // Cacat yang ditutup: setiap galeri yang ditempatkan editor merender
    // sebaris placeholder abu-abu di situs yang gambar artikelnya justru
    // bekerja — karena komentar di renderer menyatakan resolusi id "butuh
    // endpoint media yang tidak dipanggil situs ini", kalimat yang berhenti
    // benar saat `awcms/media.ts` mendarat dan tidak pernah dibaca ulang.
    // Tidak ada gerbang yang bisa melihatnya: placeholder ITU perilaku
    // terdokumentasi untuk item yang tidak bisa diresolusi, dan ia tampak
    // seperti salah satunya.
    const html = renderContentBlocks(
      galeri([{ mediaType: "image", mediaObjectId: "11111111-1111-4111-8111-111111111111" }]),
      OBJEK
    );

    assert.match(html, /<img src="https:\/\/media\.test\/foto\.jpg"/);
    assert.equal(html.includes("blok-tak-tersedia"), false);
  });

  test("alt datang dari registri, ukurannya ikut", () => {
    // `altText` ditulis UNTUK gambarnya; caption pilihan kedua yang jujur.
    // Ukurannya ikut supaya peramban memesan ruang sebelum gambarnya tiba.
    const html = renderContentBlocks(
      galeri([
        {
          mediaType: "image",
          mediaObjectId: "11111111-1111-4111-8111-111111111111",
          caption: "Foto oleh redaksi"
        }
      ]),
      OBJEK
    );

    assert.match(html, /alt="Banjir merendam jalan"/);
    assert.match(html, /width="1200"/);
    assert.match(html, /height="800"/);
    // Caption tetap muncul sebagai figcaption — ia keterangan, bukan alt.
    assert.match(html, /<figcaption>Foto oleh redaksi<\/figcaption>/);
  });

  test("id yang TIDAK resolve tetap placeholder, tidak pernah <img> rusak", () => {
    // awcms melaporkan id yang tidak resolve alih-alih membuangnya, justru
    // supaya pemanggil bisa membedakan "tidak ada gambar" dari "gambar ini
    // hilang". Perbedaan itu diteruskan sampai ke sini.
    const html = renderContentBlocks(
      galeri([{ mediaType: "image", mediaObjectId: "99999999-9999-4999-8999-999999999999" }]),
      OBJEK
    );

    assert.match(html, /blok-tak-tersedia/);
    assert.equal(html.includes("<img"), false);
  });

  test("id registri menang atas url mentah yang menemaninya", () => {
    // Sama seperti renderer awcms sendiri: id adalah rujukan terkelola, dan URL
    // di sebelahnya adalah apa pun yang ada sebelum objeknya didaftarkan.
    const html = renderContentBlocks(
      galeri([
        {
          mediaType: "image",
          mediaObjectId: "11111111-1111-4111-8111-111111111111",
          url: "https://lama.test/lawas.jpg"
        }
      ]),
      OBJEK
    );

    assert.match(html, /https:\/\/media\.test\/foto\.jpg/);
    assert.equal(html.includes("lama.test"), false);
  });

  test("tanpa peta media, perilakunya persis seperti sebelumnya", () => {
    // Parameternya opsional, jadi setiap pemanggil lama tetap benar.
    const html = renderContentBlocks(
      galeri([{ mediaType: "image", mediaObjectId: "11111111-1111-4111-8111-111111111111" }])
    );

    assert.match(html, /blok-tak-tersedia/);
  });
});

describe("raw HTML sinks in src/", () => {
  // Matched against the start of the value, so anything else fails, including
  // a value written on the next line. The CSP stops an injected script; it does
  // not stop an injected link, form or image, and the build is green either way.
  const ALLOWED_VALUES = [/^\{entry\.bodyHtml\}/, /^\{serializeJsonLd\(\w+\)\}/];

  test("every `set:html` receives the rendered body or serialized JSON-LD", () => {
    const sinks = [...new Bun.Glob("src/**/*.astro").scanSync(".")].flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/set:html=(.*)/g)].map(([, value]) => ({
        file,
        value
      }))
    );

    assert.ok(sinks.length > 0, "no sink found, so this gate checked nothing");
    assert.deepEqual(
      sinks.filter(({ value }) => !ALLOWED_VALUES.some((allowed) => allowed.test(value))),
      []
    );
  });
});
