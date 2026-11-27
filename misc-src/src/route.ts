import { useEffect, useState } from 'react'
// The pages are camera shots of one scene, so routing is just "which shot".
// It lives in the hash (#/lego), so GitHub Pages can serve every page from
// the one index.html without a server-side fallback.
export type Route = 'landing' | 'lego' | 'guitar' | 'music' | 'games'
export type Page = Exclude<Route, 'landing'>

export const PAGES: readonly Page[] = ['lego', 'guitar', 'music', 'games']

// what the nav and the tags on the set call each page
export const LABELS: Record<Page, string> = {
  lego: 'LEGO',
  guitar: 'Guitar',
  music: 'Music',
  games: 'Nintendo',
}

function fromHash(hash: string): Route {
  const key = hash.replace(/^#\/?/, '').split('/')[0]
  return (PAGES as readonly string[]).includes(key) ? (key as Page) : 'landing'
}

export function pathOf(route: Route) {
  return route === 'landing' ? '#/' : `#/${route}`
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => fromHash(location.hash))

  useEffect(() => {
    const sync = () => setRoute(fromHash(location.hash))
    addEventListener('hashchange', sync)
    addEventListener('popstate', sync)
    return () => {
      removeEventListener('hashchange', sync)
      removeEventListener('popstate', sync)
    }
  }, [])

  const go = (next: Route) => {
    if (next === route) return
    history.pushState(null, '', pathOf(next))
    setRoute(next)
  }

  return [route, go] as const
}
