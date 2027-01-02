import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { STAT_KEYS } from "../../shared/protocol";
import { MatchPanelSkeleton } from "./MatchPanelSkeleton";

describe("MatchPanelSkeleton", () => {
  it("matches MatchPanel structural slots and stat button count", () => {
    const html = renderToStaticMarkup(createElement(MatchPanelSkeleton));
    expect(html).toContain('role="status"');
    expect(html).toContain("Carregando partida…");
    expect(html.match(/border-b border-slate-800 px-3 py-2/g)).toHaveLength(2);
    expect(html.match(/min-h-12 rounded-xl border border-slate-700/g)).toHaveLength(
      STAT_KEYS.length,
    );
    expect(html).toContain("min-h-10");
  });
});
