"use client";

// A thin rose loading bar at the top of the page while a navigation is in
// progress. Next.js keeps the old page on screen until the new one is ready,
// so without this the site looks frozen after a click.
//
// It starts when: a same-site link is clicked, the back/forward buttons are
// used, or code calls router.push / router.replace through the useRouter
// exported from this file. It finishes when the URL actually changes.

import { usePathname, useRouter as useNextRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

type Listener = () => void;
const listeners = new Set<Listener>();

function currentUrl() {
  return window.location.pathname + window.location.search;
}

/** Start the bar, but only if we're really going somewhere new. */
export function startProgress(href?: string) {
  if (href !== undefined) {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname + url.search === currentUrl()) return;
  }
  listeners.forEach((l) => l());
}

/** Drop-in replacement for next/navigation's useRouter that also drives the bar. */
export function useRouter() {
  const router = useNextRouter();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, opts?: Parameters<typeof router.push>[1]) => {
        startProgress(href);
        router.push(href, opts);
      },
      replace: (href: string, opts?: Parameters<typeof router.replace>[1]) => {
        startProgress(href);
        router.replace(href, opts);
      },
    }),
    [router],
  );
}

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const trickle = useRef<ReturnType<typeof setInterval> | null>(null);
  const active = useRef(false);

  function clearAll() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (trickle.current) clearInterval(trickle.current);
    trickle.current = null;
  }

  function finish() {
    if (!active.current) return;
    active.current = false;
    clearAll();
    setWidth(100);
    timers.current.push(setTimeout(() => setVisible(false), 250));
    timers.current.push(setTimeout(() => setWidth(0), 500));
  }

  function start() {
    clearAll();
    active.current = true;
    setVisible(true);
    setWidth(8);
    // Creep towards 90% — slower the further it gets — until the page arrives.
    trickle.current = setInterval(() => {
      setWidth((w) => (w < 90 ? w + (90 - w) * 0.08 : w));
    }, 200);
    // Safety net: never leave the bar stuck if a navigation is cancelled.
    timers.current.push(setTimeout(finish, 15000));
  }

  // Finish whenever the URL changes.
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    listeners.add(start);

    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download")) return;
      if (a.target && a.target !== "_self") return;
      startProgress(a.href);
    }
    const onPop = () => start();

    // Capture phase: runs before <Link> cancels the event with preventDefault.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      listeners.delete(start);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      clearAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      aria-hidden
      className="fixed top-0 left-0 right-0 h-[3px] z-[100] pointer-events-none"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 250ms ease" }}
    >
      <div
        className="h-full bg-gradient-to-r from-rose to-rose-dark shadow-[0_0_10px_#ff6fa5,0_0_4px_#ff6fa5]"
        style={{ width: `${width}%`, transition: width === 0 ? "none" : "width 200ms ease-out" }}
      />
    </div>
  );
}

export default function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
