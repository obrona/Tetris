import { useState } from "react";
import { Tetris } from "../GameLogic/Tetris";

export function useTetris() {
  const [_, setUpdate] = useState<boolean>(false);
  const [game, setGame] = useState<Tetris>(new Tetris(tick))

  function tick() {
    console.log('hello');
    setUpdate(t => !t);
  }

  function reset() {
    setGame(new Tetris(tick))
  }

  return {
    game,
    tick,
    reset,
  }
}