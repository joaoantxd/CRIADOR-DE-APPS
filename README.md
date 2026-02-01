# Kiosk App - Aplicação Fullscreen

## Instalação

1. Instale o Node.js (https://nodejs.org/)

2. Abra o terminal na pasta `kiosk-app` e execute:
```
npm install
```

## Executar em modo de desenvolvimento

```
npm start
```

## Criar executável (.exe)

```
npm run build
```

O executável será criado na pasta `dist/`

## Características

- Abre em fullscreen automaticamente
- Modo kiosk (dificulta o usuário sair)
- Sem menu
- Não é bloqueado por antivírus (aplicação nativa Electron)

## Teclas para sair

- Alt + F4 (fechar aplicação)
- Para sair do modo kiosk, você pode adicionar um botão na interface web ou usar Ctrl+Shift+Q (se configurado)
