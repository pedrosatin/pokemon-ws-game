import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RoundOutcomeBanner } from "./MatchPanel";

const result = {
  roundId: "r1",
  stat: "attack" as const,
  p1: { playerId: "me", cardId: 1, value: 80 },
  p2: { playerId: "them", cardId: 2, value: 40 },
  winnerPlayerId: "me",
  scores: { me: 1, them: 0 },
};

describe("RoundOutcomeBanner", () => {
  it("keeps aria-live without aria-hidden and hides only the placeholder dash", () => {
    const empty = renderToStaticMarkup(
      createElement(RoundOutcomeBanner, { result: null, youAre: "me" }),
    );
    expect(empty).toMatch(/<p[^>]*aria-live="polite"/);
    expect(empty).not.toMatch(/<p[^>]*aria-hidden/);
    expect(empty).toContain('<span aria-hidden="true">—</span>');

    const filled = renderToStaticMarkup(
      createElement(RoundOutcomeBanner, { result, youAre: "me" }),
    );
    expect(filled).toMatch(/<p[^>]*aria-live="polite"/);
    expect(filled).not.toMatch(/aria-hidden/);
    expect(filled).toContain("Ataque");
    expect(filled).toContain("Você levou o ponto");
  });
});
