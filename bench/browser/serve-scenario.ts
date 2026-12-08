import {build, preview, type PreviewServer} from 'vite';
import {BENCH_BUILD_VARIABLE, BenchBuild} from './bench-build.ts';

const CONFIG_FILE = 'bench/browser/vite.bench.config.ts';

export async function servedScenario(
  scenario: string,
  benchBuild: BenchBuild = BenchBuild.Release,
): Promise<PreviewServer> {
  process.env.FREEFALL_BENCH_SCENARIO = scenario;
  process.env[BENCH_BUILD_VARIABLE] = benchBuild;
  await build({configFile: CONFIG_FILE});
  return preview({
    configFile: CONFIG_FILE,
    preview: {host: '127.0.0.1', port: 0, strictPort: false},
  });
}
