'use strict';

const { app, BrowserWindow, Menu } = require('electron');
const path = require('node:path');
const { loadConfig } = require('./config');
const { buildWindowTitle, buildDisguiseCss } = require('./disguise');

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

  mainWindow.loadURL(WEREAD_URL);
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
