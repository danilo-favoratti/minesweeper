"""Configuration loader for Minesweeper game."""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Game configuration
BOARD_WIDTH = int(os.getenv("BOARD_WIDTH", "30"))
BOARD_HEIGHT = int(os.getenv("BOARD_HEIGHT", "30"))
MINE_COUNT = int(os.getenv("MINE_COUNT", "150"))

# Validation
if MINE_COUNT >= BOARD_WIDTH * BOARD_HEIGHT:
    raise ValueError(f"Mine count ({MINE_COUNT}) must be less than total cells ({BOARD_WIDTH * BOARD_HEIGHT})")

if BOARD_WIDTH < 5 or BOARD_HEIGHT < 5:
    raise ValueError("Board dimensions must be at least 5x5")

