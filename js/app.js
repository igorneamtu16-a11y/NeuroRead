/**
 * NeuroRead Main Application Controller (Grade 12 R&D & MoldSEF Spec)
 * Coordinates Bionic Typography, Web Speech Audio, Un-clamped TF-IDF Grounded Chunking,
 * Dynamic Concept Graph, 5-Point Calibrated Eye-ROI Gaze Tracking, and WPM Reading Trial Logger.
 */

import { BionicEngine } from './bionic-engine.js';
import { AudioController } from './audio-controller.js';
import { CognitiveChunker } from './cognitive-chunker.js';
import { ConceptGraph } from './concept-graph.js';
import { GazeTracker } from './gaze-tracker.js';
import { SAMPLES } from './samples.js';

const QUIZ_BANK = {
  biology: [
    { q: 'Which enzyme synthesizes ATP during chemiosmosis?', options: ['ATP synthase', 'Amylase', 'Polymerase'], answer: 0 },
    { q: 'Where are electrons transferred from NADH and FADH2?', options: ['Outer cell wall', 'Inner mitochondrial membrane', 'Golgi apparatus'], answer: 1 }
  ],
  physics: [
    { q: 'What collapses an indeterminate quantum wave function in the double-slit test?', options: ['Thermal insulation', 'Detector measurement', 'Gravitational lensing'], answer: 1 },
    { q: 'Without observation, single quantum particles exhibit:', options: ['Wave interference fringes', 'Static rigidity', 'Zero momentum'], answer: 0 }
  ],
  history: [
    { q: 'Where did mechanized Industrial Revolution transitions begin in the late 18th century?', options: ['Great Britain', 'Australia', 'Brazil'], answer: 0 },
    { q: 'Which innovation catalyzed textile & industrial productivity surges?', options: ['Watt steam engine', 'Hydraulic turbine 1950', 'Silicon microprocessor'], answer: 0 }
  ],
  legal: [
    { q: 'To what maximum limit is aggregate liability capped under the agreement?', options: ['Unlimited punitive damages', 'Fees paid in prior 12 months', 'Fixed $10,000 fee'], answer: 1 },
    { q: 'Who is protected against third-party IP infringement claims?', options: ['Client & its officers', 'Unrelated third parties', 'Only subcontractors'], answer: 0 }
  ]
};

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

    // WPM Timer & User Trial State
    this.wpmRunning = false;
    this.wpmStartTime = 0;
    this.wpmTimerInterval = null;
    this.userTrials = [];

    // 5-Point Calibration Targets (normalized viewport percentages)
    this.calPoints = [
      { top: '12%', left: '10%', nx: 0.10, ny: 0.12 },
      { top: '12%', left: '90%', nx: 0.90, ny: 0.12 },
      { top: '50%', left: '50%', nx: 0.50, ny: 0.50 },
      { top: '86%', left: '10%', nx: 0.10, ny: 0.86 },
      { top: '86%', left: '90%', nx: 0.90, ny: 0.86 }
    ];
    this.calStep = 0;

    this.initDOM();
    this.initAudio();
    this.initGraph();
    this.initGazeTracker();
    this.initEventListeners();
    this.loadSample('biology');
    this.loadBenchmarkSummaryIntoModal();
  }

  initDOM() {
    this.sourceTextContainer = document.getElementById('source-text-view');
    this.chunksContainer = document.getElementById('chunks-container');
    this.docTitleEl = document.getElementById('doc-title');
    this.docDomainEl = document.getElementById('doc-domain');

    this.themeSelect = document.getElementById('theme-select');
    this.fontSelect = document.getElementById('font-select');
    this.fontSizeInput = document.getElementById('font-size-input');
    this.bionicToggle = document.getElementById('bionic-toggle');
    this.bionicStrengthInput = document.getElementById('bionic-strength-input');
    this.rulerToggle = document.getElementById('ruler-toggle');
    this.rulerHeightInput = document.getElementById('ruler-height-input');

    // Gaze & Calibration
    this.btnToggleGaze = document.getElementById('btn-toggle-gaze');
    this.btnCalibrateGaze = document.getElementById('btn-calibrate-gaze');
    this.gazeHudStatus = document.getElementById('gaze-hud-status');
    this.gazeDot = document.getElementById('gaze-reticle-dot');
    this.calOverlay = document.getElementById('gaze-calibration-overlay');
    this.calTargetDot = document.getElementById('cal-target-dot');
    this.calStepLabel = document.getElementById('cal-step-label');
    this.btnCancelCal = document.getElementById('btn-cancel-calibration');

    // Focus Ruler
    this.rulerOverlay = document.getElementById('focus-ruler-overlay');
    this.rulerTop = document.getElementById('ruler-top');
    this.rulerBottom = document.getElementById('ruler-bottom');
    this.rulerWindow = document.getElementById('ruler-window');

    // Metrics
    this.factPreservationBadge = document.getElementById('fact-preservation-badge');
    this.readabilityGainEl = document.getElementById('readability-gain-stat');
    this.chunkCountEl = document.getElementById('chunk-count-stat');

    // WPM Timer & Quiz
    this.btnWpmTimer = document.getElementById('btn-wpm-timer');
    this.wpmLivePill = document.getElementById('wpm-live-pill');
    this.wpmQuizModal = document.getElementById('wpm-quiz-modal');
    this.wpmResultBanner = document.getElementById('wpm-result-banner');
    this.wpmQuizQuestions = document.getElementById('wpm-quiz-questions');
    this.wpmTrialCountEl = document.getElementById('wpm-trial-count');
    this.btnSubmitWpmQuiz = document.getElementById('btn-submit-wpm-quiz');
    this.btnExportWpmCsv = document.getElementById('btn-export-wpm-csv');

    // Audio
    this.btnPlay = document.getElementById('btn-audio-play');
    this.btnStop = document.getElementById('btn-audio-stop');
    this.audioRateSelect = document.getElementById('audio-rate-select');
    this.audioVoiceSelect = document.getElementById('audio-voice-select');
    this.audioStatusText = document.getElementById('audio-status-text');

    // Modals
    this.aiModal = document.getElementById('ai-transparency-modal');
    this.methodologyModal = document.getElementById('methodology-modal');
    this.customTextModal = document.getElementById('custom-text-modal');
  }

  async loadBenchmarkSummaryIntoModal() {
    try {
      const resp = await fetch('./benchmarks/benchmark_summary.json');
      if (!resp.ok) return;
      const data = await resp.json();
      const box = document.getElementById('benchmark-modal-summary');
      if (box && data.summary_metrics) {
        const m = data.summary_metrics;
        const firstCard = box.firstElementChild;
        if (firstCard) {
          firstCard.innerHTML = `
            <strong>1. Automated N=${m.total_trials} Academic Passage Benchmark (Measured Live by ES6 Script):</strong><br>
            • Baseline Raw Flesch: <strong>${m.baseline_flesch_reading_ease}</strong> &rarr; NeuroRead Clause-Condensed: <strong>${m.neuroread_flesch_reading_ease}</strong> (<strong>${m.mean_flesch_improvement}</strong>, paired <em>t</em> = ${m.paired_t_stat}, ${m.p_value})<br>
            • Clause Word-Load Reduction: <strong>${m.clause_length_reduction_pct}</strong> • Vector Cosine Alignment: <strong>${m.mean_vector_cosine_grounding}</strong> • Jaccard Overlap: <strong>${m.mean_jaccard_lexical_overlap}</strong><br>
            • Hallucination Drift Rate: <strong>${m.fact_hallucination_drift_rate}%</strong> • Mean CPU NLP Latency: <strong>${m.mean_nlp_latency_ms} ms</strong>
          `;
        }
      }
    } catch (e) { /* Offline direct file:// fallback */ }
  }

  initAudio() {
    this.audio = new AudioController({
      rate: 1.0,
      onStateChange: (state) => {
        if (state.type === 'voices-loaded') this.populateVoiceSelect(state.voices);
        else if (state.type === 'start') { this.btnPlay.innerHTML = '<span class="icon">⏸</span> Pause'; this.audioStatusText.textContent = 'Speaking...'; }
        else if (state.type === 'pause') { this.btnPlay.innerHTML = '<span class="icon">▶</span> Resume'; this.audioStatusText.textContent = 'Paused'; }
        else if (state.type === 'resume') { this.btnPlay.innerHTML = '<span class="icon">⏸</span> Pause'; this.audioStatusText.textContent = 'Speaking...'; }
        else if (state.type === 'stop' || state.type === 'end') { this.btnPlay.innerHTML = '<span class="icon">▶</span> Read Aloud'; this.audioStatusText.textContent = 'Ready'; }
      }
    });
  }

  populateVoiceSelect(voices) {
    if (!this.audioVoiceSelect) return;
    this.audioVoiceSelect.innerHTML = '';
    const selectedName = (this.audio && this.audio.selectedVoice) ? this.audio.selectedVoice.name : null;

    voices.forEach((voice, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = `${voice.name} (${voice.lang})`;
      if (selectedName && voice.name === selectedName) option.selected = true;
      else if (!selectedName && voice.lang && voice.lang.startsWith('en') && !this.audioVoiceSelect.querySelector('option[selected]')) option.selected = true;
      else if (index === 0 && !selectedName) option.selected = true;
      this.audioVoiceSelect.appendChild(option);
    });
  }

  initGraph() {
    const canvas = document.getElementById('graph-canvas');
    if (canvas) {
      this.conceptGraph = new ConceptGraph(canvas, {
        onNodeClick: (node) => this.highlightTermInDocument(node.label)
      });
    }
  }

  initGazeTracker() {
    this.gazeTracker = new GazeTracker({
      onFixationStall: (data) => {
        this.currentLetterSpacingEm = Math.min(0.09, this.currentLetterSpacingEm + 0.025);
        document.documentElement.style.setProperty('--letter-spacing', `${this.currentLetterSpacingEm}em`);

        if (this.rulerOverlay && !this.rulerActive) {
          this.rulerActive = true;
          this.rulerOverlay.classList.add('active');
          if (this.rulerToggle) this.rulerToggle.checked = true;
        }
        this.updateRulerPosition(data.gazeY);

        if (this.gazeHudStatus) {
          this.gazeHudStatus.textContent = `⚡ Stall (${data.dwellTime}ms) → Spacing +0.025em`;
          this.gazeHudStatus.style.color = '#C05621';
          setTimeout(() => {
            if (this.gazeHudStatus) {
              this.gazeHudStatus.textContent = `👁 Gaze (${data.totalStalls} Stalls)`;
              this.gazeHudStatus.style.color = '#2563EB';
            }
          }, 3000);
        }
      },
      onRegression: (data) => {
        if (this.gazeHudStatus) {
          this.gazeHudStatus.textContent = `↩ Line Regression (${data.regressionCount})`;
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
    this.sourceTextContainer.innerHTML = this.bionicEngine.processTextToSpans(this.currentRawText);
    const processed = this.chunker.process(this.currentRawText);

    if (this.factPreservationBadge) {
      this.factPreservationBadge.textContent = `🛡️ ${processed.metrics.groundedRate}`;
      this.factPreservationBadge.style.backgroundColor = processed.metrics.flaggedCount > 0 ? 'rgba(245, 158, 11, 0.18)' : 'rgba(34, 197, 94, 0.15)';
      this.factPreservationBadge.style.color = processed.metrics.flaggedCount > 0 ? '#D97706' : '#16A34A';
    }
    if (this.readabilityGainEl) {
      this.readabilityGainEl.textContent = `-${processed.metrics.reductionPct}% Clause Load`;
    }
    if (this.chunkCountEl) {
      this.chunkCountEl.textContent = `${processed.chunks.length} Units`;
    }

    this.renderChunks(processed.chunks);
    if (this.conceptGraph) this.conceptGraph.setData(processed.terms, processed.chunks, processed.links);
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

      const isFlagged = chunk.groundingConfidence === 'Flagged';
      const badgeText = isFlagged
        ? `⚠️ Low Alignment (${chunk.factPreservationScore}%) — Verify Source`
        : `✓ ${chunk.factPreservationScore}% Vector Aligned`;

      const termsHTML = chunk.terms.map(t => `<span class="term-chip" title="${t.definition}"><strong>${t.term}</strong></span>`).join('');

      card.innerHTML = `
        <div class="chunk-header">
          <span class="chunk-badge">Cognitive Unit ${index + 1}</span>
          <span class="chunk-score ${isFlagged ? 'flagged' : ''}" title="Cosine: ${chunk.cosineSimilarity} | Jaccard: ${chunk.jaccardSimilarity}">${badgeText}</span>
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
        const targetCard = Array.from(this.chunksContainer.querySelectorAll('.chunk-card')).find(card =>
          (card.dataset.sentenceIds || '').split(',').includes(sentenceId)
        );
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
    this.sourceTextContainer.querySelectorAll('.bionic-word').forEach(word => {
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

  startCalibrationWizard() {
    if (!this.gazeTracker.isTracking) {
      alert('Turn on Gaze Sensor first, then click Calibrate to map your 5 eye-ROI points.');
      return;
    }
    this.gazeTracker.resetCalibration();
    this.calStep = 0;
    this.showCalStep();
    this.calOverlay.classList.add('open');
  }

  showCalStep() {
    const pt = this.calPoints[this.calStep];
    this.calTargetDot.style.top = pt.top;
    this.calTargetDot.style.left = pt.left;
    this.calStepLabel.textContent = `${this.calStep + 1} / ${this.calPoints.length}`;
  }

  handleWpmToggle() {
    if (!this.wpmRunning) {
      this.wpmRunning = true;
      this.wpmStartTime = performance.now();
      this.btnWpmTimer.classList.add('btn-primary');
      this.btnWpmTimer.innerHTML = '<span>⏹</span> Finish Reading';
      if (this.wpmLivePill) {
        this.wpmLivePill.style.display = 'inline-flex';
        this.wpmLivePill.textContent = '⏱ Reading: 0s';
      }
      this.wpmTimerInterval = setInterval(() => {
        const secs = Math.round((performance.now() - this.wpmStartTime) / 1000);
        if (this.wpmLivePill) this.wpmLivePill.textContent = `⏱ Reading: ${secs}s`;
      }, 500);
    } else {
      this.wpmRunning = false;
      clearInterval(this.wpmTimerInterval);
      const elapsedSec = Math.max(1, (performance.now() - this.wpmStartTime) / 1000);
      const wordCount = (this.currentRawText.match(/\S+/g) || []).length;
      const wpm = Math.round((wordCount / elapsedSec) * 60);

      this.btnWpmTimer.classList.remove('btn-primary');
      this.btnWpmTimer.innerHTML = '<span>⏱</span> WPM Test';
      if (this.wpmLivePill) this.wpmLivePill.style.display = 'none';

      this.openWpmQuizModal(wordCount, elapsedSec, wpm);
    }
  }

  openWpmQuizModal(wordCount, elapsedSec, wpm) {
    this.lastWpmAttempt = { wordCount, elapsedSec: parseFloat(elapsedSec.toFixed(1)), wpm };
    this.wpmResultBanner.innerHTML = `Measured Pace: <strong>${wpm} WPM</strong> (${wordCount} words in ${elapsedSec.toFixed(1)}s) • Mode: <strong>${this.bionicToggle.checked ? 'NeuroRead Bionic' : 'Standard Plain Text'}</strong>`;

    const qs = QUIZ_BANK[this.activeSampleKey] || [
      { q: 'Did the structured chunking highlight key domain concepts clearly?', options: ['Yes — High clarity', 'Partially', 'No'], answer: 0 }
    ];

    this.wpmQuizQuestions.innerHTML = qs.map((item, idx) => `
      <div style="padding:0.65rem; border:1px solid var(--border-color); border-radius:8px;">
        <div style="font-weight:600; margin-bottom:0.4rem;">Q${idx + 1}. ${item.q}</div>
        ${item.options.map((opt, oIdx) => `
          <label style="display:block; font-size:0.86rem; margin:2px 0; cursor:pointer;">
            <input type="radio" name="wpm-q-${idx}" value="${oIdx}" ${oIdx === 0 ? 'checked' : ''}> ${opt}
          </label>
        `).join('')}
      </div>
    `).join('');

    this.currentQuizItems = qs;
    this.wpmTrialCountEl.textContent = `Logged Trials: ${this.userTrials.length}`;
    this.wpmQuizModal.classList.add('open');
  }

  exportUserTrialsCsv() {
    if (this.userTrials.length === 0) {
      alert('No user WPM trials recorded yet. Click "⏱ WPM Test" to log trials.');
      return;
    }
    const header = 'trial_id,sample,bionic_enabled,words,seconds,wpm,comprehension_pct,timestamp\n';
    const rows = this.userTrials.map((t, i) =>
      `${i + 1},"${t.sample}",${t.bionic},${t.wordCount},${t.elapsedSec},${t.wpm},${t.compPct},"${t.timestamp}"`
    ).join('\n');
    const uri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(header + rows);
    const a = document.createElement('a');
    a.href = uri;
    a.download = `NeuroRead_UserTrials_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  initEventListeners() {
    const sampleButtons = document.querySelectorAll('.sample-btn');
    sampleButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        sampleButtons.forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        this.loadSample(btn.dataset.sample);
      });
    });

    if (this.themeSelect) {
      this.themeSelect.addEventListener('change', (e) => {
        if (e.target.value === 'parchment') document.documentElement.removeAttribute('data-theme');
        else document.documentElement.setAttribute('data-theme', e.target.value);
      });
    }

    if (this.fontSelect) this.fontSelect.addEventListener('change', e => document.documentElement.style.setProperty('--font-family', e.target.value));
    if (this.fontSizeInput) this.fontSizeInput.addEventListener('input', e => document.documentElement.style.setProperty('--font-size', `${e.target.value}px`));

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

    if (this.rulerToggle) {
      this.rulerToggle.addEventListener('change', (e) => {
        this.rulerActive = e.target.checked;
        this.rulerOverlay.classList.toggle('active', this.rulerActive);
      });
    }
    if (this.rulerHeightInput) this.rulerHeightInput.addEventListener('input', e => { this.rulerHeight = parseInt(e.target.value, 10); });
    window.addEventListener('mousemove', (e) => { if (this.rulerActive) this.updateRulerPosition(e.clientY); });

    if (this.btnToggleGaze) {
      this.btnToggleGaze.addEventListener('click', async () => {
        if (this.gazeTracker.isTracking) {
          this.gazeTracker.stopWebcam();
          this.btnToggleGaze.innerHTML = '<span>👁</span> Gaze Sensor';
          if (this.gazeHudStatus) this.gazeHudStatus.textContent = 'Gaze: Inactive';
          if (this.gazeDot) this.gazeDot.classList.remove('active');
        } else {
          const ok = await this.gazeTracker.startWebcam();
          this.btnToggleGaze.innerHTML = '<span>⏹</span> Stop Gaze';
          if (this.gazeHudStatus) this.gazeHudStatus.textContent = ok ? '👁 Gaze Active (Eye-ROI)' : '👁 Gaze Active (Simulated)';
        }
      });
    }

    if (this.btnCalibrateGaze) this.btnCalibrateGaze.addEventListener('click', () => this.startCalibrationWizard());
    if (this.btnCancelCal) this.btnCancelCal.addEventListener('click', () => this.calOverlay.classList.remove('open'));
    if (this.calTargetDot) {
      this.calTargetDot.addEventListener('click', () => {
        const pt = this.calPoints[this.calStep];
        this.gazeTracker.recordCalibrationSample(pt.nx, pt.ny);
        this.calStep++;
        if (this.calStep >= this.calPoints.length) {
          this.calOverlay.classList.remove('open');
          if (this.gazeHudStatus) this.gazeHudStatus.textContent = '👁 Gaze Calibrated (5-Pt Affine)';
        } else {
          this.showCalStep();
        }
      });
    }

    // WPM Timer & Quiz
    if (this.btnWpmTimer) this.btnWpmTimer.addEventListener('click', () => this.handleWpmToggle());
    if (this.btnSubmitWpmQuiz) {
      this.btnSubmitWpmQuiz.addEventListener('click', () => {
        let correct = 0;
        this.currentQuizItems.forEach((qItem, idx) => {
          const chosen = document.querySelector(`input[name="wpm-q-${idx}"]:checked`);
          if (chosen && parseInt(chosen.value, 10) === qItem.answer) correct++;
        });
        const compPct = Math.round((correct / Math.max(1, this.currentQuizItems.length)) * 100);
        this.userTrials.push({
          sample: this.activeSampleKey,
          bionic: this.bionicToggle.checked,
          ...this.lastWpmAttempt,
          compPct,
          timestamp: new Date().toISOString()
        });
        this.wpmTrialCountEl.textContent = `Logged Trials: ${this.userTrials.length} (Last: ${this.lastWpmAttempt.wpm} WPM, ${compPct}% Quiz)`;
      });
    }
    if (this.btnExportWpmCsv) this.btnExportWpmCsv.addEventListener('click', () => this.exportUserTrialsCsv());

    if (this.btnPlay) {
      this.btnPlay.addEventListener('click', () => {
        if (this.audio.isPlaying && !this.audio.isPaused) this.audio.pause();
        else if (this.audio.isPaused) this.audio.resume();
        else this.audio.speak(this.currentRawText, this.sourceTextContainer);
      });
    }
    if (this.btnStop) this.btnStop.addEventListener('click', () => this.audio.stop(this.sourceTextContainer));
    if (this.audioRateSelect) this.audioRateSelect.addEventListener('change', e => this.audio.setRate(e.target.value));
    if (this.audioVoiceSelect) this.audioVoiceSelect.addEventListener('change', e => this.audio.setVoice(parseInt(e.target.value, 10)));

    const btnOpenAI = document.getElementById('btn-open-ai-modal');
    if (btnOpenAI && this.aiModal) btnOpenAI.addEventListener('click', () => this.aiModal.classList.add('open'));

    const btnOpenMeth = document.getElementById('btn-open-methodology-modal');
    if (btnOpenMeth && this.methodologyModal) btnOpenMeth.addEventListener('click', () => this.methodologyModal.classList.add('open'));

    const btnOpenCustom = document.getElementById('btn-open-custom-text-modal');
    if (btnOpenCustom && this.customTextModal) btnOpenCustom.addEventListener('click', () => this.customTextModal.classList.add('open'));

    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open')));
    });

    const btnApplyCustom = document.getElementById('btn-apply-custom-text');
    const customTextarea = document.getElementById('custom-textarea');
    const customTitleInput = document.getElementById('custom-title-input');
    if (btnApplyCustom && customTextarea) {
      btnApplyCustom.addEventListener('click', () => {
        const text = customTextarea.value.trim();
        if (text) {
          this.activeSampleKey = 'custom';
          this.currentRawText = text;
          this.currentDocumentTitle = customTitleInput.value.trim() || 'Custom Document';
          if (this.docTitleEl) this.docTitleEl.textContent = this.currentDocumentTitle;
          if (this.docDomainEl) this.docDomainEl.textContent = 'User Dynamic Input';
          this.renderWorkspace();
          this.customTextModal.classList.remove('open');
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') { e.preventDefault(); this.btnPlay.click(); }
      else if (e.key === 'r' || e.key === 'R') { this.rulerToggle.checked = !this.rulerToggle.checked; this.rulerToggle.dispatchEvent(new Event('change')); }
      else if (e.key === 'b' || e.key === 'B') { this.bionicToggle.checked = !this.bionicToggle.checked; this.bionicToggle.dispatchEvent(new Event('change')); }
      else if (e.key === 'g' || e.key === 'G') { this.btnToggleGaze.click(); }
      else if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
        this.calOverlay.classList.remove('open');
        this.audio.stop(this.sourceTextContainer);
      }
    });
  }
}

function startApp() {
  if (!window.app) window.app = new NeuroReadApp();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startApp);
else startApp();
