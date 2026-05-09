'use client'
import { useState, useEffect } from 'react'
import { useI18n } from '@/lib/i18n'
import { MapPin, Plus, Trash2, ChevronUp, ChevronDown, ExternalLink, RotateCcw } from 'lucide-react'

const MAX_WAYPOINTS = 5
const STORAGE_KEY = 'routebuilder_route'

interface SavedRoute {
  origin: string
  waypoints: string[]
  destination: string
}

function buildMapsUrl(origin: string, waypoints: string[], destination: string): string {
  const points = [origin, ...waypoints, destination]
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => encodeURIComponent(p))
  return `https://www.google.com/maps/dir/${points.join('/')}`
}

export default function Home() {
  const { t, lang } = useI18n()
  const [origin, setOrigin] = useState('')
  const [waypoints, setWaypoints] = useState<string[]>([''])
  const [destination, setDestination] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const route = JSON.parse(stored) as SavedRoute
        setOrigin(route.origin || '')
        setWaypoints(route.waypoints?.length > 0 ? route.waypoints : [''])
        setDestination(route.destination || '')
      }
    } catch {}
  }, [])

  const saveRoute = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ origin, waypoints, destination }))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {}
  }

  const clearRoute = () => {
    setOrigin('')
    setWaypoints([''])
    setDestination('')
    try { localStorage.removeItem(STORAGE_KEY) } catch {}
  }

  const addWaypoint = () => {
    if (waypoints.length < MAX_WAYPOINTS) setWaypoints(w => [...w, ''])
  }

  const removeWaypoint = (index: number) => {
    setWaypoints(w => w.filter((_, i) => i !== index))
  }

  const updateWaypoint = (index: number, value: string) => {
    setWaypoints(w => w.map((wp, i) => (i === index ? value : wp)))
  }

  const moveWaypoint = (index: number, dir: 'up' | 'down') => {
    setWaypoints(w => {
      const next = [...w]
      const swap = dir === 'up' ? index - 1 : index + 1
      if (swap < 0 || swap >= next.length) return next
      ;[next[index], next[swap]] = [next[swap], next[index]]
      return next
    })
  }

  const canOpen = [origin, ...waypoints, destination].some(p => p.trim())

  const openMaps = () => window.open(buildMapsUrl(origin, waypoints, destination), '_blank')

  return (
    <main className="max-w-lg mx-auto px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">{t.appName}</h1>
        <p className="text-base text-gray-500">{t.tagline}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4 space-y-3">
        <div>
          <label className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
            <MapPin size={13} className="text-green-500" />
            {lang === 'ja' ? '出発地' : 'Starting point'}
          </label>
          <input type="text" placeholder={lang === 'ja' ? '例: 東京駅' : 'e.g. Tokyo Station'}
            value={origin} onChange={e => setOrigin(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base" />
        </div>

        {waypoints.map((wp, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-600 mb-1">
                {lang === 'ja' ? `経由地 ${i + 1}` : `Waypoint ${i + 1}`}
              </label>
              <input type="text"
                placeholder={lang === 'ja' ? '地名や住所を入力' : 'Place name or address'}
                value={wp} onChange={e => updateWaypoint(i, e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base" />
            </div>
            <div className="flex flex-col gap-0.5 pb-1">
              <button onClick={() => moveWaypoint(i, 'up')} disabled={i === 0}
                className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-20 min-h-[28px]">
                <ChevronUp size={15} />
              </button>
              <button onClick={() => moveWaypoint(i, 'down')} disabled={i === waypoints.length - 1}
                className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-20 min-h-[28px]">
                <ChevronDown size={15} />
              </button>
            </div>
            <button onClick={() => removeWaypoint(i)}
              className="pb-1 p-1.5 text-red-400 hover:text-red-600 min-h-[44px]">
              <Trash2 size={15} />
            </button>
          </div>
        ))}

        {waypoints.length < MAX_WAYPOINTS && (
          <button onClick={addWaypoint}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium min-h-[44px] px-1">
            <Plus size={15} />
            {lang === 'ja' ? '経由地を追加' : 'Add waypoint'}
          </button>
        )}

        <div>
          <label className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
            <MapPin size={13} className="text-red-500" />
            {lang === 'ja' ? '目的地' : 'Destination'}
          </label>
          <input type="text" placeholder={lang === 'ja' ? '例: 大阪駅' : 'e.g. Osaka Station'}
            value={destination} onChange={e => setDestination(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base" />
        </div>
      </div>

      <button onClick={openMaps} disabled={!canOpen}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-4 rounded-xl transition-colors min-h-[52px] mb-3">
        <ExternalLink size={18} />
        {lang === 'ja' ? 'Googleマップで開く' : 'Open in Google Maps'}
      </button>

      <div className="flex gap-2">
        <button onClick={saveRoute}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-xl transition-colors min-h-[44px] text-sm">
          {saved
            ? (lang === 'ja' ? '✓ 保存しました' : '✓ Saved')
            : (lang === 'ja' ? 'ルートを保存' : 'Save route')}
        </button>
        <button onClick={clearRoute}
          className="flex items-center gap-1.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-xl transition-colors min-h-[44px] text-sm">
          <RotateCcw size={14} />
          {lang === 'ja' ? 'クリア' : 'Clear'}
        </button>
      </div>
    </main>
  )
}
