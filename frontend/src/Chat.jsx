import { useState } from 'react'
import Markdown from 'react-markdown'
import { Prism as Highlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
 
  return <button className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
}

function CodeBlock({ children }) {
  const { className = '', children: content } = children.props
  const code = String(content).replace(/\n$/, '')

  return (
    <div>
      <Highlighter language={className.replace('language-', '') || 'text'} style={oneDark}>
        {code}
      </Highlighter>
      <CopyButton text={code} />
    </div>
  )
}
export default function Chat({ messages, loading }) {
  return (
    <section className="chat" aria-live="polite">
      {messages.map((m, i) => (
        <div key={i} className={`message ${m.role}`}>
{m.role === 'assistant' ? (
  <>
    <Markdown components={{ pre: CodeBlock }}>{m.text}</Markdown>
    <CopyButton text={m.text} />
  </>
) : m.text}
          {m.sources?.map((s) => (
            <details key={s.id} className="source">
              <summary>{s.method?.toUpperCase()} {s.path || s.source_url}</summary>
              <p>{s.text}</p>
              <a href={s.source_url} target="_blank" rel="noreferrer">Open documentation</a>
            </details>
          ))}
        </div>
      ))}
      {loading && <div className="message assistant">Searching the docs...</div>}
    </section>
  )
}