const { app, BrowserWindow } = require('electron');
const path = require('path');

if (process.platform === 'win32') {
  app.setAppUserModelId('com.lm.conversorofx');
}

const CSS_INJECTION = `
  /* Oculta o cabeçalho/menu superior */
  header,
  nav,
  [class*="header"],
  [class*="Header"],
  [class*="navbar"],
  [class*="nav-bar"],
  [class*="top-bar"],
  [id*="header"],
  [id*="navbar"] {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
    height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Remove qualquer barra branca no topo */
  body {
    margin: 0 !important;
    padding: 0 !important;
  }

  /* Garante que o conteúdo ocupe toda a tela */
  html, body {
    overflow: hidden !important;
    height: 100% !important;
  }

  /* Bloqueia interação com qualquer elemento fixo no topo */
  *[style*="position: fixed"],
  *[style*="position:fixed"] {
    pointer-events: none !important;
  }

  /* Se houver um elemento específico no topo, oculta */
  body > div:first-child:not([class*="app"]):not([id*="root"]) {
    display: none !important;
  }
`;

const JS_INJECTION = `
  const style = document.createElement('style');
  style.textContent = \`
    a[href*="support.google.com/legal"],
    a[href*="legal/troubleshooter"] {
      display: none !important;
    }
  \`;
  document.head.appendChild(style);

  const hideFooterText = () => {
    // Encontra elementos que contêm o texto específico
    const textToFind = 'This app was developed by another user';
    
    // Walker para encontrar nós de texto
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = walker.nextNode()) {
      if (node.nodeValue.includes(textToFind)) {
        // Se encontrou o texto, esconde o elemento pai
        if (node.parentElement) {
          node.parentElement.style.display = 'none';
          node.parentElement.style.visibility = 'hidden';
        }
      }
    }
  };

  // Roda inicialmente
  hideFooterText();
  
  // Observa mudanças no DOM
  const observer = new MutationObserver(hideFooterText);
  observer.observe(document.body, { childList: true, subtree: true });
`;

function setupWindow(win) {
  // Remove o menu
  win.setMenu(null);

  // Define handler para aberturas de novas janelas a partir desta
  win.webContents.setWindowOpenHandler(() => {
    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        autoHideMenuBar: true,
        width: 1280,
        height: 720
      }
    };
  });

  // Injeta CSS e JS quando carregar
  win.webContents.on('did-finish-load', () => {
    win.webContents.insertCSS(CSS_INJECTION);
    win.webContents.executeJavaScript(JS_INJECTION);
  });

  // Opcional: Impede que o usuário saia do fullscreen com F11
  win.on('leave-full-screen', () => {
    if (win.isFullScreenable && win.isFullScreen()) {
      // Logica anterior forçava, mas pode ser intrusivo em popups.
      // Vamos manter apenas para a janela principal se necessário, 
      // ou podemos deixar flexível. Vou manter a lógica original:
      win.setFullScreen(true);
    }
  });

  // Listener para F5
  win.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F5') {
      win.webContents.reload();
      event.preventDefault();
    }
  });
}

function createWindow() {
  // Cria a janela do navegador em modo janela
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    autoHideMenuBar: true,
    title: 'JADU Seu App Financeiro',
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Carrega a URL
  mainWindow.loadURL('https://ai.studio/apps/drive/1cyVedMRIPYCKC2T_Ha1NZcBj0ZJRvst6?fullscreenApplet=true');
  
  // Força o título após carregar a página
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault();
  });
}

// Quando o Electron estiver pronto
app.whenReady().then(() => {
  // Listener global para configurar QUALQUER janela criada (principal ou popups)
  app.on('browser-window-created', (event, win) => {
    setupWindow(win);
  });

  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Fecha a aplicação quando todas as janelas forem fechadas (Windows & Linux)
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
