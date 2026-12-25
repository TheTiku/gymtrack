let audio: AudioContext | undefined

/** Hay que llamarla al tocar un botón: antes, el navegador no deja sonar nada. */
export function unlockSound() {
  audio ??= typeof AudioContext === 'undefined' ? undefined : new AudioContext()
  void audio?.resume()
}

export function beep(high = false) {
  if (!audio) return
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  const end = audio.currentTime + (high ? 0.4 : 0.12)
  tone.frequency.value = high ? 880 : 587
  volume.gain.setValueAtTime(0.25, audio.currentTime)
  volume.gain.exponentialRampToValueAtTime(0.001, end)
  tone.connect(volume).connect(audio.destination)
  tone.start()
  tone.stop(end)
}

/** Lo dice con la voz del móvil, si tiene una en español. */
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('es'))
  // La lista llega vacía al principio: entonces basta con pedir el idioma.
  if (!voice && speechSynthesis.getVoices().length > 0) return
  speechSynthesis.cancel()
  const phrase = new SpeechSynthesisUtterance(text)
  phrase.lang = voice?.lang ?? 'es-ES'
  if (voice) phrase.voice = voice
  speechSynthesis.speak(phrase)
}

export const stopSpeaking = () => 'speechSynthesis' in window && speechSynthesis.cancel()
