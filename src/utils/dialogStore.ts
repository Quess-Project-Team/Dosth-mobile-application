// Framework-free dialog queue behind platformAlert, rendered by AppDialogHost.

export type DialogType = 'success' | 'error' | 'warning' | 'info';

export interface DialogRequest {
  type: DialogType;
  title: string;
  message: string;
  confirmLabel: string;
  /** Present only for confirmation dialogs. */
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
}

export interface Dialog extends DialogRequest {
  id: number;
}

let queue: Dialog[] = [];
let hosts: { id: number; isRoot: boolean }[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeDialogs(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function enqueueDialog(request: DialogRequest) {
  // Repeated failures (e.g. from polling) must not stack identical dialogs.
  const duplicate = queue.some(
    (item) => item.title === request.title && item.message === request.message
  );
  if (duplicate) return;
  queue = [...queue, { ...request, id: nextId++ }];
  emit();
}

export function getCurrentDialog(): Dialog | null {
  return queue[0] ?? null;
}

export function resolveDialog(id: number, confirmed: boolean) {
  const current = queue[0];
  // Ignores a second tap on a dialog that has already been answered.
  if (!current || current.id !== id) return;
  queue = queue.slice(1);
  emit();
  if (confirmed) current.onConfirm?.();
}

/**
 * A native modal can only be covered by a dialog rendered inside it, so each
 * Modal mounts its own host. The most recently mounted one wins over the root.
 */
export function createDialogHostId() {
  return nextId++;
}

export function registerDialogHost(isRoot: boolean, id = createDialogHostId()) {
  hosts = [...hosts, { id, isRoot }];
  emit();
  return {
    id,
    unregister() {
      hosts = hosts.filter((host) => host.id !== id);
      emit();
    },
  };
}

export function getActiveDialogHostId(): number | null {
  const nested = hosts.filter((host) => !host.isRoot);
  const active = nested.length > 0 ? nested[nested.length - 1] : hosts[0];
  return active?.id ?? null;
}
