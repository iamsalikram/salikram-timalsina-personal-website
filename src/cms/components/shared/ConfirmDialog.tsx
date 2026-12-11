import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  details?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  details,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#00132F]/75 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0A1A36] border border-[#DCE8FB] dark:border-[#1B3562] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6EFFC] dark:border-[#193360]">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                danger
                  ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                  : 'bg-[#EAF3FF] text-[#0878F9] dark:bg-[#112A58] dark:text-[#63AAFF]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-[#071A3A] dark:text-white">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="w-8 h-8 rounded-lg hover:bg-[#F1F7FF] dark:hover:bg-[#122952] text-[#516382] dark:text-[#96AED6] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-sm text-[#172B4D] dark:text-[#D1E0FA] leading-relaxed">{message}</p>
          {details && details.length > 0 && (
            <div className="rounded-xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] p-3 text-xs text-[#5C4100] dark:text-[#FFD873] space-y-1">
              <p className="font-bold">Referenced in:</p>
              <ul className="list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                {details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#F7FAFF] dark:bg-[#07152E] border-t border-[#E6EFFC] dark:border-[#193360] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] bg-white dark:bg-[#0E2247] text-xs font-semibold text-[#071A3A] dark:text-white hover:border-[#0878F9] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#0878F9] hover:bg-[#0665D4]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
