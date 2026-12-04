(function () {
  "use strict";
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return; // browser-ൽ ഒന്നും ചെയ്യില്ല
  const P = C.Plugins || {};
  const BANNER_ID = "ca-app-pub-4323944280961871/5880276270";
  const TEST = false; // ടെസ്റ്റ് ചെയ്യുമ്പോൾ true ആക്കുക; സ്വന്തം പരസ്യത്തിൽ ക്ലിക്ക് ചെയ്യരുത്

  // 1) Back button: ഓവർലേ/ലിസ്റ്റ് അടയ്ക്കും, ഹോമിൽ ആപ്പ് മിനിമൈസ് (റേഡിയോ നിർത്തില്ല)
  if (P.App) {
    P.App.addListener("backButton", () => {
      const open = (id) => {
        const e = document.getElementById(id);
        return e && e.classList.contains("open");
      };
      if (
        open("fullPlayer") ||
        open("carOverlay") ||
        (history.state && history.state.view === "list")
      )
        history.back();
      else P.App.minimizeApp();
    });
  }

  // 2) Car Mode തുറന്നാൽ സ്ക്രീൻ ഓഫ് ആകാതിരിക്കും
  (function () {
    const co = document.getElementById("carOverlay");
    let wl = null;
    if (!co || !navigator.wakeLock) return;
    new MutationObserver(async () => {
      try {
        if (co.classList.contains("open"))
          wl = await navigator.wakeLock.request("screen");
        else if (wl) {
          await wl.release();
          wl = null;
        }
      } catch (e) {}
    }).observe(co, { attributes: true, attributeFilter: ["class"] });
  })();

  // 3) Force update: പുതിയ വേർഷൻ വന്നാൽ പഴയത് ലോക്ക് ആകും
  async function checkUpdate() {
    try {
      const v = await (
        await fetch("version.json?t=" + Date.now(), { cache: "no-store" })
      ).json();
      const info = await P.App.getInfo();
      if (parseInt(info.build, 10) < v.build) showBlock(v);
    } catch (e) {}
  }
  function showBlock(v) {
    if (document.getElementById("updBlock")) return;
    try {
      document.getElementById("audioPlayer").pause();
    } catch (e) {}
    const d = document.createElement("div");
    d.id = "updBlock";
    d.style.cssText =
      "position:fixed;inset:0;z-index:99999;background:#121212;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;font-family:sans-serif";
    d.innerHTML =
      '<div style="font-size:3.5rem">⬆️</div><h2>പുതിയ അപ്ഡേറ്റ് ലഭ്യമാണ്</h2><p style="opacity:.8;max-width:320px">തുടർന്ന് ഉപയോഗിക്കാൻ ആപ്പ് അപ്ഡേറ്റ് ചെയ്യണം. പഴയത് അൺഇൻസ്റ്റാൾ ചെയ്യേണ്ട, ഡൗൺലോഡ് ചെയ്ത് Install അമർത്തിയാൽ മതി.</p><button id="updBtn" style="background:#6c5ce7;color:#fff;border:0;padding:16px 36px;border-radius:999px;font-size:1.1rem;font-weight:800">⬇️ Update Now</button>';
    document.body.appendChild(d);
    document.getElementById("updBtn").onclick = () => {
      P.Browser
        ? P.Browser.open({ url: v.apk })
        : window.open(v.apk, "_system");
    };
  }
  checkUpdate();
  if (P.App) P.App.addListener("resume", checkUpdate);

  // 4) AdMob banner
  (async function () {
    const A = P.AdMob;
    if (!A) return;
    try {
      try {
        const ci = await A.requestConsentInfo();
        if (ci.isConsentFormAvailable && ci.status === "REQUIRED")
          await A.showConsentForm();
      } catch (e) {}
      await A.initialize({ initializeForTesting: TEST });
      await A.showBanner({
        adId: BANNER_ID,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: 0,
        isTesting: TEST,
      });
    } catch (e) {}
  })();
})();
