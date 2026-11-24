const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { ThermalPrinter, PrinterTypes } = require('node-thermal-printer')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true,          // ← pantalla completa
    autoHideMenuBar: true,     // ← oculta el menú Archivo/Editar
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  const isDev = process.env.NODE_ENV === 'development'
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Ajustar el zoom según la resolución de pantalla
  mainWindow.webContents.on('did-finish-load', () => {
    const { screen } = require('electron')
    const display = screen.getPrimaryDisplay()
    const { width } = display.workAreaSize

    let zoom = 1.0
    if (width >= 3000) zoom = 1.4
    else if (width >= 2000) zoom = 1.15
    else if (width < 1400) zoom = 0.9

    mainWindow.webContents.setZoomFactor(zoom)
  })

  // Permitir salir con F11 y Escape
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F11') {
      mainWindow.setFullScreen(!mainWindow.isFullScreen())
      event.preventDefault()
    }
    if (input.key === 'Escape' && mainWindow.isFullScreen()) {
      mainWindow.setFullScreen(false)
      event.preventDefault()
    }
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

/* ─── IMPRESIÓN ──────────────────────────────────────────────────── */

ipcMain.handle('print-raw', async (event, { printerName, bytes }) => {
  try {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win) {
      const printers = await win.webContents.getPrintersAsync()
      const targetPrinter = printers.find(p => p.name === printerName)
      
      // Si la impresora no existe o está offline, abortamos ANTES de llamar a la librería
      if (!targetPrinter) {
        return { success: false, error: 'Impresora no encontrada en Windows.' }
      }
      
      if (targetPrinter.status === 0) {
        return { success: false, error: 'La impresora está apagada o desconectada.' }
      }
    }

    // Si pasó la validación, intentamos imprimir
    const { ThermalPrinter, PrinterTypes } = require('node-thermal-printer')
    const electronPrinter = require('@thesusheer/electron-printer')

    const printer = new ThermalPrinter({
      type: PrinterTypes.EPSON,
      interface: `printer:${printerName}`,
      driver: electronPrinter, 
    })

    printer.raw(Buffer.from(bytes))
    await printer.execute()
    
    return { success: true }
  } catch (err) {
    console.error('Error de impresión capturado:', err)
    // Si la librería lanza el error de 'indexOf' igualmente, lo atrapamos y lo enviamos como texto
    return { success: false, error: 'Error interno de la impresora. Verifica la conexión.' }
  }
})
/* ─── ABRIR CAJÓN DE DINERO ──────────────────────────────────────── */

ipcMain.handle('open-cash-drawer', async (_event, { printerName }) => {
  try {
    const { ThermalPrinter, PrinterTypes } = require('node-thermal-printer')
    const electronPrinter = require('@thesusheer/electron-printer')

    const printer = new ThermalPrinter({
      type: PrinterTypes.EPSON,
      interface: `printer:${printerName}`,
      driver: electronPrinter, 
    })

    // Comando ESC/POS para abrir el cajón (Pin 2)
    printer.openCashDrawer()
    await printer.execute()
    
    return { success: true }
  } catch (err) {
    console.error('Error abriendo cajón:', err)
    return { success: false, error: err.message }
  }
})
/* ─── DETECCIÓN DE IMPRESORAS ────────────────────────────────────── */

ipcMain.handle('get-printers', async (event) => {
  try {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return []
    
    // getPrintersAsync devuelve todas las impresoras del sistema
    const printers = await win.webContents.getPrintersAsync()
    
    // Filtramos las que son virtuales (como "Microsoft Print to PDF")
    // para que el usuario no se confunda.
    const REAL_PRINTERS = printers.filter(p => {
      const name = p.name.toLowerCase()
      return (
        !name.includes('pdf') &&
        !name.includes('fax') &&
        !name.includes('xps') &&
        !name.includes('onenote') &&
        !name.includes('virtual')
      )
    })
    
    return REAL_PRINTERS.map(p => ({
      name: p.name,
      displayName: p.displayName || p.name,
      description: p.description || '',
      status: p.status,
    }))
  } catch (err) {
    console.error('Error detectando impresoras:', err)
    return []
  }
})