import './style.css';
import { initStaff, updateActiveNotes } from './renderer/staff-renderer.js';
import { getNoteName } from './notation/pitch-calculator.js';
import { MIDIManager } from './midi/midi-manager.js';
import { ComputerKeyboardMIDI } from './input/keyboard-input.js';

// Elementos de la interfaz DOM
const statusEl = document.getElementById('status');
const logEl = document.getElementById('midi-log');
const svgEl = document.getElementById('piano-staff');
const currentOctaveEl = document.getElementById('current-octave');
const octDownBtn = document.getElementById('oct-down');
const octUpBtn = document.getElementById('oct-up');
const clearLogBtn = document.getElementById('clear-log');

// Estado reactivo de notas activas
const activeNotes = new Set();

/**
 * Registra eventos en el panel de log con timestamp
 */
function logMessage(msg) {
  if (!logEl) return;
  const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
  logEl.value += `[${timestamp}] ${msg}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

/**
 * Actualiza el indicador visual de conexión
 */
function updateStatus(connected, deviceName = '') {
  if (!statusEl) return;
  if (connected) {
    statusEl.textContent = `Conectado: ${deviceName}`;
    statusEl.className = 'status-connected';
  } else {
    statusEl.textContent = deviceName || 'Desconectado';
    statusEl.className = 'status-disconnected';
  }
}

/**
 * Manejador central unificado de Note On (recibe de hardware MIDI o teclado de PC)
 */
function handleNoteOn(note, velocity = 100, source = 'MIDI') {
  activeNotes.add(note);
  const noteName = getNoteName(note);
  logMessage(`${source} | Note ON  ▶ ${noteName} (MIDI ${note}) | Vel: ${velocity}`);
  updateActiveNotes(svgEl, activeNotes);
}

/**
 * Manejador central unificado de Note Off
 */
function handleNoteOff(note, source = 'MIDI') {
  activeNotes.delete(note);
  const noteName = getNoteName(note);
  logMessage(`${source} | Note OFF ⏹ ${noteName} (MIDI ${note})`);
  updateActiveNotes(svgEl, activeNotes);
}

/**
 * Inicialización de la aplicación
 */
function init() {
  // 1. Dibujar el Gran Pentagrama estático
  initStaff(svgEl);

  // 2. Inicializar el teclado de PC para testing inmediato
  const keyboardMIDI = new ComputerKeyboardMIDI({
    onNoteOn: (note, vel, src) => handleNoteOn(note, vel, src),
    onNoteOff: (note, src) => handleNoteOff(note, src),
    onOctaveChange: (octave) => {
      if (currentOctaveEl) {
        currentOctaveEl.textContent = `Octava: ${octave} (Do Central = C4)`;
      }
      logMessage(`[Teclado PC] Octava cambiada a: ${octave}`);
    }
  });

  // Enlazar controles de la UI para octavas
  if (octDownBtn) {
    octDownBtn.addEventListener('click', () => keyboardMIDI.octaveDown());
  }
  if (octUpBtn) {
    octUpBtn.addEventListener('click', () => keyboardMIDI.octaveUp());
  }
  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', () => {
      logEl.value = '';
    });
  }

  // 3. Inicializar el soporte de hardware Web MIDI
  const midiManager = new MIDIManager({
    onNoteOn: (note, vel, dev) => handleNoteOn(note, vel, dev),
    onNoteOff: (note, dev) => handleNoteOff(note, dev),
    onStatusChange: (connected, name) => updateStatus(connected, name),
    onLog: (msg) => logMessage(msg)
  });

  midiManager.init();
}

// Ejecutar al cargar el DOM
window.addEventListener('DOMContentLoaded', init);
