(function (global) {
  "use strict";

  const {
    Board,
    CONFIG,
    PieceBag,
    rotateMatrix,
    spawnPosition
  } = global.Tetris;

  class Game {
    constructor(renderer) {
      this.board = new Board();
      this.renderer = renderer;
      this.loop = this.loop.bind(this);
      this.reset(false);
      requestAnimationFrame(this.loop);
    }

    reset(autoStart) {
      this.board.reset();
      this.bag = new PieceBag();
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.dropCounter = 0;
      this.lastTime = 0;
      this.status = "ready";
      this.current = this.bag.next();
      this.next = this.bag.next();

      if (autoStart) {
        this.start();
      } else {
        this.render();
      }
    }

    start() {
      if (this.status === "gameover") {
        this.reset(false);
      }

      if (this.status === "ready" || this.status === "paused") {
        this.status = "playing";
        this.dropCounter = 0;
        this.lastTime = performance.now();
        this.render();
      }
    }

    togglePause() {
      if (this.status === "playing") {
        this.status = "paused";
      } else if (this.status === "paused") {
        this.status = "playing";
        this.lastTime = performance.now();
      }

      this.render();
    }

    moveLeft() {
      this.tryMove(-1, 0);
    }

    moveRight() {
      this.tryMove(1, 0);
    }

    softDrop() {
      if (!this.isPlaying()) {
        return;
      }

      if (this.tryMove(0, 1)) {
        this.score += 1;
      } else {
        this.lockPiece();
      }
    }

    hardDrop() {
      if (!this.isPlaying()) {
        return;
      }

      let distance = 0;
      while (this.tryMove(0, 1)) {
        distance += 1;
      }

      this.score += distance * 2;
      this.lockPiece();
    }

    rotate() {
      if (!this.isPlaying()) {
        return;
      }

      const rotated = rotateMatrix(this.current.matrix);
      const wallKicks = [0, -1, 1, -2, 2];

      for (const offset of wallKicks) {
        const position = {
          x: this.current.position.x + offset,
          y: this.current.position.y
        };

        if (this.board.isValidPosition(this.current, position, rotated)) {
          this.current.matrix = rotated;
          this.current.position = position;
          return;
        }
      }
    }

    tryMove(dx, dy) {
      if (!this.isPlaying()) {
        return false;
      }

      const position = {
        x: this.current.position.x + dx,
        y: this.current.position.y + dy
      };

      if (!this.board.isValidPosition(this.current, position)) {
        return false;
      }

      this.current.position = position;
      return true;
    }

    update(time) {
      if (this.lastTime === 0) {
        this.lastTime = time;
      }

      const delta = time - this.lastTime;
      this.lastTime = time;

      if (!this.isPlaying()) {
        return;
      }

      this.dropCounter += delta;

      if (this.dropCounter >= this.dropInterval()) {
        this.dropCounter = 0;

        if (!this.tryMove(0, 1)) {
          this.lockPiece();
        }
      }
    }

    lockPiece() {
      this.board.merge(this.current);

      const cleared = this.board.clearLines();
      if (cleared > 0) {
        this.lines += cleared;
        this.score += CONFIG.scoreByLines[cleared] * this.level;
        this.level = Math.floor(this.lines / CONFIG.levelEveryLines) + 1;
      }

      this.spawnPiece();
    }

    spawnPiece() {
      this.current = this.next;
      this.current.position = spawnPosition(this.current.matrix);
      this.next = this.bag.next();

      if (!this.board.isValidPosition(this.current)) {
        this.status = "gameover";
      }
    }

    dropInterval() {
      return Math.max(
        CONFIG.minDropMs,
        CONFIG.baseDropMs - (this.level - 1) * CONFIG.dropStepMs
      );
    }

    ghostPosition() {
      if (!this.current) {
        return null;
      }

      const position = {
        x: this.current.position.x,
        y: this.current.position.y
      };

      while (this.board.isValidPosition(this.current, { x: position.x, y: position.y + 1 })) {
        position.y += 1;
      }

      return position;
    }

    isPlaying() {
      return this.status === "playing";
    }

    loop(time) {
      this.update(time);
      this.render();
      requestAnimationFrame(this.loop);
    }

    render() {
      this.renderer.render({
        grid: this.board.snapshot(),
        current: this.current,
        next: this.next,
        ghostPosition: this.ghostPosition(),
        score: this.score,
        lines: this.lines,
        level: this.level,
        status: this.status
      });
    }
  }

  global.Tetris.Game = Game;
})(window);
