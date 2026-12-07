// OpenVI — comportamento partilhado (cabeçalho, língua, links openvi://, pesquisa global, lightbox).
(function(){
  const $ = id => document.getElementById(id);
  window.$ = $;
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
    h.innerHTML = T("open_hint") + ' <a href="#" style="margin-left:6px" onclick="this.parentNode.classList.remove(\'on\');return false">✕</a>';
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

  // Cabeçalho comum
  window.siteHeader = function(active, onLang){
    const h = document.querySelector("header.top");
    const links = [["index.html","nav_home","home"],["index.html#features","nav_features","features"],["index.html#news","nav_news","news"],["index.html#downloads","nav_dl","downloads"],["docs.html","nav_docs","docs"],["formatos.html","cat_formats","formats"]];
    h.innerHTML = `<div class="wrap"><a class="logo" href="index.html"><img src="logo.png" alt="">OpenVI</a>
      <nav class="main" id="mainnav">${links.map(l => `<a href="${l[0]}" class="${l[2] === active ? "on" : ""}" data-i18n="${l[1]}"></a>`).join("")}<a href="https://github.com/rafaelfsilva17/openVI">GitHub</a></nav>
      <div class="right"><span class="lang" id="lang"></span><a class="btn primary small dlh" href="https://github.com/rafaelfsilva17/openVI/releases/latest" data-i18n="dl_short"></a><button class="menu-btn" id="menubtn" aria-label="Menu">☰</button></div></div>`;
    $("menubtn").onclick = () => $("mainnav").classList.toggle("open");
    openviLangPicker($("lang"), onLang);
  };
  window.siteFooter = function(){
    const f = document.querySelector("footer.foot");
    f.innerHTML = `<div class="wrap"><img src="logo.png" alt="" width="26" height="26"><span data-i18n="footer"></span><div class="links"><a href="https://github.com/rafaelfsilva17/openVI">GitHub</a><a href="docs.html" data-i18n="nav_docs"></a><a href="formatos.html" data-i18n="cat_formats"></a></div></div>`;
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
