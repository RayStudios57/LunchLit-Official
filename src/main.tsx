import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Ensure Android TWA / PWA clients always pick up new Vercel deployments automatically
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  let hasReloaded = false;
  const hadController = !!navigator.serviceWorker.controller;

  // When a new service worker takes control after skipWaiting/clientsClaim,
  // reload once so users immediately see the newly deployed version.
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || hasReloaded) return;
    if (sessionStorage.getItem("lunchlit_sw_auto_reloaded") === "1") return;
    hasReloaded = true;
    sessionStorage.setItem("lunchlit_sw_auto_reloaded", "1");
    window.location.reload();
  });

  // Clear the one-shot guard after the page settles on the new version
  window.addEventListener("load", () => {
    setTimeout(() => sessionStorage.removeItem("lunchlit_sw_auto_reloaded"), 8000);

    navigator.serviceWorker.getRegistrations().then((regs) => {
      const checkUpdates = () => {
        regs.forEach((reg) => {
          reg.update().catch(() => {});
        });
      };

      // Check immediately on app launch
      checkUpdates();

      // Check whenever the Android app / tab comes back to the foreground
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") checkUpdates();
      });

      // Periodic background check every 5 minutes while open
      setInterval(checkUpdates, 5 * 60 * 1000);
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
