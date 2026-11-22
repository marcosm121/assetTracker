import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { ChevronLeft, ExternalLink } from 'lucide-react'
import { useAdapter } from '../AdapterContext'
import { CATEGORY_COLORS, CATEGORY_LABELS, relativeTime } from '../utils/newsDisplay'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'

type ScreenState = 'loading' | 'error' | 'ready'

export default function NoticiaDetailScreen() {
  const { index } = useParams<{ index: string }>()
  const adapter = useAdapter()
  const navigate = useNavigate()

  const [state, setState] = useState<ScreenState>(
    adapter.getNews().length > 0 ? 'ready' : 'loading'
  )

  useEffect(() => {
    if (adapter.getNews().length > 0) return
    adapter
      .fetchNews()
      .then(() => setState('ready'))
      .catch(() => setState('error'))
  }, [adapter])

  if (state === 'loading') {
    return (
      <div className="flex h-full flex-col">
        <header className="flex items-center border-b border-zinc-200/70 bg-white px-3 py-2.5 pt-safe">
          <button
            type="button"
            onClick={() => navigate('/noticias')}
            aria-label="Volver"
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </header>
        <div className="space-y-4 p-5">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-4/5" />
          <div className="space-y-2 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
        <p className="text-sm text-zinc-500">No se pudieron cargar las noticias.</p>
        <button
          type="button"
          onClick={() => navigate('/noticias')}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-white"
        >
          Volver
        </button>
      </div>
    )
  }

  const idx = Number(index)
  const news = adapter.getNews()
  const item = !Number.isNaN(idx) && idx >= 0 && idx < news.length ? news[idx] : null

  if (!item) return <Navigate to="/noticias" replace />

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/95 backdrop-blur-md pt-safe">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-3 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/noticias')}
            aria-label="Volver a noticias"
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 active:bg-zinc-200/70"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir nota original"
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-safe">
        <div className="mx-auto max-w-2xl px-5 py-6 sm:px-6 sm:py-8">
        <div className="mb-3 flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              CATEGORY_COLORS[item.category]
            )}
          >
            {CATEGORY_LABELS[item.category]}
          </span>
          <span className="text-xs text-zinc-500">{item.source}</span>
          <span className="text-xs text-zinc-300">·</span>
          <span className="text-xs text-zinc-400 tabular-nums">
            {relativeTime(item.publishedAt)}
          </span>
        </div>

        <h1 className="mb-5 text-xl font-bold leading-snug tracking-tight text-zinc-950">
          {item.title}
        </h1>

        {item.summary && (
          <article className="prose prose-sm prose-zinc max-w-none mb-8 prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-relaxed">
            <ReactMarkdown>{item.summary}</ReactMarkdown>
          </article>
        )}

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:bg-zinc-950 sm:w-auto sm:px-6"
        >
          <span>Leer nota completa</span>
          <ExternalLink className="h-4 w-4" />
        </a>
        </div>
      </main>
    </div>
  )
}
