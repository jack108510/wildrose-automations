import { Conversation } from '@elevenlabs/client';

// Existing widget event contract, now backed by Rose's private ElevenLabs socket.
export class RoseV3VoiceClient {
  constructor(_unused, apiBase = '') { this.apiBase = String(apiBase || '').replace(/\/+$/, ''); this.listeners = new Map(); this.ended = false; this.sequence = 0; }
  on(name, listener) { if (!this.listeners.has(name)) this.listeners.set(name, []); this.listeners.get(name).push(listener); return this; }
  emit(name, value) { for (const listener of this.listeners.get(name) || []) listener(value); }
  async startCall({ accessToken, callId, transport, muted = false }) {
    if (transport !== 'elevenlabs-rose' || !callId || !String(accessToken).startsWith('/api/voice/socket?ticket=')) throw new Error('Reopen Rose to load the current voice connection.');
    const url = new URL(accessToken, this.apiBase || location.origin); url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    window.addEventListener('pagehide', this.pagehide = () => this.stopCall(), { once: true });
    try {
      const session = await Conversation.startSession({ signedUrl: url.href, connectionType: 'websocket', roseStartMuted: muted,
        onConnect: () => { if (!this.ended) this.emit('call_started'); },
        onDisconnect: () => this.finish(),
        onError: () => { if (!this.ended) this.emit('error', new Error('Rose could not connect. Check microphone access and try again.')); this.finish(); },
        onModeChange: ({ mode }) => { if (!this.ended) this.emit(mode === 'speaking' ? 'agent_start_talking' : 'agent_stop_talking'); },
        onMessage: message => {
          if (this.ended || !message.message) return;
          const role = message.source === 'user' || message.role === 'user' ? 'user' : 'agent';
          this.emit('update', [{ id: 'eleven-' + ++this.sequence, role, content: message.message, is_final: true }]);
        },
      });
      this.session = session;
      if (this.ended) { await session.endSession(); return; }
      this.audioTimer = setInterval(() => { if (!this.ended) this.emit('audio', new Float32Array([session.getOutputVolume() * 0.05])); }, 50);
    } catch (error) { this.finish(); throw error; }
  }
  async setMuted(value) {
    if (!this.session || this.ended) throw new Error('The call is not connected.');
    // Pinned SDK 1.38.0 input controller returns a promise; wait for actual mute.
    await this.session.input.setMuted(value);
  }
  finish() { if (this.ended) return; this.ended = true; clearInterval(this.audioTimer); window.removeEventListener('pagehide', this.pagehide); this.emit('call_ended'); }
  stopCall() { const session = this.session; this.finish(); void session?.endSession().catch(() => {}); }
}
