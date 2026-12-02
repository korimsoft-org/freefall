import { BuildLabel, buildLabel, GitState } from './build-label';

describe('buildLabel', () => {
    it('shows the release number of a commit tagged v35 as Build 35, with no base', () => {
        const git: GitState = { tag: 'v35', branch: 'main', baseTag: 'v35' };

        const label: BuildLabel = buildLabel(git);

        expect(label).toEqual({ build: 'Build 35', base: null });
    });

    it('shows the branch, and the release it is based on apart from it, for an untagged commit', () => {
        const git: GitState = { tag: null, branch: 'update-about-screen', baseTag: 'v34' };

        const label: BuildLabel = buildLabel(git);

        expect(label).toEqual({ build: 'Build update-about-screen', base: '(based on v34)' });
    });

    it('shows only the branch when no release tag is known, as in a shallow checkout', () => {
        const git: GitState = { tag: null, branch: 'update-about-screen', baseTag: null };

        const label: BuildLabel = buildLabel(git);

        expect(label).toEqual({ build: 'Build update-about-screen', base: null });
    });

    it('shows Build dev when git told nothing', () => {
        const git: GitState = { tag: null, branch: null, baseTag: null };

        const label: BuildLabel = buildLabel(git);

        expect(label).toEqual({ build: 'Build dev', base: null });
    });
});
