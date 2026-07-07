const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const sandbox = {
  console,
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0
};
sandbox.window = sandbox;

[
  "src/constants.js",
  "src/board.js",
  "src/tetromino.js",
  "src/game.js"
].forEach((file) => {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInNewContext(source, sandbox, { filename: file });
});

const { Board, Game, Tetromino, rotateMatrix } = sandbox.Tetris;
const plain = (value) => JSON.parse(JSON.stringify(value));

const board = new Board(4, 4);
board.grid[3] = ["I", "I", "I", "I"];
board.grid[2] = [null, "T", null, null];
assert.strictEqual(board.clearLines(), 1);
assert.deepStrictEqual(plain(board.grid[0]), [null, null, null, null]);
assert.deepStrictEqual(plain(board.grid[3]), [null, "T", null, null]);

const piece = new Tetromino("T");
assert.strictEqual(piece.type, "T");
assert.strictEqual(piece.position.x, 3);
assert.deepStrictEqual(plain(rotateMatrix(piece.matrix)), [
  [0, 1, 0],
  [0, 1, 1],
  [0, 1, 0]
]);

const renderer = { render: () => {} };
const game = new Game(renderer);
game.start();
assert.strictEqual(game.status, "playing");
game.hardDrop();
assert.ok(game.score >= 0);
assert.ok(game.current);
assert.ok(game.next);

console.log("game logic smoke test passed");
