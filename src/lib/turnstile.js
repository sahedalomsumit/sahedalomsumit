const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise = null;

function waitForExistingScript() {
  const existing = document.querySelector('script[data-turnstile="true"]');
  if (!existing) return Promise.reject(new Error("Turnstile script not found"));

  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(
      () => reject(new Error("Turnstile script timed out")),
      10000,
    );

    const finish = () => {
      window.clearTimeout(timeout);
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error("Turnstile unavailable"));
    };

    if (window.turnstile) {
      finish();
      return;
    }

    existing.addEventListener("load", finish, { once: true });
    existing.addEventListener(
      "error",
      () => {
        window.clearTimeout(timeout);
        reject(new Error("Turnstile script failed to load"));
      },
      { once: true },
    );
  });
}

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;

  const existing = document.querySelector('script[data-turnstile="true"]');
  if (existing) {
    scriptPromise = waitForExistingScript();
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = "true";
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error("Turnstile unavailable"));
    };
    script.onerror = () => reject(new Error("Turnstile script failed to load"));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export async function getTurnstileToken(action = "submit") {
  // Optional: when no site key is configured, server-side validation and
  // rate limiting still protect the endpoint.
  if (!TURNSTILE_SITE_KEY) return null;

  const turnstile = await loadTurnstile();

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-10000px";
  container.style.top = "0";
  container.style.width = "0";
  container.style.height = "0";
  container.style.overflow = "hidden";
  container.setAttribute("aria-hidden", "true");
  document.body.appendChild(container);

  return await new Promise((resolve, reject) => {
    let widgetId = null;
    let settled = false;

    const cleanup = () => {
      if (widgetId !== null) {
        try {
          turnstile.remove(widgetId);
        } catch {
          // Ignore cleanup failures.
        }
      }
      container.remove();
    };

    const finish = (token) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      cleanup();
      resolve(token);
    };

    const fail = (message) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      cleanup();
      reject(new Error(message));
    };

    const timeout = window.setTimeout(
      () => fail("Security check timed out. Please try again."),
      20000,
    );

    try {
      widgetId = turnstile.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        action,
        appearance: "interaction-only",
        execution: "execute",
        callback: (token) => finish(token),
        "error-callback": () =>
          fail("Security check failed. Please try again."),
        "expired-callback": () =>
          fail("Security check expired. Please try again."),
        "timeout-callback": () =>
          fail("Security check timed out. Please try again."),
      });

      turnstile.execute(widgetId, { action });
    } catch {
      fail("Security check failed. Please try again.");
    }
  });
}
