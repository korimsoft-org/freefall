import {readFileSync} from 'node:fs';

export type ScenarioChanges = Record<string, unknown>;

// Read from the file rather than imported, so the scripts Node runs directly need no JSON import attributes.
export function readScenarios(): Record<string, ScenarioChanges> {
  return JSON.parse(
    readFileSync(new URL('scenarios.json', import.meta.url), 'utf8'),
  );
}
