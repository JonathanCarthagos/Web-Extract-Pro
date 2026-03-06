/**
 * Web Extract Pro – Content Script
 * Single in-page UI with Shadow DOM, State Machine, and Draggable widget.
 */
(function () {
  if (window.__webExtractPro) return;

  const STATES = { IDLE: "idle", INSPECTING: "inspecting", RESULT: "result" };

  const state = {
    uiState: STATES.IDLE,
    active: false,
    selectedElement: null,
    overlay: null,
    host: null,
    shadow: null,
    currentTab: "html",
    codes: {},
    currentOptions: {
      componentFormat: "html",
      styleFormat: "tailwind",
      copyMode: "adaptable",
    },
    drag: { x: 0, y: 0, startX: 0, startY: 0 },
  };

  /* ── Inspector Overlay (stays in document, not in Shadow DOM) ── */

  function createOverlay() {
    if (state.overlay) return state.overlay;
    const el = document.createElement("div");
    el.id = "__wep-overlay";
    el.style.display = "none";
    document.documentElement.appendChild(el);
    state.overlay = el;
    return el;
  }

  function positionOverlay(target) {
    const overlay = state.overlay;
    if (!overlay || !target) return;
    const rect = target.getBoundingClientRect();
    overlay.style.display = "block";
    overlay.style.top = rect.top + "px";
    overlay.style.left = rect.left + "px";
    overlay.style.width = rect.width + "px";
    overlay.style.height = rect.height + "px";
    const tag = target.tagName.toLowerCase();
    const id = target.id ? `#${target.id}` : "";
    const cls = target.className && typeof target.className === "string"
      ? "." + target.className.trim().split(/\s+/).slice(0, 2).join(".")
      : "";
    overlay.setAttribute("data-tag", `${tag}${id}${cls}`);
  }

  function hideOverlay() {
    if (state.overlay) state.overlay.style.display = "none";
  }

  function isOwnElement(el) {
    if (!el) return false;
    return el.id === "__wep-overlay" || el.id === "__wep-host" || (state.host && state.host.contains(el));
  }

  /* ── Event Handlers ── */

  function onMouseMove(e) {
    if (!state.active) return;
    const target = e.target;
    if (isOwnElement(target)) { hideOverlay(); return; }
    positionOverlay(target);
  }

  async function onMouseDown(e) {
    if (!state.active) return;
    const target = e.target;
    if (isOwnElement(target)) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    await selectElement(target);
    transitionTo(STATES.RESULT);
    deactivateInspector(true);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      if (state.uiState === STATES.RESULT) {
        transitionTo(STATES.IDLE);
      } else if (state.uiState === STATES.INSPECTING) {
        transitionTo(STATES.IDLE);
        deactivateInspector(false);
      }
    }
  }

  function blockClick(e) {
    if (isOwnElement(e.target)) return;
    if (!state.active) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  /* ── Code Generation (unchanged logic) ── */

  const selfClosing = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"];

  function getCleanHTML(element, indent = 0) {
    const pad = "  ".repeat(indent);
    const tag = element.tagName.toLowerCase();
    let attrs = [];
    for (const attr of element.attributes) {
      attrs.push(attr.value === "" ? attr.name : `${attr.name}="${attr.value}"`);
    }
    const attrStr = attrs.length ? " " + attrs.join(" ") : "";
    if (selfClosing.includes(tag)) return `${pad}<${tag}${attrStr} />`;
    let hasChild = false;
    for (const c of element.childNodes) if (c.nodeType === Node.ELEMENT_NODE) { hasChild = true; break; }
    if (!hasChild) {
      const t = element.textContent.trim();
      return t ? `${pad}<${tag}${attrStr}>${t}</${tag}>` : `${pad}<${tag}${attrStr}></${tag}>`;
    }
    const lines = [];
    for (const c of element.childNodes) {
      if (c.nodeType === Node.TEXT_NODE) {
        const t = c.textContent.trim();
        if (t) lines.push("  ".repeat(indent + 1) + t);
      } else if (c.nodeType === Node.ELEMENT_NODE) {
        lines.push(getCleanHTML(c, indent + 1));
      }
    }
    return `${pad}<${tag}${attrStr}>\n${lines.join("\n")}\n${pad}</${tag}>`;
  }

  function generateInlineHTML(element, indent = 0, copyMode = "adaptable") {
    const pad = "  ".repeat(indent);
    const tag = element.tagName.toLowerCase();
    const styles = window.__CSSExtractor?.extractStyles(element, { copyMode }) || {};
    const inlineStr = window.__CSSExtractor?.stylesToInline(styles) || "";
    let attrs = [];
    for (const attr of element.attributes) {
      if (attr.name === "class" || attr.name === "style") continue;
      attrs.push(attr.value === "" ? attr.name : `${attr.name}="${attr.value}"`);
    }
    if (inlineStr) attrs.push(`style="${inlineStr.replace(/"/g, "&quot;")}"`);
    const attrStr = attrs.length ? " " + attrs.join(" ") : "";
    if (selfClosing.includes(tag)) return `${pad}<${tag}${attrStr} />`;
    let hasChild = false;
    for (const c of element.childNodes) if (c.nodeType === Node.ELEMENT_NODE) { hasChild = true; break; }
    if (!hasChild) {
      const t = element.textContent.trim();
      return t ? `${pad}<${tag}${attrStr}>${t}</${tag}>` : `${pad}<${tag}${attrStr}></${tag}>`;
    }
    const lines = [];
    for (const c of element.childNodes) {
      if (c.nodeType === Node.TEXT_NODE) { const t = c.textContent.trim(); if (t) lines.push("  ".repeat(indent + 1) + t); }
      else if (c.nodeType === Node.ELEMENT_NODE) lines.push(generateInlineHTML(c, indent + 1, copyMode));
    }
    return `${pad}<${tag}${attrStr}>\n${lines.join("\n")}\n${pad}</${tag}>`;
  }

  function generateTailwindHTML(element, indent = 0, copyMode = "adaptable") {
    const pad = "  ".repeat(indent);
    const tag = element.tagName.toLowerCase();
    const styles = window.__CSSExtractor?.extractStyles(element, { copyMode }) || {};
    const twClasses = window.__TailwindConverter?.convertStyles(styles) || [];
    let attrs = [];
    for (const attr of element.attributes) {
      if (attr.name === "class" || attr.name === "style") continue;
      attrs.push(attr.value === "" ? attr.name : `${attr.name}="${attr.value}"`);
    }
    if (twClasses.length) attrs.unshift(`class="${twClasses.join(" ")}"`);
    const attrStr = attrs.length ? " " + attrs.join(" ") : "";
    if (selfClosing.includes(tag)) return `${pad}<${tag}${attrStr} />`;
    let hasChild = false;
    for (const c of element.childNodes) if (c.nodeType === Node.ELEMENT_NODE) { hasChild = true; break; }
    if (!hasChild) {
      const t = element.textContent.trim();
      return t ? `${pad}<${tag}${attrStr}>${t}</${tag}>` : `${pad}<${tag}${attrStr}></${tag}>`;
    }
    const lines = [];
    for (const c of element.childNodes) {
      if (c.nodeType === Node.TEXT_NODE) { const t = c.textContent.trim(); if (t) lines.push("  ".repeat(indent + 1) + t); }
      else if (c.nodeType === Node.ELEMENT_NODE) lines.push(generateTailwindHTML(c, indent + 1, copyMode));
    }
    return `${pad}<${tag}${attrStr}>\n${lines.join("\n")}\n${pad}</${tag}>`;
  }

  async function generateCodes(element) {
    const copyMode = state.currentOptions.copyMode || "adaptable";
    state.codes.html = getCleanHTML(element);
    const extractOpts = { copyMode };
    const styleTree = window.__CSSExtractor?.extractTree(element, extractOpts) || {};
    state.codes.css = window.__CSSExtractor?.treeToCSS(styleTree) || "";
    state.codes.tailwind = generateTailwindHTML(element, 0, copyMode);
    state.codes.inline = generateInlineHTML(element, 0, copyMode);
    const rootStyles = window.__CSSExtractor?.extractStyles(element, extractOpts) || {};
    state.codes.react = window.__ReactConverter?.toComponent(element, { useTailwind: false, extractedStyles: rootStyles, copyMode }) || "";
    state.codes.reactTw = window.__ReactConverter?.toComponent(element, { useTailwind: true, extractedStyles: rootStyles, copyMode }) || "";
  }

  async function selectElement(element) {
    state.selectedElement = element;
    hideOverlay();
    document.body.style.cursor = "";
    await generateCodes(element);
  }

  /* ── Syntax Highlighting ── */

  function esc(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightHTML(code) {
    const re = /(<\/?)([\w-]+)|(\s)([\w-:[\]]+)(=)("[^"]*"|'[^']*'|\S+)|("[^"]*")/g;
    const tokens = [];
    let last = 0, m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) tokens.push(esc(code.slice(last, m.index)));
      if (m[1] !== undefined) tokens.push(esc(m[1]) + `<span class="tok-tag">${esc(m[2])}</span>`);
      else if (m[3] !== undefined) tokens.push(m[3] + `<span class="tok-attr">${esc(m[4])}</span>=<span class="tok-str">${esc(m[6])}</span>`);
      else if (m[7] !== undefined) tokens.push(`<span class="tok-str">${esc(m[7])}</span>`);
      last = m.index + m[0].length;
    }
    if (last < code.length) tokens.push(esc(code.slice(last)));
    return tokens.join("");
  }

  function highlightCSS(code) {
    return esc(code)
      .replace(/^([\w.#>:\-\s]+?)\s*\{/gm, '<span class="tok-cls">$1</span> {')
      .replace(/([\w-]+)(\s*:\s*)/g, '<span class="tok-prop">$1</span>$2')
      .replace(/:\s*([^;]+)(;)/g, ': <span class="tok-val">$1</span>$2');
  }

  function highlightJSX(code) {
    const re = /(<\/?)([\w]+)|(\s)([\w-]+)(=\{[^}]*\}|="[^"]*")|("[^"]*")|\b(export|default|function|return|const|let|import|from)\b|\b(Component)\b/g;
    const tokens = [];
    let last = 0, m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) tokens.push(esc(code.slice(last, m.index)));
      if (m[1] !== undefined) tokens.push(esc(m[1]) + `<span class="tok-tag">${esc(m[2])}</span>`);
      else if (m[3] !== undefined) tokens.push(m[3] + `<span class="tok-attr">${esc(m[4])}</span><span class="tok-str">${esc(m[5])}</span>`);
      else if (m[6] !== undefined) tokens.push(`<span class="tok-str">${esc(m[6])}</span>`);
      else if (m[7] !== undefined) tokens.push(`<span class="tok-kw">${m[7]}</span>`);
      else if (m[8] !== undefined) tokens.push(`<span class="tok-fn">${m[8]}</span>`);
      last = m.index + m[0].length;
    }
    if (last < code.length) tokens.push(esc(code.slice(last)));
    return tokens.join("");
  }

  function getHighlightedCode(code, tab) {
    if (["html", "tailwind", "inline"].includes(tab)) return highlightHTML(code);
    if (tab === "css") return highlightCSS(code);
    if (["react", "reactTw"].includes(tab)) return highlightJSX(code);
    return esc(code);
  }

  /* ── State Machine ── */

  function transitionTo(newState) {
    state.uiState = newState;
    render();
  }

  function activateInspector() {
    if (state.active) return;
    state.active = true;
    createOverlay();
    document.body.style.cursor = "crosshair";
    document.addEventListener("mousemove", onMouseMove, true);
    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("click", blockClick, true);
  }

  function deactivateInspector(skipDeselected = false) {
    state.active = false;
    hideOverlay();
    document.body.style.cursor = "";
    document.removeEventListener("mousemove", onMouseMove, true);
    document.removeEventListener("mousedown", onMouseDown, true);
    document.removeEventListener("keydown", onKeyDown, true);
    setTimeout(() => document.removeEventListener("click", blockClick, true), 100);
    try {
      if (!skipDeselected) chrome.runtime?.sendMessage({ type: "element-deselected" });
      chrome.runtime?.sendMessage({ type: "inspection-stopped" });
    } catch (_) {}
  }

  /* ── Shadow DOM Widget ── */

  function createWidget() {
    if (state.host) return state.host;
    const host = document.createElement("div");
    host.id = "__wep-host";
    host.style.cssText = "position:fixed;bottom:24px;right:24px;width:480px;max-height:85vh;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;";

    const shadow = host.attachShadow({ mode: "closed" });
    state.shadow = shadow;
    state.host = host;

    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = chrome.runtime.getURL("src/panel.css");
    shadow.appendChild(style);

    const container = document.createElement("div");
    container.id = "wep-container";
    container.className = "wep-widget";
    shadow.appendChild(container);

    document.documentElement.appendChild(host);

    container.addEventListener("mousedown", (e) => {
      if (e.target.closest(".wep-drag-handle")) {
        state.drag.startX = e.clientX - (parseInt(host.style.left) || 0);
        state.drag.startY = e.clientY - (parseInt(host.style.top) || 0);
        state.drag.dragging = true;
      }
    });

    document.addEventListener("mousemove", (e) => {
      if (state.drag.dragging) {
        host.style.left = (e.clientX - state.drag.startX) + "px";
        host.style.top = (e.clientY - state.drag.startY) + "px";
        host.style.right = "auto";
        host.style.bottom = "auto";
      }
    });

    document.addEventListener("mouseup", () => { state.drag.dragging = false; });

    return host;
  }

  function render() {
    const { shadow } = state;
    if (!shadow) return;

    const container = shadow.querySelector("#wep-container") || shadow.appendChild(document.createElement("div"));
    container.id = "wep-container";
    container.className = "wep-widget";

    if (state.uiState === STATES.IDLE) {
      container.innerHTML = renderIdleView();
    } else if (state.uiState === STATES.INSPECTING) {
      container.innerHTML = renderInspectingView();
    } else {
      container.innerHTML = renderResultView();
    }

    bindEvents(container);
  }

  function renderIdleView() {
    const opts = state.currentOptions;
    return `
      <div class="wep-view wep-view--idle">
        <div class="wep-drag-handle __wep-header">
          <h2>Web Extract Pro</h2>
          <button class="__wep-close-btn" data-action="close">✕</button>
        </div>
        <div class="__wep-section">
          <div class="__wep-section-title">Component Format</div>
          <div class="wep-options">
            <label class="wep-radio"><input type="radio" name="componentFormat" value="html" ${opts.componentFormat === "html" ? "checked" : ""}><span>HTML</span></label>
            <label class="wep-radio"><input type="radio" name="componentFormat" value="jsx" ${opts.componentFormat === "jsx" ? "checked" : ""}><span>JSX</span></label>
          </div>
        </div>
        <div class="__wep-section">
          <div class="__wep-section-title">Style Format</div>
          <div class="wep-options">
            <label class="wep-radio"><input type="radio" name="styleFormat" value="tailwind" ${opts.styleFormat === "tailwind" ? "checked" : ""}><span>Tailwind</span></label>
            <label class="wep-radio"><input type="radio" name="styleFormat" value="inline" ${opts.styleFormat === "inline" ? "checked" : ""}><span>Inline CSS</span></label>
            <label class="wep-radio"><input type="radio" name="styleFormat" value="external" ${opts.styleFormat === "external" ? "checked" : ""}><span>External CSS</span></label>
          </div>
        </div>
        <div class="__wep-section">
          <div class="__wep-section-title">Copy Mode</div>
          <div class="wep-options">
            <label class="wep-radio"><input type="radio" name="copyMode" value="adaptable" ${opts.copyMode === "adaptable" ? "checked" : ""}><span>Adaptable</span></label>
            <label class="wep-radio"><input type="radio" name="copyMode" value="balanced" ${opts.copyMode === "balanced" ? "checked" : ""}><span>Balanced</span></label>
            <label class="wep-radio"><input type="radio" name="copyMode" value="exact" ${opts.copyMode === "exact" ? "checked" : ""}><span>Exact</span></label>
          </div>
        </div>
        <div class="__wep-section">
          <button class="wep-inspect-btn" data-action="inspect">Inspect Element</button>
          <div class="wep-shortcut">Alt+Shift+E</div>
        </div>
      </div>
    `;
  }

  function renderInspectingView() {
    return `
      <div class="wep-view wep-view--inspecting">
        <div class="wep-drag-handle wep-inspecting-bar">
          <span>Click an element to extract</span>
          <button class="__wep-close-btn" data-action="cancel-inspect">✕</button>
        </div>
      </div>
    `;
  }

  function renderResultView() {
    const el = state.selectedElement;
    const rect = el?.getBoundingClientRect() || {};
    const tagName = (el?.tagName || "").toLowerCase();
    const dims = `${Math.round(rect.width || 0)} × ${Math.round(rect.height || 0)}`;
    const tabs = [
      { id: "html", label: "HTML" },
      { id: "css", label: "CSS" },
      { id: "tailwind", label: "Tailwind" },
      { id: "react", label: "React" },
      { id: "reactTw", label: "React+TW" },
    ];
    const code = state.codes[state.currentTab] || "";
    const highlighted = getHighlightedCode(code, state.currentTab);

    return `
      <div class="wep-view wep-view--result">
        <div class="wep-drag-handle __wep-header">
          <h2>Web Extract Pro</h2>
          <button class="__wep-close-btn" data-action="close">✕</button>
        </div>
        <div class="__wep-info-bar">
          <span class="__wep-tag-badge">&lt;${tagName}&gt;</span>
          <span class="__wep-dimensions">${dims}</span>
          <span class="__wep-mode-badge">${state.currentOptions.copyMode || "adaptable"}</span>
        </div>
        <div class="__wep-tabs">
          ${tabs.map((t) => `<button class="__wep-tab${t.id === state.currentTab ? " __wep-tab--active" : ""}" data-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        <div class="__wep-code-area"><pre>${highlighted}</pre></div>
        <div class="__wep-footer">
          <button class="__wep-reselect-btn" data-action="reselect">↻ Re-select</button>
          <button class="__wep-copy-btn">Copy Code</button>
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    container.querySelector(".wep-inspect-btn")?.addEventListener("click", () => {
      saveOptionsFromForm(container);
      transitionTo(STATES.INSPECTING);
      activateInspector();
    });

    container.querySelector("[data-action='close']")?.addEventListener("click", () => {
      closeWidget();
    });

    container.querySelector("[data-action='cancel-inspect']")?.addEventListener("click", () => {
      transitionTo(STATES.IDLE);
      deactivateInspector(false);
    });

    container.querySelector("[data-action='reselect']")?.addEventListener("click", () => {
      transitionTo(STATES.INSPECTING);
      activateInspector();
    });

    container.querySelectorAll(".__wep-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentTab = btn.dataset.tab;
        render();
      });
    });

    container.querySelector(".__wep-copy-btn")?.addEventListener("click", async () => {
      const code = state.codes[state.currentTab] || "";
      try {
        await navigator.clipboard.writeText(code);
        const btn = container.querySelector(".__wep-copy-btn");
        btn.classList.add("__wep-copy-btn--copied");
        btn.textContent = "✓ Copied!";
        setTimeout(() => { btn.textContent = "Copy Code"; btn.classList.remove("__wep-copy-btn--copied"); }, 1500);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.style.cssText = "position:fixed;top:-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
    });

    container.querySelectorAll(".wep-radio input").forEach((input) => {
      input.addEventListener("change", () => saveOptionsFromForm(container));
    });
  }

  function saveOptionsFromForm(container) {
    const cf = container?.querySelector('input[name="componentFormat"]:checked')?.value;
    const sf = container?.querySelector('input[name="styleFormat"]:checked')?.value;
    const cm = container?.querySelector('input[name="copyMode"]:checked')?.value;
    if (cf) state.currentOptions.componentFormat = cf;
    if (sf) state.currentOptions.styleFormat = sf;
    if (cm) state.currentOptions.copyMode = cm;
    chrome.storage?.local?.set({ wepOptions: state.currentOptions });
  }

  function closeWidget() {
    if (state.host) {
      state.host.remove();
      state.host = null;
      state.shadow = null;
      state.selectedElement = null;
      state.uiState = STATES.IDLE;
      deactivateInspector(false);
      try { chrome.runtime?.sendMessage({ type: "widget-closed" }); } catch (_) {}
    }
  }

  function openWidget() {
    createWidget();
    transitionTo(STATES.IDLE);
    return true;
  }

  function toggleWidget() {
    if (state.host && state.host.isConnected) {
      closeWidget();
      return { widgetOpen: false };
    }
    openWidget();
    return { widgetOpen: true };
  }

  /* ── Init & Message Listener ── */

  chrome.storage.local.get("wepOptions", (data) => {
    if (data.wepOptions) state.currentOptions = { ...state.currentOptions, ...data.wepOptions };
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "toggle-widget") {
      const result = toggleWidget();
      sendResponse(result);
    } else if (message.type === "activate-inspector") {
      if (message.options) state.currentOptions = { ...state.currentOptions, ...message.options };
      if (!state.host) openWidget();
      transitionTo(STATES.INSPECTING);
      activateInspector();
    } else if (message.type === "deactivate-inspector") {
      deactivateInspector(false);
    }
  });

  window.__webExtractPro = { openWidget, closeWidget, toggleWidget };
})();
