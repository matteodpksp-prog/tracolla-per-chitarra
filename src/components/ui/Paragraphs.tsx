/** Mostra un testo con paragrafi separati da una riga vuota (come scritto nella dashboard). */
export function Paragraphs({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <div className={className}>
      {parts.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  )
}
