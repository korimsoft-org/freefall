import {isKebabCase, kebabCaseOption} from './topic.ts';

describe('isKebabCase', () => {
  it.each(['glass', 'game-pictures', 'v2-glass'])('accepts %s', name => {
    expect(isKebabCase(name)).toBe(true);
  });

  it.each(['', '../x', 'Glass', 'glass_shards', '-glass', 'glass-', 'a--b'])(
    'refuses "%s"',
    name => {
      expect(isKebabCase(name)).toBe(false);
    },
  );
});

describe('kebabCaseOption', () => {
  it('gives the value of a kebab-case option', () => {
    expect(kebabCaseOption('topic', 'glass')).toBe('glass');
  });

  it('says the option is needed when it is missing', () => {
    expect(() => kebabCaseOption('topic', undefined)).toThrow(
      '--topic is needed',
    );
  });

  it('refuses a path such as ../x', () => {
    expect(() => kebabCaseOption('topic', '../x')).toThrow(
      '--topic must be a kebab-case name',
    );
  });
});
