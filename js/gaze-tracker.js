/**
 * NeuroRead Adaptive Gaze & 5-Point Calibrated Ocular Fixation Stall Engine
 * Implements client-side dual eye-ROI weighted pupil centroid localization,
 * 5-point affine screen calibration, and >380ms fixation stall / regression detection.
 * Runs 100% locally in volatile browser memory (0 video bytes stored or transmitted).
 */

export class GazeTracker {
  constructor(options = {}) {
    this.video = options.videoElement || document.createElement('video');
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });

    this.isTracking = false;
    this.simulationMode = false;
    this.isCalibrated = false;

    this.rawEyeX = 0.5;
    this.rawEyeY = 0.45;
    this.gazeX = window.innerWidth * 0.35;
    this.gazeY = window.innerHeight * 0.40;
    this.lastGazeX = this.gazeX;
    this.lastGazeY = this.gazeY;

    // 5-Point Affine Calibration Model: screen = raw * scale + offset
    this.calSamples = [];
    this.calibration = { scaleX: -2.8, offsetX: 1.9, scaleY: 2.6, offsetY: -0.65 };

    this.fixationStartTime = performance.now();
    this.dwellTimeMs = 0;
    this.stallThresholdMs = 380;
    this.regressionCount = 0;
    this.totalStallsDetected = 0;

    this.faceDetector = ('FaceDetector' in window) ? new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }) : null;
    this.lastEyeBoxes = null;

    this.onFixationStall = options.onFixationStall || (() => {});
    this.onRegression = options.onRegression || (() => {});
    this.onTelemetryUpdate = options.onTelemetryUpdate || (() => {});

    this.animId = null;
    this.stream = null;
  }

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
      console.warn('Webcam unavailable; falling back to ocular simulation mode.', err);
      this.startSimulation();
      return false;
    }
  }

  stopWebcam() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.video) this.video.srcObject = null;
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
        this.trackDualEyeCentroid();
      }
      this.analyzeFixationMetrics(timestamp);
      this.animId = requestAnimationFrame(tick);
    };
    this.animId = requestAnimationFrame(tick);
  }

  /**
   * Adds one (rawEyeX, rawEyeY) -> (normScreenX, normScreenY) calibration observation
   * Fits least-squares 1D linear mappings once all 5 points (TL, TR, Center, BL, BR) are collected.
   */
  recordCalibrationSample(normScreenX, normScreenY) {
    if (!this.simulationMode && this.video.readyState >= 2) {
      this.trackDualEyeCentroid(false);
    }
    this.calSamples.push({
      rx: this.rawEyeX,
      ry: this.rawEyeY,
      sx: normScreenX,
      sy: normScreenY
    });

    if (this.calSamples.length >= 5) {
      this.fitAffineCalibration();
    }
    return this.calSamples.length;
  }

  resetCalibration() {
    this.calSamples = [];
    this.isCalibrated = false;
  }

  fitAffineCalibration() {
    const fit1D = (xs, ys, defSlope, defIntercept) => {
      const n = xs.length;
      const mx = xs.reduce((a, b) => a + b, 0) / n;
      const my = ys.reduce((a, b) => a + b, 0) / n;
      let num = 0;
      let den = 0;
      for (let i = 0; i < n; i++) {
        num += (xs[i] - mx) * (ys[i] - my);
        den += (xs[i] - mx) * (xs[i] - mx);
      }
      if (Math.abs(den) < 1e-6) return { slope: defSlope, intercept: defIntercept };
      const slope = Math.max(-8, Math.min(8, num / den));
      const intercept = my - slope * mx;
      return { slope, intercept };
    };

    const fx = fit1D(this.calSamples.map(s => s.rx), this.calSamples.map(s => s.sx), -2.8, 1.9);
    const fy = fit1D(this.calSamples.map(s => s.ry), this.calSamples.map(s => s.sy), 2.6, -0.65);
    this.calibration = { scaleX: fx.slope, offsetX: fx.intercept, scaleY: fy.slope, offsetY: fy.intercept };
    this.isCalibrated = true;
  }

  /**
   * Computes intensity-weighted pupil center-of-mass inside symmetric centered eye ROIs
   * Avoids locking onto dark outer hair, eyebrows, or background edges.
   */
  trackDualEyeCentroid(applyToScreen = true) {
    if (!this.video || this.video.readyState < 2) return;

    const w = this.canvas.width = 160;
    const h = this.canvas.height = 120;
    this.ctx.drawImage(this.video, 0, 0, w, h);

    // Centered facial eye band: excludes outer 25% left/right hair and top 28% forehead/hair
    const leftEyeRoi = { x: Math.floor(w * 0.28), y: Math.floor(h * 0.34), w: Math.floor(w * 0.18), h: Math.floor(h * 0.18) };
    const rightEyeRoi = { x: Math.floor(w * 0.54), y: Math.floor(h * 0.34), w: Math.floor(w * 0.18), h: Math.floor(h * 0.18) };

    const getRoiWeightedCentroid = (roi) => {
      const img = this.ctx.getImageData(roi.x, roi.y, roi.w, roi.h).data;
      const lumas = new Float32Array(roi.w * roi.h);
      let sumL = 0;
      let minL = 255;

      for (let p = 0, i = 0; p < lumas.length; p++, i += 4) {
        const l = 0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2];
        lumas[p] = l;
        sumL += l;
        if (l < minL) minL = l;
      }

      // Adaptive iris threshold: darkest pixels within bottom 25% of contrast range
      const meanL = sumL / lumas.length;
      const irisCut = minL + (meanL - minL) * 0.32;
      let wx = 0;
      let wy = 0;
      let totalWeight = 0;

      for (let y = 0; y < roi.h; y++) {
        for (let x = 0; x < roi.w; x++) {
          const l = lumas[y * roi.w + x];
          if (l <= irisCut) {
            const weight = Math.max(1, irisCut - l);
            wx += (x / roi.w) * weight;
            wy += (y / roi.h) * weight;
            totalWeight += weight;
          }
        }
      }
      return totalWeight > 0 ? { x: wx / totalWeight, y: wy / totalWeight } : { x: 0.5, y: 0.5 };
    };

    const cL = getRoiWeightedCentroid(leftEyeRoi);
    const cR = getRoiWeightedCentroid(rightEyeRoi);
    this.rawEyeX = (cL.x + cR.x) * 0.5;
    this.rawEyeY = (cL.y + cR.y) * 0.5;

    if (applyToScreen) {
      const normScreenX = Math.max(0.05, Math.min(0.95, this.rawEyeX * this.calibration.scaleX + this.calibration.offsetX));
      const normScreenY = Math.max(0.08, Math.min(0.92, this.rawEyeY * this.calibration.scaleY + this.calibration.offsetY));

      this.gazeX = this.gazeX * 0.72 + (normScreenX * window.innerWidth) * 0.28;
      this.gazeY = this.gazeY * 0.72 + (normScreenY * window.innerHeight) * 0.28;
    }
  }

  simulateNaturalSaccadeAndStalls(timestamp) {
    const t = timestamp * 0.001;
    const lineIndex = Math.floor(t * 0.3) % 8;
    const progressInLine = (t * 0.8) % 1.0;
    const isStalling = (Math.sin(t * 1.5) > 0.65);

    if (isStalling) {
      this.gazeX = 350 + (lineIndex % 2) * 40;
      this.gazeY = 220 + lineIndex * 38;
    } else {
      this.gazeX = 260 + progressInLine * 520;
      this.gazeY = 220 + lineIndex * 38;
    }
  }

  analyzeFixationMetrics(timestamp) {
    const dx = this.gazeX - this.lastGazeX;
    const dy = this.gazeY - this.lastGazeY;
    const dist = Math.hypot(dx, dy);

    if (dist < 45) {
      this.dwellTimeMs = Math.round(timestamp - this.fixationStartTime);
      if (this.dwellTimeMs > this.stallThresholdMs) {
        this.totalStallsDetected++;
        this.onFixationStall({
          dwellTime: this.dwellTimeMs,
          gazeX: Math.round(this.gazeX),
          gazeY: Math.round(this.gazeY),
          totalStalls: this.totalStallsDetected
        });
        this.fixationStartTime = timestamp + 1000;
      }
    } else {
      if (dx < -120 && Math.abs(dy) < 30) {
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
      isCalibrated: this.isCalibrated,
      mode: this.simulationMode ? 'SIMULATED' : (this.isCalibrated ? 'CALIBRATED WEBCAM' : 'UNCALIBRATED WEBCAM')
    });
  }
}
