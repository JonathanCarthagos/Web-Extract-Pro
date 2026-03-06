# Web Extract Pro – Estratégia de Refatoração

## Resumo da Mudança

Migração de **Popup + Painel Flutuante** para **Interface Única In-Page** com Shadow DOM e máquina de estados.

---

## 1. manifest.json

**Alteração:** Remoção de `default_popup` do `action`.

```json
"action": {
  "default_icon": { ... }
}
```

**Motivo:** Com `default_popup`, o clique no ícone abre o popup nativo. Sem ele, o `chrome.action.onClicked` passa a ser disparado, permitindo injetar a UI na página.

---

## 2. background.js

**Alterações:**
- `chrome.action.onClicked.addListener(toggleWidget)` — Clique no ícone chama toggle
- `toggleWidget(tab)` — Injeta scripts e envia `toggle-widget` ao content script
- Comando `Alt+Shift+E` também chama `toggleWidget`

**Fluxo:**
1. Usuário clica no ícone
2. Background injeta CSS + scripts (css-extractor, tailwind-converter, react-converter, content)
3. Envia mensagem `toggle-widget` ao content script
4. Content script abre ou fecha o widget

---

## 3. content.js – Arquitetura

### 3.1 Shadow DOM

O widget é injetado em um **host** com Shadow DOM fechado:

```javascript
const host = document.createElement("div");
host.id = "__wep-host";
const shadow = host.attachShadow({ mode: "closed" });
```

O CSS é carregado via `<link href="...panel.css">` dentro do shadow root. Isso garante:
- CSS da página não afeta o widget
- CSS do widget não afeta a página

### 3.2 Máquina de Estados

| Estado      | Descrição                                      | UI                                      |
|------------|-------------------------------------------------|-----------------------------------------|
| **IDLE**   | Configurações e botão Inspect                   | Formulário (Component, Style, Copy Mode) |
| **INSPECTING** | Modo inspeção ativo                         | Barra mínima translúcida                 |
| **RESULT** | Código extraído exibido                         | Abas + código + Copy + Re-select         |

Transições:
- `IDLE` → `INSPECTING`: clique em "Inspect Element"
- `INSPECTING` → `RESULT`: clique em um elemento da página
- `INSPECTING` → `IDLE`: clique em ✕ ou Esc
- `RESULT` → `IDLE`: clique em ✕ ou Esc
- `RESULT` → `INSPECTING`: clique em "Re-select"

### 3.3 Draggable

O header (`.wep-drag-handle`) é arrastável:
- `mousedown` no handle inicia o arraste
- `mousemove` atualiza `host.style.left` e `host.style.top`
- `mouseup` encerra o arraste

### 3.4 Overlay

O highlight roxo (`#__wep-overlay`) permanece no **document** (fora do Shadow DOM) para sobrepor a página corretamente.

---

## 4. Fluxo do Usuário

1. Usuário clica no ícone da extensão
2. Widget aparece no canto inferior direito (estado IDLE)
3. Usuário ajusta opções (opcional) e clica em "Inspect Element"
4. Widget minimiza (estado INSPECTING), cursor vira crosshair, overlay ativo
5. Usuário clica em um elemento
6. Widget volta ao tamanho normal com o código (estado RESULT)
7. Usuário copia ou clica em "Re-select"

---

## 5. Arquivos Removidos/Obsoletos

- **popup/** — O diretório pode ser removido. O `manifest.json` não referencia mais `popup.html`.

---

## 6. Compatibilidade

- Manifest V3
- Chrome 88+
- Edge (Chromium)
