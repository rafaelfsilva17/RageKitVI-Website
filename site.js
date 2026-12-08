// OpenVI — comportamento partilhado (cabeçalho, língua, links openvi://, pesquisa global, lightbox).
(function(){
  const $ = id => document.getElementById(id);
  window.$ = $;
  // Link de donativos (Ko-fi, PayPal, GitHub Sponsors…). Vazio = os botões "Apoiar o projeto" ficam escondidos.
  window.OPENVI_DONATE = "";
  window.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);

  // Link para a app: openvi://pesquisa?q=… / openvi://abrir?caminho=… / openvi://abrir?hash=0x…
  window.openviUrl = function(kind, value){
    if (kind === "path") return "openvi://abrir?caminho=" + encodeURIComponent(value);
    if (kind === "hash") return "openvi://abrir?hash=" + encodeURIComponent(value);
    return "openvi://pesquisa?q=" + encodeURIComponent(value);
  };
  // Abre o link; se a página não perder o foco (a app não abriu), mostra a dica com o Download.
  window.openInApp = function(url){
    let left = false; const onBlur = () => { left = true; };
    window.addEventListener("blur", onBlur, { once: true });
    const a = document.createElement("a"); a.href = url; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => { window.removeEventListener("blur", onBlur); if (!left && !document.hidden) showHint(); }, 1600);
  };
  function showHint(){
    let h = $("openhint");
    if (!h) { h = document.createElement("div"); h.id = "openhint"; h.className = "hint"; h.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:60;max-width:420px;box-shadow:0 10px 30px rgba(0,0,0,.5)"; document.body.appendChild(h); }
    h.innerHTML = T("open_hint") + ' <a href="#" style="margin-left:6px" onclick="this.parentNode.classList.remove(\'on\');return false" aria-label="x">' + icon("x") + '</a>';
    h.classList.add("on"); clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove("on"), 12000);
  }
  document.addEventListener("click", e => {
    const o = e.target.closest && e.target.closest("[data-open]");
    if (o) { e.preventDefault(); openInApp(o.dataset.open); return; }
    const c = e.target.closest && e.target.closest("[data-copy]");
    if (c) {
      const v = c.dataset.copy;
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).catch(() => { const t = document.createElement("textarea"); t.value = v; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); });
      const old = c.textContent; c.textContent = T("copied"); c.classList.add("done"); setTimeout(() => { c.textContent = old; c.classList.remove("done"); }, 900);
    }
  });


  // Ícones do site: desenhados para o OpenVI (SVG em linha, grelha 24×24, traço 1,75, pontas redondas, cor do texto/tema).
  const ICO = {
    archive: '<path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 12.5h8M8 15.5h5"/>',
    car: '<path d="M4 16.5V13l1.8-4.6A2 2 0 0 1 7.7 7h8.6a2 2 0 0 1 1.9 1.4L20 13v3.5a1 1 0 0 1-1 1h-1.5M6.5 17.5H5a1 1 0 0 1-1-1"/><path d="M4.5 12.5h15M9.5 17.5h5"/><circle cx="8" cy="17.5" r="1.8"/><circle cx="16" cy="17.5" r="1.8"/>',
    map: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13L15 19.5l-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    figure: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="m9 21 2.5-5.5 3 2.5V21M7 11.5l3-3.5h4l2.5 3.5 3 1M11.5 15.5l1-7.5M10 8l-3 .5-1.5 2.5"/>',
    shirt: '<path d="M8.5 3.5 4 6l-1 5 3 1v8.5h12V12l3-1-1-5-4.5-2.5a3.5 3.5 0 0 1-7 0z"/>',
    media: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m3.5 7 2.2-3.2 3.3 1.2L6.8 8M10 4.6l3.3 1.2-2.2 3.2M15.4 5.6l3.3-1.2 1.1 3"/><path d="m10.5 11.5-2 2 2 2M13.5 11.5l2 2-2 2"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>',
    ext: '<path d="M8 16 16 8M9 8h7v7"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  window.icon = (n, cls) => `<svg class="i${cls ? " " + cls : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ""}</svg>`;
  window.fillIcons = root => (root || document).querySelectorAll("[data-icon]").forEach(e => { if (!e.firstChild) e.innerHTML = icon(e.dataset.icon); });

  // Cabeçalho comum
  window.siteHeader = function(active, onLang){
    const h = document.querySelector("header.top");
    const links = [["index.html","nav_home","home"],["index.html#features","nav_features","features"],["index.html#news","nav_news","news"],["index.html#downloads","nav_dl","downloads"],["docs.html","nav_docs","docs"],["formatos.html","cat_formats","formats"]];
    h.innerHTML = `<div class="wrap"><a class="logo" href="index.html"><img src="logo.png" alt="">OpenVI</a>
      <nav class="main" id="mainnav">${links.map(l => `<a href="${l[0]}" class="${l[2] === active ? "on" : ""}" data-i18n="${l[1]}"></a>`).join("")}<a href="https://github.com/rafaelfsilva17/openVI">GitHub</a></nav>
      <div class="right"><span class="lang" id="lang"></span><span id="curpick"></span>${window.OPENVI_DONATE ? `<a class="btn donate small" href="${esc(window.OPENVI_DONATE)}" target="_blank" rel="noopener" data-i18n="donate"></a>` : ""}<a class="btn primary small dlh" href="https://github.com/rafaelfsilva17/openVI/releases/latest" data-i18n="dl_short"></a><button class="menu-btn" id="menubtn" aria-label="Menu">${icon("menu")}</button></div></div>`;
    $("menubtn").onclick = () => $("mainnav").classList.toggle("open");
    openviLangPicker($("lang"), onLang);
    openviCurPicker($("curpick"), onLang || (() => {}));
    fillIcons();
  };
  window.siteFooter = function(){
    const f = document.querySelector("footer.foot"), gh = "https://github.com/rafaelfsilva17/openVI";
    const don = window.OPENVI_DONATE ? `<a href="${esc(window.OPENVI_DONATE)}" target="_blank" rel="noopener" data-i18n="donate"></a>` : "";
    f.innerHTML = `<div class="wrap"><div class="fcols">
      <div class="fbrand"><a class="logo" href="index.html"><img src="logo.png" alt="">OpenVI</a><p data-i18n="tagline"></p></div>
      <div><h4 data-i18n="fc_prod"></h4><a href="${gh}/releases/latest" data-i18n="dl_short"></a><a href="index.html#news" data-i18n="rel_notes"></a><a href="index.html#features" data-i18n="nav_features"></a></div>
      <div><h4 data-i18n="fc_res"></h4><a href="docs.html" data-i18n="nav_docs"></a><a href="formatos.html" data-i18n="cat_formats"></a><a href="index.html#faq" data-i18n="faq_t"></a></div>
      <div><h4 data-i18n="fc_proj"></h4><a href="${gh}">GitHub</a><a href="${gh}/blob/main/LICENSE" data-i18n="license"></a>${don}</div>
    </div><div class="fbottom"><span>© 2026 OpenVI</span><span data-i18n="f_legal"></span></div></div>`;
  };

  // Lightbox das capturas
  window.lightbox = function(){
    let lb = document.querySelector(".lb");
    if (!lb) { lb = document.createElement("div"); lb.className = "lb"; lb.innerHTML = "<img alt=''>"; document.body.appendChild(lb); lb.onclick = () => lb.classList.remove("on"); }
    document.querySelectorAll("[data-zoom]").forEach(i => i.onclick = () => { lb.querySelector("img").src = i.dataset.zoom || i.src; lb.classList.add("on"); });
  };

  // joaat (o hash que os scripts usam)
  window.joaat = function(s){ let h = 0; for (const ch of s.toLowerCase()) { h = (h + (ch.charCodeAt(0) & 255)) >>> 0; h = (h + (h << 10)) >>> 0; h = (h ^ (h >>> 6)) >>> 0; } h = (h + (h << 3)) >>> 0; h = (h ^ (h >>> 11)) >>> 0; h = (h + (h << 15)) >>> 0; return h; };
  window.hex8 = h => "0x" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0");

  // Ficheiro .gz (blocos das animações): descomprime no browser; se o servidor já o descomprimiu, usa o texto.
  window.fetchGz = async function(url){
    const r = await fetch(url); if (!r.ok) throw new Error(url + ": " + r.status);
    const b = new Uint8Array(await r.arrayBuffer());
    if (b[0] === 0x1f && b[1] === 0x8b) {
      const s = new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"));
      return await new Response(s).text();
    }
    return new TextDecoder().decode(b);
  };
})();
