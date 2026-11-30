import { readTheme } from './theme';
import { givenTheme } from '../test/fixtures/fixtures';

afterEach(() => {
    document.documentElement.removeAttribute('style');
});

describe('readTheme', () => {
    it('reads the colours that the stylesheet defines on the root', () => {
        const theme = givenTheme();

        expect(readTheme()).toEqual(theme);
    });

    it('trims the space around each value', () => {
        givenTheme();
        document.documentElement.style.setProperty('--color-star-far', '  #123456 ');

        expect(readTheme().star.far).toBe('#123456');
    });

    it('reads the 8 bands from the bottom of the screen to the top', () => {
        givenTheme();

        expect(readTheme().backgroundBands).toEqual(['#000000', '#000001', '#000002', '#000003', '#000004', '#000005', '#000006', '#000007']);
    });
});
