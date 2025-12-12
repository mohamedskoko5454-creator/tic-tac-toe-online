/**
 * Board Component
 * 
 * Renders the 3x3 Tic Tac Toe game board with cartoon styling.
 * Features:
 * - Fun animations for X and O
 * - Winning line highlight
 * - Spectator mode support
 * - Cartoon-style cells
 */

import React from 'react';
import { CellValue } from '../types/room';
import { getWinningLine } from '../utils/gameLogic';

interface BoardProps {
  board: string;
  canPlay: boolean;
  onCellClick: (index: number) => void;
  winner: string | null;
  isSpectator?: boolean;
}

interface CellProps {
  value: CellValue;
  index: number;
  onClick: () => void;
  disabled: boolean;
  isWinningCell: boolean;
}

const Cell: React.FC<CellProps> = ({ value, index, onClick, disabled, isWinningCell }) => {
  const getCellClasses = (): string => {
    let classes = 'game-cell w-full aspect-square text-5xl sm:text-6xl md:text-7xl relative';

    if (disabled) {
      classes += ' disabled';
    }

    if (isWinningCell) {
      classes += ' winning-cell';
    }

    return classes;
  };

  const renderContent = () => {
    if (value === 'X') {
      return (
        <span className="symbol-x animate-pop-in select-none" aria-label="X">
          ✕
        </span>
      );
    }

    if (value === 'O') {
      return (
        <span className="symbol-o animate-pop-in select-none" aria-label="O">
          ○
        </span>
      );
    }

    // Empty cell - show hint on hover
    return (
      <span className="text-muted-foreground/20 text-3xl transition-opacity group-hover:opacity-100 opacity-0">
        {index + 1}
      </span>
    );
  };

  return (
    <button
      className={`${getCellClasses()} group`}
      onClick={onClick}
      disabled={disabled}
      aria-label={`الخلية ${index + 1}: ${value === '.' ? 'فارغة' : value}`}
    >
      {renderContent()}

      {/* Winning sparkle effect */}
      {isWinningCell && (
        <div className="absolute inset-0 pointer-events-none">
          <span className="absolute top-1 right-1 text-sm animate-float" style={{ animationDelay: '0s' }}>✨</span>
          <span className="absolute bottom-1 left-1 text-sm animate-float" style={{ animationDelay: '0.5s' }}>⭐</span>
        </div>
      )}
    </button>
  );
};

const Board: React.FC<BoardProps> = ({ board, canPlay, onCellClick, winner, isSpectator = false }) => {
  const winningLine = winner && winner !== 'draw' ? getWinningLine(board) : null;
  const cells = board.split('') as CellValue[];

  const handleCellClick = (index: number) => {
    if (canPlay && cells[index] === '.' && !isSpectator) {
      onCellClick(index);
    }
  };

  return (
    <div
      className="w-full max-w-xs sm:max-w-sm mx-auto"
      role="grid"
      aria-label="لوحة اللعبة"
    >
      {/* Spectator badge */}
      {isSpectator && (
        <div className="text-center mb-3 animate-fade-in">
          <span className="badge-float bg-accent/20 text-accent">
            <span className="mr-1">👁️</span>
            وضع المشاهدة
          </span>
        </div>
      )}

      {/* Board container with cartoon style */}
      <div className="card-cartoon p-4 sm:p-5">
        {/* 3x3 Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {cells.map((cell, index) => (
            <Cell
              key={index}
              value={cell}
              index={index}
              onClick={() => handleCellClick(index)}
              disabled={!canPlay || cell !== '.' || isSpectator}
              isWinningCell={winningLine?.includes(index) ?? false}
            />
          ))}
        </div>

        {/* Turn indicator at bottom */}
        {!winner && !isSpectator && (
          <div className="mt-4 flex justify-center gap-4 text-sm text-muted-foreground">
            <span className={`transition-all ${canPlay ? 'opacity-100 scale-110' : 'opacity-50'}`}>
              {canPlay ? '👆 اختر خلية' : '⏳ انتظر دورك'}
            </span>
          </div>
        )}
      </div>

      {/* Game instructions for waiting state */}
      {!winner && board === '.........' && !isSpectator && (
        <p className="text-center text-sm text-muted-foreground mt-4 animate-pulse">
          🎯 X يبدأ أولاً!
        </p>
      )}
    </div>
  );
};

export default Board;
