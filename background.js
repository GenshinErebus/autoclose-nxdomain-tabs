let isEnabled = true;

// Load saved state on startup
browser.storage.local.get("enabled").then((res) => {
  isEnabled = res.enabled !== false;
  updateButtonState();
});

// Toggle active state when toolbar icon is clicked
browser.browserAction.onClicked.addListener(async () => {
  isEnabled = !isEnabled;
  await browser.storage.local.set({ enabled: isEnabled });
  updateButtonState();
});

// Update toolbar badge and hover tooltip
function updateButtonState() {
  if (isEnabled) {
    browser.browserAction.setBadgeText({ text: "" });
    browser.browserAction.setTitle({ title: "Auto-Close: Active (Click to pause)" });
  } else {
    browser.browserAction.setBadgeText({ text: "OFF" });
    browser.browserAction.setBadgeBackgroundColor({ color: "#d93025" });
    browser.browserAction.setTitle({ title: "Auto-Close: Paused (Click to enable)" });
  }
}

// Close tabs when an NXDOMAIN / page load error occurs
browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!isEnabled) return;

  if (
    changeInfo.title === "Problem loading page" ||
    changeInfo.title === "Seiten-Ladefehler" ||
    tab.title === "Problem loading page" ||
    tab.title === "Seiten-Ladefehler"
  ) {
    setTimeout(() => {
      browser.tabs.remove(tabId).catch((err) => {
        console.error("Failed to close tab:", err);
      });
    }, 100);
  }
});