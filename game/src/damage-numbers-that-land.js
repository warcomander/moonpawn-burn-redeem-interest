// Feel that survives a still screenshot: frozen damage numbers, the
// dashed intent arrow, lane highlight and hull flash are rendered as
// DOM state, and live play animates cards sliding/flipping into place
// with procedural bell, wave and pawn-stamp sounds.
export function damageNumberHtml(value, good = false, style = '') {
  return `<div class="damage-number${good ? ' good' : ''}" style="${style}">${value}</div>`;
}
export function intentArrowHtml(laneName) {
  return `<div class="intent-arrow">&#9660; STRIKES ${laneName} NEXT &#9660;</div>`;
}
let audioCtx = null;
export function playPawnStampSound(muted) { tone(muted, 180, 0.16, 'square'); tone(muted, 90, 0.22, 'sine'); }
export function playDeploySnapSound(muted) { tone(muted, 520, 0.1, 'triangle'); tone(muted, 780, 0.12, 'triangle'); }
export function playHullHitSound(muted) { tone(muted, 70, 0.3, 'sawtooth'); }
export function playRedeemBellSound(muted) { tone(muted, 1046, 0.25, 'sine'); tone(muted, 1568, 0.3, 'sine'); }
function tone(muted, freq, seconds, type) {
  if (muted || typeof window === 'undefined') return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + seconds);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + seconds);
  } catch { /* audio is decoration, never a blocker */ }
}
