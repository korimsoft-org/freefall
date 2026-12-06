export const NICKNAME_MAX_LENGTH = 10;
export const NO_NICKNAME = '???';

// The arcade font draws only plain ASCII, so other characters would show in a fallback font.
const NOT_NICKNAME_CHARACTERS = /[^A-Za-z0-9 ]/g;

export function nicknameCharacters(text: string): string {
    return text.replace(NOT_NICKNAME_CHARACTERS, '').slice(0, NICKNAME_MAX_LENGTH);
}

export function toNickname(text: string): string {
    return nicknameCharacters(text).trim().toUpperCase() || NO_NICKNAME;
}
