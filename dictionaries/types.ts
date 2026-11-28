import type en from "./en.json";

/**
 * English is the shape of record. Every other locale is annotated against this,
 * so a missing or misspelled key is a build error rather than a raw key string
 * rendered on the page — which is exactly what the old site shipped.
 */
export type Dict = typeof en;
