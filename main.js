const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 600,
    height: 420,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile('index.html');
}

function send(channel, payload) {
  if (win && win.webContents) win.webContents.send(channel, payload);
}

app.whenReady().then(() => {
  createWindow();
  send('status', `Current version: ${app.getVersion()}`);
  autoUpdater.checkForUpdates();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('check-for-updates', () => {
  send('status', 'Checking for updates...');
  return autoUpdater.checkForUpdates();
});

ipcMain.handle('download-update', () => {
  send('status', 'Downloading update...');
  return autoUpdater.downloadUpdate();
});

ipcMain.handle('quit-and-install', () => {
  autoUpdater.quitAndInstall();
});

ipcMain.handle('get-version', () => app.getVersion());

autoUpdater.on('update-available', (info) => {
  send('update-available', info.version);
});

autoUpdater.on('update-not-available', () => {
  send('status', `No updates. Current version: ${app.getVersion()}`);
});

autoUpdater.on('download-progress', (p) => {
  send('status', `Downloading: ${Math.round(p.percent)}%`);
});

autoUpdater.on('update-downloaded', () => {
  send('update-downloaded');
});

autoUpdater.on('error', (err) => {
  send('status', `Error: ${err == null ? 'unknown' : err.message}`);
});
