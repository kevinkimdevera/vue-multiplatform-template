import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { DesktopApi } from '../shared/api'

const api: DesktopApi = {
  getVersion: () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  storeGet: (key) => ipcRenderer.invoke('store:get', key),
  storeSet: (key, value) => ipcRenderer.invoke('store:set', key, value),
  secureGet: (key) => ipcRenderer.invoke('secure:get', key),
  secureSet: (key, value) => ipcRenderer.invoke('secure:set', key, value),
  secureRemove: (key) => ipcRenderer.invoke('secure:remove', key),
  async checkForUpdates(onDownload) {
    const listener = (_event: IpcRendererEvent, version: string) => onDownload?.(version)
    ipcRenderer.on('updates:downloading', listener)
    try {
      return await ipcRenderer.invoke('updates:check')
    } finally {
      ipcRenderer.removeListener('updates:downloading', listener)
    }
  },
  restartToUpdate: () => ipcRenderer.invoke('updates:restart'),
}

contextBridge.exposeInMainWorld('desktop', api)
