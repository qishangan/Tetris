(function (global) {
  "use strict";

  const { CONFIG } = global.Tetris;

  const STATUS_LABELS = Object.freeze({
    ready: "待开始",
    playing: "游戏中",
    paused: "已暂停",
    gameover: "游戏结束"
  });

  class CanvasRenderer {
    constructor(boardCanvas, previewCanvas, elements) {
      this.boardCanvas = boardCanvas;
      this.previewCanvas = previewCanvas;
      this.elements = elements;
      this.cellSize = CONFIG.cellSize;
      this.previewCellSize = 24;
      this.boardContext = this.prepareCanvas(
        this.boardCanvas,
        CONFIG.cols * this.cellSize,
        CONFIG.rows * this.cellSize
      );
      this.previewContext = this.prepareCanvas(this.previewCanvas, 120, 120);
    }

    prepareCanvas(canvas, width, height) {
      const ratio = Math.max(1, window.devicePixelRatio || 1);
      const context = canvas.getContext("2d");

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.aspectRatio = `${width} / ${height}`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      return context;
    }

    render(state) {
      this.drawBoard(state);
      this.drawPreview(state.next);
      this.updateHud(state);
    }

    drawBoard(state) {
      const context = this.boardContext;
      const width = CONFIG.cols * this.cellSize;
      const height = CONFIG.rows * this.cellSize;

      context.clearRect(0, 0, width, height);
      context.fillStyle = CONFIG.colors.board;
      context.fillRect(0, 0, width, height);
      this.drawGrid(context, CONFIG.cols, CONFIG.rows, this.cellSize);
      this.drawLockedCells(context, state.grid);

      if (state.ghostPosition && state.current) {
        this.drawPiece(context, state.current, state.ghostPosition, true);
      }

      if (state.current) {
        this.drawPiece(context, state.current, state.current.position, false);
      }

      if (state.status !== "playing") {
        this.drawOverlay(context, state.status, width, height);
      }
    }

    drawGrid(context, cols, rows, size) {
      context.strokeStyle = CONFIG.colors.grid;
      context.lineWidth = 1;

      for (let x = 0; x <= cols; x += 1) {
        context.beginPath();
        context.moveTo(x * size + 0.5, 0);
        context.lineTo(x * size + 0.5, rows * size);
        context.stroke();
      }

      for (let y = 0; y <= rows; y += 1) {
        context.beginPath();
        context.moveTo(0, y * size + 0.5);
        context.lineTo(cols * size, y * size + 0.5);
        context.stroke();
      }
    }

    drawLockedCells(context, grid) {
      grid.forEach((row, y) => {
        row.forEach((type, x) => {
          if (type) {
            this.paintBlock(context, x * this.cellSize, y * this.cellSize, this.cellSize, CONFIG.colors[type]);
          }
        });
      });
    }

    drawPiece(context, piece, position, isGhost) {
      piece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
          if (!value) {
            return;
          }

          const boardY = position.y + y;
          if (boardY < 0) {
            return;
          }

          const px = (position.x + x) * this.cellSize;
          const py = boardY * this.cellSize;

          if (isGhost) {
            this.paintGhost(context, px, py, this.cellSize, CONFIG.colors[piece.type]);
          } else {
            this.paintBlock(context, px, py, this.cellSize, CONFIG.colors[piece.type]);
          }
        });
      });
    }

    paintBlock(context, x, y, size, color) {
      context.fillStyle = color;
      context.fillRect(x + 1, y + 1, size - 2, size - 2);
      context.fillStyle = "rgba(255, 255, 255, 0.24)";
      context.fillRect(x + 4, y + 4, size - 8, 4);
      context.fillStyle = "rgba(0, 0, 0, 0.22)";
      context.fillRect(x + 4, y + size - 8, size - 8, 4);
    }

    paintGhost(context, x, y, size, color) {
      context.save();
      context.strokeStyle = color;
      context.globalAlpha = 0.4;
      context.lineWidth = 2;
      context.strokeRect(x + 5, y + 5, size - 10, size - 10);
      context.restore();
    }

    drawPreview(piece) {
      const context = this.previewContext;
      const canvasSize = CONFIG.previewSize * this.previewCellSize;
      const left = (120 - canvasSize) / 2;
      const top = (120 - canvasSize) / 2;

      context.clearRect(0, 0, 120, 120);
      context.fillStyle = "#101011";
      context.fillRect(0, 0, 120, 120);

      if (!piece) {
        return;
      }

      const matrix = piece.matrix;
      const offsetX = left + ((CONFIG.previewSize - matrix[0].length) * this.previewCellSize) / 2;
      const offsetY = top + ((CONFIG.previewSize - matrix.length) * this.previewCellSize) / 2;

      matrix.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value) {
            this.paintBlock(
              context,
              offsetX + x * this.previewCellSize,
              offsetY + y * this.previewCellSize,
              this.previewCellSize,
              CONFIG.colors[piece.type]
            );
          }
        });
      });
    }

    drawOverlay(context, status, width, height) {
      context.save();
      context.fillStyle = "rgba(11, 11, 12, 0.68)";
      context.fillRect(0, 0, width, height);
      context.fillStyle = "#ffffff";
      context.font = "800 24px Segoe UI, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(STATUS_LABELS[status] || "", width / 2, height / 2);
      context.restore();
    }

    updateHud(state) {
      this.elements.score.textContent = String(state.score);
      this.elements.lines.textContent = String(state.lines);
      this.elements.level.textContent = String(state.level);
      this.elements.status.textContent = STATUS_LABELS[state.status] || "";
      this.elements.pauseButton.textContent = state.status === "paused" ? "继续" : "暂停";
      this.elements.pauseButton.disabled = state.status === "ready" || state.status === "gameover";
      this.elements.startButton.disabled = state.status === "playing";
    }
  }

  global.Tetris.CanvasRenderer = CanvasRenderer;
})(window);
