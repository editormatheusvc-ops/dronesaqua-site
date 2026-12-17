/* PT/EN/ES: cada página define window.TXT = {pt:{...}, en:{...}, es:{...}} antes deste arquivo.
   [data-t="chave"] troca o texto; [data-th="chave"] troca o HTML (só textos nossos); [data-ta="attr:chave"] troca um atributo.
   Desde 17/12 cada idioma tem o seu endereço (/, /en/, /es/): <html data-fixo="es"> trava o idioma da página e os
   botões PT/EN/ES levam para a versão da mesma página no outro idioma (links rel=alternate hreflang).
   Nas páginas em português, quem tem o celular em inglês ou espanhol (ou já escolheu outro idioma) vai para a
   versão dele; robôs de busca não são redirecionados. */
(function(){
  const html = document.documentElement;
  const OK = ["pt", "en", "es"];
  const fixo = OK.includes(html.dataset.fixo) ? html.dataset.fixo : null;
  const pedido = new URLSearchParams(location.search).get("lang");
  let salvo = null;
  try { salvo = localStorage.getItem("lang"); } catch (e) {}
  const nav = (navigator.language || "pt").toLowerCase();
  const doCelular = nav.startsWith("pt") ? "pt" : nav.startsWith("es") ? "es" : "en";
  const alt = l => { const a = document.querySelector(`link[rel=alternate][hreflang="${l === "pt" ? "pt-BR" : l}"]`); return a ? new URL(a.href).pathname : null; };   // mesmo site (também no teste local)
  const robo = /bot|crawl|spider|slurp|yandex|baidu|facebookexternalhit|whatsapp|preview|lighthouse/i.test(navigator.userAgent);
  const destino = OK.includes(pedido) ? pedido : (OK.includes(salvo) ? salvo : doCelular);
  if (fixo === "pt" && destino !== "pt" && !robo) {
    const u = alt(destino);
    if (u) {
      window.IDIOMA = { get: () => "pt", t: k => k, aplica(){}, set(){} };   // a página nem chega a aparecer
      location.replace(u + location.hash); return;
    }
  }
  let L = fixo || destino;
  const t = k => ((window.TXT || {})[L] || {})[k] ?? ((window.TXT || {}).pt || {})[k] ?? k;
  function aplica(){
    html.lang = L === "pt" ? "pt-BR" : L;
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    document.querySelectorAll("[data-th]").forEach(e => e.innerHTML = t(e.dataset.th));
    document.querySelectorAll("[data-ta]").forEach(e => e.dataset.ta.split(";").forEach(p => { const [a, k] = p.split(":"); e.setAttribute(a, t(k)); }));
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === L));
    if (t("titulo") !== "titulo" && !fixo) document.title = t("titulo");
    document.dispatchEvent(new CustomEvent("idioma", { detail: L }));
  }
  window.IDIOMA = { get: () => L, t, aplica, set(l){
    try { localStorage.setItem("lang", l); } catch (e) {}
    const u = fixo && l !== L ? alt(l) : null;
    if (u) { location.href = u + location.hash; return; }
    L = l; aplica();
  } };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) IDIOMA.set(b.dataset.lang); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplica); else aplica();
})();
