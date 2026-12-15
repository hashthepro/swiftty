
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const pty = require('@seydx/node-pty');

let mainWindow;
let shell;

function createWindow() {
  mainWindow = new BrowserWindow({
    autoHideMenuBar: true,
    width: 900,
    height: 600,
    icon: path.join(__dirname, 'build', 'icon.ico'),

    // Normal Windows window
    frame: true,
    transparent: false,
    backgroundColor: '#1e1e2e',

    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.removeMenu();
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F4' && input.alt && input.type === 'keyDown') {
      event.preventDefault();
      app.quit();
    }
  });

  mainWindow.on('closed', () => {
    if (shell) {
      shell.kill();
      shell = null;
    }

    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

ipcMain.on('terminal:start', (_event, size) => {
  if (shell) return;

  const promptCommand = `
function global:prompt {
  $currentPath = (Get-Location).Path
  $homePath = $HOME

  if ($currentPath -eq $homePath) {
    $displayPath = '~'
  } elseif ($currentPath.StartsWith($homePath + '\\', [StringComparison]::OrdinalIgnoreCase)) {
    $displayPath = '~' + $currentPath.Substring($homePath.Length)
  } else {
    $displayPath = $currentPath
  }

  Write-Host "$displayPath " -NoNewline
  Write-Host "❯" -ForegroundColor Blue -NoNewline
  return ' '
}

prompt
`;

  const encodedCommand = Buffer
    .from(promptCommand, 'utf16le')
    .toString('base64');

  shell = pty.spawn(
    'powershell.exe',
    [
      '-NoLogo',
      '-NoProfile',
      '-NoExit',
      '-EncodedCommand',
      encodedCommand
    ],
    {
      name: 'xterm-256color',
      cols: size?.cols || 80,
      rows: size?.rows || 24,
      cwd: process.env.USERPROFILE || process.cwd(),
      env: process.env
    }
  );

  shell.onData((data) => {
    mainWindow?.webContents.send('terminal:data', data);
  });

  shell.onExit(() => {
    shell = null;
    mainWindow?.webContents.send('terminal:exit');
  });
});

ipcMain.on('terminal:write', (_event, data) => {
  if (shell && typeof data === 'string') {
    shell.write(data);
  }
});

ipcMain.on('terminal:resize', (_event, size) => {
  if (
    shell &&
    Number.isInteger(size?.cols) &&
    Number.isInteger(size?.rows) &&
    size.cols > 0 &&
    size.rows > 0
  ) {
    shell.resize(size.cols, size.rows);
  }
});

app.on('window-all-closed', () => {
  if (shell) {
    shell.kill();
    shell = null;
  }

  if (process.platform !== 'darwin') app.quit();
});
