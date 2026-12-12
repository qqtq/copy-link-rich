chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-tab-link",
    title: "Copy link (rich)",
    contexts: ["tab"],
  });
});

function escapeHtml(str) {
  return str.replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch],
  );
}

let creatingOffscreen;
async function setupOffscreen() {
  const url = chrome.runtime.getURL("offscreen.html");

  const contexts = await browser.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [url],
  });

  if (contexts.length) return;

  if (!creatingOffscreen) {
    creatingOffscreen = browser.offscreen
      .createDocument({
        url: "offscreen.html",
        reasons: ["CLIPBOARD"],
        justification: "Copy tab link as rich text",
      })
      .finally(() => {
        creatingOffscreen = null;
      });
  }

  await creatingOffscreen;
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "copy-tab-link") return;
  if (!tab.url) return;

  const title = tab.title || tab.url;
  const url = tab.url;

  try {
    await setupOffscreen();

    const result = await chrome.runtime.sendMessage({
      target: "offscreen",
      type: "copyTab",
      title: title,
      url: url,
    });

    if (!result?.ok) {
      throw new Error(result?.error || "Copy failed");
    }
  } catch (error) {
    console.error("Copy failed:", error);
  }
});
