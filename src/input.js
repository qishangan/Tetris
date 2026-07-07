(function (global) {
  "use strict";

  class InputHandler {
    constructor(game, controls) {
      this.game = game;
      document.addEventListener("keydown", (event) => this.onKeyDown(event));
      controls.addEventListener("click", (event) => this.onControlsClick(event));
    }

    onKeyDown(event) {
      const actionByKey = {
        ArrowLeft: "move-left",
        ArrowRight: "move-right",
        ArrowDown: "soft-drop",
        ArrowUp: "rotate",
        Space: "hard-drop",
        KeyP: "pause",
        KeyR: "reset",
        Enter: "start"
      };
      const action = actionByKey[event.code] || actionByKey[event.key];

      if (!action) {
        return;
      }

      event.preventDefault();
      this.runAction(action);
    }

    onControlsClick(event) {
      const button = event.target.closest("[data-action]");

      if (!button) {
        return;
      }

      this.runAction(button.dataset.action);
    }

    runAction(action) {
      switch (action) {
        case "start":
          this.game.start();
          break;
        case "pause":
          this.game.togglePause();
          break;
        case "reset":
          this.game.reset(true);
          break;
        case "move-left":
          this.game.moveLeft();
          break;
        case "move-right":
          this.game.moveRight();
          break;
        case "soft-drop":
          this.game.softDrop();
          break;
        case "hard-drop":
          this.game.hardDrop();
          break;
        case "rotate":
          this.game.rotate();
          break;
        default:
          break;
      }
    }
  }

  global.Tetris.InputHandler = InputHandler;
})(window);
