import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Copy, Heart, Image as ImageIcon, MessageCircle, RotateCcw, Sparkles, Star } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { closingNote, dates, ivanSmsNumber, openingCredit, openingNote, photoUrl, quizzes, type DateId, type Photo, type QuizPage, type StoryPage } from './story'

const easing = [0.22, 1, 0.36, 1] as const
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })

function PhotoFrame({ photo }: { photo: Photo }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading')
  return (
    <div className="photo-frame" data-photo={photo.file} data-status={status}>
      <div className="photo-graphic" aria-hidden="true">
        <span className="graphic-orbit" />
        <span className="graphic-ribbon" />
        <Star className="graphic-star" fill="currentColor" strokeWidth={0} />
        <span className="photo-icon"><ImageIcon size={21} strokeWidth={1.5} /></span>
      </div>
      {status !== 'failed' && (
        <img
          src={photoUrl(photo)}
          alt={photo.alt}
          draggable={false}
          decoding="async"
          style={{ objectPosition: photo.position }}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
        />
      )}
    </div>
  )
}

function PhotoEntrance({ photo, island = false }: { photo: Photo; island?: boolean }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="photo-mask"
      initial={reduced ? false : { clipPath: island ? 'inset(45% 0 45% 0)' : 'inset(8% 0 10% 0)' }}
      animate={{ clipPath: 'inset(0% 0 0% 0)' }}
      transition={{ duration: 1.32, ease: easing }}
    >
      <PhotoFrame photo={photo} />
    </motion.div>
  )
}

function Entrance({ children, className, direction = 0, delay = 0 }: {
  children: ReactNode
  className?: string
  direction?: number
  delay?: number
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { x: direction * 34, y: direction ? 0 : 12, opacity: 0 }}
      animate={{ x: 0, y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.92, ease: easing }}
    >
      {children}
    </motion.div>
  )
}

export function StoryArtwork({ page, onReplay }: {
  page: Extract<StoryPage, { photo: Photo }>
  onReplay: () => void
}) {
  if (page.kind === 'intro') {
    return (
      <article className="intro">
        <div className="intro-burst" aria-hidden="true" />
        <h1 className="sr-only">Ivan and Nadine’s 2026 Wrapped</h1>
        <div className="intro-title" aria-hidden="true">
          <Entrance direction={-1} className="intro-first">Ivan <span>&amp;</span></Entrance>
          <Entrance direction={1} delay={0.12} className="intro-last">Nadine</Entrance>
        </div>
        <div className="intro-photo">
          <PhotoEntrance photo={page.photo} />
          <div className="year-stamp" aria-hidden="true">2026<Sparkles /></div>
          <div className="intro-sticker" aria-hidden="true"><Heart fill="currentColor" /></div>
        </div>
        <Entrance className="intro-copy" delay={0.24}>
          <div className="intro-wordmark" aria-hidden="true">Wrapped!</div>
          <p className="tagline">A collection of our year.</p>
          <p className="story-note">{openingNote}</p>
          <p className="story-credit">{openingCredit}</p>
        </Entrance>
      </article>
    )
  }

  if (page.kind === 'ending') {
    return (
      <article className="ending">
        <div className="ending-photo"><PhotoEntrance photo={page.photo} /></div>
        <Entrance className="ending-copy">
          <h1>Here’s to us<span>.</span></h1>
          <p>{closingNote}</p>
          <button className="action primary" onClick={onReplay}><RotateCcw size={19} aria-hidden="true" /> See it again!</button>
        </Entrance>
      </article>
    )
  }

  if (page.kind !== 'photo') return null
  return (
    <article className={`photo-story layout-${page.layout}`}>
      <div className="story-photo"><PhotoEntrance photo={page.photo} island={page.layout === 'island'} /></div>
      <Entrance className="photo-copy" delay={0.12}>
        {page.label && <p className="eyebrow">{page.label}</p>}
        <h1>{page.title}</h1>
        {page.detail && <p className="photo-detail">{page.detail}</p>}
        {page.date && <time className="photo-date" dateTime={page.date}>{dateFormat.format(new Date(page.date))}</time>}
        {page.visitCount !== undefined && (
          <p className="visit-count">
            <strong>{page.visitCount}</strong>{' '}
            <span>visits <small>Based on photos</small></span>
          </p>
        )}
      </Entrance>
      <Star className="story-star" aria-hidden="true" fill="currentColor" strokeWidth={0} />
    </article>
  )
}

export function Guess({ page, guess, onChange, onReveal }: {
  page: QuizPage
  guess: { value: string; checked: boolean }
  onChange: (guess: { value: string; checked: boolean }) => void
  onReveal: () => void
}) {
  const { question, answer } = quizzes[page.quiz]
  const valid = /^\d+$/.test(guess.value)
  const difference = Math.abs(Number(guess.value) - answer)
  const feedback = !valid ? 'Enter a whole number of 0 or more.' :
    difference === 0 ? 'On the dot!' : difference <= 50 ? 'Close!' : 'Far off!'

  function checkGuess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onChange({ ...guess, checked: true })
    if (valid && document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
  }

  return (
    <article className="quiz">
      <div className="message-mark" aria-hidden="true"><Heart fill="currentColor" /></div>
      <Entrance>
        <p className="eyebrow">Messages</p>
        <h1>{question}</h1>
      </Entrance>
      <form className="guess-form" onSubmit={checkGuess} noValidate>
        <label className="eyebrow" htmlFor={`guess-${page.quiz}`}>Your guess</label>
        <input
          id={`guess-${page.quiz}`}
          name="guess"
          type="text"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          placeholder="0"
          value={guess.value}
          aria-invalid={guess.checked && !valid}
          aria-describedby="guess-feedback"
          onChange={(event) => onChange({ value: event.target.value.trim(), checked: false })}
        />
        <p id="guess-feedback" className="guess-feedback" role="status">{guess.checked && feedback}</p>
        <button className="action primary" type="submit">Check guess</button>
        {guess.checked && valid && <button className="action secondary" type="button" onClick={onReveal}>Reveal</button>}
      </form>
    </article>
  )
}

export function Reveal({ page }: { page: QuizPage }) {
  const quiz = quizzes[page.quiz]
  const reduced = useReducedMotion()
  return (
    <article className="reveal">
      <div className="reveal-orbit" aria-hidden="true" />
      <div className="reveal-heart" aria-hidden="true"><Heart fill="currentColor" /></div>
      <h1 className="sr-only">{quiz.lead} {quiz.answer} times</h1>
      <div className="reveal-type" aria-hidden="true">
        <Entrance className="reveal-label">{quiz.lead}</Entrance>
        <motion.span
          className="reveal-number"
          initial={reduced ? false : { scale: 1.42, rotate: 7, opacity: 0 }}
          animate={{ scale: 1, rotate: -5, opacity: 1 }}
          transition={{ duration: 1.32, ease: easing }}
        >{quiz.answer}</motion.span>
        <Entrance className="reveal-tail" delay={0.28}>times.</Entrance>
      </div>
    </article>
  )
}

const textPrompt = 'My favorite date was…'
const recipientOverride = import.meta.env.VITE_IVAN_SMS_NUMBER?.trim() ?? ''
const smsHref = `sms:${/^\+[1-9]\d{6,14}$/.test(recipientOverride) ? recipientOverride : ivanSmsNumber}`

export function Gallery({ active, favorite, responseOpen, onBrowse, onChoose, onContinue }: {
  active: number
  favorite: DateId | null
  responseOpen: boolean
  onBrowse: (index: number) => void
  onChoose: (date: DateId) => void
  onContinue: () => void
}) {
  const reduced = useReducedMotion()
  const [copyStatus, setCopyStatus] = useState('')
  const date = dates[active]

  function browse(offset: number) {
    setCopyStatus('')
    onBrowse(Math.max(0, Math.min(dates.length - 1, active + offset)))
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(textPrompt)
      setCopyStatus('Copied!')
    } catch {
      setCopyStatus('Select the prompt above to copy it.')
    }
  }

  if (responseOpen && 'response' in date) {
    return (
      <article className="gallery date-response">
        <div className={`response-photo theme-${date.theme}`}><PhotoEntrance photo={date.photo} /></div>
        <Entrance className="response-copy">
          <h1 tabIndex={-1} ref={(heading) => heading?.focus({ preventScroll: true })}>{date.title}</h1>
          <p>{date.response}</p>
        </Entrance>
        <button className="action primary" onClick={onContinue}>Continue</button>
      </article>
    )
  }

  return (
    <article className="gallery" data-local-gesture onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        browse(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}>
      <h1>Pick your favorite.</h1>
      <motion.div
        className="carousel-window"
        onPanEnd={(_, { offset }) => {
          if (Math.abs(offset.x) > 32 && Math.abs(offset.x) > Math.abs(offset.y)) browse(offset.x < 0 ? 1 : -1)
        }}
      >
        <motion.div
          className="carousel-track"
          initial={false}
          animate={{ x: `calc(${active * -100}% + ${active * 26}px)` }}
          transition={reduced ? { duration: 0 } : { duration: 0.72, ease: easing }}
        >
          {dates.map((option, index) => (
            <div className={`date-card theme-${option.theme}`} key={option.id} aria-hidden={index !== active}>
              <PhotoFrame photo={option.photo} />
              <h2>{option.title}</h2>
            </div>
          ))}
        </motion.div>
      </motion.div>
      <div className="carousel-controls">
        <button className="circle-button" aria-label="Previous date" disabled={active === 0} onClick={() => browse(-1)}><ArrowLeft aria-hidden="true" /></button>
        <span className="nav-count" aria-live="polite"><span className="sr-only">{date.title}, date </span>{active + 1} / {dates.length}</span>
        <button className="circle-button" aria-label="Next date" disabled={active === dates.length - 1} onClick={() => browse(1)}><ArrowRight aria-hidden="true" /></button>
      </div>
      {date.id === 'other' ? (
        <div className="gallery-actions other-actions">
          <p className="text-prompt">{textPrompt}</p>
          <a className="action primary text-ivan" href={smsHref}><MessageCircle size={19} aria-hidden="true" /> Text Ivan</a>
          <button className="action secondary" type="button" onClick={copyPrompt}><Copy size={16} aria-hidden="true" /> Copy prompt</button>
          <button className="action continue-button" type="button" onClick={() => onChoose(date.id)}>Continue</button>
          <span role="status" className="copy-status">{copyStatus}</span>
        </div>
      ) : (
        <div className="gallery-actions">
          <button className="action primary" onClick={() => onChoose(date.id)}>
            <Heart size={18} fill={favorite === date.id ? 'currentColor' : 'none'} aria-hidden="true" /> This one!
          </button>
        </div>
      )}
    </article>
  )
}
