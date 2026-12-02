import { buildLabel, GitState } from './build-label';

describe('buildLabel', () => {
    it('shows the release number of a commit tagged v35 as Build 35', () => {
        const git: GitState = { tag: 'v35', branch: 'main', baseTag: 'v35' };

        expect(buildLabel(git)).toBe('Build 35');
    });

    it('shows the branch and the release it is based on for an untagged commit', () => {
        const git: GitState = { tag: null, branch: 'update-about-screen', baseTag: 'v34' };

        expect(buildLabel(git)).toBe('Build update-about-screen (based on v34)');
    });

    it('shows only the branch when no release tag is known, as in a shallow checkout', () => {
        const git: GitState = { tag: null, branch: 'update-about-screen', baseTag: null };

        expect(buildLabel(git)).toBe('Build update-about-screen');
    });

    it('shows Build dev when git told nothing', () => {
        const git: GitState = { tag: null, branch: null, baseTag: null };

        expect(buildLabel(git)).toBe('Build dev');
    });
});
