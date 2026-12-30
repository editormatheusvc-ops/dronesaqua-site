/* 24/12: barra de menu fixa no celular (Início, Previsão, Fui filmado?, WhatsApp) e contador de toques.
   Carregar depois do idioma.js. Página nova: basta incluir este arquivo.

   Contador: cada toque abre, escondida, uma página vazia /toque/<nome>/ que só tem o contador de visitas do
   Cloudflare. Os toques aparecem no painel em "Páginas" (/toque/sou-eu/, /toque/whatsapp/...). Sem cookies e sem
   dizer qual foto ou quem tocou. Nomes: TOQUES no montar.py. */
(function(){
  /* 29/12: os vídeos ficam num repositório só deles (site.json: "midia_base"), para o do site não inchar.
     No teste local, e enquanto a base estiver vazia, saem do próprio site. */
  const BASE_MIDIA = "https://editormatheusvc-ops.github.io/dronesaqua-midia";
  window.MIDIA = u => u ? (/^(localhost|127\.|\[)/.test(location.hostname) ? "" : BASE_MIDIA) + "/" + u.replace(/^\//, "") : "";
  const TX = {
    pt: {menu: "Menu", ini: "Início", prev: "Previsão", quem: "Fui filmado?", zap: "WhatsApp"},
    en: {menu: "Menu", ini: "Home", prev: "Forecast", quem: "Was I filmed?", zap: "WhatsApp"},
    es: {menu: "Menú", ini: "Inicio", prev: "Pronóstico", quem: "¿Me filmaste?", zap: "WhatsApp"}
  };
  const L = ["en", "es"].includes(document.documentElement.dataset.fixo) ? document.documentElement.dataset.fixo : "pt";
  const T = TX[L], pre = L === "pt" ? "" : "/" + L;
  const aqui = location.pathname.replace(/^\/(en|es)(?=\/)/, "");
  const atual = aqui.startsWith("/previsao/") ? "prev" : aqui.startsWith("/quem-e/") ? "quem" : aqui === "/" || aqui === "/index.html" ? "ini" : "";
  const IC = {
    ini: '<path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8"/>',
    prev: '<path d="M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M4 11a8 8 0 0 1 14.5-3.5c-3.5-.5-6 1.5-5.5 4.5"/>',
    quem: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'
  };
  const item = (k, u) => `<a href="${pre + u}"${k === atual ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>${T[k]}</a>`;
  const n = document.createElement("nav");
  n.className = "abas-cel"; n.setAttribute("aria-label", T.menu);
  n.innerHTML = item("ini", "/") + item("prev", "/previsao/") + item("quem", "/quem-e/")
    + `<a class="z" href="#" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-zap"/></svg>${T.zap}</a>`;
  document.body.appendChild(n);
  /* mesmo link (e mesma mensagem) do botão do topo, no idioma certo */
  const z = n.querySelector(".z"), topo = document.querySelector(".topo a.bt.zap");
  const liga = () => { if (topo && /wa\.me/.test(topo.href)) z.href = topo.href; };
  ["pointerdown", "focusin", "click"].forEach(e => n.addEventListener(e, liga, true));
  liga(); addEventListener("load", liga);

  /* contador de toques */
  const local = /^(localhost|127\.|\[)/.test(location.hostname);
  const feito = {};
  window.TOQUE = nome => {
    if (feito[nome]) return;                 // um por visita à página, para não contar toque repetido
    feito[nome] = true;
    if (local && !window.CONTAR_LOCAL) return;
    const f = document.createElement("iframe");
    f.src = "/toque/" + nome + "/"; f.title = ""; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;left:-9px;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(f);
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a) return;
    const nome = a.dataset.toque || (/^https:\/\/wa\.me\//.test(a.href) ? "whatsapp" : /surfmappers\.com/.test(a.href) ? "surfmappers" : /instagram\.com/.test(a.href) ? "instagram" : "");
    if (nome) TOQUE(nome);
  }, true);
})();
