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
      I: "#2dd4bf",
      J: "#60a5fa",
      L: "#fb923c",
      O: "#facc15",
      S: "#22c55e",
      T: "#a78bfa",
      Z: "#fb7185",
      grid: "#242427",
      board: "#0b0b0c",
      ghost: "rgba(255, 255, 255, 0.28)"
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
