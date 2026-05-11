/**
 * @file main.js
 * @description Electron 主进程入口文件
 *
 * 功能说明：
 * - 启动 Next.js 开发/生产服务器
 * - 创建和管理应用窗口
 * - 处理系统级事件（窗口关闭、菜单等）
 *
 * 技术要点：
 * - 使用 child_process 启动 Next.js 服务器
 * - 使用 Electron BrowserWindow 创建窗口
 * - 进程间通信（IPC）管理
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

/**
 * Next.js 服务器进程
 * @description 存储 Next.js 服务器子进程引用
 */
let nextServer = null;

/**
 * 主窗口引用
 * @description 存储主窗口实例，用于全局访问
 */
let mainWindow = null;

/**
 * 判断是否为开发模式
 * @description 检查是否运行在开发环境
 * @returns {boolean} true 表示开发模式
 */
function isDev() {
  return process.env.NODE_ENV === 'development' || !app.isPackaged;
}

/**
 * 启动 Next.js 服务器
 * @description 启动 Next.js 服务器作为后端
 *
 * @returns {Promise<void>}
 */
function startNextServer() {
  return new Promise((resolve, reject) => {
    const rootDir = isDev()
      ? path.join(__dirname, '..')
      : path.join(__dirname, '..', '..');

    const nextCmd = process.platform === 'win32' ? 'next.cmd' : 'next';
    const nextArgs = isDev() ? ['dev', '-p', '3456'] : ['start', '-p', '3456'];

    console.log(`[Electron] Starting Next.js server: ${nextCmd} ${nextArgs.join(' ')}`);

    nextServer = spawn(nextCmd, nextArgs, {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true,
      env: {
        ...process.env,
        NODE_ENV: isDev() ? 'development' : 'production',
        PORT: '3456'
      }
    });

    let serverReady = false;

    nextServer.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`[Next.js] ${output}`);

      if (!serverReady && (output.includes('Ready') || output.includes('started server'))) {
        serverReady = true;
        resolve();
      }
    });

    nextServer.stderr.on('data', (data) => {
      console.error(`[Next.js Error] ${data.toString()}`);
    });

    nextServer.on('error', (err) => {
      console.error(`[Electron] Failed to start Next.js: ${err.message}`);
      reject(err);
    });

    nextServer.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.log(`[Next.js] Process exited with code ${code}`);
      }
    });

    setTimeout(() => {
      if (!serverReady) {
        console.log('[Electron] Next.js server timeout, assuming ready...');
        resolve();
      }
    }, 30000);
  });
}

/**
 * 创建应用窗口
 * @description 初始化 Electron BrowserWindow 并加载应用
 */
async function createWindow() {
  console.log('[Electron] Creating main window...');

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'AI 文案助手',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    backgroundColor: '#667eea'
  });

  mainWindow.once('ready-to-show', () => {
    console.log('[Electron] Window ready to show');
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    console.log('[Electron] Main window closed');
    mainWindow = null;
  });

  const serverUrl = 'http://localhost:3456';
  console.log(`[Electron] Loading: ${serverUrl}`);

  try {
    await mainWindow.loadURL(serverUrl);
    console.log('[Electron] Page loaded successfully');

    if (isDev()) {
      mainWindow.webContents.openDevTools();
    }
  } catch (error) {
    console.error(`[Electron] Failed to load page: ${error.message}`);
  }
}

/**
 * 应用就绪事件处理
 * @description Electron 完成初始化后执行
 */
app.whenReady().then(async () => {
  console.log('[Electron] App is ready');

  try {
    await startNextServer();
    await createWindow();
  } catch (error) {
    console.error(`[Electron] Startup error: ${error.message}`);
    app.quit();
  }

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

/**
 * 所有窗口关闭事件处理
 * @description 当所有窗口关闭时退出应用（macOS 除外）
 */
app.on('window-all-closed', () => {
  console.log('[Electron] All windows closed');

  if (nextServer) {
    console.log('[Electron] Killing Next.js server...');
    nextServer.kill();
    nextServer = null;
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * 应用退出前清理
 * @description 确保所有进程被正确终止
 */
app.on('before-quit', () => {
  console.log('[Electron] App is quitting...');

  if (nextServer) {
    nextServer.kill();
    nextServer = null;
  }
});

/**
 * IPC 处理器：获取应用版本
 */
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

/**
 * IPC 处理器：最小化窗口
 */
ipcMain.handle('minimize-window', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

/**
 * IPC 处理器：最大化/还原窗口
 */
ipcMain.handle('maximize-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

/**
 * IPC 处理器：关闭窗口
 */
ipcMain.handle('close-window', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

console.log('[Electron] Main process started');
