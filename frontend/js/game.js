/**
 * Game state manager for Minesweeper.
 * Handles game logic and user interactions.
 */

export class GameManager {
    constructor(initialBoard, sendActionCallback) {
        this.board = initialBoard;
        this.gameOver = false;
        this.gameWon = false;
        this.minesRemaining = 0;
        this.sendAction = sendActionCallback;
        
        // Mouse button state for chord detection
        this.leftMouseDown = false;
        this.rightMouseDown = false;
        this.chordCell = null;
    }
    
    /**
     * Update game state from server.
     */
    updateState(board, gameOver, gameWon, minesRemaining) {
        this.board = board;
        this.gameOver = gameOver;
        this.gameWon = gameWon;
        this.minesRemaining = minesRemaining;
    }
    
    /**
     * Get board dimensions.
     */
    getDimensions() {
        return {
            width: this.board[0]?.length || 0,
            height: this.board.length
        };
    }
    
    /**
     * Get cell at position.
     */
    getCell(x, y) {
        if (y >= 0 && y < this.board.length && x >= 0 && x < this.board[0].length) {
            return this.board[y][x];
        }
        return null;
    }
    
    /**
     * Handle left click on cell.
     */
    handleLeftClick(x, y) {
        if (this.gameOver || this.gameWon) return;
        
        const cell = this.getCell(x, y);
        if (!cell) return;
        
        // Can't reveal flagged cells
        if (cell.state === 'flagged') return;
        
        this.sendAction({
            type: 'reveal',
            data: { x, y }
        });
    }
    
    /**
     * Handle right click on cell.
     */
    handleRightClick(x, y) {
        if (this.gameOver || this.gameWon) return;
        
        const cell = this.getCell(x, y);
        if (!cell) return;
        
        // Can't flag revealed cells
        if (cell.state === 'revealed') return;
        
        this.sendAction({
            type: 'flag',
            data: { x, y }
        });
    }
    
    /**
     * Handle chord (left+right click) on cell.
     */
    handleChord(x, y) {
        if (this.gameOver || this.gameWon) return;
        
        const cell = this.getCell(x, y);
        if (!cell) return;
        
        // Can only chord on revealed cells
        if (cell.state !== 'revealed') return;
        
        this.sendAction({
            type: 'chord',
            data: { x, y }
        });
    }
    
    /**
     * Track mouse button down for chord detection.
     */
    handleMouseDown(button, x, y) {
        if (button === 0) { // Left button
            this.leftMouseDown = true;
        } else if (button === 2) { // Right button
            this.rightMouseDown = true;
        }
        
        // Check if both buttons are now pressed
        if (this.leftMouseDown && this.rightMouseDown) {
            this.chordCell = { x, y };
        }
    }
    
    /**
     * Track mouse button up for chord detection.
     */
    handleMouseUp(button, x, y) {
        const wasChording = this.leftMouseDown && this.rightMouseDown;
        
        if (button === 0) { // Left button
            this.leftMouseDown = false;
        } else if (button === 2) { // Right button
            this.rightMouseDown = false;
        }
        
        // Execute chord if both buttons were pressed
        if (wasChording && this.chordCell) {
            this.handleChord(this.chordCell.x, this.chordCell.y);
            this.chordCell = null;
        }
    }
}

