import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { platformAlert } from '../src/utils/platformAlert.ts';
import {
  getActiveDialogHostId,
  getCurrentDialog,
  registerDialogHost,
  resolveDialog,
} from '../src/utils/dialogStore.ts';

const drain = () => {
  while (getCurrentDialog()) resolveDialog(getCurrentDialog().id, false);
};

test('each severity is queued in order with an OK button', () => {
  drain();
  platformAlert.success('A', '1');
  platformAlert.error('B', '2');
  platformAlert.warning('C', '3');
  platformAlert.show('D', '4');
  const seen = [];
  while (getCurrentDialog()) {
    const { type, confirmLabel, cancelLabel, id } = getCurrentDialog();
    seen.push([type, confirmLabel, cancelLabel]);
    resolveDialog(id, true);
  }
  assert.deepEqual(seen.map((s) => s[0]), ['success', 'error', 'warning', 'info']);
  assert.ok(seen.every((s) => s[1] === 'OK' && s[2] === undefined));
});

test('confirm runs the action only when confirmed, and only once', () => {
  drain();
  let runs = 0;
  platformAlert.confirm('Delete?', 'x', () => runs++);
  resolveDialog(getCurrentDialog().id, false);
  assert.equal(runs, 0);
  platformAlert.confirm('Delete?', 'x', () => runs++, { confirmLabel: 'Delete' });
  const { id, confirmLabel, cancelLabel } = getCurrentDialog();
  assert.deepEqual([confirmLabel, cancelLabel], ['Delete', 'Cancel']);
  resolveDialog(id, true);
  resolveDialog(id, true);
  assert.equal(runs, 1);
});

test('identical messages do not stack', () => {
  drain();
  platformAlert.error('Tracking Error', 'offline');
  platformAlert.error('Tracking Error', 'offline');
  resolveDialog(getCurrentDialog().id, true);
  assert.equal(getCurrentDialog(), null);
});

test('the newest modal host takes priority over the root host', () => {
  const root = registerDialogHost(true);
  assert.equal(getActiveDialogHostId(), root.id);
  const first = registerDialogHost(false);
  const second = registerDialogHost(false);
  assert.equal(getActiveDialogHostId(), second.id);
  second.unregister();
  assert.equal(getActiveDialogHostId(), first.id);
  first.unregister();
  assert.equal(getActiveDialogHostId(), root.id);
  root.unregister();
});

const sources = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : [join(dir, entry.name)]
  );

test('no native or browser alert calls remain in the app', () => {
  const offenders = sources('src').filter((file) =>
    /\bAlert\.(alert|prompt)\b|\bwindow\.(alert|confirm)\b|(?<![.\w])(alert|confirm)\(['"`]/.test(
      readFileSync(file, 'utf8')
    )
  );
  assert.deepEqual(offenders, []);
});
