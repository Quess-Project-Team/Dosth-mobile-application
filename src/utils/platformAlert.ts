import { enqueueDialog, type DialogType } from './dialogStore.ts';

export interface ConfirmOptions {
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

function notify(type: DialogType) {
  return (title: string, message: string): void => {
    enqueueDialog({ type, title, message, confirmLabel: 'OK' });
  };
}

/** In-app replacement for native alerts, shown with AppCard and AppButton. */
export const platformAlert = {
  show: notify('info'),
  success: notify('success'),
  error: notify('error'),
  warning: notify('warning'),

  confirm(
    title: string,
    message: string,
    onConfirm: () => void,
    options: ConfirmOptions = {}
  ): void {
    enqueueDialog({
      type: 'warning',
      title,
      message,
      onConfirm,
      confirmLabel: options.confirmLabel ?? 'Confirm',
      cancelLabel: options.cancelLabel ?? 'Cancel',
      destructive: options.destructive ?? true,
    });
  },
};
