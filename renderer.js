
const terminal = new Terminal({
  scrollback: 1000,
  cursorBlink: true,
  fontSize: 14,
  fontFamily: '"JetBrainsMono Nerd Font", monospace',

  theme: {
    background: '#1e1e2e',
    foreground: '#cdd6f4',
    cursor: '#f5e0dc',
    selectionBackground: 'rgba(88, 91, 112, 0.5)',

    black: '#45475a',
    red: '#f38ba8',
    green: '#a6e3a1',
    yellow: '#f9e2af',
    blue: '#89b4fa',
    magenta: '#f5c2e7',
    cyan: '#94e2d5',
    white: '#bac2de',

    brightBlack: '#585b70',
    brightRed: '#f38ba8',
    brightGreen: '#a6e3a1',
    brightYellow: '#f9e2af',
    brightBlue: '#89b4fa',
    brightMagenta: '#f5c2e7',
    brightCyan: '#94e2d5',
    brightWhite: '#a6adc8'
  }
});

const fitAddon = new FitAddon.FitAddon();
terminal.loadAddon(fitAddon);

terminal.open(document.getElementById('terminal'));

function resizeTerminal() {
  fitAddon.fit();

  window.terminalAPI.resize({
    cols: terminal.cols,
    rows: terminal.rows
  });
}

terminal.onData((data) => {
  window.terminalAPI.write(data);
});

window.terminalAPI.onData((data) => {
  terminal.write(data);
});

window.terminalAPI.onExit(() => {
  terminal.writeln('\r\nPowerShell has closed.');
});

const resizeObserver = new ResizeObserver(resizeTerminal);
resizeObserver.observe(document.getElementById('terminal'));

window.addEventListener('resize', resizeTerminal);

resizeTerminal();

window.terminalAPI.start({
  cols: terminal.cols,
  rows: terminal.rows
});

terminal.focus();
