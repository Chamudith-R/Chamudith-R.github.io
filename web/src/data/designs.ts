export interface DesignItem {
  id: string
  title: string
  tag: string
  w: number
  h: number
}

const base = import.meta.env.BASE_URL
export const designSrc = (id: string) => `${base}images/design/${id}.webp`

export const DESIGNS = {
  title: 'Graphic design',
  intro: 'Posters and social creatives: events, food, retail and services, in English and Sinhala.',
  items: [
    { id: 'thesis-bootcamp', title: 'Thesis & Dissertation Writing Bootcamp', tag: 'Event poster · Physics Society', w: 1000, h: 1000 },
    { id: 'biriyani', title: 'Roasted Chicken Biriyani Sawan', tag: 'Food promo', w: 777, h: 1100 },
    { id: 'polo-preorder', title: 'Society polo pre-order', tag: 'Merchandise · Physics Society', w: 1100, h: 1100 },
    { id: 'digital-wanaraya', title: 'The Digital Wanaraya', tag: 'Service ad', w: 1080, h: 1080 },
    { id: 'la-cakes', title: 'La Cakes & Bakes by Nadee', tag: 'Bakery post', w: 1080, h: 1080 },
    { id: 'shoe-collection', title: 'New Collection, Limited Edition', tag: 'Retail ad', w: 1080, h: 1080 },
    { id: 'video-editing', title: 'Video editing services', tag: 'Service ad', w: 1080, h: 1080 },
    { id: 'maha-shivratri', title: 'Maha Shivratri greeting', tag: 'Festival post · DK Event Management', w: 1080, h: 1080 },
  ] as DesignItem[],
}
