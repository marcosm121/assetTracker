import React from 'react'
import { Drawer as VaulDrawer } from 'vaul'
import { cn } from '../../lib/utils'

export function Drawer(props: React.ComponentProps<typeof VaulDrawer.Root>) {
  return <VaulDrawer.Root {...props} />
}

export function DrawerContent({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <VaulDrawer.Portal>
      <VaulDrawer.Overlay className="fixed inset-0 z-40 bg-zinc-950/35 backdrop-blur-[2px]" />
      <VaulDrawer.Content
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-lg flex-col rounded-t-3xl border-t border-zinc-200 bg-white outline-none pb-safe sm:border-x sm:shadow-xl',
          className
        )}
      >
        <div className="mx-auto mt-3 mb-2 h-1.5 w-10 shrink-0 rounded-full bg-zinc-200" />
        {children}
      </VaulDrawer.Content>
    </VaulDrawer.Portal>
  )
}

export function DrawerTitle({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <VaulDrawer.Title className={cn('text-base font-semibold text-zinc-950 tracking-tight', className)}>
      {children}
    </VaulDrawer.Title>
  )
}

export function DrawerDescription({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <VaulDrawer.Description className={cn('text-xs text-zinc-500', className)}>
      {children}
    </VaulDrawer.Description>
  )
}
