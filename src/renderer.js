(function (global) {
  "use strict";

  const { CONFIG } = global.Tetris;

  const STATUS_LABELS = Object.freeze({
    ready: "READY",
    playing: "PLAYING",
    paused: "PAUSED",
    gameover: "GAME OVER"
  });

  const STATUS_HINTS = Object.freeze({
    ready: "PRESS START",
    playing: "",
    paused: "PRESS P",
    gameover: "PRESS R"
  });

  function shadeColor(hex, amount) {
    const normalized = hex.replace("#", "");
    const value = normalized.length === 3
      ? normalized.split("").map((char) => char + char).join("")
      : normalized;
    const num = Number.parseInt(value, 16);
    const clamp = (channel) => Math.max(0, Math.min(255, channel + amount));
    const r = clamp((num >> 16) & 255);
    const g = clamp((num >> 8) & 255);
    const b = clamp(num & 255);

    return `rgb(${r}, ${g}, ${b})`;
  }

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
      const ratio = Math.max(1, Math.floor(window.devicePixelRatio || 1));
      const context = canvas.getContext("2d");

      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.aspectRatio = `${width} / ${height}`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.imageSmoothingEnabled = false;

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
      this.drawPlayfieldBackdrop(context, width, height);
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

    drawPlayfieldBackdrop(context, width, height) {
      context.fillStyle = CONFIG.colors.board;
      context.fillRect(0, 0, width, height);

      for (let y = 0; y < height; y += 4) {
        context.fillStyle = "rgba(255, 255, 255, 0.015)";
        context.fillRect(0, y, width, 1);
      }

      context.fillStyle = "rgba(92, 225, 255, 0.04)";
      context.fillRect(0, 0, width, 8);
      context.fillStyle = "rgba(0, 0, 0, 0.18)";
      context.fillRect(0, height - 10, width, 10);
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
            this.paintBlock(
              context,
              x * this.cellSize,
              y * this.cellSize,
              this.cellSize,
              CONFIG.colors[type]
            );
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
      const inset = Math.max(2, Math.floor(size * 0.08));
      const inner = size - inset * 2;
      const highlight = shadeColor(color, 56);
      const mid = shadeColor(color, 18);
      const shadow = shadeColor(color, -48);
      const core = shadeColor(color, -16);

      context.fillStyle = "#05070f";
      context.fillRect(x, y, size, size);

      context.fillStyle = shadow;
      context.fillRect(x + inset, y + inset, inner, inner);

      context.fillStyle = mid;
      context.fillRect(x + inset, y + inset, inner - 2, inner - 2);

      context.fillStyle = color;
      context.fillRect(x + inset + 2, y + inset + 2, inner - 6, inner - 6);

      context.fillStyle = highlight;
      context.fillRect(x + inset + 2, y + inset + 2, Math.max(2, Math.floor(inner * 0.42)), 3);
      context.fillRect(x + inset + 2, y + inset + 2, 3, Math.max(2, Math.floor(inner * 0.42)));

      context.fillStyle = core;
      context.fillRect(
        x + inset + Math.floor(inner * 0.28),
        y + inset + Math.floor(inner * 0.28),
        Math.max(4, Math.floor(inner * 0.34)),
        Math.max(4, Math.floor(inner * 0.34))
      );

      context.fillStyle = "rgba(255, 255, 255, 0.18)";
      context.fillRect(x + inset + 3, y + inset + 3, Math.max(2, Math.floor(inner * 0.18)), 2);
    }

    paintGhost(context, x, y, size, color) {
      const inset = Math.max(3, Math.floor(size * 0.18));
      const body = size - inset * 2;

      context.save();
      context.fillStyle = "rgba(7, 11, 22, 0.2)";
      context.fillRect(x + inset, y + inset, body, body);
      context.strokeStyle = color;
      context.globalAlpha = 0.55;
      context.lineWidth = 2;
      context.strokeRect(x + inset + 0.5, y + inset + 0.5, body - 1, body - 1);

      context.globalAlpha = 0.22;
      context.fillStyle = color;
      context.fillRect(x + inset + 4, y + inset + 4, body - 8, body - 8);
      context.restore();
    }

    drawPreview(piece) {
      const context = this.previewContext;
      const canvasSize = CONFIG.previewSize * this.previewCellSize;
      const left = (120 - canvasSize) / 2;
      const top = (120 - canvasSize) / 2;

      context.clearRect(0, 0, 120, 120);
      context.fillStyle = CONFIG.colors.board;
      context.fillRect(0, 0, 120, 120);

      for (let y = 0; y < 120; y += 4) {
        context.fillStyle = "rgba(255, 255, 255, 0.02)";
        context.fillRect(0, y, 120, 1);
      }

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
      const title = STATUS_LABELS[status] || "";
      const hint = STATUS_HINTS[status] || "";

      context.save();
      context.fillStyle = CONFIG.colors.overlay;
      context.fillRect(0, 0, width, height);

      const boxWidth = Math.min(width - 28, 240);
      const boxHeight = hint ? 92 : 68;
      const boxX = (width - boxWidth) / 2;
      const boxY = (height - boxHeight) / 2;

      context.fillStyle = "#121933";
      context.fillRect(boxX + 4, boxY + 4, boxWidth, boxHeight);
      context.fillStyle = "#222b52";
      context.fillRect(boxX, boxY, boxWidth, boxHeight);
      context.strokeStyle = CONFIG.colors.accent;
      context.lineWidth = 3;
      context.strokeRect(boxX + 1.5, boxY + 1.5, boxWidth - 3, boxHeight - 3);

      context.fillStyle = CONFIG.colors.text;
      context.font = '700 16px "Press Start 2P", "Courier New", monospace';
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(title, width / 2, hint ? boxY + 34 : boxY + boxHeight / 2);

      if (hint) {
        context.fillStyle = CONFIG.colors.accent;
        context.font = '700 10px "Press Start 2P", "Courier New", monospace';
        context.fillText(hint, width / 2, boxY + 62);
      }

      context.restore();
    }

    updateHud(state) {
      this.elements.score.textContent = String(state.score);
      this.elements.lines.textContent = String(state.lines);
      this.elements.level.textContent = String(state.level);
      this.elements.status.textContent = STATUS_LABELS[state.status] || "";
      this.elements.pauseButton.textContent = state.status === "paused" ? "RESUME" : "PAUSE";
      this.elements.pauseButton.disabled = state.status === "ready" || state.status === "gameover";
      this.elements.startButton.disabled = state.status === "playing";

      if (this.elements.statusLed) {
        this.elements.statusLed.dataset.state = state.status;
      }
    }
  }

  global.Tetris.CanvasRenderer = CanvasRenderer;
})(window);
