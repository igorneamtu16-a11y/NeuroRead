/**
 * NeuroRead Audio Karaoke & Speech Synthesis Controller
 * Synchronizes real-time text tracking with native Web Speech API.
 */

export class AudioController {
  constructor(options = {}) {
    this.synth = window.speechSynthesis;
    this.rate = options.rate || 1.0;
    this.pitch = options.pitch || 1.0;
    this.selectedVoice = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.currentUtterance = null;
    this.voices = [];
    this.onStateChange = options.onStateChange || (() => {});
    this.onWordHighlight = options.onWordHighlight || (() => {});

    this.initVoices();
  }

  initVoices() {
    if (!this.synth) return;

    const populate = () => {
      this.voices = this.synth.getVoices();
      if (!this.selectedVoice && this.voices.length > 0) {
        // Prefer natural or high-quality English voice if available
        this.selectedVoice = this.voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium'))) || this.voices[0];
      }
      this.onStateChange({ type: 'voices-loaded', voices: this.voices, selected: this.selectedVoice });
    };

    populate();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = populate;
    }
  }

  setVoice(voiceIndex) {
    if (this.voices[voiceIndex]) {
      this.selectedVoice = this.voices[voiceIndex];
    }
  }

  setRate(val) {
    this.rate = parseFloat(val);
  }

  setPitch(val) {
    this.pitch = parseFloat(val);
  }

  speak(text, containerElement) {
    if (!this.synth) return;

    if (this.isPlaying) {
      this.stop();
    }

    if (!text || text.trim().length === 0) return;

    // Clean text for speech
    const cleanText = text.replace(/<[^>]*>/g, ' ');
    this.currentUtterance = new SpeechSynthesisUtterance(cleanText);
    if (this.selectedVoice) {
      this.currentUtterance.voice = this.selectedVoice;
    }
    this.currentUtterance.rate = this.rate;
    this.currentUtterance.pitch = this.pitch;

    // Map word positions to elements
    const wordElements = containerElement ? Array.from(containerElement.querySelectorAll('.bionic-word')) : [];

    this.currentUtterance.onboundary = (event) => {
      if (event.name === 'word') {
        const charIndex = event.charIndex;
        // Approximate which word index is being spoken based on character index
        const spokenSubstr = cleanText.substring(0, charIndex);
        const wordIndex = (spokenSubstr.match(/\S+/g) || []).length;

        // Clear previous word highlight
        wordElements.forEach(el => el.classList.remove('active-audio-word'));

        if (wordElements[wordIndex]) {
          const targetEl = wordElements[wordIndex];
          targetEl.classList.add('active-audio-word');
          
          // Auto-scroll target element into view smoothly if not visible
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          this.onWordHighlight(targetEl, wordIndex);
        }
      }
    };

    this.currentUtterance.onstart = () => {
      this.isPlaying = true;
      this.isPaused = false;
      this.onStateChange({ type: 'start' });
    };

    this.currentUtterance.onend = () => {
      this.clearHighlights(wordElements);
      this.isPlaying = false;
      this.isPaused = false;
      this.onStateChange({ type: 'end' });
    };

    this.currentUtterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      this.clearHighlights(wordElements);
      this.isPlaying = false;
      this.isPaused = false;
      this.onStateChange({ type: 'error', error: e });
    };

    this.synth.speak(this.currentUtterance);
  }

  pause() {
    if (this.synth && this.isPlaying && !this.isPaused) {
      this.synth.pause();
      this.isPaused = true;
      this.onStateChange({ type: 'pause' });
    }
  }

  resume() {
    if (this.synth && this.isPaused) {
      this.synth.resume();
      this.isPaused = false;
      this.onStateChange({ type: 'resume' });
    }
  }

  stop(containerElement) {
    if (this.synth) {
      this.synth.cancel();
      this.isPlaying = false;
      this.isPaused = false;
      if (containerElement) {
        this.clearHighlights(Array.from(containerElement.querySelectorAll('.bionic-word')));
      }
      this.onStateChange({ type: 'stop' });
    }
  }

  clearHighlights(elements) {
    elements.forEach(el => el.classList.remove('active-audio-word'));
  }
}
