function updateBadge(enabled) {
  chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" });
  chrome.action.setBadgeBackgroundColor({ color: enabled ? "#5b3df5" : "#777777" });
}

function refresh() {
  chrome.storage.sync.get({ enabled: true }, (res) => updateBadge(res.enabled));
}

chrome.runtime.onInstalled.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && "enabled" in changes) updateBadge(changes.enabled.newValue !== false);
});

// Keyboard shortcut (Alt+Shift+S by default; change at chrome://extensions/shortcuts)
chrome.commands.onCommand.addListener((command) => {
  if (command !== "toggle-blocking") return;
  chrome.storage.sync.get({ enabled: true }, (res) => {
    chrome.storage.sync.set({ enabled: !res.enabled });
  });
});

refresh();
