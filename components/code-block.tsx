'use client'

import { useState, useCallback } from 'react'
import { Copy, Check } from 'lucide-react'

interface CodeBlockProps {
  code: string
  language?: string
}

// Safe escape — must run BEFORE any highlighting
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Token-based highlighter that operates on already-escaped text
// so injected spans never corrupt the output
function highlight(raw: string, lang?: string): string {
  const code = escapeHtml(raw)

  if (!lang || ['text', 'plain', 'plaintext', ''].includes(lang)) return code

  const l = lang.toLowerCase()

  // Language-aware keyword sets
  const jsKeywords = /\b(import|export|from|const|let|var|function|return|if|else|for|while|do|class|interface|type|extends|implements|new|this|async|await|try|catch|finally|throw|typeof|instanceof|in|of|default|case|switch|break|continue|void|null|undefined|true|false|static|public|private|protected|readonly|enum|namespace|module|declare|abstract|override|require)\b/g
  const pyKeywords = /\b(def|class|import|from|as|return|if|elif|else|for|while|with|pass|break|continue|raise|try|except|finally|lambda|yield|and|or|not|in|is|None|True|False|print|self|super|global|nonlocal|del|assert)\b/g

  let result = code

  // 1. Strings — do first so keywords inside strings aren't highlighted
  result = result
    .replace(/(&quot;)(.*?)(&quot;)/g, '<span style="color:#ce9178">$1$2$3</span>')
    .replace(/(&#39;)(.*?)(&#39;)/g, '<span style="color:#ce9178">$1$2$3</span>')

  // 2. Comments
  if (['js','ts','jsx','tsx','javascript','typescript','java','c','cpp','go','rust','kotlin','swift'].includes(l)) {
    result = result
      .replace(/(\/\/[^\n]*)/g, '<span style="color:#6a9955">$1</span>')
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6a9955">$1</span>')
  }
  if (['py','python','sh','bash','shell','yaml','yml'].includes(l)) {
    result = result.replace(/(#[^\n]*)/g, '<span style="color:#6a9955">$1</span>')
  }
  if (['html','xml'].includes(l)) {
    result = result
      .replace(/(&lt;\/?[a-zA-Z][a-zA-Z0-9-]*)/g, '<span style="color:#4ec9b0">$1</span>')
      .replace(/(\/&gt;|&gt;)/g, '<span style="color:#4ec9b0">$1</span>')
      .replace(/([a-zA-Z-]+)=/g, '<span style="color:#9cdcfe">$1</span>=')
  }

  // 3. Keywords
  if (['js','ts','jsx','tsx','javascript','typescript'].includes(l)) {
    result = result.replace(jsKeywords, '<span style="color:#569cd6">$1</span>')
  }
  if (['py','python'].includes(l)) {
    result = result.replace(pyKeywords, '<span style="color:#569cd6">$1</span>')
  }

  // 4. Numbers
  result = result.replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#b5cea8">$1</span>')

  // 5. Function calls
  result = result.replace(/\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/g, '<span style="color:#dcdcaa">$1</span>')

  // 6. Decorators
  result = result.replace(/(@[a-zA-Z_][a-zA-Z0-9_]*)/g, '<span style="color:#c586c0">$1</span>')

  return result
}

const LANG_LABELS: Record<string, string> = {
  js: 'JavaScript', javascript: 'JavaScript',
  ts: 'TypeScript', typescript: 'TypeScript',
  jsx: 'JSX', tsx: 'TSX',
  py: 'Python', python: 'Python',
  sh: 'Shell', bash: 'Bash', shell: 'Shell',
  sql: 'SQL', json: 'JSON', yaml: 'YAML', yml: 'YAML',
  html: 'HTML', css: 'CSS', scss: 'SCSS',
  go: 'Go', rust: 'Rust', java: 'Java', cpp: 'C++', c: 'C',
  php: 'PHP', ruby: 'Ruby', kotlin: 'Kotlin', swift: 'Swift',
  dockerfile: 'Dockerfile', md: 'Markdown', env: 'ENV', nj: 'NestJS',
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const lang = language?.toLowerCase().trim() || ''
  const label = LANG_LABELS[lang] || (lang ? lang.toUpperCase() : null)
  const highlighted = highlight(code, lang)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const el = document.createElement('textarea')
      el.value = code
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [code])

  return (
    <div
      className="relative my-6 rounded-xl overflow-hidden shadow-lg"
      style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {/* Header — no traffic lights, just language label + copy */}
      <div
        className="flex items-center justify-between px-4 py-2"
        style={{ background: '#252526', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <span className="text-xs font-medium" style={{ color: '#858585' }}>
          {label || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs px-2 py-0.5 rounded transition-colors"
          style={{ color: copied ? '#4ec9b0' : '#858585', background: 'none', border: 'none', cursor: 'pointer' }}
          onMouseEnter={e => { if (!copied) e.currentTarget.style.color = '#cccccc' }}
          onMouseLeave={e => { if (!copied) e.currentTarget.style.color = '#858585' }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Скопировано' : 'Копировать'}
        </button>
      </div>

      {/* Code — white-space: pre-wrap for line wrapping */}
      <pre
        style={{
          margin: 0,
          padding: '1rem',
          overflowX: 'auto',
          background: 'transparent',
          whiteSpace: 'pre-wrap',     // ← wrap long lines
          wordBreak: 'break-word',    // ← break very long tokens
        }}
      >
        <code
          style={{
            fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
            fontSize: '0.875rem',
            lineHeight: '1.6',
            color: '#d4d4d4',
          }}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  )
}
