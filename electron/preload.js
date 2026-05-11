/**
 * @file preload.js
 * @description Electron 预加载脚本
 *
 * 功能说明：
 * - 在渲染进程和主进程之间建立安全的通信桥梁
 * - 通过 contextBridge 暴露安全的 API 给渲染进程
 *
 * 安全说明：
 * - 使用 contextIsolation: true 确保渲染进程无法直接访问 Node.js
 * - 只暴露必要的 IPC 方法，防止安全漏洞
 */

const { contextBridge, ipcRenderer } = require('electron');

/**
 * 暴露给渲染进程的 API
 * @description 通过 contextBridge 将 IPC 方法暴露给前端代码
 */
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * 获取应用版本
   * @returns {Promise<string>} 应用版本号
   */
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),

  /**
   * 最小化窗口
   */
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),

  /**
   * 最大化/还原窗口
   */
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),

  /**
   * 关闭窗口
   */
  closeWindow: () => ipcRenderer.invoke('close-window'),

  /**
   * 平台信息
   * @type {string}
   */
  platform: process.platform
});

console.log('[Preload] Electron API exposed to renderer');
