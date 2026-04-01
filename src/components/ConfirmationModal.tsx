import { useEffect } from 'react';

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Delete',
  cancelText = 'Cancel',
}: Props) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div 
        className="w-full max-w-sm rounded-[24px] bg-bg-primary p-6 shadow-[0_12px_32px_rgba(0,0,0,0.2)] border border-border-color animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-2 text-xl font-bold text-text-primary">{title}</h3>
        <p className="mb-6 text-text-secondary leading-relaxed">{message}</p>
        
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-xl px-5 py-2.5 font-bold text-text-secondary hover:bg-bg-tertiary hover:text-text-primary active:scale-95 transition-all ease-spring"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-danger px-5 py-2.5 font-bold text-white shadow-btn hover:bg-danger-hover active:scale-95 transition-all ease-spring"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
