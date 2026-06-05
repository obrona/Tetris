import { useEffect } from "react";
import { Tetris } from "./GameLogic/Tetris";

const CELL_SIZE = 24;
const GRID_HEIGHT = CELL_SIZE * 20;
const GRID_WIDTH = CELL_SIZE * 10;

function findOffset(r: number, c: number) {
  return [r * CELL_SIZE, c * CELL_SIZE];
}

interface TetraminoCellProps {
  r: number;
  c: number;
  color: string;
}

function TetraminoCell({ r, c, color }: TetraminoCellProps) {
  const [offsetR, offsetC] = findOffset(r, c);

  return (
    <div 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: `${CELL_SIZE}px`,
        width: `${CELL_SIZE}px`,
        transform: `translate(${offsetC}px, ${offsetR}px)`,
        backgroundColor: color,
      }}
    />
  )
}

function ShadowTetraminoCell({ r, c, color }: TetraminoCellProps) {
  const [offsetR, offsetC] = findOffset(r, c);

  return (
    <div 
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: `${CELL_SIZE}px`,
        width: `${CELL_SIZE}px`,
        transform: `translate(${offsetC}px, ${offsetR}px)`,
        backgroundColor: color,
        opacity: '0.25',
      }}
    />
  )
}

interface BoardCellProps {
  r: number;
  c: number;
}

function BoardCell({ r, c }: BoardCellProps) {
  const [offsetR, offsetC] = findOffset(r, c);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: `${CELL_SIZE}px`,
        width: `${CELL_SIZE}px`,
        transform: `translate(${offsetC}px, ${offsetR}px)`,
        backgroundColor: 'gray',
      }}
    />
  )
}

interface TetrisGridProps {
  game: Tetris;
}

export function TetrisGrid({ game }: TetrisGridProps) {

  useEffect(() => {
    function handleKey(ev: KeyboardEvent) {
      const c = ev.key.toLowerCase();
      switch (c) {
        case 'a':
          game.move('left');
          break;
        
        case 's':
          game.move('down');
          break;

        case 'd':
          game.move('right');
          break;

        case 'q':
          game.rotateClockwise();
          break;

        case 'e':
          game.rotateAnticlockwise();
      }
    }

    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, [game])

  return (
    <div
      style={{
        boxSizing: 'content-box',
        position: 'relative',
        height: `${GRID_HEIGHT}px`,
        width: `${GRID_WIDTH}px`,
        background: 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)',
        backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
        border: '4px solid black'
      }}
    >
      {
        Array.from({ length: 20 * 10 }, () => 1).map((_, i) => {
          const r = Math.floor(i / 10) + 4; // we ignore the top 4 rows of the board
          const c = i % 10;
          
          if (game.board[r][c] == 'full') {
            return <BoardCell key={i} r={r - 4} c={c} />
          } else if (game.isTetraminoCell(r, c)) {
            return <TetraminoCell key={i} r={r - 4} c={c} color={game.currTetramino.color} />
          } else if (game.isShadowTetraminoCell(r, c) && !game.gameOver) {
            return <ShadowTetraminoCell key={i} r={r - 4} c={c} color={game.currTetramino.color} />
          }
          
          return null;
        })
      }

    </div>
  )
}
