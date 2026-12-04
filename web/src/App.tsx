import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import * as THREE from 'three'
import ChapterRail from './ui/ChapterRail'
import Resume from './ui/Resume'
import Works from './ui/Works'
import Design from './ui/Design'
import Scene from './scene/Scene'
import { chapterProgress } from './scene/choreography'

const base = import.meta.env.BASE_URL
const EMAIL = 'chamudithdesigns@gmail.com'

/** Shown when WebGL is unavailable or the scene throws. */
function Portrait() {
  return (
    <div className="scene-fallback">
      <img src={`${base}images/portrait.webp`} alt="Portrait of Chamudith Rajapaksha" />
    </div>
  )
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Portrait /> : this.props.children
  }
}

/** Hairline progress at the very top while the 3D portrait downloads. */
function LoadLine({ done }: { done: boolean }) {
  const { progress } = useProgress()
  return (
    <div className={`load-line ${done ? 'is-done' : ''}`} role="progressbar" aria-label="Loading 3D portrait" aria-valuenow={Math.round(progress)}>
      <span style={{ transform: `scaleX(${Math.max(0.04, progress / 100)})` }} />
    </div>
  )
}

export default function App() {
  const [chapter, setChapter] = useState(0)
  const [sceneVisible, setSceneVisible] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [ready, setReady] = useState(false)
  const raf = useRef(0)

  useEffect(() => {
    const update = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        setChapter(Math.min(6, Math.max(0, Math.round(chapterProgress()))))
        const projects = document.getElementById('projects')
        setSceneVisible(!projects || projects.getBoundingClientRect().top > window.innerHeight * 0.12)
        setScrolled(window.scrollY > 24)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      cancelAnimationFrame(raf.current)
      ro.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const onReady = useCallback(() => setReady(true), [])

  return (
    <div className="portfolio-shell">
      <LoadLine done={ready} />
      <div className={`scene-bg ${ready ? 'is-ready' : ''} ${sceneVisible ? '' : 'scene-inactive'}`} aria-hidden="true">
        <SceneBoundary>
          <Canvas
            fallback={<Portrait />}
            frameloop={sceneVisible ? 'always' : 'never'}
            dpr={[1, 1.5]}
            camera={{ position: [0, 1.6, 6.5], fov: 38, near: 0.1, far: 60 }}
            gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, powerPreference: 'high-performance' }}
          >
            <Suspense fallback={null}>
              <Scene onReady={onReady} />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      </div>
      {sceneVisible && <ChapterRail active={chapter} />}

      <header className={`site-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="brand" href="#home" aria-label="Chamudith Rajapaksha — home">
          CR<span>.</span>
        </a>
        <nav aria-label="Primary">
          <a href="#journey">Journey</a>
          <a href="#projects">Work</a>
          <a href="#design">Design</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="nav-mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
      </header>

      <main className="content">
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">Physics undergraduate · University of Colombo</p>
            <h1>
              Chamudith
              <br />
              <em>Rajapaksha</em>
            </h1>
            <p className="hero-description">
              I work between the lab bench and the keyboard. Right now that means control software for an OpenFlexure microscope and an
              undergraduate research project on Cu₂O/Cu SERS sensing.
            </p>
            <div className="hero-actions">
              <a className="btn btn-solid" href="#projects">
                Selected work
              </a>
              <a className="btn btn-text" href="#journey">
                Read the journey
              </a>
            </div>
          </div>
          <p className="hero-hint">Click an object to jump to its chapter</p>
          <a className="scroll-cue" href="#journey">
            <span>Scroll</span>
            <i aria-hidden="true" />
          </a>
        </section>

        <Resume />
        <Works />
        <Design />

        <section className="contact" id="contact">
          <figure className="contact-photo">
            <img src={`${base}images/portrait.webp`} alt="Chamudith Rajapaksha" loading="lazy" />
          </figure>
          <div className="contact-body">
            <p className="eyebrow">Contact</p>
            <h2>
              If you’re building something in optics, instrumentation or scientific software, <em>I’d like to hear about it.</em>
            </h2>
            <ul className="contact-links">
              <li>
                <a href={`mailto:${EMAIL}`}>
                  <span>Email</span>
                  <b>{EMAIL}</b>
                </a>
              </li>
              <li>
                <a href="https://github.com/Chamudith-R" target="_blank" rel="noreferrer">
                  <span>GitHub</span>
                  <b>Chamudith-R</b>
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com/in/chamudith-rajapaksha-67516036a/" target="_blank" rel="noreferrer">
                  <span>LinkedIn</span>
                  <b>chamudith-rajapaksha</b>
                </a>
              </li>
            </ul>
            <p className="tools">
              <span>Works with</span>
              Python · PyQt6 · MATLAB · scientific computing · optical instrumentation · data analysis · graphic design
            </p>
          </div>
        </section>

        <footer className="site-footer">
          <span>© 2026 Chamudith Rajapaksha</span>
          <span>
            3D portfolio code adapted from{' '}
            <a href="https://about.senbuzy.com" target="_blank" rel="noreferrer">
              Sen Zheng
            </a>{' '}
            (MIT licence)
          </span>
        </footer>
      </main>
    </div>
  )
}
