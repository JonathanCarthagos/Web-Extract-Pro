# Web Extract Pro – Documentação Completa

## Visão Geral

Web Extract Pro é uma extensão de navegador (Chrome/Edge, Manifest V3) que permite **selecionar qualquer elemento** de uma página web e **copiar seu código** em diferentes formatos: HTML, CSS, Tailwind CSS ou React JSX.

**100% client-side** — Nenhum dado é enviado para servidores. Tudo roda no navegador.

---

## Fluxo de Uso (Passo a Passo)

### 1. Abrir o Widget
Clique no ícone da extensão na barra do navegador, ou use o atalho `Alt+Shift+E`. Um widget flutuante aparecerá na página.

### 2. Configurar (Estado IDLE)
No estado `IDLE` (inicial), o widget exibe as opções:
- **Component Format** — HTML ou JSX
- **Style Format** — Tailwind, Inline CSS, External CSS
- **Copy Mode** — Adaptable, Balanced ou Exact

Configure as opções desejadas. As alterações são salvas automaticamente no armazenamento local do navegador.

### 3. Ativar o Inspetor (Estado INSPECTING)
- Clique em **"Inspect Element"** no widget.

O cursor vira um seletor e elementos são destacados com uma borda roxa ao passar o mouse. O widget se transforma em uma barra menor, indicando o modo de inspeção.

### 4. Selecionar o Elemento
**Clique no elemento** que deseja extrair. O widget transiciona para o estado `RESULT`.

### 5. Copiar o Código (Estado RESULT)
No estado `RESULT`, o widget exibe o código do elemento selecionado:
- Use as abas (HTML, CSS, Tailwind, React, React+TW) para visualizar o código no formato desejado.
- Clique em **"Copy Code"** para copiar o código da aba ativa para a área de transferência.

### 6. Re-selecionar ou Fechar
- **"Re-select"** — Volta para o estado `INSPECTING` para escolher outro elemento.
- **"✕"** — Fecha o widget e retorna a extensão ao estado inativo.

---

## Opções do Widget

### Component Format
| Opção    | Saída |
|----------|-------|
| **HTML** | Código HTML puro ou com estilos (conforme Style Format) |
| **JSX**  | Componente React com `export default function` |

### Style Format
| Opção          | Descrição |
|----------------|-----------|
| **Tailwind CSS** | Classes utilitárias Tailwind geradas a partir do CSS computado |
| **Inline CSS**   | Estilos no atributo `style` de cada elemento |
| **External CSS** | HTML + bloco `<style>` separado |

### Copy Mode (Reduz o tamanho do CSS)
| Modo        | Comportamento |
|-------------|---------------|
| **Adaptable** | Mantém só propriedades essenciais (layout, cores, tipografia). Remove valores gigantes (ex: height > 2000px). Simplifica font-family. **Recomendado para código menor.** |
| **Balanced**  | Remove algumas propriedades (transition, cursor, etc.) e simplifica valores (0px → 0) |
| **Exact**     | Extrai tudo que o navegador computou. Código mais verboso. |

---

## Por que o CSS pode ficar grande?

O navegador usa `getComputedStyle` e retorna valores **exatos**:
- `height: 10296.5px` — altura real do elemento (pode ser um container enorme)
- `font-family: "Inter", "SF Pro", -apple-system, ...` — lista completa de fallbacks

**Soluções:**
1. Use **Copy Mode: Adaptable** — filtra valores absurdos e simplifica.
2. Selecione elementos **menores** — evite clicar em divs que englobam a página inteira.
3. Use **Tailwind** em vez de Inline CSS — classes são mais compactas.

---

## Arquitetura Técnica

```
manifest.json          → Configuração Manifest V3
src/
  background.js        → Service worker (monitora ícone da extensão e atalhos, injeta content script)
  content.js           → Coração da UI: Widget in-page com Shadow DOM e máquina de estados para IDLE, INSPECTING, RESULT
  css-extractor.js     → Motor de extração de CSS computado e otimização
  tailwind-converter.js → Lógica de conversão de CSS para classes Tailwind
  react-converter.js   → Lógica de conversão de HTML para React/JSX
  panel.css            → Estilos do widget e overlay icons/                 → Ícones da extensão (16/32/48/128px)
```

### Máquina de Estados do Widget (content.js)
O widget opera em uma máquina de estados simples:
1. **IDLE**: Estado inicial, exibe as opções de configuração e o botão "Inspect Element".
2. **INSPECTING**: Ativado ao clicar em "Inspect Element". O widget se minimiza para uma barra, e o cursor se torna uma cruz para seleção de elementos.
3. **RESULT**: Ativado após a seleção de um elemento. Exibe o código extraído em várias abas e opções para copiar ou re-selecionar.

### Fluxo de Mensagens
1. **`chrome.action.onClicked` (background.js)**: Quando o ícone da extensão é clicado, o background script envia uma mensagem `toggle-widget` para o content script para abrir ou fechar o widget.
2. **`chrome.commands.onCommand` (background.js)**: O atalho `Alt+Shift+E` envia uma mensagem `toggle-widget` para o content script.
3. **Content Script ↔ Background Script**: Mensagens como `widget-closed` e `inspection-stopped` são enviadas do content script para o background script para manter o estado da extensão sincronizado.

---

## Páginas Restritas

A extensão **não funciona** em:
- `chrome://extensions`
- `chrome://settings`
- Nova aba
- Chrome Web Store

Use em **sites normais** (ex: google.com, linear.app, etc.).

---

## Atalhos

| Atalho          | Ação |
|-----------------|------|
| **Alt+Shift+E** | Ativar/desativar o widget/inspetor |
| **Esc**         | Sair do modo de inspeção ou fechar o widget |

---

## Versão

2.0.0 — Fevereiro 2026
