export type Photo = {
  file: string
  alt: string
  position?: string
}

export type Theme = 'lilac' | 'lime' | 'pink' | 'blue' | 'peach' | 'cream'
export type QuizId = 'nadine' | 'ivan'

type Base = { theme: Theme; chapter: string }
type PhotoPage = Base & {
  kind: 'photo'
  title: string
  label?: string
  detail?: string
  date?: string
  visitCount?: number
  layout: 'yabu' | 'portrait' | 'scenic' | 'tilted' | 'bold' | 'memory' | 'question' | 'island'
  photo: Photo
}

export type QuizPage = Base & { kind: 'guess' | 'reveal'; quiz: QuizId }

export type StoryPage =
  | (Base & { kind: 'intro' | 'ending'; photo: Photo })
  | PhotoPage
  | QuizPage
  | (Base & { kind: 'gallery' })

export const openingNote = 'Every bite, every date, and all the little things in between.'
export const openingCredit = 'Made with love by Ivan, with some help from ChatGPT'
export const closingNote = 'Here’s to everything 2026 gave us, and everything we still get to do together.'
export const ivanSmsNumber = '+639171127352'

export const quizzes = {
  nadine: {
    question: 'Can you guess how many times you messaged me “I love you”?',
    answer: 175,
    lead: 'You said “I love you”',
  },
  ivan: {
    question: 'Now guess how many times I messaged you “I love you”.',
    answer: 252,
    lead: 'I said “I love you”',
  },
} as const

export const story: readonly StoryPage[] = [
  { kind: 'intro', theme: 'lilac', chapter: '2026 Wrapped', photo: { file: '00-intro.jpg', alt: 'Ivan and Nadine together' } },
  { kind: 'photo', theme: 'lime', chapter: 'Dine-in', layout: 'yabu', label: 'First restaurant of the year', title: 'Yabu', date: '2026-01-08', photo: { file: '01-yabu-first-visit.jpg', alt: 'Our first Yabu visit of the year' } },
  { kind: 'photo', theme: 'pink', chapter: 'Dine-in', layout: 'portrait', label: 'Valentine’s restaurant', title: 'Nena’s Sanctuary', photo: { file: '02-nenas-sanctuary.jpg', alt: 'Valentine’s at Nena’s Sanctuary', position: '50% 40%' } },
  { kind: 'photo', theme: 'blue', chapter: 'Dine-in', layout: 'scenic', label: 'Most romantic restaurant', title: 'Sta. Fe Beach Club', detail: 'Bantayan', date: '2026-03-23', photo: { file: '03-sta-fe-beach-club.jpg', alt: 'Sta. Fe Beach Club in Bantayan' } },
  { kind: 'photo', theme: 'peach', chapter: 'Dine-in', layout: 'tilted', label: 'Restaurant with the most unique food', title: 'Tahanan Bistro', detail: 'Antipolo', date: '2026-06-07', photo: { file: '04-tahanan-bistro.jpg', alt: 'Our meal at Tahanan Bistro in Antipolo' } },
  { kind: 'photo', theme: 'lilac', chapter: 'Dine-in', layout: 'bold', label: 'New standout favorite', title: 'Wok it out', detail: 'Our new dimsum fave!', photo: { file: '05-wok-it-out.jpg', alt: 'Our visit to Wok it out' } },
  { kind: 'photo', theme: 'lime', chapter: 'Dine-in', layout: 'yabu', label: 'Most times dined in', title: 'Yabu', visitCount: 7, photo: { file: '06-yabu-top-restaurant.jpg', alt: 'Another Yabu memory' } },
  { kind: 'guess', theme: 'pink', chapter: 'Messages', quiz: 'nadine' },
  { kind: 'reveal', theme: 'pink', chapter: 'Messages', quiz: 'nadine' },
  { kind: 'guess', theme: 'blue', chapter: 'Messages', quiz: 'ivan' },
  { kind: 'reveal', theme: 'blue', chapter: 'Messages', quiz: 'ivan' },
  { kind: 'photo', theme: 'cream', chapter: 'Favorite dates', layout: 'memory', title: 'My favorite date', detail: 'That one night in Capitol Commons when we made tambay at Tofu’s trunk.', date: '2026-09-26', photo: { file: '11-capitol-commons.jpg', alt: 'Our night at Capitol Commons' } },
  { kind: 'photo', theme: 'peach', chapter: 'Favorite dates', layout: 'question', title: 'Which one was yours?', photo: { file: '12-favorite-date.jpg', alt: 'A photo of us on a date' } },
  { kind: 'gallery', theme: 'lilac', chapter: 'Favorite dates' },
  { kind: 'photo', theme: 'blue', chapter: 'The day I’d replay', layout: 'island', label: 'The day I’d replay', title: 'Bantayan Island Hopping!', photo: { file: '14-bantayan-island-hopping.jpg', alt: 'Island hopping in Bantayan' } },
  { kind: 'ending', theme: 'lilac', chapter: '2026 Wrapped', photo: { file: '15-ending.jpg', alt: 'A favorite photo of Ivan and Nadine' } },
]

export const dates = [
  { id: 'bantayan', title: 'Bantayan Island', theme: 'blue', response: 'I loved our first flight together! Definitely one of our core memories.', photo: { file: '13a-bantayan-island.jpg', alt: 'Our Bantayan Island date' } },
  { id: 'valentines', title: 'Valentine’s', theme: 'pink', response: 'These were probably my best flowers, and my best restaurant pick scenery-wise!', photo: { file: '13b-valentines.jpg', alt: 'Our Valentine’s date' } },
  { id: 'pinto', title: 'Pinto Art Museum Part 2', theme: 'lime', response: 'Pinto was so nice, we had to go there twice, right?', photo: { file: '13c-pinto-art-museum.jpg', alt: 'Our second Pinto Art Museum date' } },
  { id: 'gabriela', title: 'Gabriela: The Musical', theme: 'peach', response: 'Your wish granted, and a newly-formed appreciation from me!', photo: { file: '13d-gabriela-the-musical.jpg', alt: 'Our date at Gabriela: The Musical' } },
  { id: 'other', title: 'Other: Text me!', theme: 'cream', photo: { file: '13e-other-date.jpg', alt: 'A candid photo of us' } },
] as const

export type DateId = (typeof dates)[number]['id']

export function photoUrl(photo: Photo) {
  return `${import.meta.env.BASE_URL}photos/${photo.file}`
}
