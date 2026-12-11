import { useEffect, useRef, useState } from 'react'

const soundPreference = 'ivan-nadine-wrapped-sound'
const whooshDuration = 0.42

function readMuted() {
  try {
    return sessionStorage.getItem(soundPreference) === 'muted'
  } catch {
    return false
  }
}

function createWhoosh(context: AudioContext) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * whooshDuration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) {
    samples[index] = Math.random() * 2 - 1
  }
  return buffer
}

export function useStoryAudio() {
  const [muted, setMuted] = useState(readMuted)
  const music = useRef<HTMLAudioElement>(null)
  const fallbackEffect = useRef<HTMLAudioElement>(null)
  const context = useRef<AudioContext | null>(null)
  const whoosh = useRef<AudioBuffer | null>(null)
  const activeWhoosh = useRef<AudioBufferSourceNode | null>(null)

  useEffect(() => () => {
    const audio = context.current
    context.current = null
    whoosh.current = null
    activeWhoosh.current = null
    if (audio) void audio.close().catch(() => {})
  }, [])

  function startMusic() {
    const track = music.current
    if (track && typeof AudioContext !== 'undefined' && !context.current) {
      try {
        const audio = new AudioContext()
        audio.createMediaElementSource(track).connect(audio.destination)
        context.current = audio
      } catch {
        // Native media playback is available if the browser cannot create an audio graph.
      }
    }
    const audio = context.current
    if (audio && audio.state !== 'running') void audio.resume().catch(() => {})
    if (music.current?.paused) void music.current.play().catch(() => {})
    return audio
  }

  function toggleSound() {
    const nextMuted = !muted
    setMuted(nextMuted)
    try {
      sessionStorage.setItem(soundPreference, nextMuted ? 'muted' : 'enabled')
    } catch {
      // The control also works when session storage is unavailable.
    }
    if (nextMuted) {
      music.current?.pause()
      fallbackEffect.current?.pause()
      activeWhoosh.current?.stop()
    } else {
      startMusic()
    }
  }

  function playTransition(direction: number) {
    if (muted) return
    const audio = startMusic()
    if (!audio) {
      const effect = fallbackEffect.current
      if (effect) {
        effect.currentTime = 0
        void effect.play().catch(() => {})
      }
      return
    }
    const start = audio.currentTime
    const sweep = audio.createBiquadFilter()
    sweep.type = 'bandpass'
    sweep.Q.value = 0.75
    sweep.frequency.setValueAtTime(direction > 0 ? 780 : 1800, start)
    sweep.frequency.exponentialRampToValueAtTime(direction > 0 ? 1800 : 780, start + whooshDuration)

    const volume = audio.createGain()
    volume.gain.setValueAtTime(0.001, start)
    volume.gain.exponentialRampToValueAtTime(0.13, start + 0.13)
    volume.gain.exponentialRampToValueAtTime(0.001, start + whooshDuration)

    const source = audio.createBufferSource()
    source.buffer = whoosh.current ??= createWhoosh(audio)
    source.connect(sweep).connect(volume).connect(audio.destination)
    activeWhoosh.current?.stop()
    activeWhoosh.current = source
    source.onended = () => {
      sweep.disconnect()
      volume.disconnect()
      if (activeWhoosh.current === source) activeWhoosh.current = null
    }
    source.start(start)
  }

  return { music, fallbackEffect, muted, toggleSound, playTransition }
}
