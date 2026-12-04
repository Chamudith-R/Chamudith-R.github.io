import { motion } from 'framer-motion'
import { FOCUS_POINTS } from '../data/focusPoints'

interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
}

const entries: ResumeEntry[] = [
  { period: '2008 – 2021', place: 'Dharmaraja College, Kandy', role: 'Secondary education', points: ['Foundation in science, mathematics and scouting.'] },
  { period: '2022', place: 'President’s Scout Award', role: 'Sri Lanka Scout Association', points: ['Recognition for leadership and community service.'] },
  {
    period: '2022 – present',
    place: 'University of Colombo',
    role: 'BSc (Hons) in Physics',
    points: [
      'Pure mathematics, applied mathematics and computer science alongside physics.',
      'Physics Society, Mathematical Society, Faculty of Science Media and Music Society.',
    ],
  },
  { period: 'From 2022', place: 'Sasnaka Sansada Foundation', role: 'Volunteer teacher', points: ['Academic enrichment sessions, student engagement and problem-solving.'] },
  {
    period: '2026',
    place: 'Scientific software & research',
    role: 'Physics undergraduate · researcher · developer',
    points: ['OpenFlexure upright microscope control software.', 'Spectroscopy, computational analysis and machine learning research.'],
  },
]

const EASE = [0.22, 1, 0.36, 1] as const
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.03 } } }
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-side={index >= 3 ? 'left' : 'right'}
      id={FOCUS_POINTS[index]}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <div className="tl-body">
        <motion.span className="tl-dot" variants={item} aria-hidden="true" />
        <motion.p className="tl-period" variants={item}>
          {entry.period}
        </motion.p>
        <motion.h3 className="tl-place" variants={item}>
          {entry.place}
        </motion.h3>
        {entry.role && (
          <motion.p className="tl-role" variants={item}>
            {entry.role}
          </motion.p>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={item}>
            {entry.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </motion.ul>
        )}
      </div>
    </motion.div>
  )
}

export default function Resume() {
  return (
    <section id="journey" className="resume">
      <motion.header
        className="resume-head"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <p className="eyebrow">Journey</p>
        <h2 className="resume-title">
          From Kandy to <em>Colombo</em>, and into the lab.
        </h2>
      </motion.header>
      <div className="timeline">
        {entries.map((e, i) => (
          <Entry key={e.place} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
