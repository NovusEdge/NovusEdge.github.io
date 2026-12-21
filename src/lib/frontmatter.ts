// ponytail: flat key: value + inline [a, b] arrays only — that's the whole blog schema.
// Swap for a yaml lib if nested frontmatter ever appears.
export function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>
  content: string
} {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!m) return { data: {}, content: raw }
  const data: Record<string, string | string[]> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':')
    if (i === -1) continue
    const key = line.slice(0, i).trim()
    const v = line.slice(i + 1).trim()
    if (v.startsWith('[') && v.endsWith(']')) {
      data[key] = v
        .slice(1, -1)
        .split(',')
        .map((s) => unquote(s.trim()))
        .filter(Boolean)
    } else {
      data[key] = unquote(v)
    }
  }
  return { data, content: raw.slice(m[0].length) }
}

// Only a matching pair is stripped: a value that opens with a quoted phrase keeps its quotes.
function unquote(v: string): string {
  return v.replace(/^(['"])(.*)\1$/, '$2')
}
