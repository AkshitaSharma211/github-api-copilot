export default function Chat({ messages, loading }) {
  return (
    <section className="chat" aria-live="polite">
      {messages.map((m, i) => (
        <div key={i} className={`message ${m.role}`}>{m.text}</div>
      ))}
      {loading && <div className="message assistant">Searching the docs...</div>}
    </section>
  )
}