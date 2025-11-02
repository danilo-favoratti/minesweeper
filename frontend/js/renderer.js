/**
 * Pixi.js renderer for Minesweeper game.
 * Handles all visual rendering and user input.
 */

export class Renderer {
    constructor(gameManager) {
        this.game = gameManager;
        
        // Configuration
        this.cellSize = 20;
        const dims = this.game.getDimensions();
        this.boardWidth = dims.width;
        this.boardHeight = dims.height;
        
        // Create Pixi application (v7 compatible)
        this.app = new PIXI.Application({
            width: this.boardWidth * this.cellSize,
            height: this.boardHeight * this.cellSize,
            backgroundColor: 0xC0C0C0,
            antialias: false
        });
        
        // Container for all cells
        this.cellContainer = new PIXI.Container();
        this.app.stage.addChild(this.cellContainer);
        
        // Cell sprites (2D array)
        this.cellSprites = [];
        
        // Colors for numbers (classic Minesweeper)
        this.numberColors = [
            0x000000, // 0 - not used
            0x0000FF, // 1 - blue
            0x008000, // 2 - green
            0xFF0000, // 3 - red
            0x000080, // 4 - dark blue
            0x800000, // 5 - maroon
            0x008080, // 6 - cyan
            0x000000, // 7 - black
            0x808080  // 8 - gray
        ];
        
        // Initialize cells
        this.initializeCells();
        
        // Setup input handlers
        this.setupInputHandlers();
    }
    
    /**
     * Initialize all cell sprites.
     */
    initializeCells() {
        for (let y = 0; y < this.boardHeight; y++) {
            this.cellSprites[y] = [];
            for (let x = 0; x < this.boardWidth; x++) {
                const cellContainer = new PIXI.Container();
                cellContainer.x = x * this.cellSize;
                cellContainer.y = y * this.cellSize;
                cellContainer.interactive = true;
                cellContainer.cursor = 'pointer';
                
                // Store cell position
                cellContainer.cellX = x;
                cellContainer.cellY = y;
                
                this.cellContainer.addChild(cellContainer);
                this.cellSprites[y][x] = cellContainer;
            }
        }
    }
    
    /**
     * Setup mouse input handlers.
     */
    setupInputHandlers() {
        const canvas = this.app.view || this.app.canvas;
        canvas.addEventListener('mousedown', (e) => {
            const pos = this.getMousePosition(e);
            if (pos) {
                this.game.handleMouseDown(e.button, pos.x, pos.y);
            }
        });
        
        canvas.addEventListener('mouseup', (e) => {
            const pos = this.getMousePosition(e);
            if (pos) {
                this.game.handleMouseUp(e.button, pos.x, pos.y);
                
                // Regular clicks (not chording)
                if (!this.game.leftMouseDown && !this.game.rightMouseDown) {
                    if (e.button === 0) { // Left click
                        this.game.handleLeftClick(pos.x, pos.y);
                    } else if (e.button === 2) { // Right click
                        this.game.handleRightClick(pos.x, pos.y);
                    }
                }
            }
        });
        
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    /**
     * Get cell position from mouse event.
     */
    getMousePosition(event) {
        const canvas = this.app.view || this.app.canvas;
        const rect = canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
        
        const x = Math.floor(mouseX / this.cellSize);
        const y = Math.floor(mouseY / this.cellSize);
        
        if (x >= 0 && x < this.boardWidth && y >= 0 && y < this.boardHeight) {
            return { x, y };
        }
        return null;
    }
    
    /**
     * Render the entire board.
     */
    render() {
        for (let y = 0; y < this.boardHeight; y++) {
            for (let x = 0; x < this.boardWidth; x++) {
                this.renderCell(x, y);
            }
        }
    }
    
    /**
     * Render a single cell.
     */
    renderCell(x, y) {
        const cell = this.game.getCell(x, y);
        if (!cell) return;
        
        const container = this.cellSprites[y][x];
        container.removeChildren();
        
        if (cell.state === 'hidden') {
            this.drawHiddenCell(container);
        } else if (cell.state === 'flagged') {
            this.drawHiddenCell(container);
            this.drawFlag(container);
        } else if (cell.state === 'questioned') {
            this.drawHiddenCell(container);
            this.drawQuestion(container);
        } else if (cell.state === 'revealed') {
            if (cell.is_mine) {
                this.drawRevealedCell(container);
                this.drawMine(container, true); // Exploded mine
            } else {
                this.drawRevealedCell(container);
                if (cell.adjacent_mines > 0) {
                    this.drawNumber(container, cell.adjacent_mines);
                }
            }
        }
        
        // Show all mines when game is over
        if ((this.game.gameOver || this.game.gameWon) && cell.is_mine && cell.state !== 'revealed') {
            if (cell.state === 'flagged') {
                // Correctly flagged mine - keep flag
                this.drawHiddenCell(container);
                this.drawFlag(container);
            } else {
                // Unflagged mine - reveal it
                this.drawRevealedCell(container);
                this.drawMine(container, false);
            }
        }
    }
    
    /**
     * Draw hidden cell (raised, 3D effect).
     */
    drawHiddenCell(container) {
        const graphics = new PIXI.Graphics();
        
        // Main cell background
        graphics.beginFill(0xC0C0C0);
        graphics.drawRect(0, 0, this.cellSize, this.cellSize);
        graphics.endFill();
        
        // Top and left highlight (white)
        graphics.lineStyle(2, 0xFFFFFF);
        graphics.moveTo(0, this.cellSize);
        graphics.lineTo(0, 0);
        graphics.lineTo(this.cellSize, 0);
        
        // Bottom and right shadow (dark gray)
        graphics.lineStyle(2, 0x808080);
        graphics.moveTo(this.cellSize, 0);
        graphics.lineTo(this.cellSize, this.cellSize);
        graphics.lineTo(0, this.cellSize);
        
        container.addChild(graphics);
    }
    
    /**
     * Draw revealed cell (flat, sunken).
     */
    drawRevealedCell(container) {
        const graphics = new PIXI.Graphics();
        
        // Main cell background (lighter gray)
        graphics.beginFill(0xBDBDBD);
        graphics.drawRect(0, 0, this.cellSize, this.cellSize);
        graphics.endFill();
        
        // Subtle border
        graphics.lineStyle(1, 0x808080);
        graphics.drawRect(0, 0, this.cellSize, this.cellSize);
        
        container.addChild(graphics);
    }
    
    /**
     * Draw number on revealed cell.
     */
    drawNumber(container, number) {
        const text = new PIXI.Text(number.toString(), {
            fontFamily: 'Arial, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            fill: this.numberColors[number],
            align: 'center'
        });
        
        text.anchor.set(0.5);
        text.x = this.cellSize / 2;
        text.y = this.cellSize / 2;
        
        container.addChild(text);
    }
    
    /**
     * Draw flag sprite.
     */
    drawFlag(container) {
        const graphics = new PIXI.Graphics();
        
        // Flag pole (black)
        graphics.lineStyle(1, 0x000000);
        graphics.moveTo(this.cellSize / 2, 4);
        graphics.lineTo(this.cellSize / 2, this.cellSize - 4);
        
        // Flag (red triangle)
        graphics.beginFill(0xFF0000);
        graphics.moveTo(this.cellSize / 2, 4);
        graphics.lineTo(this.cellSize / 2 + 6, 7);
        graphics.lineTo(this.cellSize / 2, 10);
        graphics.lineTo(this.cellSize / 2, 4);
        graphics.endFill();
        
        container.addChild(graphics);
    }
    
    /**
     * Draw question mark sprite.
     */
    drawQuestion(container) {
        const text = new PIXI.Text('?', {
            fontFamily: 'Arial, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            fill: 0x000000,
            align: 'center'
        });
        
        text.anchor.set(0.5);
        text.x = this.cellSize / 2;
        text.y = this.cellSize / 2;
        
        container.addChild(text);
    }
    
    /**
     * Draw mine sprite.
     */
    drawMine(container, exploded = false) {
        const graphics = new PIXI.Graphics();
        
        // Red background for exploded mine
        if (exploded) {
            graphics.beginFill(0xFF0000);
            graphics.drawRect(0, 0, this.cellSize, this.cellSize);
            graphics.endFill();
        }
        
        const centerX = this.cellSize / 2;
        const centerY = this.cellSize / 2;
        const radius = 4;
        
        // Mine body (black circle)
        graphics.beginFill(0x000000);
        graphics.drawCircle(centerX, centerY, radius);
        graphics.endFill();
        
        // Spikes
        graphics.lineStyle(1, 0x000000);
        // Horizontal
        graphics.moveTo(centerX - radius - 2, centerY);
        graphics.lineTo(centerX + radius + 2, centerY);
        // Vertical
        graphics.moveTo(centerX, centerY - radius - 2);
        graphics.lineTo(centerX, centerY + radius + 2);
        // Diagonal 1
        graphics.moveTo(centerX - radius - 1, centerY - radius - 1);
        graphics.lineTo(centerX + radius + 1, centerY + radius + 1);
        // Diagonal 2
        graphics.moveTo(centerX + radius + 1, centerY - radius - 1);
        graphics.lineTo(centerX - radius - 1, centerY + radius + 1);
        
        // Highlight (white dot)
        graphics.beginFill(0xFFFFFF);
        graphics.drawCircle(centerX - 1, centerY - 1, 1);
        graphics.endFill();
        
        container.addChild(graphics);
    }
}

