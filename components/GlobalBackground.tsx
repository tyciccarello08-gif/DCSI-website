"use client";

/* Wrapper component so layout.tsx (server) can dynamic-import the canvas */
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const HeroCanvas = dynamic(() => import("@/components/HeroCanvas"), {
  ssr: false,
});

/* The background is decoration. If it fails for any other reason (a lost GPU,
   a chunk that won't load), drop it rather than letting the error reach
   global-error.tsx and replace the whole page. */
class DecorationBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function GlobalBackground() {
  return (
    /* position:fixed so it stays behind every page, not just the hero */
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1 }}
    >
      <DecorationBoundary>
        <HeroCanvas />
      </DecorationBoundary>
    </div>
  );
}
