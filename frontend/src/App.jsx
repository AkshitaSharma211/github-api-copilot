import { useState } from 'react'

const examples = [
  'How do I create a repository?',
  'How do I authenticate to the GitHub API?',
  'Which endpoints list pull requests?',
  'How do pagination parameters work?',
]

export default function App() {
  const [question, setQuestion] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (question.trim()) console.log(question) // chat comes next
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e)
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
          <button type="submit" aria-label="Ask">↑</button>
        </div>
      </form>

      <div className="examples">
        {examples.map((text) => (
          <button key={text} onClick={() => setQuestion(text)}>{text}</button>
        ))}
      </div>
    </main>
  )
}