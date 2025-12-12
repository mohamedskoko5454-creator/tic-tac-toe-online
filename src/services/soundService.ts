/**
 * Sound Service
 * 
 * Provides sound effects for the game using the Web Audio API.
 * Generates sounds programmatically without external audio files.
 */

// Audio context singleton - created on first use
let audioContext: AudioContext | null = null;
let isMuted = false;

/**
 * Get or create the AudioContext
 */
function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Toggle mute state
 */
export function toggleMute(): boolean {
  isMuted = !isMuted;
  localStorage.setItem('sound-muted', isMuted.toString());
  return isMuted;
}

/**
 * Get mute state
 */
export function getMuted(): boolean {
  const saved = localStorage.getItem('sound-muted');
  if (saved !== null) {
    isMuted = saved === 'true';
  }
  return isMuted;
}

/**
 * Set mute state
 */
export function setMuted(muted: boolean): void {
  isMuted = muted;
  localStorage.setItem('sound-muted', muted.toString());
}

/**
 * Play a beep sound with specified frequency and duration
 */
export function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.3
): void {
  if (isMuted) return;

  try {
    const ctx = getAudioContext();

    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch (error) {
    console.warn('Failed to play sound:', error);
  }
}

/**
 * Play a sequence of tones
 */
function playSequence(
  tones: Array<{ frequency: number; duration: number; delay: number }>,
  type: OscillatorType = 'sine',
  volume: number = 0.3
): void {
  if (isMuted) return;

  tones.forEach(({ frequency, duration, delay }) => {
    setTimeout(() => {
      playTone(frequency, duration, type, volume);
    }, delay * 1000);
  });
}

// ============================================================================
// Game Sound Effects
// ============================================================================

/**
 * Sound when Player X places a mark
 */
export function playMoveX(): void {
  playTone(800, 0.08, 'square', 0.2);
}

/**
 * Sound when Player O places a mark
 */
export function playMoveO(): void {
  playTone(600, 0.1, 'sine', 0.25);
}

/**
 * Sound when a player wins - Happy ascending melody
 */
export function playVictory(): void {
  playSequence([
    { frequency: 523, duration: 0.15, delay: 0 },     // C5
    { frequency: 659, duration: 0.15, delay: 0.12 },  // E5
    { frequency: 784, duration: 0.15, delay: 0.24 },  // G5
    { frequency: 1047, duration: 0.3, delay: 0.36 },  // C6
  ], 'sine', 0.25);
}

/**
 * Sound when the game ends in a draw
 */
export function playDraw(): void {
  playSequence([
    { frequency: 400, duration: 0.2, delay: 0 },
    { frequency: 350, duration: 0.3, delay: 0.2 },
  ], 'triangle', 0.2);
}

/**
 * Sound when a player loses
 */
export function playLose(): void {
  playSequence([
    { frequency: 400, duration: 0.2, delay: 0 },
    { frequency: 350, duration: 0.2, delay: 0.15 },
    { frequency: 300, duration: 0.3, delay: 0.3 },
  ], 'sawtooth', 0.15);
}

/**
 * Sound when player joins the room
 */
export function playJoin(): void {
  playTone(880, 0.15, 'sine', 0.2);
}

/**
 * Sound for button clicks
 */
export function playClick(): void {
  playTone(1000, 0.05, 'square', 0.1);
}

/**
 * Sound for errors
 */
export function playError(): void {
  playTone(200, 0.15, 'sawtooth', 0.15);
}

/**
 * Sound for game start
 */
export function playGameStart(): void {
  playSequence([
    { frequency: 440, duration: 0.1, delay: 0 },
    { frequency: 554, duration: 0.1, delay: 0.1 },
    { frequency: 659, duration: 0.15, delay: 0.2 },
  ], 'sine', 0.2);
}

// ============================================================================
// NEW Sound Effects
// ============================================================================

/**
 * Achievement unlocked sound - Triumphant fanfare
 */
export function playAchievement(): void {
  playSequence([
    { frequency: 523, duration: 0.1, delay: 0 },      // C5
    { frequency: 659, duration: 0.1, delay: 0.08 },   // E5
    { frequency: 784, duration: 0.1, delay: 0.16 },   // G5
    { frequency: 1047, duration: 0.1, delay: 0.24 },  // C6
    { frequency: 1319, duration: 0.25, delay: 0.32 }, // E6
  ], 'sine', 0.3);
}

/**
 * Level up sound - Ascending sparkle
 */
export function playLevelUp(): void {
  playSequence([
    { frequency: 440, duration: 0.08, delay: 0 },
    { frequency: 554, duration: 0.08, delay: 0.06 },
    { frequency: 659, duration: 0.08, delay: 0.12 },
    { frequency: 880, duration: 0.08, delay: 0.18 },
    { frequency: 1047, duration: 0.1, delay: 0.24 },
    { frequency: 1319, duration: 0.15, delay: 0.30 },
    { frequency: 1760, duration: 0.25, delay: 0.38 },
  ], 'sine', 0.25);
}

/**
 * Countdown tick sound
 */
export function playTick(): void {
  playTone(1200, 0.03, 'square', 0.15);
}

/**
 * Countdown final tick (last second)
 */
export function playTickFinal(): void {
  playTone(800, 0.08, 'square', 0.25);
}

/**
 * AI thinking sound
 */
export function playAIThinking(): void {
  playSequence([
    { frequency: 300, duration: 0.05, delay: 0 },
    { frequency: 350, duration: 0.05, delay: 0.08 },
    { frequency: 300, duration: 0.05, delay: 0.16 },
  ], 'sine', 0.1);
}

/**
 * AI move sound
 */
export function playAIMove(): void {
  playSequence([
    { frequency: 500, duration: 0.06, delay: 0 },
    { frequency: 700, duration: 0.08, delay: 0.05 },
  ], 'triangle', 0.2);
}

/**
 * Message received sound
 */
export function playMessage(): void {
  playSequence([
    { frequency: 800, duration: 0.06, delay: 0 },
    { frequency: 1000, duration: 0.08, delay: 0.05 },
  ], 'sine', 0.15);
}

/**
 * Emoji reaction sound
 */
export function playEmoji(): void {
  playTone(1200, 0.08, 'sine', 0.15);
}

/**
 * Streak milestone sound
 */
export function playStreak(): void {
  playSequence([
    { frequency: 600, duration: 0.08, delay: 0 },
    { frequency: 800, duration: 0.08, delay: 0.06 },
    { frequency: 1000, duration: 0.12, delay: 0.12 },
  ], 'sine', 0.2);
}

/**
 * Countdown end / Go! sound
 */
export function playGo(): void {
  playSequence([
    { frequency: 523, duration: 0.15, delay: 0 },
    { frequency: 784, duration: 0.2, delay: 0.12 },
  ], 'square', 0.25);
}

/**
 * Button hover sound (subtle)
 */
export function playHover(): void {
  playTone(1500, 0.02, 'sine', 0.05);
}

/**
 * Pop sound (for animations)
 */
export function playPop(): void {
  playTone(400, 0.06, 'sine', 0.2);
}

/**
 * Whoosh sound (for transitions)
 */
export function playWhoosh(): void {
  const ctx = getAudioContext();
  if (isMuted) return;

  try {
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.15);
  } catch (error) {
    console.warn('Failed to play sound:', error);
  }
}

/**
 * Coin/point sound
 */
export function playCoin(): void {
  playSequence([
    { frequency: 1200, duration: 0.05, delay: 0 },
    { frequency: 1800, duration: 0.08, delay: 0.04 },
  ], 'square', 0.15);
}

/**
 * Negative/wrong sound
 */
export function playWrong(): void {
  playSequence([
    { frequency: 250, duration: 0.08, delay: 0 },
    { frequency: 200, duration: 0.1, delay: 0.08 },
  ], 'sine', 0.08);
}

/**
 * Wheel spin sound
 */
export function playWheelSpin(): void {
  // Rapid clicking sound that slows down
  const clicks = 20;
  for (let i = 0; i < clicks; i++) {
    const delay = i * 0.1 + (i * i * 0.01);
    setTimeout(() => {
      if (i < clicks - 3) playTick();
    }, delay * 1000);
  }
}

/**
 * Dice roll sound
 */
export function playDice(): void {
  playSequence([
    { frequency: 800, duration: 0.04, delay: 0 },
    { frequency: 700, duration: 0.04, delay: 0.05 },
    { frequency: 600, duration: 0.04, delay: 0.1 },
    { frequency: 900, duration: 0.04, delay: 0.15 },
    { frequency: 750, duration: 0.04, delay: 0.2 },
  ], 'square', 0.15);
}

/**
 * Purchase sound (Cash register style)
 */
export function playPurchase(): void {
  playSequence([
    { frequency: 1200, duration: 0.06, delay: 0 },
    { frequency: 1600, duration: 0.15, delay: 0.08 },
  ], 'sine', 0.3);
}

/**
 * Unlock item sound (Magical chime)
 */
export function playUnlock(): void {
  playSequence([
    { frequency: 523, duration: 0.08, delay: 0 },
    { frequency: 659, duration: 0.08, delay: 0.06 },
    { frequency: 784, duration: 0.08, delay: 0.12 },
    { frequency: 1047, duration: 0.2, delay: 0.18 },
    { frequency: 1568, duration: 0.3, delay: 0.24 },
  ], 'triangle', 0.2);
}

/**
 * Magic 8 Ball reveal sound (Mysterious)
 */
export function playMagic8(): void {
  playSequence([
    { frequency: 200, duration: 0.2, delay: 0 },
    { frequency: 400, duration: 0.3, delay: 0.15 },
    { frequency: 800, duration: 0.4, delay: 0.4 },
  ], 'sine', 0.2);
}

/**
 * Daily Deal available sound (Exciting)
 */
export function playDailyDeal(): void {
  playSequence([
    { frequency: 600, duration: 0.1, delay: 0 },
    { frequency: 1200, duration: 0.1, delay: 0.1 },
    { frequency: 600, duration: 0.1, delay: 0.2 },
    { frequency: 1200, duration: 0.2, delay: 0.3 },
  ], 'square', 0.2);
}
