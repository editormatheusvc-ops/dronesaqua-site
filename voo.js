/* "Drone na água" (17/12): lê /voos.json e mostra a faixa no topo (<div id="voo" class="voo" hidden>).
   Os voos são marcados com `python voo.py AAAA-MM-DD praia 7 10 --publicar` (site-trabalho\voo.py).
   Depois de lido, window.VOOS = [{dia, praia, de, ate}] (só de hoje em diante) e sai o evento "voos". */
(function(){
  const TX = {
    pt: { t: "Drone na água", hoje: "hoje", amanha: "amanhã", sem: ["domingo","segunda","terça","quarta","quinta","sexta","sábado"],
          l: "Vai surfar? Cai na água e me avisa: filmo sua onda.", b: "Vou estar lá", tb: "Também",
          z: (p, d, h) => `Oi! Vi no site que você vai filmar ${p} ${d} (${h}). Vou estar na água!` },
    en: { t: "Drone in the water", hoje: "today", amanha: "tomorrow", sem: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
          l: "Going surfing? Paddle out and let me know: I'll film your wave.", b: "I'll be there", tb: "Also",
          z: (p, d, h) => `Hi! I saw on your site you'll be filming at ${p} ${d} (${h}). I'll be in the water!` },
    es: { t: "Dron en el agua", hoje: "hoy", amanha: "mañana", sem: ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],
          l: "¿Vas a surfear? Entrá al agua y avisame: filmo tu ola.", b: "Voy a estar", tb: "También",
          z: (p, d, h) => `¡Hola! Vi en el sitio que vas a filmar en ${p} ${d} (${h}). ¡Voy a estar en el agua!` }
  };
  const NOME = { itauna: "Itaúna", barrinha: "Barrinha", vila: "Vila" };
  const PREP = { itauna: "em", barrinha: "na", vila: "na" };
  const WHATS = "393279672976";
  const z2 = n => String(n).padStart(2, "0");
  const agora = new Date(), HOJE = `${agora.getFullYear()}-${z2(agora.getMonth() + 1)}-${z2(agora.getDate())}`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  window.VOOS = [];
  const L = () => (window.IDIOMA ? IDIOMA.get() : "pt");
  function quando(dia){
    const x = TX[L()] || TX.pt, d = new Date(dia + "T12:00:00"), h = new Date(HOJE + "T12:00:00");
    const n = Math.round((d - h) / 864e5), dm = dia.slice(8, 10) + "/" + dia.slice(5, 7);
    return n === 0 ? x.hoje : n === 1 ? x.amanha : x.sem[d.getDay()] + " " + dm;
  }
  const hora = v => `${v.de}h–${v.ate}h`;
  function desenha(){
    const el = document.getElementById("voo");
    if (!el) return;
    if (!VOOS.length) { el.hidden = true; return; }
    const x = TX[L()] || TX.pt, v = VOOS[0], nome = NOME[v.praia] || v.praia;
    const lugar = L() === "pt" ? `${PREP[v.praia] || "em"} ${nome}` : nome;
    const outros = VOOS.slice(1, 3).map(o => `${quando(o.dia)} · ${esc(NOME[o.praia] || o.praia)} ${hora(o)}`).join(" · ");
    el.innerHTML = `<div class="w"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="10" width="6" height="4" rx="1.5"/><path d="M9 11 5 8m10 3 4-3M9 13l-4 3m10-3 4 3"/><circle cx="5" cy="8" r="2.2"/><circle cx="19" cy="8" r="2.2"/><circle cx="5" cy="16" r="2.2"/><circle cx="19" cy="16" r="2.2"/></svg>
      <div class="tx"><b>${esc(x.t)} ${esc(quando(v.dia))}</b><span>${esc(nome)} · ${hora(v)}</span><small>${esc(x.l)}${outros ? `<br>${esc(x.tb)}: ${outros}` : ""}</small></div>
      <a class="bt zap" target="_blank" rel="noopener" href="https://wa.me/${WHATS}?text=${encodeURIComponent(x.z(lugar, quando(v.dia), hora(v)))}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-zap"/></svg><span>${esc(x.b)}</span></a></div>`;
    el.hidden = false;
  }
  fetch("/voos.json?" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
    window.VOOS = ((j && j.voos) || []).filter(v => v.dia >= HOJE).sort((a, b) => (a.dia + a.de).localeCompare(b.dia + b.de));
    desenha();
    document.dispatchEvent(new CustomEvent("voos"));
  }).catch(() => {});
  document.addEventListener("idioma", desenha);
})();
