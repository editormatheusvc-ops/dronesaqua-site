/* PT/EN/ES: cada página define window.TXT = {pt:{...}, en:{...}, es:{...}} antes deste arquivo.
   [data-t="chave"] troca o texto; [data-th="chave"] troca o HTML (só textos nossos); [data-ta="attr:chave"] troca um atributo. */
(function(){
  let L = new URLSearchParams(location.search).get("lang");
  try { L = L || localStorage.getItem("lang"); } catch (e) {}
  const nav = (navigator.language || "pt").toLowerCase();
  L = L || (nav.startsWith("pt") ? "pt" : nav.startsWith("es") ? "es" : "en");
  if (L !== "en" && L !== "es") L = "pt";
  try { localStorage.setItem("lang", L); } catch (e) {}
  const t = k => ((window.TXT || {})[L] || {})[k] ?? ((window.TXT || {}).pt || {})[k] ?? k;
  function aplica(){
    document.documentElement.lang = L === "pt" ? "pt-BR" : L;
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    document.querySelectorAll("[data-th]").forEach(e => e.innerHTML = t(e.dataset.th));
    document.querySelectorAll("[data-ta]").forEach(e => e.dataset.ta.split(";").forEach(p => { const [a, k] = p.split(":"); e.setAttribute(a, t(k)); }));
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === L));
    if (t("titulo") !== "titulo") document.title = t("titulo");
    document.dispatchEvent(new CustomEvent("idioma", { detail: L }));
  }
  window.IDIOMA = { get: () => L, t, aplica, set(l){ L = l; try { localStorage.setItem("lang", l); } catch (e) {} aplica(); } };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) IDIOMA.set(b.dataset.lang); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplica); else aplica();
})();
