import { FOCUS_POINTS } from '../data/focusPoints'

export const chapters = [
  { id: 'home', name: 'Introduction', label: 'Hello' },
  { id: FOCUS_POINTS[0], name: 'School', label: 'Dharmaraja College' },
  { id: FOCUS_POINTS[1], name: 'Scouting', label: 'President’s Scout Award' },
  { id: FOCUS_POINTS[2], name: 'Physics', label: 'University of Colombo' },
  { id: FOCUS_POINTS[3], name: 'Teaching', label: 'Sasnaka Sansada Foundation' },
  { id: FOCUS_POINTS[4], name: 'Research', label: 'Instruments & spectroscopy' },
  { id: 'projects', name: 'Projects', label: 'Selected work' },
] as const

/** Continuous 0…6 timeline driven by the DOM anchors of each résumé entry. */
export function chapterProgress() {
  const vh = window.innerHeight
  const line = window.innerWidth < 760 ? Math.min(vh * 0.82, vh * 0.44 + 85) : vh * 0.39
  const anchors = chapters.map((c, i) => {
    const el = document.getElementById(c.id)
    return i === 0 ? 0 : el ? el.getBoundingClientRect().top + window.scrollY - line : window.scrollY + vh
  })
  const y = window.scrollY
  let i = 0
  while (i < anchors.length - 2 && y >= anchors[i + 1]) i++
  const t = Math.max(0, Math.min(1, (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i])))
  return i + t * t * (3 - 2 * t)
}

export function goToChapter(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
}
