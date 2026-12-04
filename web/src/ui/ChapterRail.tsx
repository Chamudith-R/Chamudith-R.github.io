import { chapters, goToChapter } from '../scene/choreography'

export default function ChapterRail({ active }: { active: number }) {
  const i = Math.min(chapters.length - 1, Math.max(0, active))
  const current = chapters[i]
  return (
    <aside className="chapter-rail" data-intro={i === 0} data-side={i >= 4 ? 'left' : 'right'} aria-label="Chapters">
      <p className="rail-caption" aria-live="polite">
        <span className="rail-index">{String(i).padStart(2, '0')}</span>
        <span className="rail-name">{current.name}</span>
        <span className="rail-label">{current.label}</span>
      </p>
      <ol className="rail-ticks">
        {chapters.map((c, n) => (
          <li key={c.id}>
            <button type="button" onClick={() => goToChapter(c.id)} aria-label={`Go to ${c.name}`} aria-current={n === i ? 'step' : undefined} title={c.name}>
              <span />
            </button>
          </li>
        ))}
      </ol>
    </aside>
  )
}
