// How code blocks look: Expressive Code (https://expressive-code.com) with the Night Owl colours, tuned to the
// site's own CSS variables. src/lib/markdown.ts draws every code block with this, and scripts/build-code-css.mjs
// writes the shared styles and the copy button's script once, so no page carries its own copy of them.
// The colours come from Starlight's bundled themes (MIT, see src/styles/base/LICENSE).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { addClassName } from 'rehype-expressive-code/hast';
import { ExpressiveCodeTheme, createRenderer } from 'rehype-expressive-code';

const load = (name) => {
  const theme = ExpressiveCodeTheme.fromJSONString(readFileSync(path.join(process.cwd(), `src/lib/code-theme/${name}.jsonc`), 'utf8'));
  theme.colors['titleBar.border'] = theme.colors['tab.activeBackground'];
  theme.colors['editorGroupHeader.tabsBorder'] = theme.colors['tab.activeBackground'];
  for (const s of theme.settings) if (s.name?.includes('Link')) s.settings.fontStyle = 'underline';
  return theme;
};

/** Puts the site's own colours on the frame around the code, so both themes follow light and dark. */
function customizeTheme(theme) {
  const dark = theme.type === 'dark';
  const border = 'color-mix(in srgb, var(--sl-color-gray-5), transparent 25%)';
  const bar = dark ? 'var(--sl-color-black)' : 'var(--sl-color-gray-6)';
  const minimal = dark ? '#ffffff17' : '#0000001a';
  const dimmed = dark ? '#ffffff40' : '#00000055';
  theme.bg = dark ? '#23262f' : '#f6f7f9';
  Object.assign(theme.colors, {
    'titleBar.border': border,
    'editorGroupHeader.tabsBorder': border,
    'titleBar.activeBackground': bar,
    'editorGroupHeader.tabsBackground': bar,
    'titleBar.activeForeground': 'var(--sl-color-text)',
    'tab.activeForeground': 'var(--sl-color-text)',
    'tab.activeBorder': 'transparent',
    'tab.activeBorderTop': dark ? 'var(--sl-color-accent-high)' : 'var(--sl-color-accent)',
    'scrollbarSlider.background': minimal,
    'scrollbarSlider.hoverBackground': dimmed,
    'editor.background': theme.bg,
  });
  const editor = dark ? 'var(--sl-color-gray-6)' : 'var(--sl-color-gray-7)';
  theme.styleOverrides.frames = {
    editorBackground: editor,
    terminalBackground: editor,
    editorActiveTabBackground: editor,
    terminalTitlebarDotsForeground: border,
    terminalTitlebarDotsOpacity: '0.75',
    inlineButtonForeground: 'var(--sl-color-text)',
    frameBoxShadowCssValue: 'none',
  };
  theme.styleOverrides.textMarkers = { markBackground: minimal, markBorderColor: dimmed };
  return theme;
}

export const codeOptions = () => ({
  themes: [load('night-owl-dark'), load('night-owl-light')],
  customizeTheme,
  defaultLocale: 'en',
  themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
  cascadeLayer: 'starlight.components',
  styleOverrides: {
    borderRadius: '0px',
    borderWidth: '1px',
    codePaddingBlock: '0.75rem',
    codePaddingInline: '1rem',
    codeFontFamily: 'var(--__sl-font-mono)',
    codeFontSize: 'var(--sl-text-code)',
    codeLineHeight: 'var(--sl-line-height)',
    uiFontFamily: 'var(--__sl-font)',
    textMarkers: { lineDiffIndicatorMarginLeft: '0.25rem', defaultChroma: '45', backgroundOpacity: '60%' },
  },
  plugins: [
    {
      name: 'Skip the text styles',
      hooks: { postprocessRenderedBlock: ({ renderData }) => addClassName(renderData.blockAst, 'not-content') },
    },
  ],
});

/** The full renderer, with the shared styles and scripts. */
export const codeRenderer = () => createRenderer(codeOptions());

/** For pages: the same renderer, without the styles and scripts every page already loads. */
export const pageCodeOptions = () => ({
  ...codeOptions(),
  customCreateRenderer: async (options) => ({ ...(await createRenderer(options)), baseStyles: '', themeStyles: '', jsModules: [] }),
});
