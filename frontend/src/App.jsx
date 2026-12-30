import { useState } from 'react'
import Chat from './Chat'

const examples = [
  'How do I create a repository?',
  'How do I authenticate to the GitHub API?',
  'Which endpoints list pull requests?',
  'How do pagination parameters work?',
]
export default function App() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const text = question.trim()
    if (!text || loading) return

    setMessages((old) => [...old, { role: 'user', text }])
    setQuestion('')
    setLoading(true)

    let reply
    try {
      const res = await fetch('/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      })
      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        reply = { text: data.answer, sources: data.sources }
      } else if (res.status === 422) {
        reply = { text: 'Questions must be 3 to 500 characters.' }
      } else if (res.status === 429) {
        reply = { text: data.detail || 'Request limit reached. Please try again later.' }
      } else {
        reply = { text: data.detail || 'The server could not answer. Please try again.' }
      }
    } catch {
      reply = { text: 'Could not reach the server. Check your connection.' }
    }

    setMessages((old) => [...old, { role: 'assistant', ...reply }])
    setLoading(false)
  }
  
  function handleKeyDown(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e)
  }

  const askForm = (
    <form className="ask" onSubmit={handleSubmit}>
      <textarea
        aria-label="Your question"
        placeholder="Ask me anything about GitHub APIs..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="ask-bar">
        <span>⌘/Ctrl + Enter to ask</span>
        <button type="submit" aria-label="Ask" disabled={loading}>↑</button>
      </div>
    </form>
  )

  if (messages.length > 0) {
    return (
      <main className="landing">
        <Chat messages={messages} loading={loading} />
        {askForm}
      </main>
    )
  }

  return (
    <main className="landing">
      <header className="hero">
        <div>
          <h1>Hey, developer.</h1>
          <h2>What are we figuring out today?</h2>
          <p>Your friendly guide to GitHub REST API documentation.</p>
        </div>
        <img src="/robot.png" alt="Robot assistant waving" />
      </header>

      {askForm}

      <div className="examples">
        {examples.map((text) => (
          <button key={text} onClick={() => setQuestion(text)}>{text}</button>
        ))}
      </div>
    </main>
  )
}