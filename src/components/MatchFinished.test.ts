import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { MatchPanel } from "./MatchPanel";

vi.mock("../hooks/usePokemon", () => ({
  usePrefetchDeck: vi.fn(),
  usePokemon: () => ({}),
}));

it.each([
  [undefined, "Resultado indisponível"],
  [null, "Empate"],
  ["a", "Você venceu!"],
  ["b", "Bruno venceu"],
] as const)("renders the finished title for winner %s", (matchWinnerId, title) => {
  const html = renderToStaticMarkup(createElement(MatchPanel, {
    room: {
      code: "ROOM", phase: "finished", youAre: "a", lastError: null,
      scores: { a: 0, b: 0 },
      players: [
        { playerId: "a", displayName: "Ana", ready: true },
        { playerId: "b", displayName: "Bruno", ready: true },
      ],
    },
    match: {
      deck: [], roundCount: 5, roundId: null, roundIndex: 0, yourCardId: null,
      turnPlayerId: null, deadlineMs: 0, lastResult: null, matchWinnerId,
    },
    selectStat: vi.fn(), requestRematch: vi.fn(), onLeave: vi.fn(),
  }));
  expect(html).toContain(`>${title}</h2>`);
});
