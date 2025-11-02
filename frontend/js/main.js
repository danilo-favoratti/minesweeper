/**
 * Main entry point for Minesweeper game.
 * Initializes WebSocket connection and game renderer.
 */

import { GameManager } from './game.js';
import { Renderer } from './renderer.js';

// Game state
let gameManager = null;
let renderer = null;

// WebSocket connection
let ws = null;

/**
 * Initialize the game.
 */
function init() {
    console.log('🎮 Initializing Minesweeper...');
    
    // Connect to WebSocket
    connectWebSocket();
    
    // Setup reset button
    const resetBtn = document.getElementById('reset-btn');
    resetBtn.addEventListener('click', () => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'new_game', data: {} }));
            updateFace('🙂');
        }
    });
}

/**
 * Connect to WebSocket server.
 */
function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    console.log(`🔌 Connecting to ${wsUrl}...`);
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
        console.log('✅ WebSocket connected');
    };
    
    ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        handleServerMessage(message);
    };
    
    ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
    };
    
    ws.onclose = () => {
        console.log('🔌 WebSocket disconnected');
        // Attempt reconnection after 2 seconds
        setTimeout(connectWebSocket, 2000);
    };
}

/**
 * Handle messages from server.
 */
function handleServerMessage(message) {
    if (message.type === 'game_state') {
        const { board, game_over, game_won, mines_remaining } = message.data;
        
        // Initialize game manager and renderer on first state
        if (!gameManager) {
            gameManager = new GameManager(board, sendAction);
            renderer = new Renderer(gameManager);
            const canvas = renderer.app.view || renderer.app.canvas;
            document.getElementById('game-board').appendChild(canvas);
        }
        
        // Update game state
        gameManager.updateState(board, game_over, game_won, mines_remaining);
        renderer.render();
        
        // Update UI
        updateMineCounter(mines_remaining);
        
        if (game_over) {
            updateFace('😵');
        } else if (game_won) {
            updateFace('😎');
        } else {
            updateFace('🙂');
        }
    } else if (message.type === 'error') {
        console.error('❌ Server error:', message.data.message);
    }
}

/**
 * Send action to server.
 */
function sendAction(action) {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(action));
    }
}

/**
 * Update mine counter display.
 */
function updateMineCounter(count) {
    const digits = Math.abs(count).toString().padStart(3, '0').split('');
    const digitElements = document.querySelectorAll('#mine-counter .digit');
    digits.forEach((digit, i) => {
        digitElements[i].textContent = digit;
    });
}

/**
 * Update smiley face.
 */
function updateFace(emoji) {
    document.getElementById('face').textContent = emoji;
}

// Start the game when page loads
window.addEventListener('DOMContentLoaded', init);

// Prevent context menu on the entire page
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

