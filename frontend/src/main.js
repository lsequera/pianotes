import './style.css'

const statusEl = document.getElementById('status');
const logEl = document.getElementById('midi-log');
const svgEl = document.getElementById('piano-staff');

let midiAccess = null; // Hold global/module-level reference to prevent garbage collection
const activeNotes = new Set();

// Diatonic steps offset for chromatic octave (C, C#, D, D#, E, F, F#, G, G#, A, A#, B)
const DIATONIC_STEPS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const IS_ACCIDENTAL = [false, true, false, true, false, false, true, false, true, false, true, false];

function getDiatonicInfo(midiNote) {
  const octave = Math.floor(midiNote / 12);
  const noteInOctave = midiNote % 12;
  const diatonicInOctave = DIATONIC_STEPS[noteInOctave];
  const isAccidental = IS_ACCIDENTAL[noteInOctave];
  // Middle C (C4, midiNote 60) is octave 5 (since 60/12=5), step 0 -> diatonicIndex = 35
  const diatonicIndex = octave * 7 + diatonicInOctave;
  return { diatonicIndex, isAccidental };
}

function renderStaff() {
  const defs = svgEl.querySelector('defs');
  svgEl.innerHTML = '';
  if (defs) svgEl.appendChild(defs);

  const startX = 100;
  const endX = 760;

  // Treble staff lines: E4 (110) to F5 (30)
  const trebleLines = [30, 50, 70, 90, 110];
  // Bass staff lines: G2 (270) to A3 (190)
  const bassLines = [190, 210, 230, 250, 270];

  const allLines = [...trebleLines, ...bassLines];
  allLines.forEach(y => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', startX);
    line.setAttribute('y1', y);
    line.setAttribute('x2', endX);
    line.setAttribute('y2', y);
    line.setAttribute('class', 'staff-line');
    svgEl.appendChild(line);
  });

  // Vertical bar lines at start and end
  const barLineStart = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  barLineStart.setAttribute('x1', startX);
  barLineStart.setAttribute('y1', 30);
  barLineStart.setAttribute('x2', startX);
  barLineStart.setAttribute('y2', 270);
  barLineStart.setAttribute('class', 'brace-line');
  svgEl.appendChild(barLineStart);

  const barLineEnd = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  barLineEnd.setAttribute('x1', endX);
  barLineEnd.setAttribute('y1', 30);
  barLineEnd.setAttribute('x2', endX);
  barLineEnd.setAttribute('y2', 270);
  barLineEnd.setAttribute('class', 'brace-line');
  svgEl.appendChild(barLineEnd);

  // Draw Piano Brace (Curly bracket) on the left
  const brace = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  brace.setAttribute('d', `
    M 90,30 
    C 86,30 78,45 78,85 
    C 78,122 70,142 70,150 
    C 70,158 78,178 78,215 
    C 78,255 86,270 90,270 
    C 87,270 81,255 81,215 
    C 81,180 73,162 71,153 
    L 69,150 
    L 71,147 
    C 73,138 81,120 81,85 
    C 81,45 87,30 90,30 
    Z
  `);
  brace.setAttribute('fill', 'rgba(255, 255, 255, 0.85)');
  svgEl.appendChild(brace);

  // Draw Clefs using Unicode text (adjusted positions and size scale)
  const trebleClef = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  trebleClef.setAttribute('x', startX + 15);
  trebleClef.setAttribute('y', 105);
  trebleClef.setAttribute('class', 'clef');
  trebleClef.textContent = '𝄞';
  svgEl.appendChild(trebleClef);

  const bassClef = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  bassClef.setAttribute('x', startX + 15);
  bassClef.setAttribute('y', 267);
  bassClef.setAttribute('class', 'clef');
  bassClef.textContent = '𝄢';
  svgEl.appendChild(bassClef);

  const noteX = 400; // Center x for the played notes
  const ledgerLinesToDraw = new Set();

  activeNotes.forEach(midiNote => {
    const { diatonicIndex, isAccidental } = getDiatonicInfo(midiNote);

    // Calculate Y coordinate based on custom spacing mapping
    let y = 150;
    if (diatonicIndex >= 37) {
      // Treble staff and above
      y = 110 - (diatonicIndex - 37) * 10;
    } else if (diatonicIndex === 36) {
      // D4 (space below treble staff)
      y = 130;
    } else if (diatonicIndex === 35) {
      // Middle C
      y = 150;
    } else if (diatonicIndex === 34) {
      // B3 (space above bass staff)
      y = 170;
    } else {
      // Bass staff and below
      y = 190 + (33 - diatonicIndex) * 10;
    }

    // Check for ledger lines
    if (diatonicIndex === 35) {
      ledgerLinesToDraw.add(150);
    }
    if (y <= 10) {
      let curY = 10;
      while (curY >= y) {
        if (Math.abs(150 - curY) % 20 === 0) {
          ledgerLinesToDraw.add(curY);
        }
        curY -= 10;
      }
    }
    if (y >= 290) {
      let curY = 290;
      while (curY <= y) {
        if (Math.abs(150 - curY) % 20 === 0) {
          ledgerLinesToDraw.add(curY);
        }
        curY += 10;
      }
    }

    // Draw note head
    const noteHead = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    noteHead.setAttribute('cx', noteX);
    noteHead.setAttribute('cy', y);
    noteHead.setAttribute('rx', 12);
    noteHead.setAttribute('ry', 8);
    noteHead.setAttribute('transform', `rotate(-20, ${noteX}, ${y})`);
    noteHead.setAttribute('class', 'note-head');
    svgEl.appendChild(noteHead);

    // Draw accidental symbol (♯)
    if (isAccidental) {
      const accidental = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      accidental.setAttribute('x', noteX - 27);
      accidental.setAttribute('y', y + 9);
      accidental.setAttribute('class', 'note-accidental');
      accidental.textContent = '♯';
      svgEl.appendChild(accidental);
    }
  });

  // Render ledger lines
  ledgerLinesToDraw.forEach(ly => {
    const lLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    lLine.setAttribute('x1', noteX - 22);
    lLine.setAttribute('y1', ly);
    lLine.setAttribute('x2', noteX + 22);
    lLine.setAttribute('y2', ly);
    lLine.setAttribute('class', 'ledger-line');
    svgEl.appendChild(lLine);
  });
}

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
  const isNoteOn = command === 144 && velocity > 0;
  const isNoteOff = command === 128 || (command === 144 && velocity === 0);

  if (isNoteOn) {
    activeNotes.add(note);
    logMessage(`Note ON  | Nota: ${note} (${getNoteName(note)}) | Velocity: ${velocity}`);
    renderStaff();
  } else if (isNoteOff) {
    activeNotes.delete(note);
    logMessage(`Note OFF | Nota: ${note} (${getNoteName(note)})`);
    renderStaff();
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
  renderStaff(); // Render initial empty staff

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
