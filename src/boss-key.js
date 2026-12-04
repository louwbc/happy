'use strict';

// 老板键：一键把伪装窗口最小化 / 还原，便于有人靠近时瞬间脱身
const BOSS_KEY = 'CommandOrControl+Shift+H';

// 纯逻辑：根据窗口当前是否最小化，决定该执行的动作
function nextAction(isMinimized) {
  return isMinimized ? 'restore' : 'minimize';
}

// 对窗口执行老板键动作（窗口为空时静默返回）
function toggleWindow(win) {
  if (!win) return;
  if (nextAction(win.isMinimized()) === 'restore') {
    win.restore();
    win.focus();
  } else {
    win.minimize();
  }
}

// 注册全局老板键；返回是否注册成功（被其他应用占用时会失败）
function registerBossKey(shortcut, win) {
  return shortcut.register(BOSS_KEY, () => toggleWindow(win));
}

// 注销老板键，退出前清理
function unregisterBossKey(shortcut) {
  shortcut.unregister(BOSS_KEY);
}

module.exports = {
  BOSS_KEY,
  nextAction,
  toggleWindow,
  registerBossKey,
  unregisterBossKey,
};
