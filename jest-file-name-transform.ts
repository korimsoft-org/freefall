import { basename } from 'node:path';

// An imported sound is only its file name in Jest, so a test can tell which one the game played.
export default {
    process(_source: string, path: string): { code: string } {
        return { code: `module.exports = ${JSON.stringify(basename(path))};` };
    },
};
