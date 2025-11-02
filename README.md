# 🎮 Minesweeper

Classic Minesweeper game with modern tech stack featuring a retro Windows 95/98 aesthetic.

## 🚀 Tech Stack

- **Backend**: FastAPI + WebSockets
- **Frontend**: HTML + Pixi.js
- **Style**: Retro Windows 95/98 UI

## 📋 Features

✅ Classic Minesweeper gameplay  
✅ 30x30 configurable board  
✅ Real-time WebSocket communication  
✅ Flag mines (right click)  
✅ Question marks (right click on flagged cell)  
✅ Chord reveal (left + right click together)  
✅ Auto-reveal adjacent empty cells  
✅ Retro pixel-perfect graphics  

## 🛠️ Setup

### Prerequisites

- Python 3.8+
- pip

### Installation

1. **Clone or navigate to the project directory**

2. **Create a virtual environment** (recommended)
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Create `.env` file** (optional - default values are already set)
```env
BOARD_WIDTH=30
BOARD_HEIGHT=30
MINE_COUNT=150
```

## 🎮 Running the Game

1. **Start the server**
```bash
python3 backend/main.py
```

Or using uvicorn directly:
```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

2. **Open your browser**
```
http://localhost:8000
```

3. **Play!**
- **Left Click**: Reveal cell
- **Right Click**: Flag/Question mark
- **Left + Right Click**: Chord reveal (reveal adjacent cells if flags match)
- **Reset Button**: Start new game

## 🎯 Game Rules

### Objective
Reveal all non-mine cells without clicking on any mines!

### Controls
- **Left Click** on hidden cell → Reveal it
- **Right Click** on hidden cell → Cycle through: Hidden → Flag 🚩 → Question ❓ → Hidden
- **Left + Right Click** on revealed number → Chord reveal (reveals all adjacent cells if you've flagged the correct number of mines)

### Win Condition
Reveal all cells that don't contain mines

### Lose Condition
Click on a mine 💣

## ⚙️ Configuration

Edit the `.env` file to customize your game:

```env
BOARD_WIDTH=30      # Board width (minimum 5)
BOARD_HEIGHT=30     # Board height (minimum 5)
MINE_COUNT=150      # Number of mines (must be less than total cells)
```

**Mine Density**: 150 mines on 30x30 = 16.7% density (challenging!)

## 📁 Project Structure

```
minesweeper/
├── .env                    # Configuration file
├── .gitignore             
├── requirements.txt        # Python dependencies
├── README.md              
├── execution-plan.md       # Detailed technical plan
├── backend/
│   ├── __init__.py
│   ├── main.py            # FastAPI app & WebSocket endpoint
│   ├── config.py          # Configuration loader
│   ├── models.py          # Data models
│   └── game_logic.py      # Core game logic
└── frontend/
    ├── index.html         # Main HTML
    ├── styles.css         # Retro styling
    └── js/
        ├── main.js        # App initialization & WebSocket
        ├── game.js        # Game state management
        └── renderer.js    # Pixi.js rendering
```

## 🎨 Classic Minesweeper Colors

Numbers are color-coded like the original:
- 1 = Blue 🔵
- 2 = Green 🟢
- 3 = Red 🔴
- 4 = Dark Blue 🔵
- 5 = Maroon 🔴
- 6 = Cyan 🔵
- 7 = Black ⚫
- 8 = Gray ⚪

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Make sure the server is running on port 8000
- Check if another application is using port 8000
- Try accessing via `http://localhost:8000` instead of `http://127.0.0.1:8000`

### Board Not Displaying
- Check browser console for errors
- Make sure Pixi.js loaded correctly (check Network tab)
- Try refreshing the page

### Game Feels Laggy
- The 30x30 board has 900 cells - this is normal on slower machines
- Try reducing board size in `.env` file (e.g., 20x20 with 80 mines)

## 🔮 Future Enhancements

- ⏱️ Timer and scoring system
- 🏆 Leaderboard
- 📱 Mobile support
- 🎵 Sound effects
- 🎨 Multiple themes
- 💾 Save/load game state
- 👥 Multiplayer mode

## 📄 License

Free to use and modify!

## 🎉 Have Fun!

Good luck avoiding those mines! 💣🚩

---

**Made with ❤️ using FastAPI and Pixi.js**

