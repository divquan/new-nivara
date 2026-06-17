import type { FC, ReactNode } from 'react';
import type { SlideUnit } from '@nivara/contracts';
import type { ThemeTokens } from './manifest';

function tokenNameToVar(name: string): string {
  return name.replace(/([A-Z])/g, '-$1').toLowerCase();
}

export function themeToCssVariables(theme: ThemeTokens): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [category, tokens] of Object.entries(theme)) {
    if (!tokens || typeof tokens !== 'object') continue;
    for (const [name, value] of Object.entries(tokens)) {
      if (typeof value !== 'string') continue;
      const varName = `--nivara-${category}-${tokenNameToVar(name)}`;
      vars[varName] = value;
    }
  }

  return vars;
}

export interface ThemeProviderProps {
  theme: ThemeTokens;
  children: ReactNode;
}

export const ThemeProvider: FC<ThemeProviderProps> = ({ theme, children }) => {
  const cssVars = themeToCssVariables(theme);
  const style = cssVars as React.CSSProperties;
  return <div style={style}>{children}</div>;
};

export function wrapWithTheme(
  Component: FC<{ slides: SlideUnit[] }>,
  theme: ThemeTokens,
  id: string,
): FC<{ slides: SlideUnit[] }> {
  const Wrapped: FC<{ slides: SlideUnit[] }> = ({ slides }) => (
    <ThemeProvider theme={theme}>
      <Component slides={slides} />
    </ThemeProvider>
  );
  Wrapped.displayName = `ThemeWrapped(${id})`;
  return Wrapped;
}
