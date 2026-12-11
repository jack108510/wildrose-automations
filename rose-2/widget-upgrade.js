import './motion-orb.js';

// Rose 2.0 geometry and controls, mounted over the existing website runtime.
// Its chat, account, scan, publication and provider routes remain owned there.
export function mountRose2({ root, setView, getClient, getMuted, setMuted }) {
  const $ = selector => root.querySelector(selector);
  const panel = $('.wr-panel');
  const stage = $('.wr-orb');
  const start = $('.wr-start-voice'), end = $('.wr-end-voice');
  const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const phone = icon('<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9.1 10.9a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>');
  const button = (name, label, content) => {
    const node = document.createElement('button'); node.type = 'button'; node.className = name;
    node.setAttribute('aria-label', label); node.title = label; node.innerHTML = content; return node;
  };
  const dock = document.createElement('div'); dock.className = 'r2-dock';
  const mute = button('r2-mute', 'Mute microphone', icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 10v1a6 6 0 0 0 12 0v-1m-6 7v4m-3 0h6"/><path class="r2-slash" d="m3 3 18 18"/>'));
  const chat = button('r2-chat', 'Open text chat', icon('<path d="M20 16a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/><path d="M8 9h8m-8 4h5"/>'));
  start.innerHTML = phone; start.setAttribute('aria-label', 'Call Rose'); start.title = 'Call Rose';
  end.innerHTML = icon('<path d="M3 16v-3a18 18 0 0 1 18 0v3h-4v-3a15 15 0 0 0-10 0v3Z"/>'); end.setAttribute('aria-label', 'Hang up'); end.title = 'Hang up';
  dock.append(mute, start, end, chat); $('.wr-voice').append(dock);
  const back = button('r2-back', 'Back to voice', icon('<path d="m14 6-6 6 6 6"/>'));
  const call = button('r2-call', 'Call Rose', phone);
  $('.wr-top').prepend(back); $('.wr-top').append(call);
  const message = document.createElement('p'); message.className = 'r2-message'; message.setAttribute('role', 'status'); panel.append(message);
  const say = text => { message.textContent = text; message.hidden = !text; };
  function syncMute() {
    mute.setAttribute('aria-pressed', String(getMuted())); mute.title = getMuted() ? 'Unmute microphone' : 'Mute microphone'; mute.setAttribute('aria-label', mute.title);
  }
  mute.onclick = async () => {
    mute.disabled = true;
    try { const next = !getMuted(); const client = getClient(); if (client && !client.ended) await client.setMuted(next); setMuted(next); syncMute(); say(client && !client.ended ? '' : next ? 'Your next call will start muted.' : 'Your next call will start unmuted.'); }
    catch { say('The microphone could not be changed. Please end the call and try again.'); }
    finally { mute.disabled = false; }
  };
  chat.onclick = () => { if (getClient() && !getClient().ended) end.click(); setView('chat'); $('.wr-input').focus(); };
  back.onclick = () => setView('voice'); call.onclick = () => { setView('voice'); start.click(); };
  start.addEventListener('click', () => { say(''); mute.disabled = true; });
  const orb = new window.RoseMotionOrb(stage, { state: 'idle', colorMode: 'multicolor', palette: ['#ff5722', '#ffb066', '#d76c3c'] });
  const launcher = $('.wr-fab');
  const launcherStage = document.createElement('span');
  launcherStage.className = 'r2-launcher-orb';
  launcherStage.setAttribute('aria-hidden', 'true');
  launcher.replaceChildren(launcherStage);
  launcher.title = 'Open Rose';
  const launcherOrb = root.classList.contains('inline') ? null : new window.RoseMotionOrb(launcherStage, { state: 'idle', colorMode: 'multicolor', palette: ['#ff5722', '#ffb066', '#d76c3c'] });
  let lastColor;
  const syncTheme = () => {
    const color = root.style.getPropertyValue('--accent').trim();
    if (/^#[0-9a-f]{6}$/i.test(color) && color !== lastColor) { lastColor = color; orb.setColor(color).setColorMode('single'); launcherOrb?.setColor(color).setColorMode('single'); }
  };
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(root, { attributes: true, attributeFilter: ['style'] });
  syncTheme();
  let lastState;
  function sync() {
    launcher.setAttribute('aria-expanded', String(panel.classList.contains('open')));
    const chatMode = $('.wr-view[data-view="chat"]').classList.contains('active');
    root.classList.toggle('r2-chat-mode', chatMode);
    const status = $('.wr-status').textContent;
    root.classList.toggle('r2-error', /unavailable|failed/i.test(status));
    const state = /speaking/i.test(status) ? 'speaking' : /listening/i.test(status) ? 'listening' : /thinking|connecting/i.test(status) ? 'thinking' : 'idle';
    if (state !== lastState) { orb.setState(state); lastState = state; }
    if (!start.disabled) mute.disabled = false;
  }
  const observer = new MutationObserver(sync);
  observer.observe(panel, { attributes: true, attributeFilter: ['class'] });
  observer.observe($('.wr-status'), { childList: true, subtree: true, characterData: true });
  observer.observe($('.wr-view[data-view="chat"]'), { attributes: true, attributeFilter: ['class'] });
  observer.observe(start, { attributes: true, attributeFilter: ['disabled'] });
  root.id = 'rose2-widget'; root.classList.add('rose2'); root.dataset.roseVersion = '2.0'; syncMute(); sync(); say('');
  addEventListener('pagehide', () => { observer.disconnect(); themeObserver.disconnect(); orb.destroy(); launcherOrb?.destroy(); getClient()?.stopCall(); }, { once: true });
}
