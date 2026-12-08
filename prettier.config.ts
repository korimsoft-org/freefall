import type {Config} from 'prettier';

const config: Config = {
  bracketSpacing: false,
  singleQuote: true,
  trailingComma: 'all',
  arrowParens: 'avoid',
  // Formatting lit's html templates would change the page: it puts whitespace around the text of buttons and labels.
  embeddedLanguageFormatting: 'off',
};

export default config;
