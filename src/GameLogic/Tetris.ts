import { Timeout } from "./Timeout";

const numTemplates = 5;

export interface template {
    color: string;
    vectors: number[][];
}

const template0 = {
    color:'red',
    vectors: [[-1,0], [0,0], [1,0], [2,0]],
}

const template1 = {
    color: 'orange',
    vectors: [[-1,0], [0,0], [1,0], [1,1]],
}

const template2 = {
    color: 'green',
    vectors: [[-1,0], [0,0], [0,1], [1,1]],
}

const template3 = {
    color: 'purple',
    vectors: [[0,-1], [0,0], [0,1], [1,0]],
}

const template4 = {
    color: 'yellow',
    vectors: [[0,0], [0,1], [1,0], [1,1]],
}

export type tetramino = {
    color: string;
    pivot: number[];
    vectors: number[][];
}

function initTetramino(r: number, c: number, template: number): tetramino {
    let temp: template;
    switch (template) {
        case 0:
            temp = structuredClone(template0);
            break;
        case 1:
            temp = structuredClone(template1);
            break;
        case 2:
            temp = structuredClone(template2);
            break;
        case 3:
            temp = structuredClone(template3);
            break;
        case 4:
            temp = structuredClone(template4);
            break;
        default:
            temp = structuredClone(template0);
            break;
    }
    
    return {
        pivot: [r, c],
        ...temp,
    }


}

function rotateClockwise([r, c]: number[]) {
    return [c, -r];
}

function rotateAntiClockwise([r, c]: number[]) {
    return [-c, r];
}

// color = empty means an empty block that can occupy tetramino cells.
export type Block = 'empty' | 'full';

export class Tetris {
    R: number = 24; // top 4 rows are hidden
    C: number = 10;
    
    board: Block[][];
    currTetramino: tetramino;
    shadowPivot: number[] = [-1, -1];
    score: number = 0;
    isPaused: boolean = true;
    gameOver: boolean = false; // game over when you hit 
    
    updateFn: () => void;
    timeout: Timeout<() => void>;

    delay: number = 500;

    constructor(updateFn: () => void = () => {}) {
        this.board = Array.from({ length: this.R }, () => Array.from({ length: this.C }, () => 'empty'));
        this.currTetramino = initTetramino(0, 3, 0);
        
        this.updateFn = updateFn;
        this.timeout = new Timeout(() => this.everyTick(), this.delay, false);
    }

    start() {
        if (!this.isPaused || this.gameOver) return;

        this.isPaused = false;
        this.timeout.start();
        this.updateFn();
    }

    pause() {
        if (this.isPaused || this.gameOver) return;
        
        this.isPaused = true;
        this.timeout.pause();
        this.updateFn();
    }

    isInBounds(r: number, c: number) {
        return r >= 0 && r < this.R && c >= 0 && c < this.C;
    }

    isFull(r: number, c: number) {
        return this.board[r][c] == 'full';
    }

    isValid(r: number, c: number) {
        return this.isInBounds(r, c) && !this.isFull(r, c);
    }

    isTetraminoCell(r: number, c: number) {
        const [dr, dc] = [r - this.currTetramino.pivot[0], c - this.currTetramino.pivot[1]];
        return this.currTetramino.vectors.some(([rr, cc]) => rr === dr && cc === dc);
    }

    // spawn in a fixed position (the middle) with a fixed orientation
    // if cannot game is over. This, so far is the only game over condition.
    spawnTetramino() {
        const [pr, pc] = [1, 4];
        this.currTetramino = initTetramino(pr, pc, Math.floor(Math.random() * numTemplates));
        for (const [dr, dc] of this.currTetramino.vectors) {
            if (!this.isValid(pr + dr, pc + dc)) {
                this.gameOver = true;
                return;
            }
        }
        this.getShadowTetraminoPivot();
    }

    // Q for clockwise
    rotateClockwise() {
        if (this.isPaused || this.gameOver) return;
        
        const [pr, pc] = this.currTetramino.pivot;
        for (const [dr, dc] of this.currTetramino.vectors) {
            const [rr, cc] = rotateClockwise([dr, dc]);
            if (!this.isValid(pr + rr, pc + cc)) {
                return;
            }
        }
        
        this.currTetramino.vectors = this.currTetramino.vectors.map(vec => rotateClockwise(vec));
        this.getShadowTetraminoPivot();
        this.updateFn();
    }

    // E for anticlockwise
    rotateAnticlockwise() {
        if (this.isPaused || this.gameOver) return;

        const [pr, pc] = this.currTetramino.pivot;
        for (const [dr, dc] of this.currTetramino.vectors) {
            const [rr, cc] = rotateAntiClockwise([dr, dc]);
            if (!this.isValid(pr + rr, pc + cc)) {
                return;
            }
        }

        this.currTetramino.vectors = this.currTetramino.vectors.map(vec => rotateAntiClockwise(vec));
        this.getShadowTetraminoPivot();
        this.updateFn();
    }


    // left, right or down
    // A for left. [0,-1]
    // D for right. [0, 1]
    // S for down. [1, 0]
    translate([r, c]: number[]) {
        const [pr, pc] = this.currTetramino.pivot;
        for (const [dr, dc] of this.currTetramino.vectors) {
            if (!this.isValid(pr + dr + r, pc + dc + c)) {
                return;
            }
        }

        this.currTetramino.pivot = [pr + r, pc + c];
        this.getShadowTetraminoPivot();
    }

    move(dir: 'left' | 'right' | 'down') {
        if (this.isPaused || this.gameOver) return;

        let [r, c] = [0, 0]
        switch (dir) {
            case 'left':
                [r, c] = [0, -1];
                break;
            case 'right':
                [r, c] = [0, 1];
                break;
            case 'down':
                [r, c] = [1, 0];
                break;
        }
        this.translate([r, c]);
        this.updateFn();
    }

    // the position of currTetramino is valid when calling this function
    isBlockedDown(tetramino: tetramino = this.currTetramino) {
        const [pr, pc] = tetramino.pivot;
        for (const [dr, dc] of tetramino.vectors) {
            const r = pr + dr + 1;
            const c = pc + dc;
            if (r == this.R || this.board[r][c] == 'full') {
                return true;
            }
        }
        return false;
    }

    canClearRow(r: number) {
        for (let c = 0; c < this.C; c++) {
            if (this.board[r][c] == 'empty') return false;
        }
        return true;
    }

    clearRow(r: number) {
        this.board.splice(r, 1);
        this.board.unshift(Array.from({ length: this.C }, () => 'empty'));
    }

    placeTetramino() {
        const [pr, pc] = this.currTetramino.pivot;
        for (const [dr, dc] of this.currTetramino.vectors) {
            this.board[pr + dr][pc + dc] = 'full';
        }
    }

    getBottomTopRows() {
        let [br, tr] = [-1, 40];
        const pr = this.currTetramino.pivot[0];
        for (const [dr] of this.currTetramino.vectors) {
            br = Math.max(br, pr + dr);
            tr = Math.min(tr, pr + dr);
        }
        return [br, tr];
    }

    getShadowTetraminoPivot() {
        const [pr, pc] = this.currTetramino.pivot;
        for (let r = pr; r < this.R; r++) {
            if (this.isBlockedDown({...this.currTetramino, pivot: [r, pc]})) {
                this.shadowPivot = [r, pc];
                return;
            }
        }
    }

    isShadowTetraminoCell(r: number, c: number) {
        const [pr, pc] = this.shadowPivot;
        const [dr, dc] = [r - pr, c - pc];
        return this.currTetramino.vectors.some(([rr, cc]) => dr == rr && dc == cc);
    }

    everyTick() {        
        if (this.isBlockedDown()) {
            this.placeTetramino();
            
            const [br, tr] = this.getBottomTopRows();
            const cnt = br - tr + 1;
            let currRow = br;
            for (let c = 0; c < cnt; c++) {
                if (this.canClearRow(currRow)) {
                    this.clearRow(currRow);
                    this.score++;
                } else {
                    currRow--;
                }
            }
            
            this.spawnTetramino();
        }  
        
        else {
            this.translate([1, 0]);
        }

        this.updateFn();

        if (!this.gameOver) {
            this.timeout = new Timeout(() => this.everyTick(), this.delay, true);
        }
    }
}



