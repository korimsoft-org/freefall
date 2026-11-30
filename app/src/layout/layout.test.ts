import { readLayout } from './layout';
import { givenLayout } from '../test/fixtures/layout';

afterEach(() => {
    document.documentElement.removeAttribute('style');
});

describe('readLayout', () => {
    it('reads the sizes that the stylesheet defines on the root, in CSS pixels', () => {
        const layout = givenLayout();

        expect(readLayout()).toEqual(layout);
    });

    it('reads a size with space around it', () => {
        givenLayout();
        document.documentElement.style.setProperty('--board-frame', '  12px ');

        expect(readLayout().boardFrame).toBe(12);
    });

    it('names the size that the stylesheet does not give', () => {
        givenLayout();
        document.documentElement.style.removeProperty('--board-height');

        expect(() => readLayout()).toThrow('--board-height');
    });
});
