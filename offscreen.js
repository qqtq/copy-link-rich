function copyLink(title, url) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.textContent = title;

  const textarea = document.getElementById("clipboard");
  textarea.focus();
  textarea.select();

  let handled = false;

  const onCopy = (event) => {
    event.preventDefault();

    event.clipboardData.setData("text/plain", `${title} - ${url}`);
    event.clipboardData.setData("text/html", anchor.outerHTML);

    handled = true;
  };

  document.addEventListener("copy", onCopy);

  try {
    const success = document.execCommand("copy");

    if (!success || !handled) {
      throw new Error("Clipboard copy failed");
    }
  } finally {
    document.removeEventListener("copy", onCopy);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== "offscreen") return;
  if (message.type !== "copyTab") return;

  try {
    copyLink(message.title, message.url);
    sendResponse({ ok: true });
  } catch (error) {
    sendResponse({ ok: false, error: error.message });
  }
});
