// Webcam und Sprachchat: jeder Spieler ist direkt mit jedem anderen verbunden (WebRTC-Mesh).
// Es bietet immer nur der später Beigetretene an, daher können sich Angebote nie kreuzen.

// Jeder sendet sein Bild an jeden, darum teilen sich alle Verbindungen ein festes Budget.
const VIDEO_BUDGET = 2_500_000;
const VIDEO_MAX = 700_000;
const AUDIO_BITRATE = 32_000;

export class Mesh {
  constructor({ ice, signal, onTrack, onState }) {
    this.ice = ice;
    this.signal = signal;
    this.onTrack = onTrack;
    this.onState = onState;
    this.peers = new Map();
    this.tracks = { audio: null, video: null };
  }

  connect(id) {
    const peer = this.create(id, true);
    peer.senders.audio = peer.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender;
    peer.senders.video = peer.pc.addTransceiver('video', { direction: 'sendrecv' }).sender;
    this.run(peer, async () => {
      await this.applyTracks(peer);
      await this.offer(peer);
    });
  }

  create(id, initiator) {
    this.close(id);
    const pc = new RTCPeerConnection({ iceServers: this.ice, bundlePolicy: 'max-bundle' });
    const peer = { id, pc, initiator, senders: {}, queue: Promise.resolve(), restart: 0 };
    this.peers.set(id, peer);
    pc.onicecandidate = (e) => {
      if (e.candidate) this.signal(id, { candidate: e.candidate });
    };
    pc.ontrack = (e) => this.onTrack(id, e.track);
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      this.onState(id, state);
      clearTimeout(peer.restart);
      if (state === 'connected') this.limitAll();
      if (initiator && (state === 'failed' || state === 'disconnected')) {
        peer.restart = setTimeout(() => {
          this.run(peer, () => this.offer(peer, { iceRestart: true }));
        }, state === 'failed' ? 500 : 4000);
      }
    };
    return peer;
  }

  // Schritte pro Verbindung strikt nacheinander ausführen.
  run(peer, task) {
    peer.queue = peer.queue.then(() => {
      if (peer.pc.signalingState !== 'closed') return task();
    }).catch((err) => console.warn('WebRTC', peer.id, err));
  }

  async offer(peer, options) {
    await peer.pc.setLocalDescription(await peer.pc.createOffer(options));
    this.signal(peer.id, { sdp: peer.pc.localDescription });
  }

  receive(from, data) {
    if (!data) return;
    let peer = this.peers.get(from);
    if (!peer) {
      if (data.sdp?.type !== 'offer') return;
      peer = this.create(from, false);
    }
    this.run(peer, async () => {
      const { pc } = peer;
      if (data.candidate) {
        await pc.addIceCandidate(data.candidate);
      } else if (data.sdp) {
        await pc.setRemoteDescription(data.sdp);
        if (data.sdp.type !== 'offer') return;
        for (const t of pc.getTransceivers()) {
          t.direction = 'sendrecv';
          peer.senders[t.receiver.track.kind] = t.sender;
        }
        await this.applyTracks(peer);
        await pc.setLocalDescription(await pc.createAnswer());
        this.signal(from, { sdp: pc.localDescription });
      }
    });
  }

  applyTracks(peer) {
    return Promise.all(['audio', 'video'].map((kind) =>
      peer.senders[kind]?.replaceTrack(this.tracks[kind])));
  }

  setTrack(kind, track) {
    this.tracks[kind] = track;
    for (const peer of this.peers.values()) {
      this.run(peer, () => peer.senders[kind]?.replaceTrack(track));
    }
  }

  limitAll() {
    const count = this.peers.size;
    const video = Math.round(Math.min(VIDEO_MAX, VIDEO_BUDGET / Math.max(1, count)));
    for (const peer of this.peers.values()) this.run(peer, () => this.limit(peer, video, count > 6 ? 1.5 : 1));
  }

  async limit(peer, video, shrink) {
    for (const [kind, max] of [['audio', AUDIO_BITRATE], ['video', video]]) {
      const params = peer.senders[kind]?.getParameters();
      if (!params?.encodings?.length) continue;
      params.encodings[0].maxBitrate = max;
      if (kind === 'video') params.encodings[0].scaleResolutionDownBy = shrink;
      await peer.senders[kind].setParameters(params).catch(() => {});
    }
  }

  close(id) {
    const peer = this.peers.get(id);
    if (!peer) return;
    clearTimeout(peer.restart);
    peer.pc.onconnectionstatechange = null;
    peer.pc.close();
    this.peers.delete(id);
    this.limitAll();
  }
}
