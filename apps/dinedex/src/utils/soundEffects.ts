// POS Sound Effects Utility

class SoundEffects {
  private audioContext: AudioContext | null = null
  private enabled: boolean = true

  constructor() {
    // Initialize on user interaction to comply with browser autoplay policies
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  // Enable/disable sounds
  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  // Beep for adding items to cart
  playAddItem() {
    if (!this.enabled || !this.audioContext) return
    this.playBeep(800, 0.1, 'sine')
  }

  // Beep for removing items
  playRemoveItem() {
    if (!this.enabled || !this.audioContext) return
    this.playBeep(400, 0.15, 'sine')
  }

  // Success beep for payment completion
  playSuccess() {
    if (!this.enabled || !this.audioContext) return
    this.playBeep(600, 0.1, 'sine')
    setTimeout(() => this.playBeep(800, 0.15, 'sine'), 100)
  }

  // Error beep
  playError() {
    if (!this.enabled || !this.audioContext) return
    this.playBeep(200, 0.2, 'sawtooth')
  }

  // Scan/barcode beep
  playScan() {
    if (!this.enabled || !this.audioContext) return
    this.playBeep(1000, 0.08, 'square')
  }

  // Generic beep function
  private playBeep(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine'
  ) {
    if (!this.audioContext) return

    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = frequency
    oscillator.type = type

    // Envelope for smoother sound
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime)
    gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.01)
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + duration)
  }
}

// Export singleton instance
export const soundEffects = new SoundEffects()
