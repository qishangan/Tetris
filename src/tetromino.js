(function (global) {
  "use strict";

  const { CONFIG } = global.Tetris;
  const TYPES = Object.keys(CONFIG.shapes);

  function cloneMatrix(matrix) {
    return matrix.map((row) => row.slice());
  }

  function rotateMatrix(matrix) {
    const size = matrix.length;
    const rotated = Array.from({ length: size }, () => Array(size).fill(0));

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        rotated[y][x] = matrix[size - 1 - x][y];
      }
    }

    return rotated;
  }

  function firstFilledRow(matrix) {
    const rowIndex = matrix.findIndex((row) => row.some(Boolean));
    return Math.max(0, rowIndex);
  }

  function spawnPosition(matrix) {
    return {
      x: Math.floor((CONFIG.cols - matrix[0].length) / 2),
      y: -firstFilledRow(matrix)
    };
  }

  class Tetromino {
    constructor(type) {
      this.type = type;
      this.matrix = cloneMatrix(CONFIG.shapes[type]);
      this.position = spawnPosition(this.matrix);
    }
  }

  class PieceBag {
    constructor() {
      this.bag = [];
    }

    next() {
      if (this.bag.length === 0) {
        this.refill();
      }

      return new Tetromino(this.bag.pop());
    }

    refill() {
      this.bag = TYPES.slice();

      for (let i = this.bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
  }

  global.Tetris.cloneMatrix = cloneMatrix;
  global.Tetris.rotateMatrix = rotateMatrix;
  global.Tetris.spawnPosition = spawnPosition;
  global.Tetris.Tetromino = Tetromino;
  global.Tetris.PieceBag = PieceBag;
})(window);
