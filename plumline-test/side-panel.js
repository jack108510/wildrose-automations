/* Side panel — full-height docked assistant with a launcher pill.
   Usage: <script src="side-panel.js" data-title="Assistant" data-side="right"></script> */
(function () {
  const s = document.currentScript, d = s ? s.dataset : {};
  const cfg = {
    api: d.apiBase || "https://wildrose-widget.wildeautomations.com",
    businessId: d.businessId || "",
    context: d.context || "",
    title: d.title || "Assistant",
    width: parseInt(d.width || "420", 10),
    heading: d.heading || "How can I help?",
    placeholder: d.placeholder || "Message",
    pill: d.pill || "Ask for help",
    push: d.push !== "false",
    side: d.side === "left" ? "left" : "right",
    suggestions: (d.suggestions || "What can you help with?|Where do I start?").split("|"),
  };
  const L = cfg.side === "left", edge = L ? "left" : "right", out = L ? "-" : "";
  const css = `
.sp,.sp *{box-sizing:border-box}
.sp{--w:${cfg.width}px;--ink:#0d0d0d;--sub:#6e6e80;--soft:#f4f4f4;--line:#e5e5e5;font-family:"Söhne",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.sp button{font:inherit}
.sp-pill{color:var(--ink);position:fixed;${edge}:20px;bottom:22px;z-index:2147482990;height:48px;padding:0 20px 0 16px;border:1px solid var(--line);border-radius:999px;background:#fff;display:flex;align-items:center;gap:9px;font-weight:600;font-size:14.5px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.10),0 1px 3px rgba(0,0,0,.06);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,opacity .2s}
.sp-pill:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.14),0 2px 6px rgba(0,0,0,.06)}
.sp-pill:active{transform:scale(.97)}
.sp-pill:focus-visible,.sp button:focus-visible{outline:2px solid #0d0d0d;outline-offset:2px}
.sp.open .sp-pill{opacity:0;pointer-events:none;transform:translateY(8px) scale(.96)}
.sp-panel{position:fixed;top:0;${edge}:0;bottom:0;width:var(--w);max-width:100vw;z-index:2147483000;background:#fff;border-${L ? "right" : "left"}:1px solid var(--line);display:grid;grid-template-rows:auto 1fr auto;transform:translateX(${L ? "-" : ""}102%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s .3s}
.sp.open .sp-panel{transform:none;visibility:visible;box-shadow:${out}16px 0 48px rgba(0,0,0,.08);transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s}
.sp-head{display:flex;align-items:center;gap:8px;padding:10px 12px 10px 18px;height:56px}
.sp-head h3{margin:0;font-size:16px;font-weight:600;letter-spacing:-.005em}
.sp-icon{width:36px;height:36px;border:0;background:none;border-radius:10px;display:grid;place-items:center;cursor:pointer;color:var(--sub);transition:background .15s,color .15s}
.sp-icon:hover{background:var(--soft);color:var(--ink)}
.sp-head .sp-icon:first-of-type{margin-left:auto}
.sp-log{overflow-y:auto;padding:8px 20px 20px;display:flex;flex-direction:column;gap:22px;scrollbar-width:thin;scrollbar-color:#d4d4d4 transparent}
.sp-empty{margin:auto;text-align:center;padding:0 6px 40px;animation:spFade .5s ease both}
.sp-empty h2{margin:0 0 22px;font-size:26px;font-weight:600;letter-spacing:-.02em;line-height:1.2}
.sp-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.sp-chips button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:9px 15px;font-size:14px;cursor:pointer;color:#404040;transition:background .15s,border-color .15s;animation:spUp .4s cubic-bezier(.2,.8,.2,1) both}
.sp-chips button:hover{background:var(--soft);border-color:#d4d4d4}
.sp-m{font-size:15.5px;line-height:1.65;white-space:pre-wrap;word-wrap:break-word;animation:spUp .3s cubic-bezier(.2,.8,.2,1) both}
.sp-m.user{align-self:flex-end;max-width:82%;background:var(--soft);padding:10px 18px;border-radius:22px}
.sp-m.bot{display:flex;gap:12px;align-items:flex-start}
.sp-m.bot:before{content:"";flex:none;width:26px;height:26px;margin-top:1px;border-radius:50%;border:1px solid var(--line);background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230d0d0d' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z'/%3E%3C/svg%3E") center/14px no-repeat}
.sp-m.bot .t{flex:1;min-width:0}
.sp-dot{width:12px;height:12px;border-radius:50%;background:var(--ink);margin:7px 0 0 2px;animation:spBreath 1.1s ease-in-out infinite}
@keyframes spBreath{0%,100%{transform:scale(.7);opacity:.5}50%{transform:scale(1);opacity:1}}
@keyframes spUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes spFade{from{opacity:0}to{opacity:1}}
.sp-foot{padding:6px 16px 14px}
.sp-box{display:flex;align-items:flex-end;gap:8px;background:#fff;border:1px solid #d9d9d9;border-radius:26px;padding:7px 7px 7px 18px;box-shadow:0 2px 10px rgba(0,0,0,.05);transition:border-color .15s,box-shadow .15s}
.sp-box:focus-within{border-color:#b4b4b4;box-shadow:0 4px 18px rgba(0,0,0,.08)}
.sp-in{flex:1;min-width:0;border:0;outline:0;resize:none;background:none;font:inherit;font-size:15.5px;line-height:1.5;padding:7px 0;max-height:140px;color:var(--ink)}
.sp-in::placeholder{color:#8e8ea0}
.sp-send{width:36px;height:36px;flex:none;border:0;border-radius:50%;background:#0d0d0d;color:#fff;display:grid;place-items:center;cursor:pointer;transition:opacity .15s,transform .15s}
.sp-send:disabled{opacity:.18;cursor:default}
.sp-send:not(:disabled):hover{transform:scale(1.06)}
.sp-note{text-align:center;font-size:12px;color:var(--sub);margin-top:8px}
body.sp-push{transition:margin-${edge} .3s cubic-bezier(.2,.8,.2,1)}
body.sp-push.sp-open{margin-${edge}:${cfg.width}px}
@media(max-width:760px){.sp-panel{width:100vw}body.sp-push.sp-open{margin-${edge}:0}}
@media(prefers-reduced-motion:reduce){.sp *,.sp-panel,body.sp-push{transition:none!important;animation:none!important}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const chat = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  const root = document.createElement("div"); root.className = "sp";
  root.innerHTML = `
  <button class="sp-pill" type="button" aria-label="Open ${cfg.title}" aria-expanded="false">${chat}${cfg.pill}</button>
  <aside class="sp-panel" role="complementary" aria-label="${cfg.title}" aria-hidden="true">
    <div class="sp-head"><h3>${cfg.title}</h3>
      <button class="sp-icon sp-new" type="button" aria-label="New chat" title="New chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>
      <button class="sp-icon sp-x" type="button" aria-label="Close" title="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
    <div class="sp-log" aria-live="polite"></div>
    <div class="sp-foot"><form class="sp-box"><textarea class="sp-in" rows="1" placeholder="${cfg.placeholder}" aria-label="Message"></textarea><button class="sp-send" aria-label="Send message" disabled><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form><div class="sp-note">AI can make mistakes. Check important info.</div></div>
  </aside>`;
  document.body.appendChild(root);
  if (cfg.push) document.body.classList.add("sp-push");

  const $ = q => root.querySelector(q);
  const pill = $(".sp-pill"), panel = $(".sp-panel"), log = $(".sp-log"), input = $(".sp-in"), send = $(".sp-send");
  function setOpen(o) {
    root.classList.toggle("open", o); document.body.classList.toggle("sp-open", o);
    panel.setAttribute("aria-hidden", String(!o)); pill.setAttribute("aria-expanded", String(o));
    try { sessionStorage.setItem("sp-open", o ? "1" : "0"); } catch (e) {}
    if (o) setTimeout(() => input.focus(), 320); else pill.focus({ preventScroll: true });
  }
  pill.onclick = () => setOpen(true);
  $(".sp-x").onclick = () => setOpen(false);
  addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("open")) setOpen(false); });

  let chatId = null, busy = false;
  function empty() {
    log.innerHTML = "";
    const e = document.createElement("div"); e.className = "sp-empty";
    e.innerHTML = `<h2>${cfg.heading}</h2><div class="sp-chips"></div>`;
    cfg.suggestions.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.style.animationDelay = (0.2 + i * 0.08) + "s"; b.onclick = () => submit(t); e.lastChild.appendChild(b); });
    log.appendChild(e);
  }
  function add(role, text) {
    const e = log.querySelector(".sp-empty"); if (e) e.remove();
    const m = document.createElement("div"); m.className = "sp-m " + role;
    if (role === "bot") { m.innerHTML = '<div class="t"></div>'; m.firstChild.textContent = text || ""; } else m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  $(".sp-new").onclick = () => { chatId = null; busy = false; empty(); input.focus(); };

  async function api(path, body) {
    const r = await fetch(cfg.api + path, { method: "POST", headers: { "Content-Type": "application/json", "bypass-tunnel-reminder": "1" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Request failed");
    return j;
  }
  function reveal(el, text) {
    el.innerHTML = ""; el.textContent = "";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = text; return Promise.resolve(); }
    const w = text.split(/(\s+)/); let i = 0;
    return new Promise(res => { (function step() { el.textContent += w[i++] || ""; log.scrollTop = log.scrollHeight; i < w.length ? setTimeout(step, 18) : res(); })(); });
  }
  async function submit(text) {
    text = (text || "").trim(); if (!text || busy) return;
    busy = true; add("user", text);
    const bot = add("bot", ""), t = bot.querySelector(".t"); t.innerHTML = '<div class="sp-dot"></div>';
    try {
      if (!chatId) chatId = (await api("/api/chat/start", { page: location.href, businessId: cfg.businessId || undefined, businessName: d.businessName || document.title, website: location.origin + "/", previewMode: cfg.context ? true : undefined, businessContext: cfg.context || undefined })).chatId;
      const j = await api("/api/chat/message", { chatId, content: text, businessId: cfg.businessId || undefined, businessName: document.title });
      await reveal(t, j.reply || "I can help with that.");
    } catch (e) { t.textContent = "Sorry, I couldn't connect just now. Please try again in a moment."; console.error("[side-panel]", e); }
    busy = false; log.scrollTop = log.scrollHeight;
  }
  function sync() { send.disabled = !input.value.trim() || busy; input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 140) + "px"; }
  input.addEventListener("input", sync);
  input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $(".sp-box").requestSubmit(); } });
  $(".sp-box").onsubmit = e => { e.preventDefault(); const t = input.value; input.value = ""; sync(); submit(t); };
  empty();
  try { if (sessionStorage.getItem("sp-open") === "1") setOpen(true); } catch (e) {}
  window.SidePanel = { open: () => setOpen(true), close: () => setOpen(false) };
})();
