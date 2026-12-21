import {fileURLToPath} from 'node:url';
import {runnerImport} from 'vite';

// Loads a module with Vite's module runner. Needed for one that reaches the game's code,
// which imports without file endings, which Node cannot follow.
export async function importThroughVite<T>(url: URL): Promise<T> {
  const {module} = await runnerImport<T>(fileURLToPath(url), {
    configFile: false,
    logLevel: 'error',
  });
  return module;
}
