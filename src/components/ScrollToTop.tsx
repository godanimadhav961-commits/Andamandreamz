import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Smart scroll management on route change:
 *  - If the URL has a #hash, scroll to that element (so /#destinations or /#experiences
 *    smooth-scrolls down to the section instead of jumping to the top).
 *  - Otherwise scroll to the top of the page on pathname change.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Allow the target section to mount first
      const id = hash.replace("#", "");
      const tryScroll = (attempt = 0) => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (attempt < 10) {
          setTimeout(() => tryScroll(attempt + 1), 60);
        }
      };
      tryScroll();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
