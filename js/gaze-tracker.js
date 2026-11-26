/**
 * NeuroRead Adaptive Gaze & Ocular Fixation Stall Engine
 * Implements client-side webcam pupil tracking and saccadic regression detection.
 * Running 100% locally in browser memory (Zero video frames saved or transmitted).
 * Aligned with Project 14 (DyslexiRead AI).
 */

export class GazeTracker {
  constructor(options = {}) {
    this.video = options.videoElement || document.createElement('video');
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    
    this.isTracking = false;
    this.simulationMode = false;
    this.gazeX = 0;
    this.gazeY = 0;
    this.lastGazeX = 0;
    this.lastGazeY = 0;
    
    this.fixationStartTime = performance.now();
    this.dwellTimeMs = 0;
    this.stallThresholdMs = 380; // Fixation stall threshold (350-500ms)
    this.regressionCount = 0;
    this.totalStallsDetected = 0;

    this.onFixationStall = options.onFixationStall || (() => {});
    this.onRegression = options.onRegression || (() => {});
    this.onTelemetryUpdate = options.onTelemetryUpdate || (() => {});

    this.animId = null;
    this.stream = null;
  }

  /**
   * Initializes real webcam video feed for edge pupil tracking
   */
  async startWebcam() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
        audio: false
      });
      this.video.srcObject = this.stream;
      await this.video.play();
      this.isTracking = true;
      this.simulationMode = false;
      this.startTrackingLoop();
      return true;
    } catch (err) {
      console.warn('Webcam stream unavailable. Falling back to synthetic ocular simulation mode.', err);
      this.startSimulation();
      return false;
    }
  }

  stopWebcam() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
    this.isTracking = false;
    this.simulationMode = false;
    if (this.animId) cancelAnimationFrame(this.animId);
  }

  startSimulation() {
    this.isTracking = true;
    this.simulationMode = true;
    this.startTrackingLoop();
  }

  startTrackingLoop() {
    if (this.animId) cancelAnimationFrame(this.animId);

    const tick = (timestamp) => {
      if (!this.isTracking) return;

      if (this.simulationMode) {
        this.simulateNaturalSaccadeAndStalls(timestamp);
      } else {
        this.trackPupilCentroid();
      }

      this.analyzeFixationMetrics(timestamp);
      this.animId = requestAnimationFrame(tick);
    };

    this.animId = requestAnimationFrame(tick);
  }

  /**
   * Edge ocular centroid estimation from webcam frame
   */
  trackPupilCentroid() {
    if (!this.video || this.video.readyState < 2) return;

    const w = this.canvas.width = 160;
    const h = this.canvas.height = 120;
    this.ctx.drawImage(this.video, 0, 0, w, h);

    // Sample upper-middle region (eye bounding band)
    const eyeBandY = Math.floor(h * 0.28);
    const eyeBandH = Math.floor(h * 0.35);
    const frameData = this.ctx.getImageData(0, eyeBandY, w, eyeBandH);
    const data = frameData.data;

    let minLuma = 255;
    let darkX = w / 2;
    let darkY = eyeBandH / 2;

    // Darkest pixel / pupil center of mass heuristic
    for (let y = 0; y < eyeBandH; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const idx = (y * w + x) * 4;
        const luma = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        if (luma < minLuma) {
          minLuma = luma;
          darkX = x;
          darkY = y;
        }
      }
    }

    // Map pupil offset to normalized screen coordinates
    const normX = (darkX / w);
    const normY = ((eyeBandY + darkY) / h);

    // Smooth exponential moving average
    this.gazeX = this.gazeX * 0.7 + (normX * window.innerWidth) * 0.3;
    this.gazeY = this.gazeY * 0.7 + (normY * window.innerHeight) * 0.3;
  }

  /**
   * Generates authentic human saccade & fixation stalls for demonstration
   */
  simulateNaturalSaccadeAndStalls(timestamp) {
    const t = timestamp * 0.001;
    // Saccadic stepwise reading pattern across lines
    const lineIndex = Math.floor(t * 0.3) % 8;
    const progressInLine = (t * 0.8) % 1.0;

    // Introduce periodic fixation stalls every 4 seconds
    const isStalling = (Math.sin(t * 1.5) > 0.65);

    if (isStalling) {
      // Gaze stays fixed in place
      this.gazeX = 350 + (lineIndex % 2) * 40;
      this.gazeY = 220 + lineIndex * 38;
    } else {
      this.gazeX = 260 + progressInLine * 520;
      this.gazeY = 220 + lineIndex * 38;
    }
  }

  /**
   * Mathematical fixation stall and regression analyzer
   */
  analyzeFixationMetrics(timestamp) {
    const dx = this.gazeX - this.lastGazeX;
    const dy = this.gazeY - this.lastGazeY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Saccade velocity check
    if (dist < 45) {
      // Eye is dwelling / fixating on the current word or line
      this.dwellTimeMs = Math.round(timestamp - this.fixationStartTime);

      if (this.dwellTimeMs > this.stallThresholdMs) {
        // Fixation Stall Detected!
        this.totalStallsDetected++;
        this.onFixationStall({
          dwellTime: this.dwellTimeMs,
          gazeX: Math.round(this.gazeX),
          gazeY: Math.round(this.gazeY),
          totalStalls: this.totalStallsDetected
        });
        // Reset timer to debounce
        this.fixationStartTime = timestamp + 1000;
      }
    } else {
      // Saccadic movement detected
      if (dx < -120 && Math.abs(dy) < 30) {
        // Backward saccade = Line Regression
        this.regressionCount++;
        this.onRegression({
          regressionCount: this.regressionCount,
          gazeX: Math.round(this.gazeX),
          gazeY: Math.round(this.gazeY)
        });
      }

      this.fixationStartTime = timestamp;
      this.dwellTimeMs = 0;
    }

    this.lastGazeX = this.gazeX;
    this.lastGazeY = this.gazeY;

    this.onTelemetryUpdate({
      gazeX: Math.round(this.gazeX),
      gazeY: Math.round(this.gazeY),
      dwellTime: this.dwellTimeMs,
      stalls: this.totalStallsDetected,
      regressions: this.regressionCount,
      isTracking: this.isTracking,
      mode: this.simulationMode ? 'SIMULATED' : 'LIVE WEBCAM'
    });
  }
}
