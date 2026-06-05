

// a pausable timout.
// once the function is run, the object is useless
export class Timeout<T extends (... args: any[]) => void> {
    fn: T
    lastStart: number;
    timeoutId: number = -1; // -1 means no timeout set.
    remaining: number;
    args: Parameters<T>;

    hasRun: boolean = false;

    constructor(fn: T, delay: number, startNow: boolean, ...args: Parameters<T>) {
        this.fn = fn;
        this.remaining = delay;
        this.lastStart = Date.now();
        this.args = args;
        
        if (startNow) {
            this.timeoutId = setTimeout(() => {
                this.fn(...args);
                this.hasRun = true;
            }, delay);
        }
        
    }

    pause() {
        if (this.hasRun || this.timeoutId < 1) return;
        
        clearTimeout(this.timeoutId);
        this.timeoutId = -1;
        this.remaining = Math.max(0, this.remaining - (Date.now() - this.lastStart));
    }

    start() {
        if (this.hasRun || this.timeoutId > 0) return;
        
        this.lastStart = Date.now();
        this.timeoutId = setTimeout(() => {
            this.fn(...this.args);
            this.hasRun = true;
        }, this.remaining);
    }

}