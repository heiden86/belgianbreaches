/**
 * Serialises structured data for a `<script type="application/ld+json">` tag
 * rendered as an ordinary React text child, with no raw-HTML injection API.
 *
 * `&`, `<` and `>` are rewritten to their JSON `\uXXXX` escapes first. That
 * removes every character React's text escaper would otherwise rewrite (which
 * would corrupt the JSON) and, in the same move, makes it impossible for a
 * value to close the script tag.
 */
export function jsonLdText(data: unknown): string {
  const backslash = String.fromCharCode(92);
  return JSON.stringify(data).replace(
    /[&<>]/g,
    (char) => `${backslash}u${char.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}
