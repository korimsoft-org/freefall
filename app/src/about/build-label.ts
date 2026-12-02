export type GitState = {
    tag: string | null,
    branch: string | null,
    baseTag: string | null,
};

export function buildLabel(git: GitState): string {
    if (git.tag) {
        return `Build ${git.tag.replace(/^v/, '')}`;
    }
    if (git.branch && git.baseTag) {
        return `Build ${git.branch} (based on ${git.baseTag})`;
    }
    if (git.branch) {
        return `Build ${git.branch}`;
    }
    return 'Build dev';
}
