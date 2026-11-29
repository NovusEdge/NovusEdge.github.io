import { useRef, useState, type ReactNode } from 'react'
import type { ExtraProps } from 'react-markdown'

type Node = ExtraProps['node']

// remark puts `language-yaml` and the like on the code element inside a fenced block's pre.
export function codeLang(pre: Node) {
  const code = pre?.children[0]
  const cls = code?.type === 'element' ? code.properties?.className : undefined
  return Array.isArray(cls) ? cls.map(String).find((c) => c.startsWith('language-'))?.slice(9) : undefined
}

type Hast = NonNullable<Node> | NonNullable<Node>['children'][number]

// The source text of a block, read before or after rehype-highlight has split it into spans.
export function codeText(node: Hast | undefined): string {
  if (!node) return ''
  if (node.type === 'text') return node.value
  return 'children' in node ? node.children.map(codeText).join('') : ''
}

export function CodeBlock({ lang, children }: { lang?: string; children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null)
  const [copied, setCopied] = useState(false)
  const copy = () => {
    void navigator.clipboard.writeText(pre.current?.textContent ?? '').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{lang ?? ''}</span>
        <button type="button" onClick={copy}>
          {copied ? 'copied' : 'copy'}
        </button>
      </div>
      <pre ref={pre}>{children}</pre>
    </div>
  )
}
