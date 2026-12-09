import type {GameConfigJson} from '../browser-game/game-config-plugin.ts';

export type ConfigSetting = {
  path: string;
  valueText: string;
};

export function aConfigSetting(path: string, valueText: string): ConfigSetting {
  return {path, valueText};
}

const JsonType = {
  Null: 'null',
  Array: 'an array',
  Object: 'an object',
  Number: 'a number',
  String: 'a string',
  Boolean: 'true or false',
} as const;

type JsonType = (typeof JsonType)[keyof typeof JsonType];

function jsonTypeOf(value: unknown): JsonType {
  if (value === null) {
    return JsonType.Null;
  }
  if (Array.isArray(value)) {
    return JsonType.Array;
  }
  switch (typeof value) {
    case 'number':
      return JsonType.Number;
    case 'string':
      return JsonType.String;
    case 'boolean':
      return JsonType.Boolean;
    default:
      return JsonType.Object;
  }
}

function isContainer(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseConfigSetting(text: string): ConfigSetting {
  const equals: number = text.indexOf('=');
  if (equals <= 0) {
    throw new Error(`--set takes <path>=<value>, not "${text}"`);
  }
  return aConfigSetting(text.slice(0, equals), text.slice(equals + 1));
}

function parsedJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function currentValue(config: GameConfigJson, path: string): unknown {
  let value: unknown = config;
  for (const key of path.split('.')) {
    if (!isContainer(value) || !Object.hasOwn(value, key)) {
      throw new Error(`unknown config path ${path}`);
    }
    value = value[key];
  }
  return value;
}

// The value is read as JSON, so a string is written in quotes: "NOVA".
export function checkedValue(
  config: GameConfigJson,
  {path, valueText}: ConfigSetting,
): unknown {
  const expected: JsonType = jsonTypeOf(currentValue(config, path));
  const value: unknown = parsedJson(valueText);
  if (value === undefined || jsonTypeOf(value) !== expected) {
    throw new Error(`${path} takes ${expected}, not ${valueText}`);
  }
  return value;
}

function withValue(
  container: Record<string, unknown>,
  keys: string[],
  value: unknown,
): Record<string, unknown> {
  const [key, ...rest] = keys;
  // checkConfigSetting has found the whole path, so every key but the last holds an object or an array.
  const changed: unknown =
    rest.length === 0
      ? value
      : withValue(container[key] as Record<string, unknown>, rest, value);
  if (Array.isArray(container)) {
    return Object.assign([...container], {[key]: changed});
  }
  return {...container, [key]: changed};
}

export function withConfigSettings(
  config: GameConfigJson,
  settings: ConfigSetting[],
): GameConfigJson {
  return settings.reduce(
    (changed: GameConfigJson, setting: ConfigSetting): GameConfigJson => {
      const value: unknown = checkedValue(changed, setting);
      return withValue(changed, setting.path.split('.'), value);
    },
    config,
  );
}
