# 🎮 Tetris 俄罗斯方块

一个用纯 HTML/CSS/JavaScript 构建的桌面端俄罗斯方块游戏。

## 快速开始

直接在浏览器中打开 `index.html` 即可运行：

```
# 方式一：双击 index.html
# 方式二：用本地服务器
npx serve .
# 或
python -m http.server 8000
```

## 本地验证

PowerShell：

```
Get-ChildItem src -Filter *.js | ForEach-Object { node --check $_.FullName }
node tests/game-logic.test.js
```

## 操作说明

| 按键 | 功能 |
|------|------|
| ← → | 左右移动 |
| ↑ | 旋转 |
| ↓ | 加速下落 |
| 空格 | 直接落底 |
| P | 暂停/继续 |
| R | 重新开始 |

## 项目结构

```
tetris/
├── index.html          # 主页面
├── style.css           # 样式
├── src/
│   ├── constants.js    # 游戏常量（方块形状、颜色）
│   ├── board.js        # 棋盘逻辑
│   ├── tetromino.js    # 方块逻辑
│   ├── game.js         # 游戏主循环
│   ├── renderer.js     # 画面渲染
│   ├── input.js        # 键盘输入
│   └── main.js         # 入口文件
├── tests/
│   └── game-logic.test.js
├── .gitignore
├── README.md
└── LICENSE
```

## 技术栈

- 纯 vanilla JavaScript (ES6+)
- HTML5 Canvas 渲染
- 无构建工具，无依赖

## License

MIT
