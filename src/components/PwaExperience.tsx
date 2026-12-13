import { useEffect, useRef, useState } from "react";
import {
  Download,
  RefreshCw,
  Share,
  Smartphone,
  WifiOff,
  X,
} from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>;
};

export default function PwaExperience() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [updateReady, setUpdateReady] = useState(false);
  const waitingWorker = useRef<ServiceWorker | null>(null);
  const didReload = useRef(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        (navigator as Navigator & { standalone?: boolean }).standalone);
    setInstalled(standalone);
    setIos(
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
        !("standalone" in navigator &&
          (navigator as Navigator & { standalone?: boolean }).standalone),
    );

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setDialogOpen(false);
    };
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) =>
        console.error("Could not register the MINAH TECH service worker.", error),
      );

      navigator.serviceWorker.ready.then((registration) => {
        const worker = registration.waiting;
        if (worker) {
          waitingWorker.current = worker;
          setUpdateReady(true);
        }
      });

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!didReload.current) {
          didReload.current = true;
          window.location.reload();
        }
      });

      navigator.serviceWorker.getRegistration().then((registration) => {
        if (!registration) return;
        const watch = () => {
          if (registration.waiting) {
            waitingWorker.current = registration.waiting;
            setUpdateReady(true);
          }
        };
        watch();
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (
              worker.state === "installed" &&
              navigator.serviceWorker.controller
            )
              watch();
          });
        });
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  async function installApp() {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
      return;
    }
    setDialogOpen(true);
  }

  function updateNow() {
    waitingWorker.current?.postMessage({ type: "SKIP_WAITING" });
  }

  return (
    <>
      {!installed && (
        <button type="button" className="pwa-install-button" onClick={installApp}>
          <Download size={16} aria-hidden="true" />
          <span>Install MINAH TECH App</span>
        </button>
      )}

      {offline && (
        <div className="pwa-offline-overlay" role="status" aria-live="polite">
          <div className="pwa-offline-card">
            <img
              src="/images/minahtech logo without name.png"
              alt="MINAH TECH"
              width="88"
              height="88"
            />
            <WifiOff size={24} aria-hidden="true" />
            <h2>You're currently offline</h2>
            <p>Please check your internet connection and try again.</p>
            <button type="button" onClick={() => window.location.reload()}>
              <RefreshCw size={16} aria-hidden="true" />
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {updateReady && (
        <aside className="pwa-update-toast" role="status" aria-live="polite">
          <span>A new version of MINAH TECH is available.</span>
          <button type="button" onClick={updateNow}>
            Update Now
          </button>
        </aside>
      )}

      {dialogOpen && (
        <div
          className="pwa-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setDialogOpen(false);
          }}
        >
          <section
            className="pwa-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-dialog-title"
          >
            <button
              type="button"
              className="pwa-dialog-close"
              aria-label="Close installation instructions"
              onClick={() => setDialogOpen(false)}
            >
              <X size={20} />
            </button>
            <div className="pwa-dialog-icon">
              <Smartphone size={28} aria-hidden="true" />
            </div>
            <h2 id="pwa-dialog-title">Install MINAH TECH App</h2>
            {ios ? (
              <ol className="pwa-ios-steps">
                <li>
                  <span>1</span>
                  <p>
                    Tap <Share size={16} aria-label="Share" /> in Safari.
                  </p>
                </li>
                <li>
                  <span>2</span>
                  <p>Scroll and choose “Add to Home Screen”.</p>
                </li>
                <li>
                  <span>3</span>
                  <p>Tap Add to complete installation.</p>
                </li>
              </ol>
            ) : (
              <p className="pwa-dialog-copy">
                Open this page in Chrome or Edge. Then use the browser menu and
                choose “Install app” or “Add to home screen”.
              </p>
            )}
            <button
              type="button"
              className="pwa-dialog-done"
              onClick={() => setDialogOpen(false)}
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </>
  );
}
