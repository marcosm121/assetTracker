import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, RefreshCw } from 'lucide-react'
import { useAdapter } from '../AdapterContext'
import type { NewsCategory, NewsItem } from '../adapters/types'
import { CATEGORY_COLORS, CATEGORY_LABELS, relativeTime } from '../utils/newsDisplay'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'

type CategoryFilter = 'all' | NewsCategory

const FILTER_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'watchlist', label: 'Watchlist' },
  { value: 'argentina', label: 'Argentina' },
  { value: 'global', label: 'Global' },
  { value: 'geopolitics', label: 'Geopolítica' },
]

function NewsRow({ item, onPress }: { item: NewsItem; onPress: () => void }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 active:bg-zinc-100/70 sm:h-full sm:flex-col sm:justify-between sm:rounded-2xl sm:border sm:border-zinc-200/80 sm:bg-white sm:p-4 sm:hover:border-zinc-300"
    >
      <div className="min-w-0 flex-1 sm:w-full">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[11px] font-medium',
              CATEGORY_COLORS[item.category]
            )}
          >
            {CATEGORY_LABELS[item.category]}
          </span>
          <span className="truncate text-xs text-zinc-400">{item.source}</span>
          <span className="text-xs text-zinc-300">·</span>
          <span className="shrink-0 text-xs tabular-nums text-zinc-400">
            {relativeTime(item.publishedAt)}
          </span>
        </div>
        <p className="text-[14px] font-medium leading-snug text-zinc-900">
          {item.title}
        </p>
      </div>
      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 sm:hidden" />
    </button>
  )
}

type ScreenState = 'loading' | 'error' | 'loaded'

export default function NoticiasScreen() {
  const adapter = useAdapter()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<CategoryFilter>('all')
  const [state, setState] = useState<ScreenState>(
    adapter.getNews().length > 0 ? 'loaded' : 'loading'
  )

  useEffect(() => {
    if (adapter.getNews().length > 0) return
    adapter
      .fetchNews()
      .then(() => setState('loaded'))
      .catch(() => setState('error'))
  }, [adapter])

  const allNews = adapter.getNews()
  const indexedNews = allNews
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => filter === 'all' || item.category === filter)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/90 backdrop-blur-md pt-safe sm:border-b-0 sm:bg-transparent sm:backdrop-blur-none">
        <div className="mx-auto max-w-5xl pt-3 pb-3 sm:px-6 sm:pt-6 sm:pb-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="px-4 text-xl font-semibold tracking-tight text-zinc-950 sm:px-0 sm:text-2xl">
              Noticias
            </h1>

            <div className="flex gap-1.5 overflow-x-auto px-4 no-scrollbar sm:px-0">
              {FILTER_OPTIONS.map(({ value, label }) => {
                const active = filter === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={cn(
                      'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'bg-zinc-900 text-white'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 sm:bg-white sm:border sm:border-zinc-200/80'
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
          {state === 'loading' && (
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:border-0 sm:bg-transparent">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-2.5 px-4 py-4 sm:rounded-2xl sm:border sm:border-zinc-200/80 sm:bg-white"
                >
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-16 rounded-full" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          )}

          {state === 'error' && (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center">
              <p className="mb-1 text-sm font-medium text-zinc-900">No se pudieron cargar las noticias</p>
              <p className="mb-4 text-xs text-zinc-500">Verificá tu conexión e intentá nuevamente.</p>
              <button
                type="button"
                onClick={() => {
                  setState('loading')
                  adapter
                    .fetchNews()
                    .then(() => setState('loaded'))
                    .catch(() => setState('error'))
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-900 px-4 text-xs font-medium text-white active:bg-zinc-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reintentar
              </button>
            </div>
          )}

          {state === 'loaded' && indexedNews.length === 0 && (
            <div className="mx-auto max-w-md rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center">
              <p className="text-sm text-zinc-500">No hay noticias en esta categoría.</p>
            </div>
          )}

          {state === 'loaded' && indexedNews.length > 0 && (
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:border-0 sm:bg-transparent sm:overflow-visible">
              {indexedNews.map(({ item, originalIndex }) => (
                <NewsRow
                  key={item.url}
                  item={item}
                  onPress={() => navigate(`/noticias/${originalIndex}`)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
