let lastHapticTimestamp = 0;

/**
 * Triggers a subtle native haptic vibration (default 12ms) on supported browsers/devices.
 * Guarded against unsupported APIs and throttled to prevent duplicate pulses during rapid taps.
 *
 * @param {number} [duration=12]
 * @param {number} [throttleMs=180]
 */
export function triggerHaptic(duration = 12, throttleMs = 180) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastHapticTimestamp < throttleMs) return;
  lastHapticTimestamp = now;

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(duration);
    }
  } catch {}
}
