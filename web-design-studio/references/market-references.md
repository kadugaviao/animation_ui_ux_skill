# Referências, catálogos e ferramentas

Carregar para pesquisar referências ou responder sobre mercado e escolha de ferramenta. Preços são de dezembro de 2026 ou antes e envelhecem: confirme antes de decidir uma compra.

## 1. Catálogos

Use dois ou três por projeto e anote o que aproveitar de cada um. Reescreva sempre com os tokens do `DESIGN.md`.

| Catálogo | Bom para | Filtro |
|---|---|---|
| 21st.dev | 12.000+ componentes React/Tailwind/shadcn; logos SVG via SVGL | Pagos desde US$ 6/mês (anual); não replicar o estilo do catálogo |
| Refero (`https://refero.design/`) | Fluxos reais por padrão de UX | Pro reportado a US$ 14/mês, ou US$ 8 no anual |
| Refto Styles (`https://refto.one/styles`) | Linguagem visual e ritmo, 30 tópicos | Consulta web |
| Godly (`https://godly.design/`) | Fugir do layout SaaS padrão | Consulta web |
| Spell UI (`https://spell.sh/`) | Acabamento de componentes React | Converter para os tokens do projeto |
| Design Spells | Microinterações | Consulta curada |
| Magic UI (`https://magicui.design/`) | 150+ componentes animados | Conter bordas luminosas e saturação |
| Motion Primitives (`https://www.shadcn.io/template/ibelick-motion-primitives`) | Primitivos com Motion | Aplicar tokens |
| Awwwards, Mobbin | Vanguarda WebGL/GSAP; fluxos reais | Awwwards Pro desde US$ 6,7/mês (anual) |

## 2. Referências brasileiras

| | ProfitizeBuild | Upward Academy (WDF) | Cinema LAND-IA |
|---|---|---|---|
| Endereço | `profitize.com.br/build` | `lp.upwardacademy.com.br/wdf-quiz` | `metamove.com.br` |
| Oferta | Prompts, componentes, shaders, motion, skills, design systems e MCP | Formação, 50+ páginas, Gravyx | PDFs de referência e um prompt |
| Preço | Dois registros, sem confirmação de qual vale: R$ 259 vitalício com garantia de 7 dias; ou Pro R$ 49,90 e Max R$ 69,90/mês no lançamento | R$ 97 em campanhas | R$ 47 |
| Responsável | Profitize Tecnologia LTDA | Tom Melo | Hebrithan Rieger |
| WebGL/3D | Shaders prontos | Não detalhado | Não |

**Componentes da ProfitizeBuild que servem de vocabulário:** Hélice Hero, Beaded Reveal Hero, Stacked Work Cards, Product Feature Bento, Day Night Toggle, Ruler Picker, Slide Confirm Button, Delivery Order Button, Confetti Submit Button, Mascot Login Page, Mascot Card Stack, Doodle Crew Footer. Shaders: Lente, Fluxo Líquido, Moldura, Nebulosa, Aurora. Grátis para teste: Shari, Moldura e Nebulosa. A ferramenta Raio-X do site extrai o estilo de uma URL. A página não expôs cores, fontes, breakpoints nem a lib de animação: não afirme nenhum deles.

## 3. Ferramentas de criação

| Ferramenta | Foco | Preço | Código |
|---|---|---|---|
| Lovable | MVP full-stack (Supabase) | Pro US$ 25/mês | Sync GitHub |
| v0 | React/Next.js/Tailwind/shadcn | US$ 30/mês | TypeScript/React + GitHub |
| Bolt.new | Next.js/Vite | Grátis (1M tok); Pro US$ 25/mês | Exporta Git |
| Figma Make | Protótipos no Figma | US$ 0; Pro US$ 16–20/mês | Só ZIP React |
| Google Stitch / Banani | Wireframe para código | Stitch grátis (beta); Banani US$ 12/mês | HTML/Tailwind + `DESIGN.md` |
| Framer | Site hospedado | US$ 10/mês | Sem exportação real |
| Webflow | CMS + GSAP visual | US$ 0; Basic US$ 15/mês | Exporta nos Workspaces pagos |
| Agentes de código | Repositório próprio | Assinatura/API; Antigravity grátis (preview) | 100% seu |

## 4. Triagem de ferramentas de animação

| Decisão | Ferramenta | Motivo ou uso |
|---|---|---|
| Usar | Motion Design Skill (`https://github.com/LottieFiles/motion-design-skill`) | Timing, curvas e coreografia; MIT |
| Usar | Reanimate (`https://github.com/NiazMorshed2007/reanimate`) | Engenharia reversa de animação |
| Usar | three.quarks (`https://github.com/Alchemist0823/three.quarks`) | Partículas com perfil móvel |
| Opcional | EffectCraft (`https://github.com/storytold/effectcraft`) | Cria e exporta Lottie por CLI ou MCP |
| Opcional | Anidoodle (`https://github.com/alexgreensh/anidoodle`) | Ilustração em código para site editorial; use o backend `html-player` |
| Opcional | React Postprocessing (pmndrs) | Só em cena WebGL opt-in |
| Opcional | Tweakpane (cocopon) | Só em desenvolvimento |
| Só regras | Motionmaxxing (`https://github.com/Tejashmakwana/motionmaxxing`) | Aproveitar curvas e entradas; o runtime gera vídeo |
| Ativo externo | Remotion Skills (`https://github.com/remotion-dev/skills`) | Vídeo de produto; pode exigir licença empresarial |
| Ativo externo | Cinetic (`https://github.com/Leonxlnx`) | Filme de lançamento em vídeo |
| Ativo externo | Huashu Art Motion (`https://github.com/alchaincyf/huashu-art-motion`) | Ilustração estilizada em GIF |
| Ativo externo | Blender Skills, FFmpeg | Modelagem offline; transcodificação de vídeo |
| Descartar | MG Styles 15 | Sem documentação; possível restrição comercial |
| Descartar | Manim, Librosa, WhisperX, Openverse | Matemática em vídeo, áudio e legendas: fora de interface web |

## 5. Skills que podem complementar

Opcionais. Se alguma estiver instalada, o `DESIGN.md` do projeto continua mandando.

| Skill | Aproveitar | Licença |
|---|---|---|
| `frontend-design` (Anthropic) | Duas passagens: plano e autocrítica antes do código | Apache-2.0 |
| `Impeccable` | 62 regras determinísticas; `critique`, `polish`, `typeset`; modos de superfície | Apache-2.0 ("mundos" Pro pagos) |
| `Taste Skill` | Variação de layout por setor; antitruncamento; inspeção em 4 larguras | MIT |
| `UI/UX Pro Max` | Regras de produto, estilo, cor, landing e tipografia | Não confirmada: verificar antes de instalar |
| `Emil Design Engineering` | Durações, curvas e microinterações | Não confirmada: verificar antes de instalar |
