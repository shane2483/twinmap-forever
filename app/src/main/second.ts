// The second map: the page of the phones in a window of its own (main/lan.ts serves it), so that one map shows the world
// while the other shows a dungeon. It has its own session, so its own view and choices, and nothing of the app in it.
import { app, BrowserWindow, screen } from 'electron'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { placeWindow, WINDOW } from '../shared/window'

/** Opens it on the page. code: what the page is let in with. closed: called once it is gone. */
export function openSecond(url: string, code: string, closed: () => void): BrowserWindow {
  const placeFile = join(app.getPath('userData'), 'window2.json')
  let saved: unknown = null
  try {
    saved = JSON.parse(readFileSync(placeFile, 'utf8'))
  } catch {
    // the first time, or a file that cannot be read: it opens centred
  }
  const win = new BrowserWindow({
    title: `${app.name} 2`,
    ...placeWindow(saved, screen.getAllDisplays().map((d) => d.workArea), screen.getPrimaryDisplay().workArea),
    minWidth: 480,
    minHeight: 360,
    backgroundColor: WINDOW.background,
    autoHideMenuBar: true,
    webPreferences: { partition: 'persist:second', contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  })
  win.removeMenu()
  if ((saved as { maximized?: unknown } | null)?.maximized === true) win.maximize()
  win.on('page-title-updated', (event) => event.preventDefault())
  // Nothing but the page: no other address, no other window, no permission.
  win.webContents.on('will-navigate', (event, to) => {
    if (!to.startsWith(url)) event.preventDefault()
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.session.setSpellCheckerEnabled(false)
  win.webContents.session.setPermissionRequestHandler((_contents, _permission, done) => done(false))
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== 'F11') return
    win.setFullScreen(!win.isFullScreen())
    event.preventDefault()
  })
  win.on('close', () => {
    try {
      writeFileSync(placeFile, JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() }))
    } catch {
      // not being able to remember the place is no reason to refuse to close
    }
  })
  win.on('closed', closed)
  void win.loadURL(`${url}?k=${code}`)
  return win
}
