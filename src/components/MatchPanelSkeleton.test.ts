import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STAT_KEYS } from "../../shared/protocol";
import { MatchPanelSkeleton } from "./MatchPanelSkeleton";

function countSlot(html: string, slot: string) {
  return html.match(new RegExp(`data-skeleton-slot="${slot}"`, "g"))?.length ?? 0;
}

describe("MatchPanelSkeleton", () => {
  it("renders active round skeleton with countdown, two cards, and all stat buttons", () => {
    const html = renderToStaticMarkup(
      createElement(MatchPanelSkeleton, { phase: "playing", showCountdown: true }),
    );
    expect(html).toContain('role="status"');
    expect(html).toContain("Carregando partida…");
    expect(countSlot(html, "round-header")).toBe(1);
    expect(countSlot(html, "countdown")).toBe(1);
    expect(countSlot(html, "card")).toBe(2);
    expect(countSlot(html, "stat-button")).toBe(STAT_KEYS.length);
    expect(countSlot(html, "outcome-banner")).toBe(1);
    expect(countSlot(html, "finished-summary")).toBe(0);
    expect(html).toContain('aria-hidden="true"');
  });

  it("omits countdown placeholder when round has no active deadline (ROUND_RESULT)", () => {
    const html = renderToStaticMarkup(
      createElement(MatchPanelSkeleton, { phase: "playing", showCountdown: false }),
    );
    expect(countSlot(html, "round-header")).toBe(1);
    expect(countSlot(html, "countdown")).toBe(0);
    expect(countSlot(html, "card")).toBe(2);
    expect(countSlot(html, "stat-button")).toBe(STAT_KEYS.length);
    expect(countSlot(html, "outcome-banner")).toBe(1);
  });

  it("renders finished summary skeleton without cards or stat buttons", () => {
    const html = renderToStaticMarkup(
      createElement(MatchPanelSkeleton, { phase: "finished", showCountdown: false }),
    );
    expect(html).toContain('role="status"');
    expect(html).toContain("Carregando resultado da partida…");
    expect(countSlot(html, "finished-summary")).toBe(1);
    expect(countSlot(html, "finished-rematch")).toBe(1);
    expect(countSlot(html, "finished-leave")).toBe(1);
    expect(countSlot(html, "card")).toBe(0);
    expect(countSlot(html, "stat-button")).toBe(0);
    expect(countSlot(html, "countdown")).toBe(0);
    expect(html).toContain('aria-hidden="true"');
  });
});
