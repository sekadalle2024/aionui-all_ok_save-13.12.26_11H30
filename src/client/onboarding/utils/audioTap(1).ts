// Registre partagé pour capturer l'audio E-learning (éléments <audio> + Web Audio API)
// sans jamais couper l'écoute utilisateur dans les haut-parleurs.

const registeredAudioElements = new Set<HTMLAudioElement>();
const connectedElements = new WeakSet<HTMLAudioElement>();
const mediaElementSourceCache = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();

type AudioElementListener = (el: HTMLAudioElement) => void;
const listeners = new Set<AudioElementListener>();

interface ExtendedHTMLAudioElement extends HTMLAudioElement {
  captureStream?: () => MediaStream;
  mozCaptureStream?: () => MediaStream;
}

export function registerSlideAudioElement(el: HTMLAudioElement | null): void {
  if (!el) return;
  registeredAudioElements.add(el);
  listeners.forEach((cb) => {
    try {
      cb(el);
    } catch {
      // Ignore listener errors
    }
  });
}

export function unregisterSlideAudioElement(el: HTMLAudioElement | null): void {
  if (!el) return;
  registeredAudioElements.delete(el);
}

export function getRegisteredAudioElements(): HTMLAudioElement[] {
  return Array.from(registeredAudioElements);
}

export function subscribeToAudioElements(cb: AudioElementListener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function connectAudioElementToDestination(
  el: HTMLAudioElement,
  audioCtx: AudioContext,
  destination: MediaStreamAudioDestinationNode
): void {
  if (connectedElements.has(el)) return;

  const ext = el as ExtendedHTMLAudioElement;
  try {
    const captureFn = ext.captureStream || ext.mozCaptureStream;
    if (typeof captureFn === 'function') {
      const stream = captureFn.call(el);
      if (stream && stream.getAudioTracks().length > 0) {
        const src = audioCtx.createMediaStreamSource(stream);
        src.connect(destination);
        connectedElements.add(el);
        return;
      }
    }
  } catch {
    // Fallback below via MediaElementAudioSourceNode
  }

  try {
    let source = mediaElementSourceCache.get(el);
    if (!source) {
      source = audioCtx.createMediaElementSource(el);
      mediaElementSourceCache.set(el, source);
      // Maintenir impérativement la sortie vers les haut-parleurs
      source.connect(audioCtx.destination);
    }
    source.connect(destination);
    connectedElements.add(el);
  } catch {
    // Ignore if already attached to a different AudioContext
  }
}
