"""Core Minesweeper game logic."""
import random
from typing import List, Set, Tuple
from models import Cell
from config import BOARD_WIDTH, BOARD_HEIGHT, MINE_COUNT


class MinesweeperGame:
    """Manages the Minesweeper game state and logic."""
    
    def __init__(self):
        self.width = BOARD_WIDTH
        self.height = BOARD_HEIGHT
        self.mine_count = MINE_COUNT
        self.board: List[List[Cell]] = []
        self.game_over = False
        self.game_won = False
        self.revealed_count = 0
        self.flag_count = 0
        self.create_board()
    
    def create_board(self):
        """Initialize board with mines and calculate adjacent mine counts."""
        # Create empty board
        self.board = [[Cell(x, y) for x in range(self.width)] for y in range(self.height)]
        
        # Place mines randomly
        total_cells = self.width * self.height
        mine_positions = random.sample(range(total_cells), self.mine_count)
        
        for pos in mine_positions:
            y = pos // self.width
            x = pos % self.width
            self.board[y][x].is_mine = True
        
        # Calculate adjacent mines for each cell
        for y in range(self.height):
            for x in range(self.width):
                if not self.board[y][x].is_mine:
                    self.board[y][x].adjacent_mines = self._count_adjacent_mines(x, y)
    
    def _count_adjacent_mines(self, x: int, y: int) -> int:
        """Count mines in the 8 adjacent cells."""
        count = 0
        for dy in [-1, 0, 1]:
            for dx in [-1, 0, 1]:
                if dx == 0 and dy == 0:
                    continue
                nx, ny = x + dx, y + dy
                if 0 <= nx < self.width and 0 <= ny < self.height:
                    if self.board[ny][nx].is_mine:
                        count += 1
        return count
    
    def _get_adjacent_cells(self, x: int, y: int) -> List[Tuple[int, int]]:
        """Get coordinates of all adjacent cells."""
        adjacent = []
        for dy in [-1, 0, 1]:
            for dx in [-1, 0, 1]:
                if dx == 0 and dy == 0:
                    continue
                nx, ny = x + dx, y + dy
                if 0 <= nx < self.width and 0 <= ny < self.height:
                    adjacent.append((nx, ny))
        return adjacent
    
    def reveal_cell(self, x: int, y: int) -> bool:
        """
        Reveal a cell and auto-reveal adjacent cells if it has 0 adjacent mines.
        Returns True if successful, False if invalid move.
        """
        if self.game_over or self.game_won:
            return False
        
        if not (0 <= x < self.width and 0 <= y < self.height):
            return False
        
        cell = self.board[y][x]
        
        # Can't reveal flagged or questioned cells
        if cell.state in ["flagged", "questioned"]:
            return False
        
        # Already revealed
        if cell.state == "revealed":
            return False
        
        # Reveal the cell
        cell.state = "revealed"
        self.revealed_count += 1
        
        # Hit a mine - game over
        if cell.is_mine:
            self.game_over = True
            return True
        
        # Auto-reveal adjacent cells if no adjacent mines
        if cell.adjacent_mines == 0:
            self._auto_reveal(x, y)
        
        # Check win condition
        self._check_win()
        
        return True
    
    def _auto_reveal(self, x: int, y: int):
        """Recursively reveal adjacent cells when a 0-mine cell is revealed."""
        queue = [(x, y)]
        visited: Set[Tuple[int, int]] = {(x, y)}
        
        while queue:
            cx, cy = queue.pop(0)
            
            for nx, ny in self._get_adjacent_cells(cx, cy):
                if (nx, ny) in visited:
                    continue
                
                visited.add((nx, ny))
                cell = self.board[ny][nx]
                
                # Skip if already revealed, flagged, or questioned
                if cell.state != "hidden":
                    continue
                
                # Don't reveal mines
                if cell.is_mine:
                    continue
                
                # Reveal this cell
                cell.state = "revealed"
                self.revealed_count += 1
                
                # If it also has 0 adjacent mines, add to queue
                if cell.adjacent_mines == 0:
                    queue.append((nx, ny))
    
    def toggle_flag(self, x: int, y: int) -> bool:
        """
        Cycle cell state: hidden → flagged → questioned → hidden.
        Returns True if successful.
        """
        if self.game_over or self.game_won:
            return False
        
        if not (0 <= x < self.width and 0 <= y < self.height):
            return False
        
        cell = self.board[y][x]
        
        # Can't flag revealed cells
        if cell.state == "revealed":
            return False
        
        # Cycle through states
        if cell.state == "hidden":
            cell.state = "flagged"
            self.flag_count += 1
        elif cell.state == "flagged":
            cell.state = "questioned"
            self.flag_count -= 1
        elif cell.state == "questioned":
            cell.state = "hidden"
        
        return True
    
    def chord_reveal(self, x: int, y: int) -> bool:
        """
        Left+Right click on revealed cell: reveal all adjacent cells if flags match count.
        Returns True if successful.
        """
        if self.game_over or self.game_won:
            return False
        
        if not (0 <= x < self.width and 0 <= y < self.height):
            return False
        
        cell = self.board[y][x]
        
        # Can only chord on revealed cells with adjacent mines
        if cell.state != "revealed" or cell.adjacent_mines == 0:
            return False
        
        # Count adjacent flags
        adjacent_cells = self._get_adjacent_cells(x, y)
        flagged_count = sum(
            1 for nx, ny in adjacent_cells
            if self.board[ny][nx].state == "flagged"
        )
        
        # Flags must match the number
        if flagged_count != cell.adjacent_mines:
            return False
        
        # Reveal all non-flagged adjacent cells
        for nx, ny in adjacent_cells:
            adj_cell = self.board[ny][nx]
            if adj_cell.state == "hidden" or adj_cell.state == "questioned":
                self.reveal_cell(nx, ny)
        
        return True
    
    def _check_win(self):
        """Check if the player has won (all non-mine cells revealed)."""
        total_cells = self.width * self.height
        if self.revealed_count == total_cells - self.mine_count:
            self.game_won = True
    
    def get_client_board(self) -> List[List[dict]]:
        """
        Get board state for client.
        Reveals all mines only if game is over.
        """
        reveal_mines = self.game_over or self.game_won
        return [
            [cell.to_dict(reveal_mines) for cell in row]
            for row in self.board
        ]
    
    def get_mines_remaining(self) -> int:
        """Calculate mines remaining (total mines - flags placed)."""
        return self.mine_count - self.flag_count
    
    def reset(self):
        """Start a new game."""
        self.game_over = False
        self.game_won = False
        self.revealed_count = 0
        self.flag_count = 0
        self.create_board()

