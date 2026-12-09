import {join} from 'node:path';

const PICTURES_ROOT: string =
  process.env.FREEFALL_PICTURES ?? '/shared/freefall';
const KEBAB_CASE: RegExp = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isKebabCase(text: string): boolean {
  return KEBAB_CASE.test(text);
}

export function kebabCaseOption(
  option: string,
  value: string | undefined,
): string {
  if (value === undefined) {
    throw new Error(`--${option} is needed, a kebab-case name such as glass`);
  }
  if (!isKebabCase(value)) {
    throw new Error(
      `--${option} must be a kebab-case name such as glass, not "${value}"`,
    );
  }
  return value;
}

export function picturesFolder(topic: string): string {
  return join(PICTURES_ROOT, topic);
}
