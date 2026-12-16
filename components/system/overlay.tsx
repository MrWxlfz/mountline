"use client"

import * as Dialog from "@radix-ui/react-dialog"
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import type { ReactNode } from "react"
import { Button } from "./button"

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  footer?: ReactNode
  children?: ReactNode
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className="sheet" aria-describedby={description ? "sheet-desc" : undefined}>
          <Dialog.Title className="t-title-3">{title}</Dialog.Title>
          {description ? <Dialog.Description id="sheet-desc" className="t-body tone-secondary">{description}</Dialog.Description> : null}
          {children}
          {footer ? <div className="stack gap-2">{footer}</div> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  tone = "default",
  onConfirm,
  pending,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  body: string
  confirmLabel: string
  tone?: "default" | "danger"
  requireText?: string
  onConfirm: () => void
  pending?: boolean
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={title} description={body} footer={
      <>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={pending}>{confirmLabel}</Button>
        <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
      </>
    } />
  )
}

type MenuItem = { label: string; onSelect: () => void; destructive?: boolean; disabled?: boolean } | "separator"

export function Menu({ trigger, items }: { trigger: ReactNode; items: MenuItem[] }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="menu" sideOffset={8}>
          {items.map((item, index) => item === "separator" ? <DropdownMenu.Separator key={index} /> : (
            <DropdownMenu.Item key={item.label} className="menu-item" data-danger={item.destructive || undefined} disabled={item.disabled} onSelect={item.onSelect}>
              {item.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function Toast({ children }: { children: ReactNode }) {
  return <div className="toast" role="status">{children}</div>
}

export function useToast() {
  return { push(message: string) { void message } }
}
