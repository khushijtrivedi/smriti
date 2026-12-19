import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Styled replacement for window.confirm()
export default function ConfirmDialog({ open, title, message, confirmLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={onCancel} // Esc key
      onClick={(e) => e.target === ref.current && onCancel()} // click outside the box
      className="m-auto w-[min(92vw,420px)] rounded-2xl border border-stone-200 bg-stone-50 p-0 font-serif text-stone-800 shadow-xl backdrop:bg-stone-950/40 backdrop:backdrop-blur-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
    >
      <div className="p-6">
        <h2 className="text-xl font-medium">{title}</h2>
        <p className="mt-2 text-stone-600 dark:text-stone-300">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-full border border-stone-300 px-5 py-2 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
          >
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-full bg-red-600 px-5 py-2 text-sm text-white hover:bg-red-700">
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}