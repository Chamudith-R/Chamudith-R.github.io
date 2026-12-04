import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { WORKS, type WorkItem, type WorkSection } from '../data/works'
import { getWorkDoc } from '../data/workDocs'

const EASE = [0.22, 1, 0.36, 1] as const

function Card({ section, onOpen }: { section: WorkSection; onOpen: (i: WorkItem) => void }) {
  return (
    <article className="wk-card">
      <header className="wk-card-head">
        <span className="wk-card-no">{section.no}</span>
        <h3 className="wk-card-title">{section.title}</h3>
        <p className="wk-card-tagline">{section.tagline}</p>
      </header>
      <div className="wk-card-cover">
        <img src={section.cover} alt="" decoding="async" style={{ objectPosition: section.coverPosition, objectFit: section.coverFit }} />
      </div>
      <ul className="wk-list">
        {section.items.map((it) => (
          <li key={it.name}>
            <button className="wk-line" onClick={() => onOpen(it)}>
              <span className="wk-line-name">{it.name}</span>
              <span className="wk-line-meta">
                {it.meta}
                {it.tags && <i>{it.tags.join(' · ')}</i>}
              </span>
              <span className="wk-line-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          </li>
        ))}
      </ul>
    </article>
  )
}

function Detail({ item, onClose }: { item: WorkItem; onClose: () => void }) {
  const doc = getWorkDoc(item.slug)
  const title = doc?.title || item.name
  const sub = item.meta || doc?.role
  const tags = doc?.tags || item.tags
  return (
    <>
      <motion.div className="wk-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />
      <motion.div
        className="wk-detail"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <div className="wk-close-row">
          <button className="wk-close" onClick={onClose} aria-label="Close">
            Close ✕
          </button>
        </div>
        {doc?.banner && (
          <div className="wk-banner">
            <img src={doc.banner} alt="" />
          </div>
        )}
        <div className="wk-article">
          <header>
            <h3>{title}</h3>
            {sub && <p className="wk-sub">{sub}</p>}
            {tags && (
              <ul className="wk-tags">
                {tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </header>
          {doc?.body && (
            <div className="wk-md">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {doc.body}
              </ReactMarkdown>
            </div>
          )}
          {doc?.link && (
            <a className="btn btn-solid" href={doc.link} target="_blank" rel="noopener noreferrer">
              View repository ↗
            </a>
          )}
        </div>
      </motion.div>
    </>
  )
}

export default function Works() {
  const [active, setActive] = useState<WorkItem | null>(null)
  const galleryRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: galleryRef, offset: ['start start', 'end end'] })
  const [range, setRange] = useState(0)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const measure = () => setRange(Math.max(0, el.scrollWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const x = useTransform(scrollYProgress, [0, 1], [0, -range])
  const hint = useTransform(scrollYProgress, [0.8, 1], [1, 0])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [active])

  return (
    <section id="projects" className="works">
      <div className="wk-gallery" ref={galleryRef} style={{ height: `calc(100vh + ${range}px)` }}>
        <div className="wk-sticky">
          <div className="wk-top">
            <h2 className="wk-title">{WORKS.title}</h2>
            <motion.span className="wk-hint" style={{ opacity: hint }}>
              Keep scrolling →
            </motion.span>
          </div>
          <motion.div className="wk-track" ref={trackRef} style={{ x }}>
            {WORKS.sections.map((s) => (
              <Card key={s.id} section={s} onOpen={setActive} />
            ))}
          </motion.div>
          <div className="wk-progress" aria-hidden="true">
            <motion.i style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
      {createPortal(
        <AnimatePresence>{active && <Detail key={active.name} item={active} onClose={() => setActive(null)} />}</AnimatePresence>,
        document.body,
      )}
    </section>
  )
}
