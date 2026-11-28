/**
 * `<` is escaped because a literal `</script>` inside a JSON string would close
 * this tag early — the classic JSON-LD injection footgun. React does not escape
 * inside dangerouslySetInnerHTML, so it has to happen here.
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\u003c"),
      }}
    />
  );
}
