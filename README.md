# OpenVI — site

Site público do [OpenVI](https://github.com/rafaelfsilva17/openVI) (ferramenta de mods do GTA VI de Xbox), em 5 línguas (pt, en, es, fr, de).
Publicado pelo GitHub Pages em https://rafaelfsilva17.github.io/openVI-Website/.

- `index.html` — apresentação, capturas, novidades, transferências e preço do jogo
- `docs.html` — documentação: veículos, presets, armas, peds, animações, objetos e onde estão os dados
- `formatos.html` + `formatos_data.js` — resumo dos formatos do jogo (fonte: `docs/FORMATOS.md` do OpenVI)
- `style.css`, `site.js`, `i18n.js` — estilo, comportamento comum e traduções
- `data.js`, `anims/` — dados gerados pelo OpenVI: `OpenVI.exe --export-site <pasta> --version <v> --data-only`
- `img/veh`, `img/obj` — imagens feitas pelo OpenVI a partir dos modelos do jogo: `OpenVI.exe --render-thumbs <pasta> [--models lista.txt]`
- `img/ped`, `img/anim` — peds vestidos e animações (WebP) feitos pela janela de animações do OpenVI: `OpenVI.exe --render-anims <pasta> --peds <pasta>`
- `img/app` — capturas reais da aplicação
- `precos.json` — preços do jogo (PlayStation e Xbox), atualizados de 6 em 6 horas por `.github/workflows/precos.yml` (nunca falha: se a loja não responder, fica o último valor). O preço da Xbox também é lido ao vivo pelo browser.

Os botões "Abrir no OpenVI" usam o protocolo `openvi://` (OpenVI 5.19 ou mais recente).
Nenhuma imagem é gerada por IA nem copiada de outros sites: tudo sai dos ficheiros do jogo através do OpenVI.
