/* Scroll policy: home and the writings list resume where you left them; an article starts at the top. */
export const applyScroll = (route, saved) => {
  if (route.name === 'home' || route.name === 'writings') return window.scrollTo(0, saved.get(route.name) ?? 0)
  window.scrollTo(0, 0)
}

export const shouldSave = (from) => from.name === 'home' || from.name === 'writings'
