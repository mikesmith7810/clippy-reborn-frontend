import { app, BrowserWindow, globalShortcut, ipcMain, screen } from 'electron'
import { join } from 'path'

// Hide the macOS dock icon — Clippy lives in the background
app.dock?.hide()

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: 360,
    height: 560,
    x: width - 376,
    y: height - 576,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  if (process.env.NODE_ENV === 'development' && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Focus the input each time the window appears
  mainWindow.on('show', () => {
    mainWindow?.webContents.send('window-shown')
  })
}

app.whenReady().then(() => {
  createWindow()

  const registered = globalShortcut.register('Control+/', () => {
    if (!mainWindow) return
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  if (!registered) {
    console.error('Failed to register global shortcut Control+/')
  }
})

// Keep app alive even when the window is closed (it's a background utility)
app.on('window-all-closed', () => {})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

ipcMain.on('hide-window', () => {
  mainWindow?.hide()
})
