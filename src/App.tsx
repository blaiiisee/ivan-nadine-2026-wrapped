import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Gallery, Guess, Reveal, StoryArtwork } from './views'
import { dates, photoUrl, story, type DateId, type QuizId } from './story'
import { useStoryAudio } from './useStoryAudio'

type GuessState = { value: string; checked: boolean }

type Session = {
  step: number
  guesses: Record<QuizId, GuessState>
  card: number
  favorite: DateId | null
  dateResponseOpen?: boolean
}

const storageKey = 'ivan-nadine-wrapped-2026'
const freshSession: Session = {
  step: 0,
  guesses: { nadine: { value: '', checked: false }, ivan: { value: '', checked: false } },
  card: 0,
  favorite: null,
}

function readSession(): Session {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) {
      const saved: Session = JSON.parse(raw)
      if (
        Number.isInteger(saved.step) && saved.step >= 0 && saved.step < story.length &&
        Number.isInteger(saved.card) && saved.card >= 0 && saved.card < dates.length &&
        (saved.favorite === null || dates.some((date) => date.id === saved.favorite)) &&
        [saved.guesses.nadine, saved.guesses.ivan].every(
          (guess) => typeof guess.value === 'string' && typeof guess.checked === 'boolean',
        )
      ) return saved
    }
  } catch {
    // The story also runs when storage is unavailable or contains old data.
  }
  return freshSession
}

function ordinal(number: number) {
  return String(number).padStart(2, '0')
}

const interactive = 'button, a, input, form, label, [data-local-gesture]'

export function App() {
  const [session, setSession] = useState(readSession)
  const [direction, setDirection] = useState(1)
  const { music, fallbackEffect, muted, toggleSound, playTransition } = useStoryAudio()
  const surface = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const previousStep = useRef(session.step)
  const reducedMotion = useReducedMotion()
  const { step } = session
  const page = story[step]
  const dateResponseOpen = page.kind === 'gallery' && session.dateResponseOpen === true
  const tapToAdvance = page.kind !== 'guess' && page.kind !== 'gallery' && page.kind !== 'ending'

  useEffect(() => {
    try {
      if (session === freshSession) sessionStorage.removeItem(storageKey)
      else sessionStorage.setItem(storageKey, JSON.stringify(session))
    } catch {
      // Keep navigation available in private or restricted contexts.
    }
  }, [session])

  useEffect(() => {
    if (previousStep.current !== step) surface.current?.focus({ preventScroll: true })
    previousStep.current = step
    const next = story[step + 1]
    const photo = next && ('photo' in next ? next.photo : next.kind === 'gallery' ? dates[0].photo : undefined)
    if (photo) new Image().src = photoUrl(photo)
  }, [step])

  useEffect(() => {
    const viewport = window.visualViewport
    const element = stage.current
    if (page.kind !== 'guess' || !viewport || !element) return

    function resizeForKeyboard() {
      if (!viewport || !element) return
      if (document.activeElement instanceof HTMLInputElement && viewport.height < window.innerHeight - 100) {
        element.style.setProperty('--keyboard-height', `${viewport.height}px`)
        document.activeElement.form?.scrollIntoView({ block: 'nearest' })
      } else {
        element.style.removeProperty('--keyboard-height')
      }
    }

    viewport.addEventListener('resize', resizeForKeyboard)
    element.addEventListener('focusout', resizeForKeyboard)
    return () => {
      viewport.removeEventListener('resize', resizeForKeyboard)
      element.removeEventListener('focusout', resizeForKeyboard)
      element.style.removeProperty('--keyboard-height')
    }
  }, [page.kind])

  function move(offset: number) {
    if (!(dateResponseOpen && offset < 0) && step + offset >= 0 && step + offset < story.length) {
      playTransition(offset)
    }
    setDirection(offset)
    setSession((current) => ({
      ...current,
      dateResponseOpen: false,
      step: dateResponseOpen && offset < 0 ? current.step : Math.min(story.length - 1, Math.max(0, current.step + offset)),
    }))
  }

  function replay() {
    playTransition(1)
    setDirection(1)
    setSession(freshSession)
  }

  function handleTap(event: MouseEvent<HTMLElement>) {
    if (tapToAdvance && event.target instanceof Element && !event.target.closest(interactive)) move(1)
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
    if (!(event.target instanceof Element) || event.target.closest(interactive)) return
    if (event.key === 'ArrowLeft' && step > 0) {
      event.preventDefault()
      move(-1)
    } else if (tapToAdvance && ['ArrowRight', ' ', 'Enter'].includes(event.key)) {
      event.preventDefault()
      move(1)
    }
  }

  function chooseDate(date: DateId) {
    if (date === 'other') playTransition(1)
    setDirection(1)
    setSession((current) => ({
      ...current,
      favorite: date,
      dateResponseOpen: date !== 'other',
      step: date === 'other' ? current.step + 1 : current.step,
    }))
  }

  return (
    <div className="viewport">
      <audio ref={music} loop preload="metadata" src={`${import.meta.env.BASE_URL}audio/forget-me-not.mp3`} />
      <audio ref={fallbackEffect} preload="none" src={`${import.meta.env.BASE_URL}audio/transition-whoosh.wav`} />
      <div className="desk-art" aria-hidden="true"><i /><i /><i /></div>
      <div className={`stage theme-${page.theme}`} onKeyDown={handleKeys} ref={stage}>
        <header className="story-header">
          <div className="progress" role="progressbar" aria-label="Story progress" aria-valuemin={1} aria-valuemax={story.length} aria-valuenow={step + 1}>
            {story.map((_, index) => (
              <span key={index} className={index === step ? 'current' : index < step ? 'complete' : undefined} />
            ))}
          </div>
          <div className="story-nav">
            <button className="back-button" disabled={step === 0} onClick={() => move(-1)}>
              <ArrowLeft size={16} aria-hidden="true" /> Back
            </button>
            <div className="story-meta">
              <span className="nav-count" aria-hidden="true">{ordinal(step + 1)} / {story.length}</span>
              <button className="sound-button" onClick={toggleSound} aria-label={muted ? 'Unmute sound' : 'Mute sound'}>
                {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </header>

        <main
          className={`story-surface surface-${page.kind}`}
          aria-label={`${page.chapter}, page ${step + 1} of ${story.length}`}
          tabIndex={-1}
          ref={surface}
          onClick={handleTap}
        >
          <motion.div
            key={step}
            className="scene"
            initial={reducedMotion ? false : { opacity: 0.4, y: 13 * direction }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
          >
            {page.kind === 'guess' ? (
              <Guess
                page={page}
                guess={session.guesses[page.quiz]}
                onChange={(next) => setSession((current) => ({ ...current, guesses: { ...current.guesses, [page.quiz]: next } }))}
                onReveal={() => move(1)}
              />
            ) : page.kind === 'reveal' ? <Reveal page={page} /> : page.kind === 'gallery' ? (
              <Gallery
                active={session.card}
                favorite={session.favorite}
                responseOpen={dateResponseOpen}
                onBrowse={(index) => setSession((current) => ({ ...current, card: index }))}
                onChoose={chooseDate}
                onContinue={() => move(1)}
              />
            ) : 'photo' in page ? <StoryArtwork page={page} onReplay={replay} /> : null}
          </motion.div>
        </main>

        {tapToAdvance && (
          <footer className="story-footer">
            <button className={`advance-button${step === 0 ? ' start-button' : ''}`} onClick={() => move(1)} aria-label={step === 0 ? 'Tap to advance' : 'Next page'}>
              {step === 0 ? <><ArrowDown size={17} aria-hidden="true" /> Tap to advance</> : <ArrowRight size={21} aria-hidden="true" />}
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}
