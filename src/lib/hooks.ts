import { useEffect, useRef, useState } from "react";

const REVEAL_TARGETS = [
  "main .section-head",
  "main .page-hero",
  "main .split > *",
  "main .stats-strip",
  "main .strip > *",
  "main .room-grid > *",
  "main .room-list > *",
  "main .room-card",
  "main .amenity-grid > *",
  "main .distance-list > *",
  "main .contact-grid > *",
  "main .contact-fact",
  "main .review-grid > *",
  "main .reviews-grid > *",
  "main .review-card",
  "main .faq-list > *",
  "main .faq-item",
  "main .gallery-grid > *",
  "main .gallery-item",
  "main .booking-layout > *",
  "main .confirmation-grid > *",
  "main .quote-band .container > *",
  "main .salon-intro-grid > *",
  "main .salon-service-card",
  "main .stylist-card",
  "main .ritual-card",
  "main .salon-quote .container > *",
  "main .book-cta-inner > *",
  "main .prose",
].join(",");

function isAdminContent(element: Element) {
  return Boolean(element.closest(".admin-shell, [data-admin-root]"));
}

export function useScrollReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | null = null;
    const revealNow = (element: Element) => {
      element.setAttribute("data-scroll-reveal", "visible");
      observer?.unobserve(element);
    };

    const scan = (scope: ParentNode) => {
      const candidates = [
        ...(scope instanceof Element && scope.matches(REVEAL_TARGETS) ? [scope] : []),
        ...scope.querySelectorAll(REVEAL_TARGETS),
      ];
      for (const element of candidates) {
        if (isAdminContent(element) || element.hasAttribute("data-scroll-reveal")) continue;

        const siblings = Array.from(element.parentElement?.children ?? []).filter((sibling) =>
          sibling.matches(REVEAL_TARGETS)
        );
        const siblingIndex = Math.max(0, siblings.indexOf(element));
        const delay = Math.min(siblingIndex * 85, 340);
        element.setAttribute("data-scroll-reveal", "pending");
        (element as HTMLElement).style.setProperty("--scroll-reveal-delay", `${delay}ms`);

        if (motionPreference.matches || !observer) {
          revealNow(element);
        } else {
          observer.observe(element);
        }
      }
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) revealNow(entry.target);
          }
        },
        { rootMargin: "0px 0px -7% 0px", threshold: 0.08 }
      );
    }

    scan(root);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element) scan(node);
        }
      }
    });
    mutations.observe(root, { childList: true, subtree: true });

    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      root.querySelectorAll('[data-scroll-reveal="pending"]').forEach(revealNow);
    };
    motionPreference.addEventListener("change", onPreferenceChange);

    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Element) {
        const revealTarget = target.closest('[data-scroll-reveal="pending"]');
        if (revealTarget && root.contains(revealTarget)) revealNow(revealTarget);
      }
    };
    root.addEventListener("focusin", onFocus);

    return () => {
      observer?.disconnect();
      mutations.disconnect();
      motionPreference.removeEventListener("change", onPreferenceChange);
      root.removeEventListener("focusin", onFocus);
    };
  }, []);

  return ref;
}

export function useBodyLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = ref.current;
    if (!container) return;
    const previous = document.activeElement as HTMLElement | null;
    const focusFirst = () => {
      const nodes = container.querySelectorAll<HTMLElement>(FOCUSABLE);
      (nodes[0] ?? container).focus();
    };
    const timer = window.setTimeout(focusFirst, 30);

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null
      );
      if (nodes.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [active]);

  return ref;
}
