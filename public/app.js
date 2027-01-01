import { ApiClay, ApiClayError, validateAppId } from "/vendor/apiclay-web.js";

const SAMPLE_APP_ID = "app_YOUR_WEB_APP_ID"; // the value in .env.example

const form = document.getElementById("apiclay-form");
const appIdInput = document.getElementById("app-id");
const routeInput = document.getElementById("route");
const queryInput = document.getElementById("query");
const submitBtn = document.getElementById("submit-btn");
const errorBox = document.getElementById("error-box");
const resultBox = document.getElementById("result-box");

function showError(message) {
  errorBox.textContent = String(message || "");
  errorBox.style.display = message ? "block" : "none";
}

function showResult(text) {
  resultBox.textContent = String(text || "");
  resultBox.style.display = text ? "block" : "none";
}

async function initConfig() {
  try {
    const res = await fetch("/config.json", { cache: "no-store" });
    if (!res.ok) return;
    const cfg = await res.json();
    if (cfg.appId) appIdInput.value = cfg.appId;
    if (cfg.defaultRoute) routeInput.value = cfg.defaultRoute;
  } catch {
    // User can fill fields manually
  }
}

let startedAppId = "";

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  showError("");
  showResult("");
  const typedAppId = appIdInput.value.trim();
  if (!typedAppId || typedAppId === SAMPLE_APP_ID) {
    showError("Paste your App ID. You can copy it from https://apiclay.com/dashboard/client-apps.");
    return;
  }
  try {
    const cleanAppId = validateAppId(appIdInput.value);
    if (startedAppId !== cleanAppId) {
      if (startedAppId) {
        ApiClay.stop();
      }
      ApiClay.start({
        appId: cleanAppId,
        appVersion: "1.0.0",
        storage: "session",
      });
      startedAppId = cleanAppId;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Calling ApiClay...";
    const data = await ApiClay.call(routeInput.value, { q: queryInput.value });
    showResult(typeof data === "string" ? data : JSON.stringify(data, null, 2));
  } catch (err) {
    if (err instanceof ApiClayError) {
      if (err.code === "INSUFFICIENT_BALANCE") {
        showError("Service temporarily unavailable (app owner needs to add ApiClay credits).");
      } else if (err.code === "RATE_LIMIT_REACHED") {
        showError(`Rate limit reached. Retry in ${err.retryAfter || 1}s.`);
      } else if (err.code === "ORIGIN_NOT_ALLOWED") {
        showError(
          "Origin not allowed. Add this Repl's exact https:// URL at https://apiclay.com/dashboard/client-apps."
        );
      } else if (err.code === "APP_PAUSED") {
        showError("This Client App is currently paused by its owner.");
      } else {
        showError(`${err.code}: ${err.message}`);
      }
    } else {
      showError(err instanceof Error ? err.message : String(err));
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Call ApiClay Route";
  }
});

initConfig();
