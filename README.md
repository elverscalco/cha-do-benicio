# Chá do Benício

Página de convite do Chá do Benício, feita em React + TypeScript + Vite.

## Editar

Data, horário, local, fraldas e lista de mimos ficam em arrays no início de `src/App.tsx`.

## Rodar e gerar

```bash
npm install
npm run dev     # visualizar localmente
npm run build   # gera dist/index.html (arquivo único, com CSS e JS embutidos)
```

## Confirmação de presença

O formulário grava na tabela `cha_benicio_confirmacoes` do Supabase (projeto Gestao_eficiencia).
O público só consegue inserir; para ver as respostas, abra o Table Editor do Supabase.
Configuração em `src/config.ts`.

## Publicação

- GitHub Pages: https://elverscalco.github.io/cha-do-benicio/ (servido da pasta `docs/`; depois de `npm run build`, copie `dist/index.html` para `docs/`).
- Página do Claude (prévia): https://claude.ai/artifact/1TNhXDrbXcvoBM3obEJkC2 — lá o formulário não envia, só no GitHub Pages.

## Imagem do convite (ingresso)

`convite/ingresso.html` é o desenho; `node convite/render-ingresso.cjs` gera `convite/ingresso.png` (converta para JPG para enviar). O `convite/ingresso.jpg` já está pronto.

## Convite em vídeo

`convite/convite.html` é a animação; `node convite/render.cjs` gera `convite/convite.mp4` (1080x1920, 12 s).
