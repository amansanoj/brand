let toastEl: HTMLElement | null = null;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function ensureToast(): HTMLElement {
  if (!toastEl || !toastEl.isConnected) {
    toastEl = document.getElementById("ds-global-toast");
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "ds-global-toast";
      toastEl.className = "ds-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
  }
  return toastEl;
}

function showToast(message: string, isError = false): void {
  const el = ensureToast();
  el.textContent = message;
  el.classList.toggle("is-error", isError);
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("is-visible");
  }, 1800);
}

export async function copyToClipboard(
  value: string,
  triggerEl?: HTMLElement | null,
  options: { silent?: boolean } = {},
): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard API unavailable");
    }
    await navigator.clipboard.writeText(value);
    if (!options.silent) {
      showToast(`Copied ${value}`, false);
    }
    if (triggerEl) {
      triggerEl.classList.remove("is-error");
      triggerEl.classList.add("is-copied");
      setTimeout(() => triggerEl.classList.remove("is-copied"), 1200);
    }
    return true;
  } catch {
    showToast("Clipboard permission denied or unavailable", true);
    if (triggerEl) {
      triggerEl.classList.remove("is-copied");
      triggerEl.classList.add("is-error");
      setTimeout(() => triggerEl.classList.remove("is-error"), 1500);
    }
    return false;
  }
}
