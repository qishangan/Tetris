(function (global) {
  "use strict";

  function byId(id) {
    return document.getElementById(id);
  }

  window.addEventListener("DOMContentLoaded", () => {
    const renderer = new global.Tetris.CanvasRenderer(byId("board"), byId("next"), {
      score: byId("score"),
      lines: byId("lines"),
      level: byId("level"),
      status: byId("status"),
      statusLed: byId("status-led"),
      startButton: byId("start-button"),
      pauseButton: byId("pause-button")
    });
    const game = new global.Tetris.Game(renderer);
    new global.Tetris.InputHandler(game, byId("controls"));
  });
})(window);
