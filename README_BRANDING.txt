✅ Aplicação adaptada para a identidade Robustec (Vue 3 + Vuetify)

O que foi feito:
- Tema Vuetify com as cores: primary #1B3526, accent #DA471F, secondary #F58220, success #7DAD46.
- Fonte padrão alterada para Fira Sans (Google Fonts).
- Tokens CSS em src/styles/settings.scss (cores, superfícies, ajustes de tipografia).
- AppBar padronizada e componente AppHeader.vue criado.
- vite.config.mjs corrigido com plugins (Vue, Vuetify, Router, Components, Fonts).

Como rodar:
  npm i
  npm run dev

Onde trocar a logo:
  Substitua src/assets/logo.svg (ou logo.png) pela versão oficial.

Dicas de acessibilidade (WCAG):
  - Evite texto pequeno sobre #F58220/#7DAD46; prefira texto escuro.
  - Use primary (#1B3526) com texto branco para CTAs sólidos.
