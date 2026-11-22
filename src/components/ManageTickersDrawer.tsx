import { useEffect, useState } from 'react'
import { Loader2, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useAdapter } from '../AdapterContext'
import { useWatchlistStore } from '../stores/watchlistStore'
import { getCompanyName } from '../utils/companyNames'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from './ui/Drawer'

interface ManageTickersDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function getErrorMessage(err: unknown, operation: 'add' | 'remove'): string {
  if (err instanceof TypeError) return 'Error de conexión. Verificá tu red.'
  const msg = err instanceof Error ? err.message : ''
  if (operation === 'add') {
    if (msg.includes('409')) return 'El ticker ya está en tu lista.'
    return 'No se pudo agregar. Intentá de nuevo.'
  }
  if (msg.includes('404')) return 'Ticker no encontrado.'
  return 'No se pudo quitar. Intentá de nuevo.'
}

export default function ManageTickersDrawer({ open, onOpenChange }: ManageTickersDrawerProps) {
  const adapter = useAdapter()
  const { items, setItems } = useWatchlistStore()
  const [symbol, setSymbol] = useState('')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [confirmSym, setConfirmSym] = useState<string | null>(null)
  const [removingSym, setRemovingSym] = useState<string | null>(null)

  useEffect(() => {
    if (!confirmSym) return
    const timer = setTimeout(() => setConfirmSym(null), 3500)
    return () => clearTimeout(timer)
  }, [confirmSym])

  useEffect(() => {
    if (!open) {
      setAddError(null)
      setConfirmSym(null)
    }
  }, [open])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const s = symbol.trim().toUpperCase()
    if (!s || adding) return
    setAdding(true)
    setAddError(null)
    try {
      await adapter.addTicker(s)
      setItems(adapter.getWatchlist())
      setSymbol('')
      toast.success(`${s} agregado a tus activos`)
    } catch (err) {
      const message = getErrorMessage(err, 'add')
      setAddError(message)
      toast.error(message)
    } finally {
      setAdding(false)
    }
  }

  async function handleRemove(sym: string) {
    if (removingSym) return
    setRemovingSym(sym)
    try {
      await adapter.removeTicker(sym)
      setItems(adapter.getWatchlist())
      setConfirmSym(null)
      toast.success(`${sym} eliminado`)
    } catch (err) {
      toast.error(getErrorMessage(err, 'remove'))
    } finally {
      setRemovingSym(null)
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="flex items-start justify-between px-5 pt-2 pb-3 border-b border-zinc-100">
          <div>
            <DrawerTitle>Gestionar activos</DrawerTitle>
            <DrawerDescription>Agregá o quitá tickers de tu seguimiento</DrawerDescription>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-4 pb-3">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={symbol}
              onChange={(e) => {
                setSymbol(e.target.value.toUpperCase())
                if (addError) setAddError(null)
              }}
              placeholder="Ticker (ej: GGAL, AL30, AAPL)"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              className="h-11 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium uppercase text-zinc-950 placeholder:normal-case placeholder:font-normal placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={adding || !symbol.trim()}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:bg-zinc-950 disabled:opacity-40"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Agregar</span>
                </>
              )}
            </button>
          </form>
          {addError && <p className="mt-2 text-xs text-rose-600">{addError}</p>}
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <p className="mb-2 text-xs font-medium text-zinc-400">
            En seguimiento ({items.length})
          </p>
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              Todavía no seguís ningún activo.
            </p>
          ) : (
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden">
              {items.map((sym) => {
                const companyName = getCompanyName(sym)
                const isConfirming = confirmSym === sym
                const isRemoving = removingSym === sym

                return (
                  <div
                    key={sym}
                    className="flex min-h-[52px] items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-950">{sym}</p>
                      {companyName && (
                        <p className="truncate text-xs text-zinc-500">{companyName}</p>
                      )}
                    </div>

                    {isRemoving ? (
                      <div className="flex h-9 w-9 items-center justify-center text-zinc-400">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : isConfirming ? (
                      <button
                        type="button"
                        onClick={() => handleRemove(sym)}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white active:bg-rose-700"
                      >
                        Confirmar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmSym(sym)}
                        aria-label={`Quitar ${sym}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 active:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
