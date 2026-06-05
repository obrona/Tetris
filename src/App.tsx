import './App.css'
import { useTetris } from './hooks/useTetris'
import { TetrisGrid } from './TetrisGrid';

function App() {
  const { game, reset } = useTetris();  

  return (
    <div className='min-h-screen w-screen grid grid-rows-[64px_1fr]'>
      <header className='[grid-area:1/1/2/-1] bg-blue-400 flex items-center justify-between gap-2 px-3 py-1'>
        <div className='text-xl px-2 py-1 rounded-sm bg-white'>
          Score: {game.score * 100}
        </div>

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
      </header>

      <div className='[grid-area:2/1/-1/-1] flex flex-col items-center justify-center'>
        <TetrisGrid game={game} />
      </div>

    </div>
  )
}

export default App
