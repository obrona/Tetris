import './App.css'
import { useTetris } from './hooks/useTetris'
import { TetrisGrid } from './TetrisGrid';
import { useRef } from 'react';

function Controls({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  return (
    <dialog 
      ref={ref} 
      closedby='any'
      className='m-auto rounded-lg outline-hidden pr-16'
    >
      <div className='px-3 py-2 space-y-1 rounded-lg'>
        <h4 className='text-2xl'>Controls</h4>
        <ul className='text-lg'>
          <li>A: move block left</li>
          <li>D: move block right</li>
          <li>S: move block down</li>
          <li>Q: rotate clockwise</li>
          <li>E: rotate anticlockwise</li>
          <li>Score: how many rows you cleared * 100</li>
        </ul>
      </div>
    </dialog>
  )
}

function App() {
  const { game, reset } = useTetris(); 
  const dialogRef = useRef<HTMLDialogElement | null>(null); 

  return (
    <div className='min-h-screen w-screen grid grid-rows-[64px_1fr]'>
      <header className='[grid-area:1/1/2/-1] bg-blue-400 flex items-center gap-2 px-3 py-1 relative'>
        <div className='text-xl px-2 py-1 rounded-sm bg-white'>
          Score: {game.score * 100}
        </div>

        {game.gameOver && 
          <div 
            className='text-xl text-red-500 bg-white px-3 py-1 rounded-sm animate-[expand-contract_1.5s_ease-in-out_infinite] 
                      absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'
          >
            Game Over!
          </div>
        }

        <button 
          className='text-xl px-3 py-1 rounded-sm bg-white hover:scale-105 ml-auto'
          onClick={() => {
            game.isPaused ? game.start() : game.pause();
          }}
        >

          {game.isPaused ? '▸' : '\u23F8\uFE0E'}
        </button>
        <button
          className='text-xl px-2 py-1 rounded-sm bg-white text-red-400 hover:scale-105'
          onClick={reset}
        >
          ↻
        </button>
        <div 
          className='text-xl px-2 py-1 rounded-sm bg-white hover:scale-105'
          onClick={() => dialogRef.current?.showModal()}
        >
          ⓘ
        </div>
      </header>

      <div className='[grid-area:2/1/-1/-1] flex flex-col items-center justify-center'>
        <TetrisGrid game={game} />
      </div>
      
      <Controls ref={dialogRef} />
    </div>
  )
}

export default App
