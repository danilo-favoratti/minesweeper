"""FastAPI server with WebSocket for Minesweeper game."""
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from game_logic import MinesweeperGame
from models import GameAction, GameStateMessage

app = FastAPI(title="Minesweeper")

# Serve frontend static files
import os
FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.get("/")
async def root():
    """Serve the main HTML page."""
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for game communication."""
    await websocket.accept()
    
    # Create a new game instance for this connection
    game = MinesweeperGame()
    
    # Send initial game state
    await send_game_state(websocket, game)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            try:
                action = GameAction(**message)
                
                # Handle different action types
                if action.type == "new_game":
                    game.reset()
                    await send_game_state(websocket, game)
                
                elif action.type == "reveal":
                    x = action.data.get("x")
                    y = action.data.get("y")
                    if x is not None and y is not None:
                        game.reveal_cell(x, y)
                        await send_game_state(websocket, game)
                
                elif action.type == "flag":
                    x = action.data.get("x")
                    y = action.data.get("y")
                    if x is not None and y is not None:
                        game.toggle_flag(x, y)
                        await send_game_state(websocket, game)
                
                elif action.type == "chord":
                    x = action.data.get("x")
                    y = action.data.get("y")
                    if x is not None and y is not None:
                        game.chord_reveal(x, y)
                        await send_game_state(websocket, game)
            
            except Exception as e:
                # Send error message
                error_msg = GameStateMessage(
                    type="error",
                    data={"message": str(e)}
                )
                await websocket.send_text(error_msg.model_dump_json())
    
    except WebSocketDisconnect:
        print("Client disconnected")


async def send_game_state(websocket: WebSocket, game: MinesweeperGame):
    """Send current game state to client."""
    state_msg = GameStateMessage(
        type="game_state",
        data={
            "board": game.get_client_board(),
            "game_over": game.game_over,
            "game_won": game.game_won,
            "mines_remaining": game.get_mines_remaining()
        }
    )
    await websocket.send_text(state_msg.model_dump_json())


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

