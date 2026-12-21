import {type BuildLabel, buildLabel, type GitState} from './build-label';

describe('buildLabel', () => {
  it.each([
    [
      'shows Build 35 and no base for a commit tagged v35',
      {tag: 'v35', branch: 'main', baseTag: 'v35'},
      {build: 'Build 35', base: null},
    ],
    [
      'shows Build update-about-screen and, apart from it, (based on v34) for an untagged commit on that branch after v34',
      {tag: null, branch: 'update-about-screen', baseTag: 'v34'},
      {build: 'Build update-about-screen', base: '(based on v34)'},
    ],
    [
      'shows only Build update-about-screen when no release tag is known, as in a shallow checkout',
      {tag: null, branch: 'update-about-screen', baseTag: null},
      {build: 'Build update-about-screen', base: null},
    ],
    [
      'shows Build dev when git told nothing',
      {tag: null, branch: null, baseTag: null},
      {build: 'Build dev', base: null},
    ],
  ])('%s', (_description: string, git: GitState, expected: BuildLabel) => {
    const label: BuildLabel = buildLabel(git);

    expect(label).toEqual(expected);
  });
});
