# Chrome Web Store – Guia de Publicação (Web Extract Pro)

Use este documento para preencher os campos obrigatórios na aba **Privacy practices** e em outras seções do Chrome Web Store.

---

## 1. Justificativas das Permissões (Privacy practices)

### activeTab
**Justification:**  
The extension needs `activeTab` to access the currently active tab only when the user explicitly clicks the extension icon or uses the keyboard shortcut (Alt+Shift+E). This permission allows the extension to inject its inspection UI and read the DOM of the page the user is viewing, so they can select and extract HTML/CSS from elements. No data is collected or transmitted—all processing happens locally in the user's browser.

---

### clipboardWrite
**Justification:**  
The extension uses `clipboardWrite` to copy extracted HTML, CSS, Tailwind, or React code to the user's clipboard when they click the "Copy Code" button. This is the core feature: users select an element, view the generated code, and copy it with one click. The extension only writes to the clipboard when the user explicitly requests it.

---

### scripting
**Justification:**  
The extension uses `scripting` to inject its content scripts (UI widget, CSS extractor, converters) into the active tab when the user activates the extension. Scripts are loaded from the extension package—no remote code is executed. Injection occurs only on user action (icon click or Alt+Shift+E). This is required to display the floating panel and enable element inspection on the current page.

---

### storage
**Justification:**  
The extension uses `storage` (chrome.storage.local) to save user preferences locally: Component Format (HTML/JSX), Style Format (Tailwind/Inline/External CSS), Copy Mode (Adaptable/Balanced/Exact), and the last selected code tab. No personal data is stored. All data remains on the user's device and is never sent to any server.

---

### remote code (if prompted)

**If the store asks about "remote code" or "externally hosted code":**

**Option A – If you use Google Fonts (@import in panel.css):**  
The extension loads the "Instrument Sans" font from Google Fonts to style the UI. This is a font file only—no executable code is fetched or run. The font improves the visual design of the extension panel. All extension logic runs from local files.

**Option B – To avoid remote code entirely:**  
Remove the `@import` line from `src/panel.css` (line 6) and use a system font fallback. The extension will work identically; only the font will change.

---

## 2. Single Purpose Description

**Single purpose (short):**  
Web Extract Pro lets developers select any element on a webpage and copy its HTML, CSS, Tailwind, or React code to the clipboard for learning and reuse.

**Single purpose (detailed):**  
Web Extract Pro is a developer tool that helps users extract and copy the HTML structure and computed CSS of any element on a webpage. When the user activates the extension and clicks an element, it generates code in multiple formats (HTML, CSS, Tailwind, React/JSX) and allows one-click copy to the clipboard. All processing is done locally; no data is sent to external servers. The extension has a single purpose: to assist developers in reverse-engineering and reusing web design elements.

---

## 3. Data Usage Certification

**Suggested certification text:**  

- **Data collection:** This extension does not collect, store, or transmit any personal data or browsing history.
- **Data usage:** User preferences (format and mode settings) are stored locally on the device only. No data is sent to external servers.
- **Compliance:** The extension complies with the Chrome Web Store Developer Program Policies. It does not use sensitive permissions for purposes other than those declared.

---

## 4. Contact Email

- Add your contact email in the **Account** tab of the Chrome Web Store Developer Dashboard.
- Use an email you can access (e.g., your business or personal email).
- Complete the verification process (click the link sent to that email).

---

## 5. Checklist antes de publicar

- [ ] Preencher justificativas de todas as permissões na aba Privacy practices
- [ ] Inserir a Single purpose description
- [ ] Certificar o uso de dados (Data usage certification)
- [ ] Adicionar e verificar o email de contato na aba Account
- [ ] Salvar rascunho (Save Draft) antes de publicar

---

## 6. Resumo em português (para copiar e colar)

Se preferir preencher em português, use as versões abaixo. O Chrome Web Store aceita justificativas em inglês ou português.

### activeTab
A extensão precisa do activeTab para acessar a aba ativa apenas quando o usuário clica no ícone ou usa o atalho Alt+Shift+E. Isso permite injetar a interface de inspeção e ler o DOM da página para que o usuário possa selecionar e extrair HTML/CSS dos elementos. Nenhum dado é coletado ou transmitido.

### clipboardWrite
A extensão usa clipboardWrite para copiar o código extraído (HTML, CSS, Tailwind ou React) para a área de transferência quando o usuário clica em "Copy Code". É a funcionalidade principal: o usuário seleciona um elemento e copia o código com um clique.

### scripting
A extensão usa scripting para injetar seus scripts (widget, extrator de CSS, conversores) na aba ativa quando o usuário ativa a extensão. Os scripts vêm do pacote da extensão—nenhum código remoto é executado. A injeção ocorre apenas quando o usuário clica no ícone ou usa Alt+Shift+E.

### storage
A extensão usa storage para salvar preferências do usuário localmente: formato de componente, formato de estilo, modo de cópia e última aba selecionada. Nenhum dado pessoal é armazenado. Tudo permanece no dispositivo do usuário.

### Propósito único
Web Extract Pro permite que desenvolvedores selecionem qualquer elemento em uma página web e copiem seu código HTML, CSS, Tailwind ou React para a área de transferência, para aprendizado e reutilização. Todo o processamento é feito localmente; nenhum dado é enviado a servidores externos.
