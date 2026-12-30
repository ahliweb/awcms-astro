/**
 * What this site reads and sends, against the contract `awcms` publishes
 * (issue #194, gap G-01 of `docs/ui-contract-inventory.md`).
 *
 * The other tests answer `fetch` with bodies written by hand. A field renamed
 * upstream stays green there, because the same hand wrote both sides. Here the
 * bodies and schemas come from `awcms` at a pinned commit, and the list of
 * fields comes from the code: the adapters run over a response that records
 * every property they read.
 *
 * What this cannot see: a change `awcms` made AFTER the pinned commit (it shows
 * when the pin moves), a branch of an adapter these examples do not reach, and
 * behaviour. A field can keep its name and mean something else.
 */
import { afterEach, beforeEach, describe, test } from "bun:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

import { jawab, WORD_NOBODY_USED } from "../e2e/awcms-tiruan.mjs";
import {
  CONSUMED_OPERATIONS,
  PACK_VERSION,
  extractConsumed,
  isDeclared,
  pathsOf,
  serialize,
  sha256,
  undeclared,
  verifyPack
} from "../scripts/lib/contract-fixtures.mjs";
import { asalMediaPublik } from "../src/lib/awcms/media.ts";
import { daftarMenu, daftarWidget, resetNavigasiCacheForTests } from "../src/lib/awcms/navigasi.ts";
import { profilSitus, resetProfilCacheForTests } from "../src/lib/awcms/profil.ts";
import { daftarTerm } from "../src/lib/awcms/taksonomi.ts";
import { muatanBeacon } from "../src/lib/beacon.ts";
import { getArticles, resetContentCacheForTests } from "../src/lib/content.ts";
import {
  JALUR_BERHENTI,
  JALUR_KONFIRMASI,
  langgananKirim,
  tokenKirim
} from "../src/lib/newsletter.ts";

const FOLDER = "tests/fixtures/awcms-contract";
const consumedText = readFileSync(`${FOLDER}/consumed.json`, "utf8");
const pin = JSON.parse(readFileSync(`${FOLDER}/pin.json`, "utf8"));
const { operations, schemas, fullPost } = JSON.parse(consumedText);

/**
 * Read from a post and not declared by the contract, on purpose. `contentJson`
 * is an envelope: `awcms` keeps keys it does not know, and this one is ours.
 */
const OWN_ENVELOPE = "data.posts.[].contentJson.awcmsAstro";

const readableUndeclared = (operation, paths) =>
  undeclared(operations[operation].responseSchema, paths, schemas).filter(
    (path) => path !== OWN_ENVELOPE && !path.startsWith(`${OWN_ENVELOPE}.`)
  );

/** Returns `value` behind a proxy that adds the path of every property read to `reads`. */
function recorded(value, reads, path = []) {
  if (typeof value !== "object" || value === null) return value;

  return new Proxy(value, {
    get(target, key) {
      const child = Reflect.get(target, key);
      if (Array.isArray(target)) {
        return /^\d+$/.test(String(key)) ? recorded(child, reads, [...path, "[]"]) : child;
      }
      // `then` and `toJSON` are asked for by `await` and `JSON`, not by an adapter.
      if (typeof key === "symbol" || key === "then" || key === "toJSON") return child;
      reads.push([...path, key]);
      return recorded(child, reads, [...path, key]);
    }
  });
}

/** The published row with values the build publishes. The field names stay as published. */
const publishedPost = {
  ...fullPost,
  status: "published",
  visibility: "public",
  locale: "id",
  contentJson: {
    ...fullPost.contentJson,
    awcmsAstro: { schemaVersion: 1, urutan: 1, kategori: "panduan" }
  }
};

function responseBody(operation) {
  const body = structuredClone(operations[operation].response);
  if (operation === "GET /api/v1/blog/posts") {
    return { ...body, data: { posts: [publishedPost], nextCursor: null } };
  }
  if (operation === "GET /api/v1/blog/terms") body.data.nextCursor = null;
  if (operation === "GET /api/v1/site-profile/composed") {
    body.data.socialLinks[0].url = "https://social.example.test/site";
  }
  return body;
}

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
let reads;

beforeEach(() => {
  reads = {};
  process.env.AWCMS_API_URL = "https://cms.example.test";
  process.env.AWCMS_API_TOKEN = `awcmsm_${"0123456789abcdef".repeat(2)}_${"A".repeat(43)}`;
  delete process.env.AWCMS_TENANT_ID;
  resetContentCacheForTests();
  resetProfilCacheForTests();
  resetNavigasiCacheForTests();

  globalThis.fetch = async (input, init) => {
    const operation = `${init?.method ?? "GET"} ${new URL(String(input)).pathname}`;
    assert.ok(operations[operation], `${operation} is not in the pinned contract`);
    reads[operation] ??= [];
    const { status } = operations[operation];
    return {
      ok: true,
      status,
      json: async () => recorded(responseBody(operation), reads[operation])
    };
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of ["AWCMS_API_URL", "AWCMS_API_TOKEN", "AWCMS_TENANT_ID"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  resetContentCacheForTests();
  resetProfilCacheForTests();
  resetNavigasiCacheForTests();
});

describe("the pinned copy", () => {
  test("names a commit, and the part on disk is the part that was pinned", () => {
    assert.match(pin.sha, /^[0-9a-f]{40}$/);
    assert.equal(sha256(consumedText), pin.consumedSha256, "consumed.json was edited by hand");
  });

  test("covers exactly the operations the integration skill lists as called", () => {
    // `tests/kontrak-awcms.test.mjs` keeps that table equal to the source.
    const table = readFileSync(".claude/skills/awcms-astro-integrasi/SKILL.md", "utf8")
      .split("<!-- permukaan:dipanggil:mulai -->")[1]
      .split("<!-- permukaan:dipanggil:selesai -->")[0];
    const called = [...table.matchAll(/^\|\s*`(\/api\/v1\/[^`]+)`/gm)].map((match) => match[1]);

    assert.deepEqual(CONSUMED_OPERATIONS.map((key) => key.split(" ")[1]).sort(), called.sort());
    assert.deepEqual(Object.keys(operations).sort(), [...CONSUMED_OPERATIONS].sort());
  });
});

describe("the build reads only what the contract declares", () => {
  const surfaces = {
    "GET /api/v1/blog/posts": async () => {
      const [article] = await getArticles("panduan", "id");
      assert.equal(article.entry.data.title, fullPost.title);
      assert.equal(article.entry.data.seoTitle, fullPost.seoTitle);
      assert.equal(article.entry.data.description, fullPost.metaDescription);
      assert.equal(article.authorByline, fullPost.authorByline);
      assert.deepEqual(article.termIds, fullPost.termIds);
      assert.match(article.entry.bodyHtml, /example/);
    },
    "GET /api/v1/media/objects": async () => {
      const [article] = await getArticles("panduan", "id");
      const [media] = operations["GET /api/v1/media/objects"].response.data.items;
      assert.equal(article.gambar.src, media.publicUrl);
      assert.equal(article.gambar.alt, media.altText);
      assert.equal(article.gambar.width, media.width);
      assert.equal(article.kartuShare.type, media.mimeType);
    },
    "GET /api/v1/media/public-origin": async () => {
      const { configured, origin } = await asalMediaPublik();
      assert.equal(configured, true);
      assert.equal(origin, "https://media.example.com");
    },
    "GET /api/v1/site-profile/composed": async () => {
      const profile = await profilSitus();
      assert.equal(profile.siteName, "example");
      assert.equal(profile.contactEmail, "example");
      assert.equal(profile.socialLinks.length, 1);
      assert.ok(profile.logo);
    },
    "GET /api/v1/blog/terms": async () => {
      assert.equal((await daftarTerm()).length, 1);
    },
    "GET /api/v1/blog/menus": async () => {
      const [menu] = await daftarMenu();
      assert.equal(menu.items.length, 1);
      assert.equal(menu.items[0].url, "example");
    },
    "GET /api/v1/blog/widgets": async () => {
      const [widget] = await daftarWidget();
      assert.equal(widget.bodyText, "example");
      assert.equal(widget.isActive, true);
    }
  };

  for (const [operation, run] of Object.entries(surfaces)) {
    test(operation, async () => {
      await run();
      assert.ok(
        reads[operation]?.some((path) => path.length > 1),
        "nothing was recorded, so nothing was checked"
      );
      assert.deepEqual(readableUndeclared(operation, reads[operation]), []);
    });
  }
});

describe("the search page reads only what the contract declares", () => {
  // Its reader is an inline page script, so it cannot be run here. `astro check`
  // holds that script to the type below, and this holds the type to the contract.
  const source = ts.createSourceFile(
    "pencarian.ts",
    readFileSync("src/lib/pencarian.ts", "utf8"),
    ts.ScriptTarget.Latest
  );
  const aliases = new Map(
    source.statements.filter(ts.isTypeAliasDeclaration).map((node) => [node.name.text, node.type])
  );

  function typePaths(node, path) {
    if (ts.isArrayTypeNode(node)) return typePaths(node.elementType, [...path, "[]"]);
    if (ts.isUnionTypeNode(node)) return node.types.flatMap((part) => typePaths(part, path));
    if (ts.isTypeLiteralNode(node)) {
      return node.members.flatMap((member) => {
        const next = [...path, member.name.text];
        return [next, ...typePaths(member.type, next)];
      });
    }
    if (ts.isTypeReferenceNode(node)) {
      const name = node.typeName.text;
      if (name === "Record") return typePaths(node.typeArguments[1], [...path, "anyKey"]);
      assert.ok(aliases.has(name), `this test cannot follow the type ${name}`);
      return typePaths(aliases.get(name), path);
    }
    return [];
  }

  test("GET /api/v1/site-search/query", () => {
    const paths = typePaths(aliases.get("HasilPencarian"), ["data"]);
    assert.ok(paths.length > 10, `only ${paths.length} fields found in the type`);

    // `label` is declared for term facets only, and one type serves both kinds.
    assert.deepEqual(readableUndeclared("GET /api/v1/site-search/query", paths), [
      "data.facets.resourceTypes.[].label"
    ]);
  });

  test("GET /api/v1/site-search/suggest", () => {
    assert.match(
      readFileSync("src/components/views/HalamanCari.astro", "utf8"),
      /amplop\.data\.items as Array<\{ title: string \}>/,
      "the suggestion reader changed; update the path below with it"
    );
    assert.deepEqual(
      readableUndeclared("GET /api/v1/site-search/suggest", [["data", "items", "[]", "title"]]),
      []
    );
  });
});

describe("the reader's browser sends only what the contract declares", () => {
  function assertRequest(operation, body) {
    const { requestSchema } = operations[operation];
    assert.deepEqual(undeclared(requestSchema, pathsOf(body), schemas), []);

    const required = requestSchema.$ref
      ? (schemas[requestSchema.$ref.split("/").at(-1)].required ?? [])
      : (requestSchema.required ?? []);
    for (const key of required) assert.ok(Object.hasOwn(body, key), `${operation} needs ${key}`);
  }

  test("POST /api/v1/analytics/collect", () => {
    assertRequest(
      "POST /api/v1/analytics/collect",
      muatanBeacon({ tenantCode: "example", path: "/", referrer: "https://example.test/a" })
    );
  });

  test("the three newsletter requests", async () => {
    const sent = [];
    const send = async (url, init) => {
      sent.push([`${init.method} ${new URL(url).pathname}`, JSON.parse(init.body)]);
      return Response.json(responseBody(sent.at(-1)[0]));
    };
    const origin = "https://cms.example.test";
    const results = [
      await langgananKirim(origin, "reader@example.test", send),
      await tokenKirim(origin, JALUR_KONFIRMASI, "token", send),
      await tokenKirim(origin, JALUR_BERHENTI, "token", send)
    ];

    assert.deepEqual(results.map((result) => result.keadaan), Array(3).fill("diterima"));
    assert.equal(sent.length, 3);
    for (const [operation, body] of sent) assertRequest(operation, body);
  });
});

describe("the stand-in awcms of the browser gate invents no field", () => {
  const requests = CONSUMED_OPERATIONS.filter((key) => key.startsWith("GET ")).flatMap((key) =>
    key.endsWith("/query") ? [`${key}?q=paspor`, `${key}?q=${WORD_NOBODY_USED}`] : [key]
  );

  for (const request of requests) {
    test(request, () => {
      const [operation] = request.split("?");
      const { status, body } = jawab(new URL(request.slice(4), "https://cms.example.test"));
      if (status === 404) return; // It does not serve this one, which the build supports.
      assert.deepEqual(readableUndeclared(operation, pathsOf(body)), []);
    });
  }
});

describe("the checks themselves can fail", () => {
  test("a field renamed upstream is reported by name", async () => {
    await getArticles("panduan", "id");
    const operation = "GET /api/v1/blog/posts";
    // The contract names the field twice: in the row, and in the feed's `required` part.
    const renamed = JSON.parse(
      JSON.stringify(schemas).replaceAll('"seoTitle"', '"searchTitle"')
    );

    assert.deepEqual(
      undeclared(operations[operation].responseSchema, reads[operation], renamed).filter(
        (path) => !path.startsWith(OWN_ENVELOPE)
      ),
      ["data.posts.[].seoTitle"]
    );
  });

  test("an open object accepts any key, a closed one does not", () => {
    const open = { type: "object", additionalProperties: { type: "object", properties: { a: {} } } };
    assert.equal(isDeclared(open, ["x", "a"], {}), true);
    assert.equal(isDeclared(open, ["x", "b"], {}), false);
    assert.equal(isDeclared({ type: "object", properties: { a: {} } }, ["b"], {}), false);
    assert.equal(isDeclared({ properties: { a: {} } }, ["[]"], {}), false);
  });

  /** A pack and a contract that agree with each other, small enough to damage. */
  function published({ packVersion = PACK_VERSION } = {}) {
    const contractText = "openapi: 3.1.0\n";
    const rest = { packVersion, contractSha256: sha256(contractText), operations: {} };
    const pack = { ...rest, contentSha256: sha256(serialize(rest)) };
    return { contractText, pack, packText: serialize(pack) };
  }

  test("a verified pack is accepted, and each kind of damage is refused", () => {
    const { contractText, pack, packText } = published();
    assert.deepEqual(verifyPack(packText, contractText, pack), pack);

    const altered = serialize({ ...pack, operations: { extra: {} } });
    assert.throws(() => verifyPack(altered, contractText), /own contentSha256/);
    assert.throws(() => verifyPack(packText, `${contractText}#`), /OpenAPI document/);
    assert.throws(
      () => verifyPack(packText, contractText, { ...pack, contentSha256: "0" }),
      /the pin records 0/
    );
    const newer = published({ packVersion: PACK_VERSION + 1 });
    assert.throws(() => verifyPack(newer.packText, newer.contractText), /pack format/);
  });

  test("an operation that disappears upstream stops the pin", () => {
    assert.throws(
      () => extractConsumed({ operations: {} }, { paths: {} }),
      /no longer publishes GET \/api\/v1\/blog\/menus/
    );
  });
});
