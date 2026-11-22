import { useLocation, useNavigate } from 'react-router-dom'
import { DollarSign, Newspaper, TrendingUp } from 'lucide-react'
import { cn } from '../lib/utils'

const TABS = [
  { path: '/', label: 'Activos', icon: TrendingUp },
  { path: '/dolares', label: 'Dólares', icon: DollarSign },
  { path: '/noticias', label: 'Noticias', icon: Newspaper },
] as const

const ROOT_PATHS = new Set<string>(TABS.map((t) => t.path))

export function TopNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (!ROOT_PATHS.has(pathname)) {
    return null
  }

  return (
    <nav
      aria-label="Navegación principal"
      className="hidden sm:block shrink-0 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-950"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <TrendingUp className="h-4 w-4" />
          </span>
          <span>Assets Tracker</span>
        </button>

        <div className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1">
          {TABS.map(({ path, label, icon: Icon }) => {
            const active = pathname === path
            return (
              <button
                key={path}
                type="button"
                onClick={() => navigate(path)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all',
                  active
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-900'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

export default function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (!ROOT_PATHS.has(pathname)) {
    return null
  }

  return (
    <nav
      aria-label="Navegación principal"
      className="sm:hidden shrink-0 border-t border-zinc-200/80 bg-white/95 backdrop-blur-md pb-safe"
    >
      <div className="flex h-14 items-center">
        {TABS.map(({ path, label, icon: Icon }) => {
          const active = pathname === path
          return (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex flex-1 flex-col items-center justify-center gap-1 h-full transition-colors',
                active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-600'
              )}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-zinc-950" />
              )}
              <Icon className={cn('h-5 w-5', active ? 'stroke-[2.1]' : 'stroke-[1.75]')} />
              <span className={cn('text-[11px] leading-none', active ? 'font-semibold' : 'font-medium')}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
