/**
 * The pure half of `scripts/contract-fixtures.mjs`: verify the two published
 * files, cut out the operations this site calls, and answer "does the contract
 * declare this field?". No network and no file access, so every rule here is
 * tested in both directions by `tests/awcms-contract-fixtures.test.mjs`.
 */
import { createHash } from "node:crypto";

/** The pack FORMAT this code reads. A new format is a code change, not a re-pin. */
export const PACK_VERSION = 2;

/** The operations `src/` calls. The test compares this list with the source. */
export const CONSUMED_OPERATIONS = [
  "GET /api/v1/blog/menus",
  "GET /api/v1/blog/posts",
  "GET /api/v1/blog/terms",
  "GET /api/v1/blog/widgets",
  "GET /api/v1/media/objects",
  "GET /api/v1/media/public-origin",
  "GET /api/v1/site-profile/composed",
  "GET /api/v1/site-search/query",
  "GET /api/v1/site-search/suggest",
  "POST /api/v1/analytics/collect",
  "POST /api/v1/newsletter/confirm",
  "POST /api/v1/newsletter/subscribe",
  "POST /api/v1/newsletter/unsubscribe"
];

/**
 * Not called by this site. The pack's example for the list shows the SUMMARY
 * row, and the build reads the FULL row (`view=full`), so a full example is
 * borrowed from the detail operation.
 */
export const FULL_POST_EXAMPLE = "GET /api/v1/blog/posts/{id}";

/**
 * The contract gives the list two row shapes, and `view=full` returns this one.
 * With both kept, a field missing from the full row would still count as
 * declared because the summary has it.
 */
const FULL_POST_ROW = "#/components/schemas/BlogPostFeedItem";

export const isCommitSha = (value) => /^[0-9a-f]{40}$/.test(value ?? "");

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

/**
 * Checks both hashes the pack carries, and the values recorded in the pin when
 * there is one. Returns the parsed pack; throws on the first mismatch.
 */
export function verifyPack(packText, contractText, pin) {
  const pack = JSON.parse(packText);
  const { contentSha256, ...rest } = pack;

  if (pack.packVersion !== PACK_VERSION) {
    throw new Error(`pack format ${pack.packVersion}, this script reads ${PACK_VERSION}`);
  }
  if (sha256(serialize(rest)) !== contentSha256) {
    throw new Error("the pack does not match its own contentSha256");
  }
  if (sha256(contractText) !== pack.contractSha256) {
    throw new Error("the OpenAPI document does not match the pack's contractSha256");
  }
  for (const key of ["contentSha256", "contractSha256"]) {
    if (pin && pin[key] !== pack[key]) {
      throw new Error(`${key} is ${pack[key]}, the pin records ${pin[key]}`);
    }
  }

  return pack;
}

/** Drops prose from a schema. A property that is itself NAMED `description` stays. */
function withoutProse(node, insideProperties = false) {
  if (Array.isArray(node)) return node.map((item) => withoutProse(item));
  if (typeof node !== "object" || node === null) return node;

  return Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => insideProperties || !["description", "example", "examples"].includes(key))
      .map(([key, value]) => [key, withoutProse(value, !insideProperties && key === "properties")])
  );
}

const schemaName = (ref) => ref.replace("#/components/schemas/", "");

/** Names of the query parameters an operation accepts. */
function queryParameters(path, operation, contract) {
  return [...(path.parameters ?? []), ...(operation.parameters ?? [])]
    .map((item) => (item.$ref ? contract.components.parameters[item.$ref.split("/").at(-1)] : item))
    .filter((item) => item.in === "query")
    .map((item) => item.name);
}

function collectSchemas(node, contract, found) {
  if (Array.isArray(node)) {
    for (const item of node) collectSchemas(item, contract, found);
    return;
  }
  if (typeof node !== "object" || node === null) return;

  if (typeof node.$ref === "string") {
    const name = schemaName(node.$ref);
    if (!found.has(name)) {
      const schema = contract.components.schemas[name];
      if (!schema) throw new Error(`the contract has no schema for ${node.$ref}`);
      found.set(name, withoutProse(schema));
      collectSchemas(found.get(name), contract, found);
    }
  }
  for (const value of Object.values(node)) collectSchemas(value, contract, found);
}

/** The part of the pack and of the contract this site depends on. */
export function extractConsumed(pack, contract) {
  const found = new Map();
  const operations = {};

  for (const key of CONSUMED_OPERATIONS) {
    const [method, path] = key.split(" ");
    const declared = contract.paths[path]?.[method.toLowerCase()];
    const example = pack.operations[key];
    if (!declared || !example) throw new Error(`awcms no longer publishes ${key}`);

    const status = Object.keys(declared.responses).find((code) => code.startsWith("2"));
    const schemaOf = (body) => withoutProse(body?.content?.["application/json"]?.schema);
    const responseSchema = schemaOf(declared.responses[status]);
    const requestSchema = schemaOf(declared.requestBody);
    if (!responseSchema) throw new Error(`${key} declares no JSON success response`);
    if (key === "GET /api/v1/blog/posts") {
      const { posts } = responseSchema.properties.data.properties;
      if (!posts.items.oneOf?.some((row) => row.$ref === FULL_POST_ROW)) {
        throw new Error(`${key} no longer offers the row ${FULL_POST_ROW}`);
      }
      posts.items = { $ref: FULL_POST_ROW };
    }

    operations[key] = {
      status: Number(status),
      query: queryParameters(contract.paths[path], declared, contract),
      response: example.responses[status].value,
      responseSchema,
      ...(requestSchema ? { requestSchema } : {})
    };
    collectSchemas([responseSchema, requestSchema], contract, found);
  }

  return {
    operations,
    fullPost: pack.operations[FULL_POST_EXAMPLE].responses["200"].value.data,
    schemas: Object.fromEntries([...found].sort(([a], [b]) => (a < b ? -1 : 1)))
  };
}

/** Every plain schema a node can stand for, with `$ref`, `allOf` and `oneOf` followed. */
function alternatives(schema, schemas) {
  if (!schema) return [];
  const { $ref, allOf = [], oneOf = [], anyOf = [], ...own } = schema;

  return [
    own,
    ...($ref ? alternatives(schemas[schemaName($ref)], schemas) : []),
    ...[...allOf, ...oneOf, ...anyOf].flatMap((part) => alternatives(part, schemas))
  ];
}

/**
 * Does the contract declare this path? `["data", "posts", "[]", "title"]`.
 *
 * JSON Schema lets an object carry undeclared properties. Here that would make
 * every answer "yes", so a property counts only when it is named, or when the
 * object is explicitly open (`additionalProperties`).
 */
export function isDeclared(schema, path, schemas) {
  if (path.length === 0) return true;
  const [key, ...rest] = path;

  return alternatives(schema, schemas).some((part) => {
    if (key === "[]") return part.items ? isDeclared(part.items, rest, schemas) : false;
    if (part.properties && Object.hasOwn(part.properties, key)) {
      return isDeclared(part.properties[key], rest, schemas);
    }
    if (part.additionalProperties === true) return true;
    return typeof part.additionalProperties === "object"
      ? isDeclared(part.additionalProperties, rest, schemas)
      : false;
  });
}

/** The values the contract lists for a path, or [] when it lists none. */
export function valuesAt(schema, path, schemas) {
  const [key, ...rest] = path;
  return alternatives(schema, schemas).flatMap((part) => {
    if (key === undefined) return part.enum ?? [];
    const next = key === "[]" ? part.items : part.properties?.[key];
    return next ? valuesAt(next, rest, schemas) : [];
  });
}

/** Every path in a JSON value, with array positions written as `[]`. */
export function pathsOf(value, prefix = []) {
  if (Array.isArray(value)) return value.flatMap((item) => pathsOf(item, [...prefix, "[]"]));
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => [
    [...prefix, key],
    ...pathsOf(child, [...prefix, key])
  ]);
}

/** The paths the contract does not declare, once each, readable. */
export function undeclared(schema, paths, schemas) {
  return [
    ...new Set(paths.filter((path) => !isDeclared(schema, path, schemas)).map((p) => p.join(".")))
  ];
}
