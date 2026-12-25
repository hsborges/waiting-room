---
# Formato DESIGN.md "alpha"; validar com: npx @google/design.md@0.5.0 lint DESIGN.md
version: alpha
name: Meeting Waiting Room
description: Tela de espera escura e de alto contraste, feita para ser compartilhada em videoconferência.
colors:
  background: "#2A2E34"
  on-background: "#FFFFFF"
  scrim: "#0000004D"
  overlay: "#00000080"
  primary: "#CACBCC"
  primary-hover: "#FFFFFF"
  primary-disabled: "#8E9196"
  on-primary: "#000000"
  secondary: "#3F434C"
  secondary-hover: "#2A2E34"
  on-secondary: "#FFFFFF"
  secondary-container: "#F1F2F3"
  secondary-container-hover: "#D6D9DB"
  on-secondary-container: "#404040"
  surface: "#FFFFFF"
  on-surface: "#000000"
  on-surface-variant: "#404040"
  outline: "#8E9196"
  error: "#CC0033"
  focus: "#FFFFFF"
  focus-on-surface: "#3F434C"
typography:
  display:
    fontFamily: Bungee, cursive
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1.2
  subtitle:
    fontFamily: Iceland, cursive
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1
  timer:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1
    fontFeature: '"tnum"'
  headline:
    fontFamily: Iceland, cursive
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1
  label:
    fontFamily: Iceland, cursive
    fontSize: 24px
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.3
  body-strong:
    fontFamily: Avenir, Helvetica, Arial, sans-serif
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.3
  sm:
    display:
      fontFamily: Bungee, cursive
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1.2
    subtitle:
      fontFamily: Iceland, cursive
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1
    timer:
      fontFamily: Avenir, Helvetica, Arial, sans-serif
      fontSize: 45px
      fontWeight: 400
      lineHeight: 1
      fontFeature: '"tnum"'
    headline:
      fontFamily: Iceland, cursive
      fontSize: 40px
      fontWeight: 400
      lineHeight: 1
    label:
      fontFamily: Iceland, cursive
      fontSize: 20px
      fontWeight: 400
      lineHeight: 1
spacing:
  xs: 5px
  sm: 10px
  md: 15px
  lg: 25px
  xl: 50px
  2xl: 75px
  stroke: 2px
  icon: 24px
  control-height: 44px
  button-width: 150px
  tour-max-width: 400px
  page-min-height: 500px
rounded:
  sm: 3px
  md: 5px
  lg: 8px
  full: 9999px
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: linear
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: linear
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    typography: "{typography.body}"
  page-scrim:
    backgroundColor: "{colors.scrim}"
  title:
    textColor: "{colors.on-background}"
    typography: "{typography.display}"
  title-divider:
    backgroundColor: "{colors.on-background}"
    height: "{spacing.stroke}"
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "{spacing.control-height}"
    width: "{spacing.button-width}"
  button-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  button-disabled:
    backgroundColor: "{colors.primary-disabled}"
    textColor: "{colors.on-primary}"
  focus-ring:
    backgroundColor: "{colors.focus}"
    width: "{spacing.stroke}"
  focus-ring-on-surface:
    backgroundColor: "{colors.focus-on-surface}"
    width: "{spacing.stroke}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: "{spacing.control-height}"
    padding: "{spacing.sm}"
  field-icon:
    textColor: "{colors.on-surface-variant}"
    size: "{spacing.icon}"
  field-error-border:
    backgroundColor: "{colors.error}"
    width: "{spacing.stroke}"
  menu-item:
    textColor: "{colors.on-background}"
    size: "{spacing.control-height}"
  volume-rail:
    backgroundColor: "{colors.outline}"
    rounded: "{rounded.full}"
    width: "{spacing.xl}"
  volume-fill:
    backgroundColor: "{colors.on-background}"
    rounded: "{rounded.full}"
  timer:
    textColor: "{colors.on-background}"
    typography: "{typography.timer}"
    height: "{spacing.2xl}"
  player-handle:
    textColor: "{colors.on-background}"
    size: "{spacing.control-height}"
  tour-overlay:
    backgroundColor: "{colors.overlay}"
  tour:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-variant}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    width: "{spacing.tour-max-width}"
  tour-button:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.sm}"
  tour-button-hover:
    backgroundColor: "{colors.secondary-hover}"
    textColor: "{colors.on-secondary}"
  tour-button-secondary:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
  tour-button-secondary-hover:
    backgroundColor: "{colors.secondary-container-hover}"
    textColor: "{colors.on-secondary-container}"
---

# Meeting Waiting Room

Os tokens acima são os valores oficiais; o texto explica quando e por que usá-los. Eles descrevem a
identidade proposta. O código ainda usa os valores antigos, listados em [Inventário](#inventário),
até que a #45 aplique os tokens como variáveis CSS. Os títulos de seção em inglês são os do formato.

## Overview

O app ocupa a tela de quem apresenta enquanto a reunião não começa. Quem lê está do outro lado de uma
videoconferência: vê uma miniatura, à distância, com vídeo comprimido. Por isso:

- **Personalidade:** acolhedora, calma e direta, com um toque de letreiro no título.
- **Hierarquia:** título, subtítulo e timer são o conteúdo. O resto é controle e fica discreto.
- **Aparência:** monocromática. Texto branco e grande sobre fundo escuro, sem cor de destaque.
- **Leitura à distância:** o que o público precisa ler usa `display`, `subtitle` ou `timer`.
  Nada menor do que isso pode carregar informação essencial para o público.

**Ícone do app:** ampulheta dentro de uma seta circular (`public/favicon*`, `android-chrome-*`,
`apple-touch-icon.png`). Representa o produto na aba do navegador e na instalação; não aparece dentro
da tela. O traço é preto sobre transparente e some em abas escuras: a próxima versão precisa de uma
base clara. Na tela, a marca é o título ladeado por microfone e fones de ouvido.

**Imagem de fundo:** `src/assets/background-dark.jpg`, trama diagonal escura com luz no canto superior
direito. Usa `cover`, sempre com o `scrim` por cima e `background` por baixo. Fundos novos devem ser
escuros, de baixo detalhe e passar pela mesma medição de contraste.

## Colors

- **`background`**: cor média da imagem de fundo. Cobre a falha de carregamento, que hoje deixaria
  texto branco sobre branco, e serve para `theme_color` e `background_color`.
- **`scrim`**: preto a 30% entre a imagem e o texto.
- **`on-background`**: todo texto, ícone e divisor sobre o fundo.
- **`primary`** e variações: botões da configuração. `#CACBCC` é o cinza que o branco a 75% de
  opacidade já produz sobre o fundo atual, agora opaco e estável.
- **`secondary`** e **`secondary-container`**: botões principal e secundário do tour.
- **`surface`**, **`on-surface`**, **`on-surface-variant`**: campos e balão do tour.
- **`outline`**: trilho do volume. **`error`**: borda de campo inválido, só sobre `surface`.
- **`overlay`**: escurece a tela durante o tour.
- **`focus`** sobre o fundo escuro e **`focus-on-surface`** sobre superfícies claras.

### Contraste

Metas: 4,5:1 para texto (WCAG AA), 3:1 para partes gráficas necessárias e **7:1 para texto sobre a
imagem**, como margem para a compressão de vídeo. Razões calculadas pela fórmula da WCAG 2; cores com
transparência foram compostas sobre o fundo antes do cálculo.

O pior caso da imagem é seu pixel mais claro, `rgb(120, 124, 133)`, em x=1136, y=3 do arquivo de
1440×900. Medido no app em nove tamanhos de janela, ele cai atrás do menu em 1200×900; ali só há ícones,
que pedem 3:1, e os textos ficaram em 5,04:1 ou mais. Como títulos longos e telas novas podem ocupar
qualquer posição, a regra usa o pior pixel para todo texto sobre a imagem.

| Combinação | Hoje | Proposta |
|---|---|---|
| Texto branco sobre o pixel mais claro | **4,18, reprova para texto** | 7,26 (com `scrim`) |
| Texto branco sobre a cor média da imagem | 13,65 | 16,30 (com `scrim`) |
| Texto branco se a imagem não carregar | **1,00, reprova** | 13,65 (`background`) |
| Botão: texto sobre o botão | 12,06 | 12,93 |
| Botão com ponteiro | igual ao normal | 21,00 |
| Botão desabilitado | igual ao normal | 6,64 |
| Botão sobre o pixel mais claro (gráfico) | não medido | 4,47 |
| Campo: ícone sobre branco | 10,41 | 10,37 |
| Campo: borda de erro sobre branco | 5,81 | 5,81 |
| Tour: texto sobre branco | 10,41 | 10,37 |
| Tour: botão principal | 6,42 | 9,91 |
| Tour: botão principal com ponteiro | **3,54, reprova** | 13,65 |
| Tour: botão secundário | 9,77 | 9,25 |
| Tour: botão secundário com ponteiro | 8,50 | 7,31 |
| Seletor do timer: item ativo | **2,50, reprova** | sai com a #22 |
| Seletor do timer: cabeçalho `mm`/`ss` | **2,46, reprova** | sai com a #22 |
| Volume: preenchimento sobre o trilho (gráfico) | **1,44, reprova** | 3,16 |
| Foco sobre superfície clara (gráfico) | não há foco próprio | 9,91 |

O trilho do volume contra o pixel mais claro do fundo, com `scrim`, fica em 2,30:1. É aceitável porque
o preenchimento e o cursor brancos identificam o controle e o valor.

## Typography

- **Bungee** (`display`): só o título da sala. É larga, pesada e resiste à compressão.
- **Iceland** (`subtitle`, `headline`, `label`): subtítulo, título da configuração, rótulos e botões.
  Tem traço fino: nunca abaixo de 20px, nem em texto corrido.
- **Avenir, Helvetica, Arial** (`timer`, `body`, `body-strong`): fontes do sistema. O resultado varia
  por máquina: a Avenir só aparece onde já está instalada, e o projeto não a distribui.

Mudanças em relação ao que existe:

- **Peso 400 em Bungee e Iceland.** As duas só existem nesse peso; o `bold` atual é um negrito
  sintético do navegador, que fecha os vãos das letras.
- **Timer de 57px para 72px**, igual ao título. É a informação mais consultada pelo público e a de
  traço mais fino. `tnum` evita que os dígitos se movam a cada segundo.
- **Texto mínimo de 16px**, inclusive no celular, onde hoje rodapé e campos caem para 10px.
- **O tour usa `body`.** Hoje ele aparece em Times, porque é criado fora de `#app`.

O grupo `sm` vale até 600px; `body` e `body-strong` não mudam. A Iceland não tem o caractere `…`.

## Layout

Coluna única centralizada. A escala de espaços é a que o código já usa: 5, 10, 15, 25, 50 e 75px.

- **Ponto de quebra:** um só, 600px (`max-width: 600px` é celular).
- **Tela inicial:** conteúdo centralizado nos dois eixos; `2xl` entre a mensagem e o timer.
- **Configuração:** coluna de 40% da largura (80% no celular), a 10vh do topo; `lg` entre os campos e
  entre os botões, `2xl` antes dos botões.
- **Menu:** canto superior direito. **Player:** canto inferior esquerdo, a `lg` das bordas.
  **Rodapé:** centralizado na base.
- **Página:** 100% da janela, com altura mínima `page-min-height`.
- **Alvos de toque:** `control-height` (44px) nos dois eixos, mesmo quando o ícone tem 24px.

## Elevation & Depth

Interface plana. Só o balão do tour flutua, com `0 1px 4px rgba(0, 0, 0, 0.2)` e o `overlay` atrás.
Não use sombra em texto nem em botões: a compressão a transforma em borrão.

## Shapes

`sm` em campos e botões do tour, `md` no balão e no destaque do tour, `lg` nos botões, `full` no
volume. O `lg` arredonda os 7,5px atuais para um valor inteiro. Divisores usam `stroke`.

## Motion & Micro-interaction

- `state-change`: controles que aparecem, ponteiro e foco. `surface-enter`: volume e tour.
- Anime só `opacity` e `transform`; não anime largura.
- Nada se move em repetição. Só os dígitos do timer mudam sozinhos: movimento contínuo consome a taxa
  de bits do vídeo e piora a nitidez do texto.
- Com `prefers-reduced-motion: reduce`, sem transições nem rolagem suave.
- A confirmação "Saved" dura 2s. O tour começa 3s após a abertura, só na primeira visita.

## Voice & Content Strategy

- **Tom:** acolhedor, breve e claro. Sem jargão, ironia ou excesso de reticências.
- **Forma:** frases curtas, só a primeira letra maiúscula. A Bungee já exibe tudo em maiúsculas; não
  escreva o texto em caixa alta.
- **Termos:** "meeting", "timer", "song", "options". Um termo por conceito.
- **Botões:** verbo ou resultado: "Save", "Next". A confirmação troca o rótulo: "Saved".
- **Erros:** diga o que houve e o que fazer: "Invalid link. Paste a YouTube video URL."
- **Tempo:** `mm:ss`, sempre com dois dígitos.
- **Idioma:** inglês hoje; português entra com a #43, com as mesmas regras.

## Components

Foco, em todos: anel de `stroke` com 2px de afastamento, em `focus` sobre o fundo e
`focus-on-surface` sobre superfícies claras. Nunca remova o contorno sem pôr este no lugar. Todo
controle visível só com ponteiro também aparece com foco e toque.

| Componente | Normal | Ponteiro | Ativo | Desabilitado | Erro |
|---|---|---|---|---|---|
| **Botão** | `button` | `button-hover` | `button-active` | `button-disabled`, cursor `not-allowed`; vale durante o "Saved" | não se aplica; o erro fica no campo |
| **Campo** | `field`, rótulo em `label` acima | sem mudança | com foco: anel | fundo `primary-disabled` | `field-error-border` e mensagem em `body` com ícone, abaixo do campo |
| **Menu** | `menu-item`, só ícone, com nome acessível | sem mudança; cursor de mão | navega para a tela | não há | não há |
| **Volume** | ícone mudo, sem trilho | com som: mostra trilho e valor | com som: ícone de volume | mudo ou zero: trilho oculto | não há |
| **Timer** | dígitos; a engrenagem só fica fixa em `00:00` | mostra engrenagem e pausa | editando: dois `field` e confirmar | sem tempo: pausa oculta | `field-error-border` no campo |
| **Player** | vídeo sem borda | mostra `player-handle`: alvo de 44px, ícone em `icon` | arrastando: sem mudança | "Show player" desmarcado: oculto | mensagem do próprio YouTube |
| **Tour** | `tour`, `tour-button`, `tour-button-secondary` | variações `-hover` | igual ao ponteiro | não há | não há |

- **Título e subtítulo** são editáveis no lugar. O foco usa o anel padrão.
- **Caixa de seleção:** nativa, com rótulo em `body`. **Rodapé:** `body`, links em `body-strong`.

### Iconografia

Font Awesome Free 5, estilo sólido; marcas só para GitHub e YouTube. Ícones de controle usam `icon`;
os do título acompanham o tamanho do texto. Não misture famílias de ícones.

## Do's and Don'ts

- **Faça:** use os tokens pela função. Se faltar um, proponha-o aqui antes de escrever o valor no código.
- **Faça:** confira a tela reduzida a cerca de 480px de largura; título, subtítulo e timer devem
  continuar legíveis.
- **Faça:** meça o contraste no ponto mais claro de qualquer fundo novo.
- **Faça:** indique estado por forma ou texto, além da cor.
- **Não faça:** usar `opacity` para clarear texto ou botão; o contraste passa a depender do fundo.
- **Não faça:** herdar cores padrão de bibliotecas (azul, verde).
- **Não faça:** usar negrito em Bungee ou Iceland.
- **Não faça:** colocar controles ou texto novo competindo com título, subtítulo e timer.
- **Não faça:** adicionar fundo animado, vídeo de fundo ou animação contínua.

## Inventário

Valores em uso no código em v1.4.0 e o destino de cada um. "Eliminar" significa que o valor não deve
sobreviver à aplicação dos tokens.

### Código próprio

| Valor atual | Onde | Destino |
|---|---|---|
| `Bungee`, `bold` | título (`Home.vue`) | `display`; eliminar o negrito |
| `bold` com Iceland | botões da configuração (`Configure.vue`) | `label`; eliminar o negrito |
| `bold` | botão principal do tour (`Home.vue`) | `body-strong` |
| `bold` | links do rodapé (`MadeWithLove.vue`) | `body-strong` |
| `Iceland` | subtítulo, configuração | `subtitle`, `headline`, `label` |
| `Avenir, Helvetica, Arial, sans-serif` | `#app` | `body`, `body-strong`, `timer` |
| `white`, `black`, `transparent` | texto, botões, campos | `on-background`, `surface`, `on-surface`, `on-primary`; `transparent` fica |
| `#3f434c` | botão do tour | `secondary` |
| `#ffffff` | `site.webmanifest`: `theme_color` e `background_color` | eliminar; usar `background` |
| `opacity: 0.75` | botões, ícone do campo | eliminar; `primary`, `on-surface-variant` |
| `opacity: 0`, `opacity: 1` | controles ocultos e visíveis | ficam: são estados, não cores |
| `4.5em` | título e subtítulo (72px; 45px no celular) | `display`, `subtitle` |
| `4em` | título da configuração (64px; 40px no celular) | `headline` |
| `3.75em`, `0.95em`, `0.9em` | timer (57px; 36px no celular); `0.9em` também nos ícones de botão | `timer`; `icon` |
| `1.5em` | rótulos e botões (24px); menu e ícone do campo no celular | `label`; `icon` |
| `1.1em`, `1em`, `0.85em` | "Show player", campo, versão no rodapé | `body` |
| `1.25em` | ícone do GitHub (seletor que nunca casa) | eliminar |
| `1.15em`, `0.4em`, `0.6em`, `0.75em`, `0.85em` | ícones do menu, timer e campo; seletor do timer | `icon`; `body` no seletor |
| `10px` em `html, body` até 600px | reduz todos os textos no celular | eliminar; grupo `sm` |
| `3px`, `5px` | margens; `5px` também no destaque do tour | `xs`; `rounded.md` |
| `10px`, `15px`, `25px`, `50px`, `75px` | margens, espaços, trilho e altura do timer | `sm`, `md`, `lg`, `xl`, `2xl` |
| `20` | distância do balão do tour | `lg` |
| `0px`, `-5px` | margem do `body` e volume oculto; ajuste do menu no celular | `0px` fica; eliminar `-5px` |
| `0.5em`, `0.75em` | margem dos divisores | `lg`, `sm` |
| `2%` | recuo do texto no campo | `sm` |
| `2.5em`, `8.75em` | deslocamento dos controles do timer | eliminar; `sm` entre itens |
| `2px` | divisores | `stroke` |
| `22px`, `25px`, `40px` | altura de campo e botão | `control-height` |
| `150px` | largura do botão | `button-width` |
| `500px` | altura mínima da página | `page-min-height` |
| `100vh`, `100vw`, `100%`, `90%` | página, tela inicial e larguras cheias | regras de Layout |
| `10vh`, `30%`, `40%`, `10%`, `80%` | coluna da configuração | regras de Layout; centralizar em vez de `30%` e `10%` |
| `600px` | ponto de quebra | regra de Layout |
| `border-radius: 3px` | campo | `rounded.sm` |
| `border-radius: 7.5px` | botão | `rounded.lg` |
| `0.1s linear` | controles do timer | `state-change` |
| `all 0.2s linear` | volume | `surface-enter`, só `opacity` |
| `2000`, `3000` ms | "Saved" e início do tour | regras de Motion |
| `outline: none` | campo | eliminar; `focus-ring` |

### Estilos importados de bibliotecas

As cores abaixo nunca foram escolhidas pelo projeto. As dimensões desses arquivos saem junto com eles;
as que continuam valendo estão nos tokens.

| Arquivo | Cores e outros valores | Destino |
|---|---|---|
| `shepherd.css` | `#fff`, `rgba(0,0,0,.75)`, `#f1f2f3`, `#d6d9db` | `surface`, `on-surface-variant`, `secondary-container`, `secondary-container-hover` |
| `shepherd.css` | `3px`, `5px`, `400px`; `rgba(0,0,0,.2)` | `rounded.sm`, `rounded.md`, `tour-max-width`; sombra em Elevation |
| `shepherd.css` | `#3288e6`, `#196fcc`, `hsla(0,0%,100%,.75)` | eliminar; `secondary`, `secondary-hover`, `on-secondary` |
| `shepherd.css` | `#e6e6e6`, `hsla(0,0%,50.2%,.75)` | sem uso: o tour não tem título nem botão de fechar |
| `shepherd.css` | `.3s`, `.5s`; fonte padrão do navegador, 13,33px nos botões | eliminar; `surface-enter`, `state-change`, `body` |
| `VueTimepicker.css` | `#c03` | `error` |
| `VueTimepicker.css` | `#fff`, `#161616`, `#d2d2d2`, `#797979`, `#a5a5a5`, `#41b883`, `rgba(0,0,0,.08)`, `rgba(0,0,0,.15)` | eliminar com a #22; `field` |
| `antd.css` | `#fff`, `whitesmoke`, `#e1e1e1`, `#e8e8e8`, `#ddd`, `#a7a7a7`, `#9cd5ff`, `#69c0ff`, `#36abff`, `rgba(54, 171, 255, 0.2)` | eliminar com a #24; `volume-rail`, `volume-fill` |
| `antd.css` | `rgba(0, 0, 0, 0.75)`, `rgba(0, 0, 0, 0.15)`, `14px`, `0.3s` | eliminar com a #24; valor em `body` |
| `VueDraggableResizable.css` | `#000`, `#eee`, `#333`, `768px` | eliminar; só `player-handle` |

## Licenças

Consultadas na fonte em 25/12/2026.

| Item | Licença | Fonte |
|---|---|---|
| Bungee | SIL OFL 1.1, © The Bungee Project Authors | [google/fonts, `ofl/bungee`](https://github.com/google/fonts/tree/main/ofl/bungee) |
| Iceland | SIL OFL 1.1, © 2011 Cyreal, nome reservado "Iceland" | [google/fonts, `ofl/iceland`](https://github.com/google/fonts/tree/main/ofl/iceland) |
| Avenir, Helvetica, Arial | não distribuídas; usadas só se instaladas na máquina | não se aplica |
| Font Awesome Free 5.14.0 | ícones CC BY 4.0, fontes SIL OFL 1.1, código MIT; marcas pertencem aos donos | cabeçalho dos arquivos em `public/libs/fontawesome` e [`LICENSE.txt`](https://github.com/FortAwesome/Font-Awesome/blob/5.14.0/LICENSE.txt) |
| `background-dark.jpg` e o fundo de `website-card.jpg` | origem desconhecida, a confirmar com o mantenedor | entrou no commit `2386783`, sem autoria, licença ou metadados |
| Ícone do app (ampulheta) | origem desconhecida, a confirmar com o mantenedor | versão atual entrou no commit `bcde900`, sem autoria ou licença |

Ao hospedar as fontes (#37), inclua o texto da OFL. Pela
[FAQ da OFL](https://openfontlicense.org/ofl-faq/) (2.6), gerar um subconjunto é modificar a fonte, e a
versão modificada normalmente não pode usar um nome reservado: para a Iceland, renomeie ou peça
permissão. Ao trocar o Font Awesome por SVG no código, mantenha o comentário de atribuição.
