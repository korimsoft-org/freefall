import { NICKNAME_MAX_LENGTH, nicknameCharacters, toNickname } from './nickname';

describe('nicknameCharacters', () => {
    it('keeps letters, digits and spaces', () => {
        expect(nicknameCharacters('Ann B 42')).toBe('Ann B 42');
    });

    it('drops the characters the arcade font does not draw', () => {
        expect(nicknameCharacters('Zoë_<3!')).toBe('Zo3');
    });

    it('cuts the name to 10 characters', () => {
        expect(NICKNAME_MAX_LENGTH).toBe(10);
        expect(nicknameCharacters('ABCDEFGHIJKL')).toBe('ABCDEFGHIJ');
    });
});

describe('toNickname', () => {
    it('trims the spaces around the name', () => {
        expect(toNickname('  ZED  ')).toBe('ZED');
    });

    it('capitalises the name', () => {
        expect(toNickname('Ann b42')).toBe('ANN B42');
    });

    it.each(['', '   ', '!!!'])('gives ??? for %j, which has no character of a name', (text) => {
        expect(toNickname(text)).toBe('???');
    });
});
