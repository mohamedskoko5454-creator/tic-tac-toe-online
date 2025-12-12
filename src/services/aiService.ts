/**
 * AI Service
 * 
 * Minimax algorithm with alpha-beta pruning for Tic Tac Toe AI
 * Supports multiple difficulty levels
 */

export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'impossible';

interface Move {
    index: number;
    score: number;
}

/**
 * Get the best move for AI based on difficulty
 */
export function getAIMove(board: string, aiPlayer: 'X' | 'O', difficulty: AIDifficulty): number {
    const availableMoves = getAvailableMoves(board);

    if (availableMoves.length === 0) return -1;

    switch (difficulty) {
        case 'easy':
            return getEasyMove(board, availableMoves);
        case 'medium':
            return getMediumMove(board, aiPlayer, availableMoves);
        case 'hard':
            return getHardMove(board, aiPlayer);
        case 'impossible':
            return getImpossibleMove(board, aiPlayer);
        default:
            return availableMoves[0];
    }
}

/**
 * Easy: Random move (30% smart, 70% random)
 */
function getEasyMove(board: string, availableMoves: number[]): number {
    // 30% chance to make a smart move
    if (Math.random() < 0.3) {
        // Check for winning move or block
        const winningMove = findWinningMove(board, 'O');
        if (winningMove !== -1) return winningMove;

        const blockingMove = findWinningMove(board, 'X');
        if (blockingMove !== -1) return blockingMove;
    }

    // Otherwise random
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

/**
 * Medium: Strategic with some randomness (60% smart, 40% random)
 */
function getMediumMove(board: string, aiPlayer: 'X' | 'O', availableMoves: number[]): number {
    const opponent = aiPlayer === 'X' ? 'O' : 'X';

    // Always try to win if possible
    const winningMove = findWinningMove(board, aiPlayer);
    if (winningMove !== -1) return winningMove;

    // Always block opponent's winning move
    const blockingMove = findWinningMove(board, opponent);
    if (blockingMove !== -1) return blockingMove;

    // 60% chance to make optimal move
    if (Math.random() < 0.6) {
        // Take center if available
        if (board[4] === '.') return 4;

        // Take corners
        const corners = [0, 2, 6, 8].filter(i => board[i] === '.');
        if (corners.length > 0) {
            return corners[Math.floor(Math.random() * corners.length)];
        }
    }

    // Otherwise random
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

/**
 * Hard: Minimax with limited depth
 */
function getHardMove(board: string, aiPlayer: 'X' | 'O'): number {
    const opponent = aiPlayer === 'X' ? 'O' : 'X';

    // Always take winning move
    const winningMove = findWinningMove(board, aiPlayer);
    if (winningMove !== -1) return winningMove;

    // Always block opponent
    const blockingMove = findWinningMove(board, opponent);
    if (blockingMove !== -1) return blockingMove;

    // Use minimax with limited depth
    const result = minimax(board, aiPlayer, aiPlayer, 4, -Infinity, Infinity);
    return result.index;
}

/**
 * Impossible: Full Minimax - Never loses
 */
function getImpossibleMove(board: string, aiPlayer: 'X' | 'O'): number {
    const result = minimax(board, aiPlayer, aiPlayer, 9, -Infinity, Infinity);
    return result.index;
}

/**
 * Minimax algorithm with alpha-beta pruning
 */
function minimax(
    board: string,
    currentPlayer: 'X' | 'O',
    aiPlayer: 'X' | 'O',
    depth: number,
    alpha: number,
    beta: number
): Move {
    const availableMoves = getAvailableMoves(board);
    const winner = checkWinner(board);

    // Terminal states
    if (winner === aiPlayer) {
        return { index: -1, score: 10 + depth };
    } else if (winner === (aiPlayer === 'X' ? 'O' : 'X')) {
        return { index: -1, score: -10 - depth };
    } else if (availableMoves.length === 0 || depth === 0) {
        return { index: -1, score: 0 };
    }

    const isMaximizing = currentPlayer === aiPlayer;
    let bestMove: Move = {
        index: availableMoves[0],
        score: isMaximizing ? -Infinity : Infinity
    };

    for (const move of availableMoves) {
        // Make move
        const newBoard = board.substring(0, move) + currentPlayer + board.substring(move + 1);

        // Recurse
        const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
        const result = minimax(newBoard, nextPlayer, aiPlayer, depth - 1, alpha, beta);

        if (isMaximizing) {
            if (result.score > bestMove.score) {
                bestMove = { index: move, score: result.score };
            }
            alpha = Math.max(alpha, result.score);
        } else {
            if (result.score < bestMove.score) {
                bestMove = { index: move, score: result.score };
            }
            beta = Math.min(beta, result.score);
        }

        // Alpha-beta pruning
        if (beta <= alpha) {
            break;
        }
    }

    return bestMove;
}

/**
 * Get all available moves
 */
function getAvailableMoves(board: string): number[] {
    const moves: number[] = [];
    for (let i = 0; i < 9; i++) {
        if (board[i] === '.') {
            moves.push(i);
        }
    }
    return moves;
}

/**
 * Find a winning move for a player
 */
function findWinningMove(board: string, player: 'X' | 'O'): number {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]              // Diagonals
    ];

    for (const pattern of winPatterns) {
        const cells = pattern.map(i => board[i]);
        const playerCount = cells.filter(c => c === player).length;
        const emptyCount = cells.filter(c => c === '.').length;

        if (playerCount === 2 && emptyCount === 1) {
            const emptyIndex = pattern.find(i => board[i] === '.');
            if (emptyIndex !== undefined) return emptyIndex;
        }
    }

    return -1;
}

/**
 * Check for a winner
 */
function checkWinner(board: string): 'X' | 'O' | null {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] !== '.' && board[a] === board[b] && board[b] === board[c]) {
            return board[a] as 'X' | 'O';
        }
    }

    return null;
}

/**
 * Get AI difficulty display info
 */
export function getDifficultyInfo(difficulty: AIDifficulty): {
    name: string;
    emoji: string;
    description: string;
    color: string;
} {
    switch (difficulty) {
        case 'easy':
            return {
                name: 'سهل',
                emoji: '😊',
                description: 'للمبتدئين',
                color: 'text-green-500'
            };
        case 'medium':
            return {
                name: 'متوسط',
                emoji: '🤔',
                description: 'تحدي معقول',
                color: 'text-yellow-500'
            };
        case 'hard':
            return {
                name: 'صعب',
                emoji: '😤',
                description: 'للمحترفين',
                color: 'text-orange-500'
            };
        case 'impossible':
            return {
                name: 'مستحيل',
                emoji: '🤖',
                description: 'لا يُهزم!',
                color: 'text-red-500'
            };
    }
}
