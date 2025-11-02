# 🎮 Minesweeper Game - Execution Plan

## 📊 Project Overview
Classic Minesweeper game with modern tech stack:
- **Backend**: FastAPI + WebSockets
- **Frontend**: HTML + Pixi.js (retro graphics)
- **Board**: 30x30 configurable grid
- **Mode**: Single player, local deployment

---

## 🏗️ Architecture

### Backend Structure
```
minesweeper/
├── .env                    # Configuration (board size, mine count)
├── .gitignore             # Ignore .env, __pycache__, etc.
├── requirements.txt       # Python dependencies
├── README.md              # Project documentation
├── backend/
│   ├── __init__.py
│   ├── main.py           # FastAPI app, WebSocket endpoint
│   ├── config.py         # Load .env configuration
│   ├── models.py         # Game state models
│   └── game_logic.py     # Minesweeper logic (board generation, reveal, flag)
└── frontend/
    ├── index.html        # Main HTML file
    ├── styles.css        # Retro styling
    └── js/
        ├── main.js       # App initialization, WebSocket connection
        ├── game.js       # Game state management
        └── renderer.js   # Pixi.js rendering logic
```

### WebSocket Communication Protocol
**Client → Server Messages:**
```json
{
  "type": "new_game",
  "data": {}
}

{
  "type": "reveal",
  "data": {
    "x": 5,
    "y": 10
  }
}

{
  "type": "flag",
  "data": {
    "x": 5,
    "y": 10
  }
}

{
  "type": "question",
  "data": {
    "x": 5,
    "y": 10
  }
}

{
  "type": "chord",
  "data": {
    "x": 5,
    "y": 10
  }
}
```

**Server → Client Messages:**
```json
{
  "type": "game_state",
  "data": {
    "board": [...],      // 2D array of cell states
    "game_over": false,
    "game_won": false,
    "mines_remaining": 150
  }
}

{
  "type": "error",
  "data": {
    "message": "Invalid move"
  }
}
```

---

## 🔧 Backend Implementation Details

### 1. Configuration (.env)
```env
BOARD_WIDTH=30
BOARD_HEIGHT=30
MINE_COUNT=150
```

### 2. Game State Model
**Cell States:**
- `hidden`: Not revealed yet
- `revealed`: Player clicked, shows number or empty
- `flagged`: Player marked as mine
- `questioned`: Player marked with "?"
- `mine`: Contains mine (server-side only until game over)

**Cell Data Structure:**
```python
{
  "x": int,
  "y": int,
  "is_mine": bool,
  "adjacent_mines": int,  # 0-8
  "state": str,           # "hidden", "revealed", "flagged", "questioned"
}
```

### 3. Game Logic Functions
- `create_board()`: Initialize 30x30 grid with random mine placement
- `calculate_adjacent_mines()`: Count mines around each cell
- `reveal_cell(x, y)`: Reveal single cell, auto-reveal if 0 adjacent
- `toggle_flag(x, y)`: Cycle through hidden → flagged → questioned → hidden
- `chord_reveal(x, y)`: Left+right click - reveal all adjacent if flags match mine count
- `check_win()`: Win if all non-mine cells revealed
- `get_client_board()`: Return sanitized board (hide mine locations)

### 4. WebSocket Handler
- Maintain game session per connection
- Parse incoming messages
- Execute game logic
- Broadcast updated game state

---

## 🎨 Frontend Implementation Details

### 1. Pixi.js Renderer Setup
**Canvas Size:**
- Cell size: 20x20 pixels (classic retro feel)
- Total canvas: 600x600 pixels (30 cells × 20px)
- Add borders/padding for UI elements

**Sprite/Texture Assets:**
- Hidden cell (raised, gray 3D effect)
- Revealed empty cell (flat, light gray)
- Numbers 1-8 (different colors like classic Minesweeper)
- Mine sprite (black circle with spikes)
- Flag sprite (red flag)
- Question mark sprite (black "?")
- Exploded mine (red background)

### 2. Input Handling
**Mouse Events:**
- `Left Click` → Reveal cell
- `Right Click` → Toggle flag/question
- `Left + Right Click (simultaneous)` → Chord reveal
- `Right Click Menu` → Prevent default context menu

**Visual Feedback:**
- Hover effect on cells
- Click animation (cell depression)
- Mine explosion animation (shake/flash)
- Win animation (all mines turn to flags)

### 3. UI Components
**Top Bar:**
- Mine counter (remaining mines = total - flagged)
- Reset button (smiley face - classic!)
- Timer (optional for future)

**Game Board:**
- Pixi.js canvas with cell grid
- Retro border styling

### 4. WebSocket Client
- Connect on page load
- Send player actions
- Receive and apply state updates
- Handle reconnection

---

## 🎯 Game Flow

### 1. Game Initialization
1. Server creates board with mines pre-placed
2. Client connects via WebSocket
3. Server sends initial game state (all cells hidden)
4. Client renders hidden board

### 2. Gameplay Loop
**Player Action:**
1. Player clicks cell
2. Client sends action to server
3. Server validates and updates game state
4. Server sends updated state to client
5. Client re-renders affected cells

**Auto-Reveal Logic:**
- If revealed cell has 0 adjacent mines
- Recursively reveal all 8 adjacent cells
- Stop recursion when hitting numbered cells

**Chord Reveal:**
- Player left+right clicks on revealed number
- Check if flagged neighbors == cell number
- If match, reveal all non-flagged neighbors
- If wrong, risk revealing mines (classic behavior)

### 3. Win/Loss Conditions
**Loss:**
- Player reveals a mine
- Show all mines on board
- Change smiley to dead face
- Game over, no more moves

**Win:**
- All non-mine cells revealed
- Auto-flag remaining mines
- Change smiley to cool face
- Game over

---

## 🎨 Retro Visual Design

### Color Palette
- **Background**: `#C0C0C0` (classic Windows gray)
- **Border Raised**: `#FFFFFF` (top/left), `#808080` (bottom/right)
- **Border Sunken**: `#808080` (top/left), `#FFFFFF` (bottom/right)
- **Numbers**:
  - 1: `#0000FF` (blue)
  - 2: `#008000` (green)
  - 3: `#FF0000` (red)
  - 4: `#000080` (dark blue)
  - 5: `#800000` (maroon)
  - 6: `#008080` (cyan)
  - 7: `#000000` (black)
  - 8: `#808080` (gray)

### Pixel Art Assets
- 3D beveled cell effect (2px border)
- Pixelated flag (8x8 inner sprite)
- Classic mine icon (circle with spikes)
- MS Sans Serif-like font

---

## 📦 Dependencies

### Backend (requirements.txt)
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
websockets==12.0
python-dotenv==1.0.0
pydantic==2.5.0
```

### Frontend
**Via CDN:**
- Pixi.js v7.x (latest stable)

**No build tools needed** - pure HTML/JS/CSS

---

## 🚀 Implementation Order

### Phase 1: Backend Foundation ⚙️
1. Setup project structure
2. Create `.env` and configuration loader
3. Implement game logic (board generation, reveal, flag)
4. Write unit tests for game logic
5. Setup FastAPI + WebSocket endpoint
6. Test WebSocket with simple client

### Phase 2: Frontend Foundation 🎨
7. Create HTML structure
8. Setup Pixi.js canvas and renderer
9. Draw static board (all hidden cells)
10. Test retro styling
11. Create sprite/texture system

### Phase 3: Integration 🔗
12. Connect WebSocket client
13. Implement reveal action (left click)
14. Implement flag/question toggle (right click)
15. Implement chord reveal (left+right click)
16. Add visual feedback and animations

### Phase 4: Polish & Testing ✨
17. Add win/loss screens
18. Add reset button
19. Add mine counter display
20. Test all edge cases
21. Optimize performance (30x30 = 900 cells)
22. Add error handling and reconnection

### Phase 5: Documentation 📝
23. Update README with setup instructions
24. Add inline code comments
25. Create demo screenshots

---

## 🧪 Testing Strategy

### Backend Tests
- Board generation (correct size, mine count)
- Adjacent mine calculation
- Reveal logic (single + auto-reveal)
- Flag/question toggle
- Chord reveal validation
- Win/loss detection

### Frontend Tests
- WebSocket connection
- User input handling
- Rendering performance (900 cells)
- State synchronization

### Integration Tests
- Full game playthrough
- Edge cases (corner cells, first click mine)
- Simultaneous actions

---

## ⚠️ Known Challenges & Solutions

### Challenge 1: Auto-Reveal Performance
**Problem**: Recursive reveal of 0-cells can cascade to hundreds of cells
**Solution**: Breadth-first search with visited set, batch update UI

### Challenge 2: Left+Right Click Detection
**Problem**: Browsers handle simultaneous mouse buttons differently
**Solution**: Track mousedown state for both buttons, trigger on second press

### Challenge 3: WebSocket State Management
**Problem**: Connection drops, state desync
**Solution**: Server sends full state on each update (small payload ~900 cells)

### Challenge 4: Pixi.js Rendering 900 Cells
**Problem**: Potential FPS drop with many sprites
**Solution**: Use sprite pool/reuse, update only changed cells

---

## 🎯 Success Criteria

- ✅ Game playable with all classic rules
- ✅ Retro visual aesthetic matches classic Minesweeper
- ✅ Smooth gameplay (no lag on 30x30 board)
- ✅ All mouse interactions work correctly
- ✅ Win/loss conditions properly detected
- ✅ No crashes or WebSocket errors
- ✅ Code is clean, commented, and maintainable

---

## 🔮 Future Enhancements (Not in Scope)
- Timer and scoring system
- Leaderboard with database
- Multiple difficulty presets
- Mobile touch support
- Multiplayer competitive mode
- Save/load game state
- Statistics tracking
- Sound effects
- Themes (beyond retro)

---

## 📝 Notes
- First click can be a mine (no guarantee) - map pre-generated
- Mine count: ~16% density (150/900) is challenging but fair
- Classic chord reveal behavior (risky but powerful)
- No undo functionality (classic rules)
- Game state fully managed on server (prevent cheating)

---

**Estimated Implementation Time**: 8-12 hours
**Complexity**: Medium
**Fun Factor**: High! 🎮

