import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible modal wrapper built on the native <dialog> element.
 * Uses showModal() for top-layer focus containment, Esc dismissal, and inert background,
 * paired with closedby="any" + pointer fallback for outside-click dismissal.
 */
export default function ModalDialog({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  dark = false,
  maxWidthClass = 'max-w-3xl',
  showHeader = true,
  noPadding = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (open) onClose?.();
    };

    dialog.addEventListener('close', handleClose);

    // Fallback for browsers without <dialog closedby="any">
    let removePointerFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      removePointerFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      removePointerFallback();
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={showHeader && title ? titleId : undefined}
      aria-label={!showHeader || !title ? ariaLabel || 'Dialog' : undefined}
      className={`w-[min(94vw,100%)] ${maxWidthClass} rounded-2xl shadow-2xl ${
        dark
          ? 'bg-[#141210] text-[#FAF7F2] border border-[#C8A464]/25'
          : 'bg-[#FAF7F2] text-[#1C1916] border border-[#E7DDD0]'
      }`}
    >
      {showHeader && (
        <div
          className={`flex items-center justify-between gap-4 px-6 py-4 border-b ${
            dark ? 'border-[#C8A464]/20' : 'border-[#E7DDD0]'
          }`}
        >
          <h1
            id={titleId}
            className="font-serif text-2xl sm:text-3xl font-medium tracking-tight"
          >
            {title}
          </h1>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
              dark
                ? 'text-[#DFBE82] hover:bg-white/10'
                : 'text-[#6E6459] hover:bg-[#E7DDD0]/70 hover:text-[#141210]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
      <div className={noPadding ? '' : 'p-6 max-h-[80dvh] overflow-y-auto'}>
        {children}
      </div>
    </dialog>
  );
}
