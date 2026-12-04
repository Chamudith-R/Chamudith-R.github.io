import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { DESIGNS, designSrc } from '../data/designs'

const EASE = [0.22, 1, 0.36, 1] as const

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const item = DESIGNS.items[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onStep(1)
      else if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose, onStep])
  return (
    <motion.div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <button ref={closeRef} className="lb-close" onClick={onClose}>
        Close ✕
      </button>
      <button className="lb-nav lb-prev" onClick={(e) => (e.stopPropagation(), onStep(-1))} aria-label="Previous design">
        ←
      </button>
      <button className="lb-nav lb-next" onClick={(e) => (e.stopPropagation(), onStep(1))} aria-label="Next design">
        →
      </button>
      <figure className="lb-figure" onClick={(e) => e.stopPropagation()}>
        <img key={item.id} src={designSrc(item.id)} alt={`${item.title} — ${item.tag}`} width={item.w} height={item.h} />
        <figcaption>
          <span className="lb-count">
            {String(index + 1).padStart(2, '0')} / {String(DESIGNS.items.length).padStart(2, '0')}
          </span>
          <b>{item.title}</b>
          <i>{item.tag}</i>
        </figcaption>
      </figure>
    </motion.div>
  )
}

export default function Design() {
  const [open, setOpen] = useState<number | null>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  // warm the cache once the 3D scene has had time to settle, so tiles are ready by the time you scroll here
  useEffect(() => {
    const t = window.setTimeout(() => DESIGNS.items.forEach((i) => (new Image().src = designSrc(i.id))), 3500)
    return () => window.clearTimeout(t)
  }, [])
  const close = useCallback(() => {
    setOpen(null)
    lastTrigger.current?.focus()
  }, [])
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + DESIGNS.items.length) % DESIGNS.items.length)), [])

  return (
    <section id="design" className="design">
      <motion.header
        className="dz-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div>
          <p className="eyebrow">Design</p>
          <h2 className="dz-title">{DESIGNS.title}</h2>
        </div>
        <p className="dz-intro">{DESIGNS.intro}</p>
      </motion.header>
      <div className="dz-grid">
        {DESIGNS.items.map((it, i) => (
          <motion.button
            key={it.id}
            className="dz-item"
            style={{ aspectRatio: `${it.w} / ${it.h}` }}
            onClick={(e) => {
              lastTrigger.current = e.currentTarget
              setOpen(i)
            }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: EASE, delay: (i % 3) * 0.06 }}
            aria-label={`Open ${it.title}`}
          >
            <img src={designSrc(it.id)} alt="" width={it.w} height={it.h} loading="lazy" decoding="async" />
            <span className="dz-cap">
              <b>{it.title}</b>
              <i>{it.tag}</i>
            </span>
          </motion.button>
        ))}
      </div>
      {createPortal(<AnimatePresence>{open !== null && <Lightbox index={open} onClose={close} onStep={step} />}</AnimatePresence>, document.body)}
    </section>
  )
}
