#!/usr/bin/env node
// Writes the styles and the script that every code block shares: src/styles/code.css and public/code-blocks.js.
// Run `npm run code-css` after changing src/lib/code-blocks.mjs or updating rehype-expressive-code.
import { writeFile } from 'node:fs/promises';
import { codeRenderer } from '../src/lib/code-blocks.mjs';

const { baseStyles, themeStyles, jsModules } = await codeRenderer();
await writeFile('src/styles/code.css', `/* Made by scripts/build-code-css.mjs. Don't edit it by hand. */\n${baseStyles}\n${themeStyles}\n`);
await writeFile('public/code-blocks.js', `// Made by scripts/build-code-css.mjs. Don't edit it by hand.\n${jsModules.join('\n')}\n`);
console.log('Wrote src/styles/code.css and public/code-blocks.js');
