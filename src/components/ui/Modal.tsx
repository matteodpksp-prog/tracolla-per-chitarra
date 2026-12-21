import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  open: boolean
  onClose: () => void
  label: string
  children: ReactNode
}

/**
 * Finestra modale basata sull'elemento nativo <dialog>: gestisce da sé
 * focus, tasto Esc e accessibilità. Su smartphone occupa tutto lo schermo.
 */
export function Modal({ open, onClose, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      document.body.style.overflow = 'hidden'
    } else if (!open && dialog.open) {
      dialog.close()
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto bg-paper p-0 text-ink sm:m-auto sm:h-auto sm:max-h-[92dvh] sm:w-[min(64rem,94vw)] sm:rounded-2xl"
    >
      {open && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            className="sticky top-3 z-10 float-right mr-3 mt-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-paper/90 text-ink shadow-sm ring-1 ring-line backdrop-blur hover:bg-sand"
            aria-label="Chiudi"
          >
            <X className="h-5 w-5" />
          </button>
          {children}
        </div>
      )}
    </dialog>
  )
}
