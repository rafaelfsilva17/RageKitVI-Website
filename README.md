# RageKitVI — site

Site público do [RageKitVI](https://github.com/rafaelfsilva17/RageKitVI) (ferramenta de mods do GTA VI de Xbox), em 5 línguas (pt, en, es, fr, de).
Publicado pelo GitHub Pages em https://rafaelfsilva17.github.io/RageKitVI-Website/.

- `index.html` — apresentação, capturas, novidades, transferências e preço do jogo
- `docs.html` — documentação: veículos, presets, armas, peds, animações, objetos e onde estão os dados
- `formatos.html` + `formatos_data.js` — resumo dos formatos do jogo (fonte: `docs/FORMATOS.md` do RageKitVI)
- `style.css`, `site.js`, `i18n.js` — estilo, comportamento comum e traduções
- `data.js`, `anims/` — dados gerados pelo RageKitVI: `RageKitVI.exe --export-site <pasta> --version <v> --data-only`
- `img/veh`, `img/obj` — imagens feitas pelo RageKitVI a partir dos modelos do jogo: `RageKitVI.exe --render-thumbs <pasta> [--models lista.txt]`
- `img/ped`, `img/anim` — peds vestidos e animações (WebP) feitos pela janela de animações do RageKitVI: `RageKitVI.exe --render-anims <pasta> --peds <pasta>`
- `img/app` — capturas reais da aplicação
- `precos.json` — preços do jogo (PlayStation e Xbox), atualizados de 6 em 6 horas por `.github/workflows/precos.yml` (nunca falha: se a loja não responder, fica o último valor). O preço da Xbox também é lido ao vivo pelo browser.

Os botões "Abrir no RageKitVI" usam o protocolo `ragekitvi://` (RageKitVI 5.19 ou mais recente).
Nenhuma imagem é gerada por IA nem copiada de outros sites: tudo sai dos ficheiros do jogo através do RageKitVI.
