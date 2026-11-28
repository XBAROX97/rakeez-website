/**
 * The dictionaries came from i18next and still carry `{{name}}` placeholders.
 * There is no i18next in this build — no runtime translation layer at all — so
 * the few strings that interpolate are filled here, at render time on the server.
 *
 * Deliberately dumb: no pluralisation, no formatting, no nesting. The only live
 * placeholder in either dictionary is `footer.copyright` -> {{year}}. If a
 * translator adds one this does not silently swallow it — an unknown placeholder
 * is left visible rather than blanked, so it shows up in review instead of
 * shipping as an empty gap.
 */
export function interpolate(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}
