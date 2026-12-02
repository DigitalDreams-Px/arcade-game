// Star Haul — keyboard and mouse input. The ship answers in the same frame:
// keys set thrust directly and the pointer steers, with no buffering or delay.

export function createInput(canvas) {
  const keys = new Set();
  const pointer = { x: canvas.width / 2, y: canvas.height * 0.72, active: false, down: false };

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  const pressed = new Set();
  const released = new Set();

  window.addEventListener('keydown', (event) => {
    const key = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      keys.add(key);
      pressed.add(key);
    }
  });

  window.addEventListener('keyup', (event) => {
    const key = keyName(event);
    keys.delete(key);
    released.add(key);
  });

  window.addEventListener('blur', () => {
    keys.clear();
  });

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    pointer.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    pointer.active = true;
  }

  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerdown', (event) => {
    updatePointer(event);
    pointer.down = true;
    pressed.add('pointer');
  });
  window.addEventListener('pointerup', () => {
    pointer.down = false;
  });

  return {
    keys,
    pointer,
    // True only on the frame the key went down; callers clear it each tick.
    wasPressed(key) {
      return pressed.has(key);
    },
    wasReleased(key) {
      return released.has(key);
    },
    axisX() {
      let x = 0;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('d')) x += 1;
      return x;
    },
    axisY() {
      let y = 0;
      if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('s')) y += 1;
      return y;
    },
    endFrame() {
      pressed.clear();
      released.clear();
    },
  };
}
