// Starfall Harvest — keyboard and mouse input.
// One clear job: turn keys and pointer movement into a single control state the
// simulation reads each frame. Mouse moves the basket directly; arrows / A D
// steer it; Space or Shift dashes; Enter starts and restarts; M mutes.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    left: false,
    right: false,
    dashPressed: false,
    startPressed: false,
    mutePressed: false,
    pointerX: null, // canvas x the mouse last pointed at, or null
    pointerActive: false,
  };

  function onKeyDown(event) {
    const code = event.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(code);
    if (code === 'ArrowLeft' || code === 'KeyA') state.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') state.right = true;
    if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') state.dashPressed = true;
    if (code === 'Enter') state.startPressed = true;
    if (code === 'KeyM') state.mutePressed = true;
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') state.left = false;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') state.right = false;
  }

  function pointerToX(event) {
    const rect = canvas.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * canvas.width;
  }

  function onPointerMove(event) {
    state.pointerX = pointerToX(event);
    state.pointerActive = true;
  }

  function onPointerDown(event) {
    state.pointerX = pointerToX(event);
    state.pointerActive = true;
    // A click on the title / game-over screen is a start, like Enter.
    state.startPressed = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  // Edge-triggered presses are consumed once per frame by the game loop.
  state.consumeDash = () => {
    const pressed = state.dashPressed;
    state.dashPressed = false;
    return pressed;
  };
  state.consumeStart = () => {
    const pressed = state.startPressed;
    state.startPressed = false;
    return pressed;
  };
  state.consumeMute = () => {
    const pressed = state.mutePressed;
    state.mutePressed = false;
    return pressed;
  };

  return state;
}
