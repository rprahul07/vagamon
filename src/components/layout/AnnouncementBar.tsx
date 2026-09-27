import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useSiteSettings } from "../../hooks/queries";

const DISMISS_KEY = "vh-announcement-dismissed";

function readDismissed(): string | null {
  try {
    return sessionStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

/**
 * The admin-controlled banner above the navigation. Dismissal is remembered
 * per message for the browser session, so publishing a NEW message shows it
 * again even to someone who closed the previous one.
 */
export function AnnouncementBar() {
  const { data } = useSiteSettings();
  const [dismissed, setDismissed] = useState<string | null>(readDismissed);

  const a = data?.announcement;
  const visible = !!a?.enabled && !!a.text.trim() && dismissed !== a.text;

  const tone =
    a?.tone === "warning"
      ? "bg-gold text-[#22190A]"
      : a?.tone === "success"
        ? "bg-tea text-mist"
        : "bg-forest text-mist";

  function dismiss() {
    if (!a) return;
    setDismissed(a.text);
    try {
      sessionStorage.setItem(DISMISS_KEY, a.text);
    } catch {
      // Private mode: it just won't be remembered across reloads.
    }
  }

  const link = a?.linkUrl && a.linkLabel ? { url: a.linkUrl, label: a.linkLabel } : null;
  const linkClass = "inline-flex items-center gap-1 font-semibold underline decoration-1 underline-offset-4 hover:no-underline";

  return (
    <AnimatePresence initial={false}>
      {visible && a && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`overflow-hidden ${tone}`}
          role="status"
        >
          <div className="container-page flex min-h-9 items-center justify-center gap-3 py-2 text-center text-xs sm:text-[13px]">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-current opacity-70" />
            <p className="min-w-0">
              {a.text}
              {link && (
                <>
                  {" "}
                  {link.url.startsWith("/") ? (
                    <Link to={link.url} className={linkClass}>
                      {link.label}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {link.label}
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  )}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss announcement"
              className="ml-1 grid h-6 w-6 shrink-0 place-items-center rounded-full opacity-70 transition hover:bg-black/10 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
