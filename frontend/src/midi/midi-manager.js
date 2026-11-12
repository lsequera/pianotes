/**
 * Gestor de conexión e interfaz con la Web MIDI API
 */
export class MIDIManager {
  constructor({ onNoteOn, onNoteOff, onStatusChange, onLog }) {
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
    this.onStatusChange = onStatusChange;
    this.onLog = onLog;

    this.midiAccess = null;
    this.activeInputs = new Map();
  }

  async init() {
    if (!navigator.requestMIDIAccess) {
      if (this.onLog) {
        this.onLog('Aviso: La Web MIDI API no está disponible en este navegador. Puedes usar el Teclado de tu PC para probar.');
      }
      if (this.onStatusChange) {
        this.onStatusChange(false, 'Web MIDI no soportada');
      }
      return false;
    }

    try {
      this.midiAccess = await navigator.requestMIDIAccess();
      if (this.onLog) {
        this.onLog('Acceso a Web MIDI concedido.');
      }

      this.midiAccess.onstatechange = (event) => this.handleStateChange(event);

      const inputs = this.midiAccess.inputs.values();
      let connectedCount = 0;

      for (let input = inputs.next(); input && !input.done; input = inputs.next()) {
        this.bindInput(input.value);
        connectedCount++;
      }

      if (connectedCount === 0) {
        if (this.onLog) {
          this.onLog('No se detectó ningún piano/controlador MIDI conectado.');
          this.onLog('💡 Puedes usar el teclado de esta computadora (Teclas A, W, S, E, D, F... y Z/X para octavas).');
        }
        if (this.onStatusChange) {
          this.onStatusChange(false, 'Sin piano MIDI (Modo Teclado PC activo)');
        }
      }

      return true;
    } catch (err) {
      if (this.onLog) {
        this.onLog(`Error al conectar con Web MIDI: ${err.message}`);
      }
      if (this.onStatusChange) {
        this.onStatusChange(false, 'Error MIDI');
      }
      return false;
    }
  }

  bindInput(inputPort) {
    if (this.activeInputs.has(inputPort.id)) return;

    this.activeInputs.set(inputPort.id, inputPort);
    inputPort.onmidimessage = (event) => this.handleMIDIMessage(event, inputPort.name);

    if (this.onStatusChange) {
      this.onStatusChange(true, inputPort.name);
    }
    if (this.onLog) {
      this.onLog(`Dispositivo MIDI conectado: ${inputPort.name}`);
    }
  }

  unbindInput(portId) {
    if (this.activeInputs.has(portId)) {
      const port = this.activeInputs.get(portId);
      this.activeInputs.delete(portId);
      if (this.onLog) {
        this.onLog(`Dispositivo MIDI desconectado: ${port.name}`);
      }
      if (this.activeInputs.size === 0 && this.onStatusChange) {
        this.onStatusChange(false, 'Desconectado');
      }
    }
  }

  handleStateChange(event) {
    const port = event.port;
    if (port.type === 'input') {
      if (port.state === 'connected') {
        this.bindInput(port);
      } else if (port.state === 'disconnected') {
        this.unbindInput(port.id);
      }
    }
  }

  handleMIDIMessage(event, deviceName) {
    const [statusByte, note, velocity] = event.data;
    const command = statusByte >> 4; // comando MIDI (8 = Note Off, 9 = Note On)

    const isNoteOn = (command === 9 && velocity > 0) || (statusByte === 144 && velocity > 0);
    const isNoteOff = command === 8 || (command === 9 && velocity === 0) || statusByte === 128 || (statusByte === 144 && velocity === 0);

    if (isNoteOn) {
      if (this.onNoteOn) {
        this.onNoteOn(note, velocity, deviceName);
      }
    } else if (isNoteOff) {
      if (this.onNoteOff) {
        this.onNoteOff(note, deviceName);
      }
    }
  }
}
