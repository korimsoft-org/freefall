import { execSync } from 'node:child_process';

export type GitState = {
    tag: string | null,
    branch: string | null,
    baseTag: string | null,
};

function git(command: string): string | null {
    try {
        return execSync(`git ${command}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || null;
    } catch {
        return null;
    }
}

export function readGitState(): GitState {
    return {
        tag: git('describe --tags --exact-match --match "v[0-9]*" HEAD'),
        // A pull request's CI build runs on a detached merge commit, which has no branch of its own.
        branch: process.env.GITHUB_HEAD_REF || git('rev-parse --abbrev-ref HEAD'),
        baseTag: git('describe --tags --abbrev=0 --match "v[0-9]*" HEAD'),
    };
}
