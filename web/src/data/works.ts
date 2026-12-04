export interface WorkItem {
  name: string
  meta?: string
  tags?: string[]
  slug?: string
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  cover: string
  coverPosition?: string
  coverFit?: 'cover' | 'contain'
  items: WorkItem[]
}

const img = (f: string) => `${import.meta.env.BASE_URL}images/${f}`

export const WORKS = {
  title: 'Selected work',
  sections: [
    {
      id: 'instrumentation',
      no: '01',
      title: 'Optical instrumentation',
      tagline: 'Physics · hardware · software',
      cover: img('microscope.webp'),
      coverPosition: '50% 38%',
      items: [{ name: 'OpenFlexure upright microscope', meta: '2026 · GUI development', slug: 'microscope', tags: ['Python', 'PyQt6'] }],
    },
    {
      id: 'research',
      no: '02',
      title: 'Research',
      tagline: 'Spectroscopy · machine learning',
      cover: img('spectrum.webp'),
      coverFit: 'contain',
      items: [{ name: 'Cu₂O/Cu SERS research', meta: 'Ongoing', slug: 'sers', tags: ['Raman', 'Data analysis'] }],
    },
    {
      id: 'computing',
      no: '03',
      title: 'Scientific computing',
      tagline: 'Mathematics · code',
      cover: img('computing.svg'),
      coverFit: 'contain',
      items: [{ name: 'Physics-informed heat conduction', meta: 'GitHub repository', slug: 'pinn', tags: ['Scientific computing'] }],
    },
    {
      id: 'ml',
      no: '04',
      title: 'Machine learning',
      tagline: 'Conformal prediction · radio astronomy',
      cover: img('pulsar-cover.webp'),
      coverFit: 'contain',
      items: [{ name: 'Conformal recall guarantees for pulsar candidates', meta: 'Manuscript draft', slug: 'pulsar', tags: ['HTRU', 'XGBoost'] }],
    },
  ] as WorkSection[],
}
