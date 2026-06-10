import './style.css'

const statusEl = document.getElementById('status');
const logEl = document.getElementById('midi-log');
let midiAccess = null; // Hold global/module-level reference to prevent garbage collection

function logMessage(msg) {
  const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
  logEl.value += `[${timestamp}] ${msg}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function updateStatus(connected, deviceName = '') {
  if (connected) {
    statusEl.textContent = `Conectado: ${deviceName}`;
    statusEl.className = 'status-connected';
  } else {
    statusEl.textContent = 'Desconectado';
    statusEl.className = 'status-disconnected';
  }
}

function getNoteName(noteNumber) {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(noteNumber / 12) - 1;
  const noteName = notes[noteNumber % 12];
  return `${noteName}${octave}`;
}

function onMIDIMessage(event) {
  const [command, note, velocity] = event.data;
  
  // Note On (command 144) and Note Off (command 128)
  // Algunos teclados envían Note On con velocity 0 en lugar de Note Off
  const isNoteOn = command === 144 && velocity > 0;
  const isNoteOff = command === 128 || (command === 144 && velocity === 0);

  if (isNoteOn) {
    logMessage(`Note ON  | Nota: ${note} (${getNoteName(note)}) | Velocity: ${velocity}`);
  } else if (isNoteOff) {
    logMessage(`Note OFF | Nota: ${note} (${getNoteName(note)})`);
  }
}

function onStateChange(event) {
  const port = event.port;
  if (port.type === 'input') {
    if (port.state === 'connected') {
      updateStatus(true, port.name);
      logMessage(`Dispositivo conectado: ${port.name}`);
      port.onmidimessage = onMIDIMessage; // Bind listener for dynamically connected device
    } else if (port.state === 'disconnected') {
      updateStatus(false);
      logMessage(`Dispositivo desconectado: ${port.name}`);
    }
  }
}

async function initMIDI() {
  if (!navigator.requestMIDIAccess) {
    logMessage("Error: Tu navegador no soporta la Web MIDI API.");
    return;
  }

  try {
    midiAccess = await navigator.requestMIDIAccess();
    logMessage("Acceso MIDI concedido.");

    midiAccess.onstatechange = onStateChange;

    const inputs = midiAccess.inputs.values();
    let connected = false;

    for (let input = inputs.next(); input && !input.done; input = inputs.next()) {
      input.value.onmidimessage = onMIDIMessage;
      updateStatus(true, input.value.name);
      logMessage(`Escuchando en: ${input.value.name}`);
      connected = true;
    }

    if (!connected) {
      logMessage("No se detectaron dispositivos MIDI conectados.");
      logMessage("Conecta un dispositivo y presiona teclas para iniciar.");
    }

  } catch (error) {
    logMessage(`Error al acceder a MIDI: ${error.message}`);
  }
}

initMIDI();
