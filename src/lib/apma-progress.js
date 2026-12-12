const key = 'sai_apma_physics_20261206_v1'

export function hasPaperAnswers() {
  try {
    return Object.keys(JSON.parse(localStorage.getItem(key))?.records || {}).length > 0
  } catch { return false }
}

export function resetPaperProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved) localStorage.setItem(key, JSON.stringify({ ...saved, records: {} }))
  } catch { /* The browser may have disabled storage. */ }
}
