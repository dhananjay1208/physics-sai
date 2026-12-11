const chapterSession = /^sai-physics-modern-chapter-v1:(AC|AT|NU|SC)$/
const experimentSession = /^sai_physics_diagram_lab_v1_(AC|AT|NU|SC)\d{2}$/

export function modernProgressKeys() {
  try {
    return Object.keys(localStorage).filter(key => chapterSession.test(key) || experimentSession.test(key))
  } catch {
    return []
  }
}

export function clearModernProgress() {
  for (const key of modernProgressKeys()) localStorage.removeItem(key)
}
