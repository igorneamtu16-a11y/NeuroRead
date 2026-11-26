/**
 * NeuroRead Main Application Controller (Grade 12 R&D & MoldSEF Grade 10 Spec)
 * Coordinates the Bionic Typography Engine, Web Speech Audio,
 * Grounded Cognitive Chunker (Vector Cosine), Dynamic Concept Graph,
 * and Real-Time Adaptive Gaze Sensing Engine.
 */

import { BionicEngine } from './bionic-engine.js';
import { AudioController } from './audio-controller.js';
import { CognitiveChunker } from './cognitive-chunker.js';
import { ConceptGraph } from './concept-graph.js';
import { GazeTracker } from './gaze-tracker.js';
import { SAMPLES } from './samples.js';

class NeuroReadApp {
  constructor() {
    this.bionicEngine = new BionicEngine({ fixationStrength: 0.45 });
    this.chunker = new CognitiveChunker();
    this.activeSampleKey = 'biology';
    this.currentRawText = SAMPLES.biology.rawText;
    this.currentDocumentTitle = SAMPLES.biology.title;
    this.rulerActive = false;
    this.rulerHeight = 65;
    this.currentLetterSpacingEm = 0.04;

    this.initDOM();
    this.initAudio();
    this.initGraph();
    this.initGazeTracker();
    this.initEventListeners();
    this.loadSample('biology');
  }

  initDOM() {
    // Containers
    this.sourceTextContainer = document.getElementById('source-text-view');
    this.chunksContainer = document.getElementById('chunks-container');
    this.docTitleEl = document.getElementById('doc-title');
    this.docDomainEl = document.getElementById('doc-domain');

    // Controls
    this.themeSelect = document.getElementById('theme-select');
    this.fontSelect = document.getElementById('font-select');
    this.fontSizeInput = document.getElementById('font-size-input');
    this.bionicToggle = document.getElementById('bionic-toggle');
    this.bionicStrengthInput = document.getElementById('bionic-strength-input');
    this.rulerToggle = document.getElementById('ruler-toggle');
    this.rulerHeightInput = document.getElementById('ruler-height-input');

    // Gaze Sensing Controls
    this.btnToggleGaze = document.getElementById('btn-toggle-gaze');
    this.gazeHudStatus = document.getElementById('gaze-hud-status');
    this.gazeDot = document.getElementById('gaze-reticle-dot');

    // Focus Ruler elements
    this.rulerOverlay = document.getElementById('focus-ruler-overlay');
    this.rulerTop = document.getElementById('ruler-top');
    this.rulerBottom = document.getElementById('ruler-bottom');
    this.rulerWindow = document.getElementById('ruler-window');

    // Metrics elements
    this.factPreservationBadge = document.getElementById('fact-preservation-badge');
    this.readabilityGainEl = document.getElementById('readability-gain-stat');
    this.chunkCountEl = document.getElementById('chunk-count-stat');

    // Audio elements
    this.btnPlay = document.getElementById('btn-audio-play');
    this.btnStop = document.getElementById('btn-audio-stop');
    this.audioRateSelect = document.getElementById('audio-rate-select');
    this.audioVoiceSelect = document.getElementById('audio-voice-select');
    this.audioStatusText = document.getElementById('audio-status-text');

    // Modals
    this.aiModal = document.getElementById('ai-transparency-modal');
    this.rubricModal = document.getElementById('rubric-modal');
    this.customTextModal = document.getElementById('custom-text-modal');
  }

  initAudio() {
    this.audio = new AudioController({
      rate: 1.0,
      onStateChange: (state) => {
        if (state.type === 'voices-loaded') {
          this.populateVoiceSelect(state.voices);
        } else if (state.type === 'start') {
          this.btnPlay.innerHTML = '<span class="icon">⏸</span> Pause';
          this.audioStatusText.textContent = 'Speaking...';
        } else if (state.type === 'pause') {
          this.btnPlay.innerHTML = '<span class="icon">▶</span> Resume';
          this.audioStatusText.textContent = 'Paused';
        } else if (state.type === 'resume') {
          this.btnPlay.innerHTML = '<span class="icon">⏸</span> Pause';
          this.audioStatusText.textContent = 'Speaking...';
        } else if (state.type === 'stop' || state.type === 'end') {
          this.btnPlay.innerHTML = '<span class="icon">▶</span> Read Aloud';
          this.audioStatusText.textContent = 'Ready';
        }
      }
    });
  }

  /**
   * Populates voices and correctly marks selectedVoice without the "last-en-voice" bug
   */
  populateVoiceSelect(voices) {
    if (!this.audioVoiceSelect) return;
    this.audioVoiceSelect.innerHTML = '';

    const selectedName = (this.audio && this.audio.selectedVoice) ? this.audio.selectedVoice.name : null;

    voices.forEach((voice, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `${voice.name} (${voice.lang})`;

      // Select active voice or default to first English voice
      if (selectedName) {
        if (voice.name === selectedName) option.selected = true;
      } else if (voice.lang && voice.lang.startsWith('en')) {
        if (!this.audioVoiceSelect.querySelector('option[selected]')) {
          option.selected = true;
        }
      } else if (index === 0) {
        option.selected = true;
      }
      this.audioVoiceSelect.appendChild(option);
    });
  }

  initGraph() {
    const canvas = document.getElementById('graph-canvas');
    if (canvas) {
      this.conceptGraph = new ConceptGraph(canvas, {
        onNodeClick: (node) => {
          this.highlightTermInDocument(node.label);
        }
      });
    }
  }

  /**
   * Initializes real webcam / simulated ocular gaze tracking (Project 14)
   */
  initGazeTracker() {
    this.gazeTracker = new GazeTracker({
      onFixationStall: (data) => {
        // Automatic Adaptive Intervention: Expand letter spacing to relieve visual crowding
        this.currentLetterSpacingEm = Math.min(0.09, this.currentLetterSpacingEm + 0.025);
        document.documentElement.style.setProperty('--letter-spacing', `${this.currentLetterSpacingEm}em`);

        // Automatically position Focus Ruler on the stalled gaze coordinate
        if (this.rulerOverlay && !this.rulerActive) {
          this.rulerActive = true;
          this.rulerOverlay.classList.add('active');
          if (this.rulerToggle) this.rulerToggle.checked = true;
        }

        this.updateRulerPosition(data.gazeY);

        if (this.gazeHudStatus) {
          this.gazeHudStatus.textContent = `⚡ Fixation Stall Detected (${data.dwellTime}ms) → Spacing Relaxed (+0.025em)`;
          this.gazeHudStatus.style.color = '#C05621';
          setTimeout(() => {
            if (this.gazeHudStatus) {
              this.gazeHudStatus.textContent = `👁 Gaze Active (${data.totalStalls} Stalls Adapted)`;
              this.gazeHudStatus.style.color = '#2563EB';
            }
          }, 3200);
        }
      },

      onRegression: (data) => {
        if (this.gazeHudStatus) {
          this.gazeHudStatus.textContent = `↩ Line Regression (${data.regressionCount}) → Tracking Guided`;
        }
      },

      onTelemetryUpdate: (telemetry) => {
        if (this.gazeDot && telemetry.isTracking) {
          this.gazeDot.style.top = `${telemetry.gazeY}px`;
          this.gazeDot.style.left = `${telemetry.gazeX}px`;
          this.gazeDot.classList.add('active');
        }
      }
    });
  }

  loadSample(key) {
    const sample = SAMPLES[key];
    if (!sample) return;

    this.activeSampleKey = key;
    this.currentRawText = sample.rawText;
    this.currentDocumentTitle = sample.title;

    if (this.docTitleEl) this.docTitleEl.textContent = sample.title;
    if (this.docDomainEl) this.docDomainEl.textContent = sample.domain;

    this.renderWorkspace();
  }

  renderWorkspace() {
    // 1. Process and render bionic typography on original text
    const formattedHTML = this.bionicEngine.processTextToSpans(this.currentRawText);
    this.sourceTextContainer.innerHTML = formattedHTML;

    // 2. Process cognitive chunks, dynamic terms, and real TF-IDF co-occurrence links
    const processed = this.chunker.process(this.currentRawText);

    // Update Real Mathematical Metrics (No Math.random())
    if (this.factPreservationBadge) {
      this.factPreservationBadge.textContent = `🛡️ ${processed.metrics.groundedRate}`;
    }
    if (this.readabilityGainEl) {
      this.readabilityGainEl.textContent = `-${processed.metrics.reductionPct}% Density`;
    }
    if (this.chunkCountEl) {
      this.chunkCountEl.textContent = `${processed.chunks.length} Units`;
    }

    // 3. Render Chunk Cards
    this.renderChunks(processed.chunks);

    // 4. Update Dynamic Concept Graph with real co-occurrence links
    if (this.conceptGraph) {
      this.conceptGraph.setData(processed.terms, processed.chunks, processed.links);
    }

    // 5. Attach bidirectional event listeners
    this.attachBidirectionalLinkListeners();
  }

  renderChunks(chunks) {
    this.chunksContainer.innerHTML = '';

    if (chunks.length === 0) {
      this.chunksContainer.innerHTML = '<p class="text-muted">No cognitive chunks generated.</p>';
      return;
    }

    chunks.forEach((chunk, index) => {
      const card = document.createElement('div');
      card.className = 'chunk-card';
      card.id = `chunk-card-${chunk.id}`;
      card.dataset.chunkId = chunk.id;
      card.dataset.sentenceIds = chunk.sentenceIds.join(',');

      const termsHTML = chunk.terms.map(t => 
        `<span class="term-chip" title="${t.definition}"><strong>${t.term}</strong></span>`
      ).join('');

      card.innerHTML = `
        <div class="chunk-header">
          <span class="chunk-badge">Cognitive Unit ${index + 1}</span>
          <span class="chunk-score" title="TF-IDF Cosine: ${chunk.cosineSimilarity}">✓ ${chunk.factPreservationScore}% Vector Aligned</span>
        </div>
        <div class="chunk-insight">${chunk.insight}</div>
        <div class="chunk-evidence">"${chunk.evidence}"</div>
        ${termsHTML ? `<div class="chunk-terms">${termsHTML}</div>` : ''}
      `;

      this.chunksContainer.appendChild(card);
    });
  }

  attachBidirectionalLinkListeners() {
    const cards = this.chunksContainer.querySelectorAll('.chunk-card');
    cards.forEach(card => {
      const sentenceIds = (card.dataset.sentenceIds || '').split(',').map(s => s.trim());

      const highlightSentences = (active) => {
        sentenceIds.forEach(id => {
          const sentenceSpan = this.sourceTextContainer.querySelector(`.sentence-span[data-sentence-id="${id}"]`);
          if (sentenceSpan) {
            if (active) {
              sentenceSpan.classList.add('active-grounded');
              sentenceSpan.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
              sentenceSpan.classList.remove('active-grounded');
            }
          }
        });
      };

      card.addEventListener('mouseenter', () => highlightSentences(true));
      card.addEventListener('mouseleave', () => highlightSentences(false));
      card.addEventListener('click', () => {
        cards.forEach(c => c.classList.remove('highlighted'));
        card.classList.add('highlighted');
        highlightSentences(true);
      });
    });

    const sentences = this.sourceTextContainer.querySelectorAll('.sentence-span');
    sentences.forEach(sentence => {
      const sentenceId = sentence.dataset.sentenceId;
      sentence.addEventListener('click', () => {
        sentences.forEach(s => s.classList.remove('active-grounded'));
        sentence.classList.add('active-grounded');

        const targetCard = Array.from(this.chunksContainer.querySelectorAll('.chunk-card')).find(card => {
          const ids = (card.dataset.sentenceIds || '').split(',');
          return ids.includes(sentenceId);
        });

        if (targetCard) {
          cards.forEach(c => c.classList.remove('highlighted'));
          targetCard.classList.add('highlighted');
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  highlightTermInDocument(termText) {
    if (!termText) return;
    const cleanTerm = termText.toLowerCase();
    const words = this.sourceTextContainer.querySelectorAll('.bionic-word');
    words.forEach(word => {
      if (word.textContent.toLowerCase().includes(cleanTerm)) {
        word.classList.add('active-audio-word');
        word.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => word.classList.remove('active-audio-word'), 2200);
      }
    });
  }

  updateRulerPosition(mouseY) {
    const halfH = this.rulerHeight / 2;
    const topH = Math.max(0, mouseY - halfH);
    const bottomTop = mouseY + halfH;
    const winH = window.innerHeight;

    if (this.rulerTop) this.rulerTop.style.height = `${topH}px`;
    if (this.rulerBottom) {
      this.rulerBottom.style.top = `${bottomTop}px`;
      this.rulerBottom.style.height = `${Math.max(0, winH - bottomTop)}px`;
    }
    if (this.rulerWindow) {
      this.rulerWindow.style.top = `${topH}px`;
      this.rulerWindow.style.height = `${this.rulerHeight}px`;
    }
  }

  initEventListeners() {
    // Sample Picker
    const sampleButtons = document.querySelectorAll('.sample-btn');
    sampleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        sampleButtons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        const key = btn.dataset.sample;
        this.loadSample(key);
      });
    });

    // Theme Switcher
    if (this.themeSelect) {
      this.themeSelect.addEventListener('change', (e) => {
        const theme = e.target.value;
        if (theme === 'parchment') {
          document.documentElement.removeAttribute('data-theme');
        } else {
          document.documentElement.setAttribute('data-theme', theme);
        }
      });
    }

    // Font Family Selector
    if (this.fontSelect) {
      this.fontSelect.addEventListener('change', (e) => {
        document.documentElement.style.setProperty('--font-family', e.target.value);
      });
    }

    // Font Size Slider
    if (this.fontSizeInput) {
      this.fontSizeInput.addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--font-size', `${e.target.value}px`);
      });
    }

    // Bionic Reading Toggle & Strength
    if (this.bionicToggle) {
      this.bionicToggle.addEventListener('change', (e) => {
        this.bionicEngine.setEnabled(e.target.checked);
        this.renderWorkspace();
      });
    }

    if (this.bionicStrengthInput) {
      this.bionicStrengthInput.addEventListener('input', (e) => {
        this.bionicEngine.setFixationStrength(parseFloat(e.target.value));
        this.renderWorkspace();
      });
    }

    // Reading Ruler Toggle & Mouse Tracking
    if (this.rulerToggle) {
      this.rulerToggle.addEventListener('change', (e) => {
        this.rulerActive = e.target.checked;
        this.rulerOverlay.classList.toggle('active', this.rulerActive);
      });
    }

    if (this.rulerHeightInput) {
      this.rulerHeightInput.addEventListener('input', (e) => {
        this.rulerHeight = parseInt(e.target.value, 10);
      });
    }

    window.addEventListener('mousemove', (e) => {
      if (!this.rulerActive) return;
      this.updateRulerPosition(e.clientY);
    });

    // Gaze Tracker Toggle
    if (this.btnToggleGaze) {
      this.btnToggleGaze.addEventListener('click', async () => {
        if (this.gazeTracker.isTracking) {
          this.gazeTracker.stopWebcam();
          this.btnToggleGaze.innerHTML = '<span>👁</span> Gaze Sensor';
          if (this.gazeHudStatus) this.gazeHudStatus.textContent = 'Gaze: Inactive';
          if (this.gazeDot) this.gazeDot.classList.remove('active');
        } else {
          const success = await this.gazeTracker.startWebcam();
          this.btnToggleGaze.innerHTML = '<span>⏹</span> Stop Gaze';
          if (this.gazeHudStatus) {
            this.gazeHudStatus.textContent = success ? '👁 Gaze Active (Webcam)' : '👁 Gaze Active (Simulated)';
          }
        }
      });
    }

    // Audio Play / Pause / Stop
    if (this.btnPlay) {
      this.btnPlay.addEventListener('click', () => {
        if (this.audio.isPlaying && !this.audio.isPaused) {
          this.audio.pause();
        } else if (this.audio.isPaused) {
          this.audio.resume();
        } else {
          this.audio.speak(this.currentRawText, this.sourceTextContainer);
        }
      });
    }

    if (this.btnStop) {
      this.btnStop.addEventListener('click', () => {
        this.audio.stop(this.sourceTextContainer);
      });
    }

    if (this.audioRateSelect) {
      this.audioRateSelect.addEventListener('change', (e) => {
        this.audio.setRate(e.target.value);
      });
    }

    if (this.audioVoiceSelect) {
      this.audioVoiceSelect.addEventListener('change', (e) => {
        this.audio.setVoice(parseInt(e.target.value, 10));
      });
    }

    // Modal Triggers
    const btnOpenAI = document.getElementById('btn-open-ai-modal');
    if (btnOpenAI && this.aiModal) {
      btnOpenAI.addEventListener('click', () => this.aiModal.classList.add('open'));
    }

    const btnOpenRubric = document.getElementById('btn-open-rubric-modal');
    if (btnOpenRubric && this.rubricModal) {
      btnOpenRubric.addEventListener('click', () => this.rubricModal.classList.add('open'));
    }

    const btnOpenCustomText = document.getElementById('btn-open-custom-text-modal');
    if (btnOpenCustomText && this.customTextModal) {
      btnOpenCustomText.addEventListener('click', () => this.customTextModal.classList.add('open'));
    }

    // Close Modals
    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
      });
    });

    // Custom Text Submission: Fully Dynamic (Chemistry, Law, Economics, etc.)
    const btnApplyCustom = document.getElementById('btn-apply-custom-text');
    const customTextarea = document.getElementById('custom-textarea');
    const customTitleInput = document.getElementById('custom-title-input');

    if (btnApplyCustom && customTextarea) {
      btnApplyCustom.addEventListener('click', () => {
        const text = customTextarea.value.trim();
        if (text) {
          this.currentRawText = text;
          this.currentDocumentTitle = customTitleInput.value.trim() || 'Custom Document';
          if (this.docTitleEl) this.docTitleEl.textContent = this.currentDocumentTitle;
          if (this.docDomainEl) this.docDomainEl.textContent = 'User Dynamic Input';
          this.renderWorkspace();
          this.customTextModal.classList.remove('open');
        }
      });
    }

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.btnPlay.click();
      } else if (e.key === 'r' || e.key === 'R') {
        if (this.rulerToggle) {
          this.rulerToggle.checked = !this.rulerToggle.checked;
          this.rulerToggle.dispatchEvent(new Event('change'));
        }
      } else if (e.key === 'b' || e.key === 'B') {
        if (this.bionicToggle) {
          this.bionicToggle.checked = !this.bionicToggle.checked;
          this.bionicToggle.dispatchEvent(new Event('change'));
        }
      } else if (e.key === 'g' || e.key === 'G') {
        if (this.btnToggleGaze) this.btnToggleGaze.click();
      } else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
        this.audio.stop(this.sourceTextContainer);
      }
    });
  }
}

// Instantiate safely on DOM load or if already loaded
function startApp() {
  if (!window.app) {
    window.app = new NeuroReadApp();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}
