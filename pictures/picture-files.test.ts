import {
  framePictureFile,
  menuPictureFile,
  ownPictureFiles,
} from './picture-files.ts';

describe('picture files', () => {
  it('numbers the pictures of a run after its name', () => {
    expect(framePictureFile('busy', 2)).toBe('busy-2.png');
  });

  it('names the menu picture after the run', () => {
    expect(menuPictureFile('game')).toBe('game-menu.png');
  });

  it('finds only the pictures of the run with the same name', () => {
    const files: string[] = [
      'game-1.png',
      'game-12.png',
      'game-menu.png',
      'busy-1.png',
      'busy-game-1.png',
      'game-notes.png',
      'glassPlatform.png',
      'spec.md',
    ];
    expect(ownPictureFiles(files, 'game')).toEqual([
      'game-1.png',
      'game-12.png',
      'game-menu.png',
    ]);
  });
});
