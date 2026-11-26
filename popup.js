const toggle = document.getElementById("toggle");
const status = document.getElementById("status");
const shortcut = document.getElementById("shortcut");

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "Shorts hidden" : "Shorts showing";
}

chrome.storage.sync.get({ enabled: true }, (res) => render(res.enabled));

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: toggle.checked });
  render(toggle.checked);
});

// Show the real shortcut: Chrome leaves it unset if another extension already uses the key.
chrome.commands.getAll((commands) => {
  const key = commands.find((c) => c.name === "toggle-blocking")?.shortcut;
  shortcut.replaceChildren();
  if (key) shortcut.append("Shortcut: ", Object.assign(document.createElement("kbd"), { textContent: key }));
  else shortcut.textContent = "Set a shortcut at chrome://extensions/shortcuts";
});
