import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  hideWindow: () => ipcRenderer.send('hide-window'),
  onWindowShown: (callback: () => void) => ipcRenderer.on('window-shown', callback)
})
