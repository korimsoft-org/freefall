import { BuildLabel, buildLabel, GitState } from './build-label';

describe('buildLabel', () => {
    it.each([
        ['the release number of a commit tagged v35 as Build 35, with no base', { tag: 'v35', branch: 'main', baseTag: 'v35' }, { build: 'Build 35', base: null }],
        ['the branch, and the release it is based on apart from it, for an untagged commit', { tag: null, branch: 'update-about-screen', baseTag: 'v34' }, { build: 'Build update-about-screen', base: '(based on v34)' }],
        ['only the branch when no release tag is known, as in a shallow checkout', { tag: null, branch: 'update-about-screen', baseTag: null }, { build: 'Build update-about-screen', base: null }],
        ['Build dev when git told nothing', { tag: null, branch: null, baseTag: null }, { build: 'Build dev', base: null }],
    ])('shows %s: %j → %j', (_case: string, git: GitState, expected: BuildLabel) => {
        const label: BuildLabel = buildLabel(git);

        expect(label).toEqual(expected);
    });
});
