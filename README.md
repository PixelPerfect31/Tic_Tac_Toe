# 🎮 Tic-Tac-Toe AI — Minimax Algorithm

> An intelligent Tic-Tac-Toe game where you play against an **unbeatable AI** powered by the **Minimax algorithm** with **Alpha-Beta Pruning**. Features a stunning glassmorphism UI, multiple difficulty levels, sound effects, dark/light mode, and score tracking.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Problem Statement](#-problem-statement)
- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Algorithm Explanation](#-algorithm-explanation)
- [Time Complexity Analysis](#-time-complexity-analysis)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation Guide](#-installation-guide)
- [How to Play](#-how-to-play)
- [Deployment Instructions](#-deployment-instructions)
- [Future Enhancements](#-future-enhancements)
- [License](#-license)

---

## 🎯 Project Overview

This project demonstrates key concepts of **Artificial Intelligence**, **Game Theory**, and **Search Algorithms** through an interactive Tic-Tac-Toe game. The AI opponent uses the **Minimax algorithm** — a recursive decision-making strategy used in two-player zero-sum games — enhanced with **Alpha-Beta Pruning** for performance optimization.

The game features a premium, modern user interface with:
- Glassmorphism design aesthetic
- Smooth animations and transitions
- Multiple difficulty levels
- Synthesized sound effects (no external audio files)
- Persistent scores and preferences

---

## 📝 Problem Statement

Design and implement a Tic-Tac-Toe game where:

1. A **human player (X)** competes against an **AI opponent (O)**.
2. The AI must be **unbeatable on Hard difficulty** — it should win or draw every game.
3. The AI must evaluate **all possible future game states** and choose the **optimal move** every time.
4. The solution must use the **Minimax algorithm** with **Alpha-Beta Pruning** for efficiency.
5. The game must provide an engaging, polished user experience.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **Minimax AI** | Unbeatable AI using Minimax with Alpha-Beta Pruning |
| 📊 **3 Difficulty Levels** | Easy (random), Medium (mixed), Hard (minimax) |
| 🏆 **Score Tracking** | Persistent scores saved in localStorage |
| 📜 **Move History** | Real-time log of all moves made |
| 🌗 **Dark/Light Theme** | Toggle between themes with persistence |
| 🔊 **Sound Effects** | Synthesized audio via Web Audio API |
| 🎊 **Confetti Celebration** | Canvas-based confetti on player win |
| 💫 **Animations** | Smooth transitions, hover effects, win highlighting |
| 📱 **Responsive Design** | Works on mobile, tablet, and desktop |
| ♿ **Accessible** | ARIA labels, keyboard navigation, reduced motion support |
| 🔄 **Restart/Reset** | Restart game or reset all scores |
| 🧠 **AI Thinking Indicator** | Visual feedback while AI computes |

---

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │  Header   │  │  Game Board   │  │  Side Panels  │  │
│  │  Controls │  │  Status Bar   │  │  Score/History│  │
│  └──────────┘  └──────────────┘  └───────────────┘  │
├─────────────────────────────────────────────────────┤
│                     GAME ENGINE                      │
│  ┌──────────────────────────────────────────────┐    │
│  │  State Management    │  Event Handling        │    │
│  │  Board Array [9]     │  Click / Keyboard      │    │
│  │  Score Tracking      │  Theme / Sound Toggle  │    │
│  └──────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────┤
│                     AI MODULE                        │
│  ┌────────────┐  ┌────────────┐  ┌──────────────┐   │
│  │   Easy AI   │  │  Medium AI  │  │   Hard AI    │   │
│  │  (Random)   │  │  (Mixed)    │  │  (Minimax +  │   │
│  │             │  │             │  │  Alpha-Beta) │   │
│  └────────────┘  └────────────┘  └──────────────┘   │
├─────────────────────────────────────────────────────┤
│                  PERSISTENCE LAYER                   │
│        localStorage: scores, theme, sound            │
└─────────────────────────────────────────────────────┘
```

### Component Breakdown

| Component | File | Responsibility |
|-----------|------|----------------|
| **Structure** | `index.html` | Semantic HTML layout, accessibility markup |
| **Styling** | `style.css` | Design system, themes, animations, responsiveness |
| **Logic** | `script.js` | Game engine, AI algorithms, event handling, audio |

---

## 🧠 Algorithm Explanation

### Minimax Algorithm

Minimax is a **recursive backtracking algorithm** used in decision-making and game theory for two-player, zero-sum games.

#### Core Concept

The algorithm operates on the principle that:
- One player (the **Maximizer** / AI) tries to **maximize** their score.
- The other player (the **Minimizer** / Human) tries to **minimize** the AI's score.

#### How It Works — Step by Step

```
1. Start at the current game state
2. For each empty cell:
   a. Simulate placing the current player's mark
   b. Recursively call minimax for the opponent
   c. Undo the move (backtrack)
   d. Track the best score
3. Return the best score found

Score evaluation:
  • AI wins:    +10 - depth  (prefer faster wins)
  • Human wins: -10 + depth  (prefer slower losses)
  • Draw:        0
```

#### Visual Example

```
Current Board:        AI evaluates all possible moves:
                      
  X | O | X              Move 5 → Score: 0  (Draw)
 ───┼───┼───              Move 7 → Score: -10 (Human wins!)
  O |   |                 Move 8 → Score: +10 (AI wins!)  ← BEST
 ───┼───┼───
    |   |              AI chooses cell 8 (bottom-right)
```

#### Pseudocode

```
function minimax(board, depth, isMaximizing):
    if AI wins:     return +10 - depth
    if Human wins:  return -10 + depth
    if draw:        return 0

    if isMaximizing:  // AI's turn
        bestScore = -∞
        for each empty cell:
            place AI mark
            score = minimax(board, depth+1, false)
            undo move
            bestScore = max(bestScore, score)
        return bestScore

    else:  // Human's turn
        bestScore = +∞
        for each empty cell:
            place Human mark
            score = minimax(board, depth+1, true)
            undo move
            bestScore = min(bestScore, score)
        return bestScore
```

---

### Alpha-Beta Pruning

Alpha-Beta Pruning is an **optimization technique** applied on top of Minimax that **eliminates branches** of the game tree which cannot possibly influence the final decision.

#### How It Improves Performance

```
Without Alpha-Beta:
  Nodes evaluated ≈ 9! = 362,880 (worst case)

With Alpha-Beta:
  Nodes evaluated ≈ √362,880 ≈ 600 (best case)

Speedup: ~600x faster!
```

#### Key Parameters

| Parameter | Role | Initial Value |
|-----------|------|---------------|
| **α (Alpha)** | Best score the **Maximizer** can guarantee | -∞ |
| **β (Beta)** | Best score the **Minimizer** can guarantee | +∞ |

#### Pruning Rule

```
If α ≥ β at any node → PRUNE (skip remaining children)
```

This works because:
- If the Maximizer already has a guaranteed score of α
- And the Minimizer found a path scoring ≤ β where β ≤ α
- Then the Maximizer will NEVER choose this branch
- So we can safely skip it

#### Visual Example

```
          MAX (AI)
         /    |    \
      3     PRUNE    ?     ← After seeing 3, if β≤3 → prune
     / \      |
   MIN  MIN  ...
   /\    /\
  3  5  2  ?  ← After seeing 2 (< 3), we know MIN will
               pick ≤2, so MAX ignores this entire branch
```

---

### Why the AI Is Unbeatable (Hard Mode)

1. **Exhaustive Search**: Minimax explores **every possible** future game state.
2. **Optimal Play**: At each level, the algorithm assumes both players play **perfectly**.
3. **Complete Information**: Tic-Tac-Toe has no hidden information or randomness.
4. **Solved Game**: Tic-Tac-Toe is a **solved game** — with optimal play from both sides, it always ends in a draw.
5. **No Heuristics**: Unlike Chess or Go, the state space is small enough for exact computation — no approximation needed.

**Result**: On Hard difficulty, the AI will **never lose**. The best a human can achieve is a **draw**.

---

## ⏱ Time Complexity Analysis

| Aspect | Minimax Only | Minimax + Alpha-Beta |
|--------|-------------|---------------------|
| **Time (worst)** | O(b^d) = O(9!) ≈ 362,880 | O(b^(d/2)) ≈ 600 |
| **Time (average)** | ~150,000 nodes | ~800 nodes |
| **Space** | O(d) = O(9) | O(d) = O(9) |
| **Branching Factor (b)** | ≤ 9 | ≤ 9 |
| **Max Depth (d)** | 9 | 9 |

> **Note**: Space complexity is O(d) because minimax uses recursion with depth d stack frames. Each frame stores a constant amount of data.

---

## 🛠 Technology Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Semantic structure, accessibility (ARIA) |
| **CSS3** | Glassmorphism design, animations, responsive layout, CSS custom properties |
| **JavaScript (ES6+)** | Game logic, Minimax AI, Web Audio API, Canvas API, localStorage |
| **Web Audio API** | Synthesized sound effects (no external files) |
| **Canvas API** | Confetti celebration animation |
| **localStorage** | Persistent scores, theme, and sound preferences |

---

## 📂 Project Structure

```
TIC TAC/
├── index.html          # Main HTML document
├── style.css           # Complete design system and styles
├── script.js           # Game engine + Minimax AI + features
└── README.md           # Documentation (this file)
```

### File Descriptions

| File | Lines | Description |
|------|-------|-------------|
| `index.html` | ~120 | Semantic HTML5 with ARIA attributes, meta tags for SEO |
| `style.css` | ~600 | CSS custom properties, glassmorphism, animations, dark/light themes, responsive breakpoints |
| `script.js` | ~550 | IIFE-wrapped game engine with Minimax AI, Alpha-Beta Pruning, Web Audio, Canvas confetti |
| `README.md` | — | Comprehensive project documentation |

---

## 🚀 Installation Guide

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- No build tools, frameworks, or servers required!

### Steps

1. **Clone or download** the project:
   ```bash
   git clone <repository-url>
   cd "TIC TAC"
   ```

2. **Open the game** — simply double-click `index.html` or:
   ```bash
   # macOS
   open index.html

   # Windows
   start index.html

   # Linux
   xdg-open index.html
   ```

3. **Play!** 🎮

### Using a Local Server (Optional)

For the best experience (e.g., if Web Audio requires a secure context):

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .

# Then open: http://localhost:8000
```

---

## 🕹 How to Play

1. **You are X** — you always go first.
2. **Click any empty cell** to place your mark.
3. The **AI (O)** will respond automatically.
4. Get **three in a row** (horizontal, vertical, or diagonal) to win!
5. Use the **difficulty selector** to change the AI's strength:
   - ☘️ **Easy**: Random moves — great for beginners
   - ⚡ **Medium**: Blocks wins and sometimes plays optimally
   - 🧠 **Hard**: Unbeatable Minimax AI
6. Toggle **🌙 Dark/Light mode** and **🔊 Sound** with the header buttons.
7. View your **move history** in the right panel.
8. Track your **scores** in the left panel.

---

## 🌐 Deployment Instructions

### GitHub Pages

1. Push the project to a GitHub repository.
2. Go to **Settings → Pages**.
3. Set source to **main branch** and **/ (root)**.
4. Your game will be live at `https://<username>.github.io/<repo-name>/`.

### Netlify

1. Drag and drop the project folder into [Netlify Drop](https://app.netlify.com/drop).
2. Your site is instantly deployed!

### Vercel

```bash
npx vercel --prod
```

### Any Static Host

This is a purely static site (HTML + CSS + JS). It can be deployed on **any** static hosting platform — no server-side processing needed.

---

## 🔮 Future Enhancements

| Enhancement | Description |
|-------------|-------------|
| 🎮 **Player vs Player** | Local multiplayer mode |
| 🌐 **Online Multiplayer** | WebSocket-based real-time matches |
| 📊 **Game Analytics** | Win rate charts, average moves per game |
| 🔄 **Undo/Redo** | Step backward and forward through moves |
| 🎨 **Custom Themes** | User-selectable color palettes |
| 📐 **4×4 / 5×5 Boards** | Larger grids with adjusted win conditions |
| 🤖 **Multiple AI Algorithms** | Compare Minimax vs MCTS vs Neural Networks |
| 💾 **Game Replay** | Save and replay past games |
| 🏅 **Achievements** | Unlockable badges for milestones |
| 📱 **PWA Support** | Installable as a Progressive Web App |

---

## 📄 License

This project is open-source and available under the [MIT License](https://opensource.org/licenses/MIT).

---

<div align="center">

**Built with ❤️ — Powered by Minimax + Alpha-Beta Pruning**

*Tic-Tac-Toe AI © 2026*

</div>
