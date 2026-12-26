# Super Trunfo de Stats

Um Super Trunfo de Pokémon para dois jogadores, em tempo real, no navegador. Você cria uma sala, manda o link e disputa cinco rodadas comparando atributos.

**[Jogar agora](https://pokemon-ws-game.satinp-dev.workers.dev)**, no celular ou no computador, sem cadastro.

<img src="docs/img/partida.png" alt="Rodada em andamento, com a carta do jogador e os seis atributos para escolher" width="320">

- **Partida rápida.** São 5 rodadas, com 15 segundos para escolher em cada uma.
- **Sala por link.** A outra pessoa entra em outro aparelho ou em outra aba.
- **Aguenta queda de conexão.** O servidor segura a vaga por 60 segundos antes de encerrar a partida.
- **Instala no celular.** Funciona como aplicativo (PWA).
- **Feito para estudar.** O [artigo que acompanha o projeto](docs/POST-pt-br.md) explica como o WebSocket e os Durable Objects da Cloudflare trabalham juntos ([in English](docs/POST-en.md)).

Projeto educacional de fã, sem afiliação à Nintendo, Game Freak, Creatures ou The Pokémon Company. Os dados vêm da [PokéAPI](https://pokeapi.co/).

<details>
<summary>Como jogar, passo a passo</summary>

1. Crie uma sala e copie o link.
2. Entre com outro dispositivo ou aba.
3. Os dois marcam **Estou pronto**.
4. Escolha stats por 5 rodadas. Timeout de 15s auto-escolhe o maior atributo.
5. Se a conexão cair, o servidor espera 60s antes do forfeit.

</details>

## Rodar no seu computador

```bash
git clone https://github.com/pedrosatin/pokemon-ws-game.git
cd pokemon-ws-game
pnpm install
pnpm dev
```

<details>
<summary>Comandos de teste, build e publicação</summary>

| Comando | Função |
| --- | --- |
| `pnpm test` | Vitest (comparação de stats / deal) |
| `pnpm build` | typecheck + build SPA + Worker |
| `pnpm preview` | preview no runtime Workers |
| `pnpm deploy` | publica em `*.workers.dev` |
| `pnpm cf-typegen` | regenera tipos do Wrangler |
| `pnpm audit` | auditoria de deps de produção |

#### Implantação

O deploy (`pnpm run deploy`) aplica a migração `v2`, que cria a classe
`RoomDirectory`. Salas criadas antes dela não entram no diretório e precisam ser
recriadas. Depois que a `v2` estiver aplicada, um `wrangler rollback` para uma
versão sem `RoomDirectory` tende a ser recusado; reverta com um novo deploy.

</details>

<details>
<summary>Stack e decisões do produto</summary>

- React 19 + Vite 8 + TypeScript + Tailwind 4
- PWA (`vite-plugin-pwa`) instalável no celular
- Cloudflare Workers (static assets) + Durable Object hibernável por sala
- TanStack Query (`staleTime: Infinity`) + prefetch no `DEAL`
- Seed gen 1 autoritativo em `shared/gen1-stats.ts`

Roda no **Workers Free**. O raciocínio de produto está em [`context.md`](./context.md).

</details>

<details>
<summary>Limites de salas, conexões e mensagens</summary>

Um Durable Object de diretório (`RoomDirectory`, binding `ROOM_DIRECTORY`)
confirma que a sala existe antes de abrir o objeto do jogo. Em produção, o IP
vem do cabeçalho `CF-Connecting-IP`. IPv4 conta por endereço. IPv6 conta pelo
prefixo `/64` na entrada e pelo prefixo `/48` na criação; numa operadora móvel
que entrega um `/64` por aparelho, assinantes do mesmo `/48` dividem a cota de
criação.

- Criação: 5 salas por endereço por minuto, 20 por endereço por hora e 250 por
  hora no serviço.
- Salas ativas: no máximo 500, o que corresponde a 250 por hora com validade de
  duas horas.
- Entrada: 20 tentativas por endereço por minuto, reconexões incluídas. Código
  desconhecido recebe 404 sem abrir a sala.
- O diretório guarda até 2000 registros de cota. Com a tabela cheia, o registro
  que expira primeiro é descartado; entrar em uma sala existente nunca é
  recusado por falta de espaço.
- Respostas 429 e 404 do diretório não gravam no storage. As cotas dessas
  recusas ficam em memória enquanto o objeto estiver ativo.
- Uma sala nova vale dez minutos. Quando recebe o primeiro jogador, o diretório
  estende a validade para duas horas a partir dali. Se essa chamada falhar, a
  sala tenta de novo no próximo `JOIN_ROOM` ou `READY`, no início da partida e
  pelo `alarm`, até dez vezes. O `alarm` do Durable Object avisa os jogadores
  com `ROOM_EXPIRED`, fecha os sockets e apaga o estado.
- Cada sala tem no máximo 6 conexões abertas: os 2 jogadores, com um socket
  cada, e até 4 conexões que ainda não mandaram `JOIN_ROOM`. Não há
  espectadores; um terceiro `JOIN_ROOM` recebe erro e a conexão fecha com 4001.
  O teto de 16 sockets do runtime fica só como proteção.
- Uma conexão sem `JOIN_ROOM` tem dez segundos para entrar e não recebe
  broadcast. Quando já há 4, a mais antiga é fechada (1013), então a conexão
  nova de um jogador sempre encontra vaga. A conexão nova de um jogador fecha a
  anterior dele com 4000.
- `LEAVE` fecha a conexão. Cada conexão aceita até 30 mensagens em dez segundos
  e 4096 caracteres ou bytes por mensagem, com validação de payload e do código
  da sala. Frames binários entram na mesma contagem e fecham a conexão com 1003.
- O cliente reconecta depois de uma queda com espera de 1, 2, 4, 8 s e assim
  por diante, até 60 s, em no máximo dez tentativas. Não reconecta depois de
  4000, 4001 ou `ROOM_EXPIRED`.

Todas as criações e entradas passam por um único objeto (`getByName("rooms")`).
Para o volume do jogo isso basta, mas é um ponto único de contenção. A cota
global reduz a disponibilidade sob ataque distribuído e pode ser ajustada em
`worker/room-directory.ts` conforme o uso observado.

</details>

## Contribuição

Encontrou um bug ou tem uma ideia? Abra uma issue em https://github.com/pedrosatin/pokemon-ws-game/issues.

Criado por [@pedrosatin](https://github.com/pedrosatin). Licença MIT, veja [LICENSE](./LICENSE).
