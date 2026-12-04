'use strict';

const { app, BrowserWindow, Menu, globalShortcut } = require('electron');
const path = require('node:path');
const { loadConfig } = require('./config');
const { buildWindowTitle, buildDisguiseCss } = require('./disguise');
const { BOSS_KEY, registerBossKey, unregisterBossKey } = require('./boss-key');

const WEREAD_URL = 'https://weread.qq.com/';

let config;
let mainWindow;

function configPath() {
  return path.join(app.getPath('userData'), 'config.json');
}

async function applyDisguise(win) {
  if (!config.disguise) return;
  try {
    await win.webContents.insertCSS(buildDisguiseCss());
  } catch (err) {
    console.error('[disguise] 注入样式失败：', err);
  }
}

function createWindow() {
  config = loadConfig(configPath());

  mainWindow = new BrowserWindow({
    width: 1080,
    height: 820,
    title: buildWindowTitle(config),
    autoHideMenuBar: true,
    backgroundColor: '#eceff1',
    webPreferences: {
      // 持久化会话：登录一次微信读书即可，下次直接进入
      partition: 'persist:weread',
    },
  });

  // 拦截页面标题变化，始终显示伪装文档名，避免暴露「微信读书」
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
    mainWindow.setTitle(buildWindowTitle(config));
  });

  mainWindow.webContents.on('did-finish-load', () => {
    applyDisguise(mainWindow);
  });

  registerBossShortcut();
  mainWindow.loadURL(WEREAD_URL);
}

// 老板键：先清理旧绑定，避免窗口重建后仍指向已销毁的窗口
function registerBossShortcut() {
  unregisterBossKey(globalShortcut);
  const ok = registerBossKey(globalShortcut, mainWindow);
  if (ok) {
    console.log(`[boss-key] 老板键已启用：${BOSS_KEY}`);
  } else {
    console.warn(`[boss-key] 老板键注册失败（可能被其它应用占用）：${BOSS_KEY}`);
  }
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  unregisterBossKey(globalShortcut);
});
