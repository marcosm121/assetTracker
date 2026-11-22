import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../lib/utils'

interface Props {
  value: number | null
  size?: 'sm' | 'md'
  className?: string
}

export default function VariationBadge({ value, size = 'sm', className }: Props) {
  if (value === null) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full bg-zinc-100 text-zinc-400 font-medium tabular-nums',
          size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
          className
        )}
      >
        —
      </span>
    )
  }

  const positive = value >= 0
  const Icon = positive ? ArrowUpRight : ArrowDownRight
  const display = `${positive ? '+' : ''}${value.toFixed(2)}%`

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full font-medium tabular-nums',
        positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      <Icon className={cn(size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5', 'stroke-[2.25] shrink-0')} />
      <span>{display}</span>
    </span>
  )
}
