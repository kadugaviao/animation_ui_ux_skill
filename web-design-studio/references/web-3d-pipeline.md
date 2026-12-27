# 3D, WebGL/WebGPU e pipeline GLB

Leitura obrigatória antes de escrever `<canvas>`, WebGL/WebGPU ou usar `.glb`.

## 0. Decisão e gates

**Usar 3D?** Pare no primeiro "não":
1. O modo é Experience, ou Persuade em tech/produto?
2. WebP/AVIF, SVG e vídeo não comunicam o mesmo?
3. O fallback estático está definido antes da cena?

Fundo ou hover: shader. Partículas: `three.quarks`. Objeto: GLB pela seção 3.

**Gates.** Falhou um, a etapa não terminou:
1. `frameloop="demand"` com `invalidate()`. Animação contínua só com todas as condições da seção 5; fora delas, pergunte antes.
2. `<canvas>` com dimensões reservadas (zero CLS) e WebGL iniciado depois do LCP.
3. Sem WebGL/WebGPU, ou após `webglcontextlost`, aparece o fallback estático.
4. Nenhum `.glb` gerado por IA vai para a pasta pública sem `gltf-transform inspect` e otimização. Nunca use `--texture-compress auto`. Proteja malhas skinned e morph targets. O peso respeita a categoria em `references/qa-accessibility.md` §1.
5. Ferramentas de debug, como `Tweakpane`, só com `NODE_ENV === 'development'`.
6. Licença do gerador e do modelo conferida: Meshy grátis exige CC BY 4.0; os pesos do Hunyuan3D 2.1 excluem UE, UK e KR.

`<canvas>` 2D pequeno, sem biblioteca, segue os gates 1 e 2 e a seção 5.

## 1. Render

- **Three.js / React Three Fiber.** Shaders em TSL compilam para WGSL/WebGPU, com fallback GLSL/WebGL.
- **3D Gaussian Splatting:** formato SPZ v4, para cenas fotorrealistas.
- **Partículas:** `three.quarks` (`https://github.com/Alchemist0823/three.quarks`; WebGL e `three.quarks/webgpu`, integração com React Three Fiber 9). Use `target: 'mobile'`, que desativa soft particles e limita pixel ratio, e `getRecommendedRendererSettings`.
- **React Postprocessing:** só em cena WebGL opt-in; pesa na GPU móvel.
- **Spline:** alto custo de CPU; evite em projeto pesado.

## 2. Gerar o modelo

| Gerador | Destaque | Preço (2026) | Licença e requisitos | Peso bruto |
|---|---|---|---|---|
| Meshy (6 Lite / 7 / 7.1) | Leve, PBR, rigging | Grátis (100 cr); Pro US$ 20/mês | Grátis exige CC BY 4.0; MCP oficial | 2,4–6,2 MB (~26k–31k tri) |
| Tripo AI / TripoSR | Topologia limpa, Smart UV | Grátis (200 cr); Pro US$ 19,90–20/mês | Comercial no Pro; MCP alfa; TripoSR MIT | Otimizada para tempo real |
| Hyper3D Rodin (Gen-2.5) | Máximo detalhe | US$ 1,50/cr; Creator US$ 24–30/mês | API completa no Business (US$ 120/mês) | Até 10M polígonos |
| Hunyuan3D (2.1–3.5) | Arestas rígidas | 200 cr grátis/1 ano na API | Pesos 2.1 excluem UE/UK/KR | 20,4–33,1 MB (~500k tri) |
| TRELLIS.2 (4B) | Imagem para GLB PBR | Grátis | MIT; GPU NVIDIA ≥ 24 GB em Linux | ~15,1 MB (~460k tri) |
| Spline (V2) | Editor visual | Free com marca d'água; Pro US$ 25–30/mês | Self-hosted só no Enterprise | — |

Ponto de partida para web: Meshy ou Tripo, pelo peso bruto. Modelos de ~15 MB ou mais precisam de redução forte de geometria para caber nos limites. Registre origem e licença do modelo no `DESIGN.md`.

## 3. Otimizar o GLB

Obrigatório para todo `.glb` gerado por IA, com `@gltf-transform/cli` (MIT):

1. Rode `gltf-transform inspect modelo.glb` e veja se o peso está nas texturas (≥ 80%) ou na geometria.
2. Limpe com `dedup`, `instance`, `palette`, `flatten`, `join`, `weld` e `simplify` (erro `0.0001`). Proteja malhas skinned e morph targets; se houver animação, confira que ela ainda toca.
3. Comprima texturas de forma explícita, nunca com `--texture-compress auto`:
   - `webp`, até 1024 px em modelo decorativo e 1024–2048 px em hero; ou
   - `ktx2`: ETC1S em sRGB para cor base; UASTC linear para normal, roughness e metalness. Reduz VRAM em 4–8x.
4. Comprima geometria com Meshopt: decodifica rápido e suporta animação e morph targets. Prefira-o a Draco em Three.js/R3F.
5. No cliente, registre no `GLTFLoader` os decodificadores usados (`MeshoptDecoder`, `KTX2Loader`, `DRACOLoader`), servidos de caminho público.

Guarde o arquivo original e informe o peso antes e depois. O limite por categoria está em `references/qa-accessibility.md` §1.

## 4. Carregar sem prejudicar a página

- Reserve as dimensões do `<canvas>`.
- Inicie o WebGL depois do conteúdo principal, para não atrasar o LCP.
- Use `frameloop="demand"` e chame `invalidate()` quando algo mudar. A exceção está na seção 5.
- Hospede `.glb` pesado e vídeo WebM em CDN externa.
- Mostre WebP/AVIF ou SVG sem WebGL/WebGPU e com movimento reduzido.

## 5. Animação contínua em canvas

`frameloop="always"` ou RAF contínuo está liberado **sem perguntar** só se cumprir todas:

1. O efeito exige tempo contínuo e está previsto no `DESIGN.md` ou no pedido.
2. No máximo um canvas contínuo visível por vez.
3. Pausa fora da viewport (`IntersectionObserver`) e com a aba oculta (`visibilityState`).
4. Com `prefers-reduced-motion: reduce`, mostra um frame estático ou o fallback.
5. `dpr` padrão `[1, 1.5]`; pode ir até 2 com justificativa no `DESIGN.md`, nunca acima; início adiado para depois do LCP; sem pós-processamento pesado em mobile; fallback estático sem WebGL/WebGPU ou após `webglcontextlost`.
6. A página respeita os limites de LCP, INP e CLS.

Faltou uma, pergunte ao usuário antes de implementar. Se for liberado, registre a exceção no `DESIGN.md`.

## 6. Vídeo no lugar de 3D ao vivo

Quando não há interação, o fal.ai (`minimax/h3-max/3d-to-video`) converte gray-box 3D em vídeo 1080p. Não lê arquivo local acima de 1 MB: use URL ou CDN.
