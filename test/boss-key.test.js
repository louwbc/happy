'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  BOSS_KEY,
  nextAction,
  toggleWindow,
  registerBossKey,
  unregisterBossKey,
} = require('../src/boss-key');

// 造一个受控的假窗口，记录被调用的动作
function fakeWindow({ minimized = false } = {}) {
  const calls = [];
  return {
    calls,
    isMinimized: () => minimized,
    minimize: () => calls.push('minimize'),
    restore: () => calls.push('restore'),
    focus: () => calls.push('focus'),
  };
}

test('BOSS_KEY 是全局快捷键字符串', () => {
  assert.equal(typeof BOSS_KEY, 'string');
  assert.ok(BOSS_KEY.length > 0);
});

test('nextAction：窗口已最小化则应恢复', () => {
  assert.equal(nextAction(true), 'restore');
});

test('nextAction：窗口未最小化则应最小化', () => {
  assert.equal(nextAction(false), 'minimize');
});

test('toggleWindow：未最小化时最小化窗口', () => {
  const win = fakeWindow({ minimized: false });
  toggleWindow(win);
  assert.deepEqual(win.calls, ['minimize']);
});

test('toggleWindow：已最小化时恢复并聚焦窗口', () => {
  const win = fakeWindow({ minimized: true });
  toggleWindow(win);
  assert.deepEqual(win.calls, ['restore', 'focus']);
});

test('toggleWindow：窗口为空时不抛错', () => {
  assert.doesNotThrow(() => toggleWindow(null));
});

test('registerBossKey：注册快捷键并在触发时切换窗口', () => {
  const win = fakeWindow({ minimized: false });
  const registered = [];
  let handler;
  const shortcut = {
    register: (key, cb) => {
      registered.push(key);
      handler = cb;
      return true;
    },
  };

  const ok = registerBossKey(shortcut, win);

  assert.equal(ok, true);
  assert.deepEqual(registered, [BOSS_KEY]);

  handler();
  assert.deepEqual(win.calls, ['minimize']);
});

test('unregisterBossKey：注销对应快捷键', () => {
  const removed = [];
  const shortcut = { unregister: (key) => removed.push(key) };

  unregisterBossKey(shortcut);

  assert.deepEqual(removed, [BOSS_KEY]);
});
