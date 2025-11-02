"""Data models for Minesweeper game."""
from pydantic import BaseModel
from typing import Literal

CellState = Literal["hidden", "revealed", "flagged", "questioned"]


class Cell:
    """Represents a single cell in the Minesweeper board."""
    
    def __init__(self, x: int, y: int):
        self.x = x
        self.y = y
        self.is_mine = False
        self.adjacent_mines = 0
        self.state: CellState = "hidden"
    
    def to_dict(self, reveal_mines: bool = False):
        """Convert cell to dictionary for client."""
        return {
            "x": self.x,
            "y": self.y,
            "state": self.state,
            "adjacent_mines": self.adjacent_mines if self.state == "revealed" else 0,
            "is_mine": self.is_mine if (reveal_mines or self.state == "revealed") else False
        }


class GameAction(BaseModel):
    """Player action message."""
    type: Literal["new_game", "reveal", "flag", "question", "chord"]
    data: dict = {}


class GameStateMessage(BaseModel):
    """Game state message to client."""
    type: Literal["game_state", "error"]
    data: dict

