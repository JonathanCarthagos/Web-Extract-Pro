/**
 * Web Extract Pro – Background Service Worker
 * Handles icon click and keyboard shortcut to toggle the in-page widget.
 */
const tabStates = new Map();

function getTabState(tabId) {
  if (!tabStates.has(tabId)) {
    tabStates.set(tabId, { widgetOpen: false, inspecting: false });
  }
  return tabStates.get(tabId);
}

async function injectContentScripts(tabId) {
  await chrome.scripting.insertCSS({
    target: { tabId },
    files: ["src/panel.css"],
  });
  await chrome.scripting.executeScript({
    target: { tabId },
    files: [
      "src/css-extractor.js",
      "src/tailwind-converter.js",
      "src/react-converter.js",
      "src/content.js",
    ],
  });
}

async function toggleWidget(tab) {
  const tabState = getTabState(tab.id);
  try {
    await injectContentScripts(tab.id);
    await new Promise((r) => setTimeout(r, 50));
    const response = await chrome.tabs.sendMessage(tab.id, { type: "toggle-widget" });
    tabState.widgetOpen = response?.widgetOpen ?? !tabState.widgetOpen;
  } catch (e) {
    console.warn("Web Extract Pro: Cannot inject on this page.", e);
  }
}

chrome.action.onClicked.addListener(toggleWidget);

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "toggle-inspect") {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) await toggleWidget(tab);
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.tab?.id) {
    const tabState = getTabState(sender.tab.id);
    if (message.type === "widget-closed") tabState.widgetOpen = false;
    if (message.type === "inspection-stopped") tabState.inspecting = false;
  }
});

chrome.tabs.onRemoved.addListener((tabId) => tabStates.delete(tabId));
