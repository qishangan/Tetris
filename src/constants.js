(function (global) {
  "use strict";

  const CONFIG = Object.freeze({
    rows: 20,
    cols: 10,
    cellSize: 30,
    previewSize: 4,
    baseDropMs: 850,
    minDropMs: 90,
    dropStepMs: 65,
    levelEveryLines: 10,
    scoreByLines: Object.freeze([0, 100, 300, 500, 800]),
    colors: Object.freeze({
      I: "#5ce1ff",
      J: "#4d8bff",
      L: "#ff9f43",
      O: "#ffd166",
      S: "#7dffb3",
      T: "#c084fc",
      Z: "#ff6b8a",
      grid: "#1a2448",
      board: "#070b16",
      ghost: "rgba(232, 236, 255, 0.18)",
      overlay: "rgba(7, 11, 22, 0.78)",
      text: "#e8ecff",
      accent: "#5ce1ff"
    }),
    shapes: Object.freeze({
      I: Object.freeze([
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]),
      J: Object.freeze([
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
      ]),
      L: Object.freeze([
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
      ]),
      O: Object.freeze([
        [1, 1],
        [1, 1]
      ]),
      S: Object.freeze([
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
      ]),
      T: Object.freeze([
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
      ]),
      Z: Object.freeze([
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
      ])
    })
  });

  global.Tetris = global.Tetris || {};
  global.Tetris.CONFIG = CONFIG;
})(window);
