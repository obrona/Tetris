import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Timeout } from './Timeout';

describe('Timeout', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('runs automatically after the delay when startNow is true', () => {
        const fn = vi.fn<(message: string) => void>();
        const timeout = new Timeout(fn, 1000, true, 'done');

        vi.advanceTimersByTime(999);
        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);
        expect(fn).toHaveBeenCalledOnce();
        expect(fn).toHaveBeenCalledWith('done');
        expect(timeout.hasRun).toBe(true);
    });

    it('waits for start when startNow is false', () => {
        const fn = vi.fn();
        const timeout = new Timeout(fn, 1000, false);

        vi.advanceTimersByTime(1000);
        expect(fn).not.toHaveBeenCalled();

        timeout.start();
        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenCalledOnce();
        expect(timeout.hasRun).toBe(true);
    });

    it('resumes using the remaining delay after being paused', () => {
        const fn = vi.fn();
        const timeout = new Timeout(fn, 1000, true);

        vi.advanceTimersByTime(400);
        timeout.pause();

        expect(timeout.remaining).toBe(600);
        vi.advanceTimersByTime(1000);
        expect(fn).not.toHaveBeenCalled();

        timeout.start();
        vi.advanceTimersByTime(599);
        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);
        expect(fn).toHaveBeenCalledOnce();
    });

    it('does not create another timer when start is called repeatedly', () => {
        const fn = vi.fn();
        const timeout = new Timeout(fn, 1000, false);

        timeout.start();
        timeout.start();
        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenCalledOnce();
    });
});
