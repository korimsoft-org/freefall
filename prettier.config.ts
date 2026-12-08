import gtsPrettier from 'gts/.prettierrc.json' with {type: 'json'};

// Formatting lit's html templates would change the page: it puts whitespace around the text of buttons and labels.
export default {...gtsPrettier, embeddedLanguageFormatting: 'off'};
