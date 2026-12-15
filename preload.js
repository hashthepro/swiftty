
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('terminalAPI', {
  start: (size) => ipcRenderer.send('terminal:start', size),

  write: (data) => ipcRenderer.send('terminal:write', data),

  resize: (size) => ipcRenderer.send('terminal:resize', size),

  onData: (callback) => {
    ipcRenderer.on('terminal:data', (_event, data) => callback(data));
  },

  onExit: (callback) => {
    ipcRenderer.on('terminal:exit', () => callback());
  }
});
