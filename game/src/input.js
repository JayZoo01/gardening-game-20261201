// Keyboard and mouse state for the canvas. Keys are read as "just pressed"
// (edge-triggered) by the game loop; the mouse reports its position in the
// canvas's logical 1280x720 coordinates and click edges.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';
export const ACTION_NEXT_DAY = 'nextday';

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  ' ': ACTION_CONFIRM,
  p: ACTION_PAUSE,
  P: ACTION_PAUSE,
  m: ACTION_MUTE,
  M: ACTION_MUTE,
  r: ACTION_RESTART,
  R: ACTION_RESTART,
  n: ACTION_NEXT_DAY,
  N: ACTION_NEXT_DAY,
};

export function createInput(canvas) {
  const pressed = new Set();
  const down = new Set();
  let mouseX = -100;
  let mouseY = -100;
  let mouseDown = false;
  let clicked = false;
  let clickX = 0;
  let clickY = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    down.add(event.key);
    pressed.add(event.key);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
    }
  }
  function onKeyUp(event) {
    down.delete(event.key);
  }
  function onMouseMove(event) {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
  }
  function onMouseDown(event) {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    mouseDown = true;
  }
  function onMouseUp(event) {
    const p = toLogical(event);
    mouseX = p.x;
    mouseY = p.y;
    mouseDown = false;
    clicked = true;
    clickX = p.x;
    clickY = p.y;
  }
  function onBlur() {
    down.clear();
    mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    /** True on the frame a key was pressed (edge). */
    wasPressed(key) {
      return pressed.has(key);
    },
    /** True while a key is held. */
    isDown(key) {
      return down.has(key);
    },
    /** True on the frame an action key was pressed. */
    actionPressed(action) {
      for (const key of pressed) {
        if (KEY_ACTIONS[key] === action) return true;
      }
      return false;
    },
    /** True on the frame the mouse was clicked; position in logical coords. */
    click() {
      if (!clicked) return null;
      return { x: clickX, y: clickY };
    },
    mouse() {
      return { x: mouseX, y: mouseY, down: mouseDown };
    },
    /** Call at the end of each frame: clears the edge sets. */
    endFrame() {
      pressed.clear();
      clicked = false;
    },
  };
}
