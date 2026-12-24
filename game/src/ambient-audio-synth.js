'use strict';
/* Procedural WebAudio: waves and wind from filtered noise, a bronze bell,
   a lantern chime, a shell's hum. Nothing plays until the first click or
   keypress, and V mutes it. No audio files, no network. */

SA.audioCtx = null;

SA.startAmbientAudio = function startAmbientAudio() {
  var G = SA.G;
  if (G.audioStarted || G.shotMode > 0) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    SA.audioCtx = new AC();
  } catch (err) {
    return;
  }
  G.audioStarted = true;
  SA.playWavesAndWind();
};

SA.noiseBuffer = function noiseBuffer() {
  var ctx = SA.audioCtx;
  if (SA.cachedNoise) return SA.cachedNoise;
  var buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  var last = 0;
  for (var i = 0; i < data.length; i++) {
    var white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;   // brownish, sea-like
    data[i] = last * 3.2;
  }
  SA.cachedNoise = buffer;
  return buffer;
};

SA.playWavesAndWind = function playWavesAndWind() {
  var ctx = SA.audioCtx;
  if (!ctx) return;
  var source = ctx.createBufferSource();
  source.buffer = SA.noiseBuffer();
  source.loop = true;
  var filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  var gain = ctx.createGain();
  gain.gain.value = SA.G.muted ? 0 : 0.05;
  var lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  var lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  lfo.start();
  SA.ambientGain = gain;
};

SA.tone = function tone(freq, startDelay, duration, volume, type) {
  var ctx = SA.audioCtx;
  if (!ctx || SA.G.muted) return;
  var osc = ctx.createOscillator();
  var gain = ctx.createGain();
  var t0 = ctx.currentTime + (startDelay || 0);
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
};

SA.lanternChime = function lanternChime() {
  SA.tone(880, 0, 1.1, 0.12);
  SA.tone(1318, 0.09, 1.3, 0.09);
  SA.tone(1760, 0.18, 1.5, 0.06);
};

SA.shellChime = function shellChime() {
  SA.tone(1174, 0, 0.7, 0.09);
  SA.tone(1568, 0.07, 0.9, 0.07);
};

SA.ringBellReef = function ringBellReef() {
  SA.tone(392, 0, 2.4, 0.16, 'triangle');
  SA.tone(587, 0, 1.8, 0.08);
  SA.tone(784, 0.02, 1.2, 0.05);
};

SA.festivalChime = function festivalChime() {
  [523, 659, 784, 1046, 784, 1046].forEach(function (freq, i) {
    SA.tone(freq, i * 0.16, 1.4, 0.1, 'triangle');
  });
};

SA.playReefScrape = function playReefScrape() {
  var ctx = SA.audioCtx;
  if (!ctx || SA.G.muted) return;
  var source = ctx.createBufferSource();
  source.buffer = SA.noiseBuffer();
  var filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  var gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  source.stop(ctx.currentTime + 0.4);
};
