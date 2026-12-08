import { defineConfig, globalIgnores } from 'eslint/config';
import gts from 'gts';

export default defineConfig(
    globalIgnores(['dist', 'coverage', 'bench/.dist', 'bench/.results', '.worktrees', '.claude']),
    gts,
    {
        files: ['**/*.ts'],
        languageOptions: {
            parserOptions: {
                project: ['./tsconfig.json', './tsconfig.node.json'],
            },
        },
    },
);
