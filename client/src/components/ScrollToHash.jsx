import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls to the #section in the URL, or to the top of a new page.
export default function ScrollToHash() {
  const { pathname, hash, key } = useLocation();

  // On every page change: scroll to the #section in the URL, or to the top.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Wait a moment so the new page has rendered and the element exists.
    const timer = setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(timer);
  }, [pathname, hash, key]); // `key` changes on every click, so clicking the same link twice still scrolls

  return null;
}
