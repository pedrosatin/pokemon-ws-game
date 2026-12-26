import { describe, expect, it, vi } from "vitest";
import { fetchPokemon } from "./pokemon";

describe("fetchPokemon", () => {
  it("serves Gen 1 from the local seed without calling PokéAPI", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const bulbasaur = await fetchPokemon(1);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(bulbasaur).toMatchObject({
      id: 1,
      name: "bulbasaur",
      stats: { hp: 45, attack: 49, defense: 49, speed: 45 },
    });
    expect(bulbasaur.sprite).toContain("/official-artwork/1.png");
  });
});
