(function (global) {
  "use strict";

  const { CONFIG } = global.Tetris;

  function emptyRow(cols) {
    return Array.from({ length: cols }, () => null);
  }

  class Board {
    constructor(rows = CONFIG.rows, cols = CONFIG.cols) {
      this.rows = rows;
      this.cols = cols;
      this.reset();
    }

    reset() {
      this.grid = Array.from({ length: this.rows }, () => emptyRow(this.cols));
    }

    isValidPosition(piece, position = piece.position, matrix = piece.matrix) {
      for (let y = 0; y < matrix.length; y += 1) {
        for (let x = 0; x < matrix[y].length; x += 1) {
          if (!matrix[y][x]) {
            continue;
          }

          const boardX = position.x + x;
          const boardY = position.y + y;

          if (boardX < 0 || boardX >= this.cols || boardY >= this.rows) {
            return false;
          }

          if (boardY >= 0 && this.grid[boardY][boardX]) {
            return false;
          }
        }
      }

      return true;
    }

    merge(piece) {
      for (let y = 0; y < piece.matrix.length; y += 1) {
        for (let x = 0; x < piece.matrix[y].length; x += 1) {
          if (!piece.matrix[y][x]) {
            continue;
          }

          const boardX = piece.position.x + x;
          const boardY = piece.position.y + y;

          if (boardY >= 0) {
            this.grid[boardY][boardX] = piece.type;
          }
        }
      }
    }

    clearLines() {
      let cleared = 0;

      for (let y = this.rows - 1; y >= 0;) {
        if (this.grid[y].every(Boolean)) {
          this.grid.splice(y, 1);
          this.grid.unshift(emptyRow(this.cols));
          cleared += 1;
        } else {
          y -= 1;
        }
      }

      return cleared;
    }

    snapshot() {
      return this.grid.map((row) => row.slice());
    }
  }

  global.Tetris.Board = Board;
})(window);
