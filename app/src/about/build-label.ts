export type GitState = {
    tag: string | null,
    branch: string | null,
    baseTag: string | null,
};

export type BuildLabel = {
    build: string,
    base: string | null,
};

export function buildLabel(git: GitState): BuildLabel {
    if (git.tag) {
        return { build: `Build ${git.tag.replace(/^v/, '')}`, base: null };
    }
    return {
        build: `Build ${git.branch ?? 'dev'}`,
        base: git.branch && git.baseTag ? `(based on ${git.baseTag})` : null,
    };
}
