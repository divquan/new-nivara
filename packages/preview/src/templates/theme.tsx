import type { FC, ReactNode } from 'react';
import type { ThemeTokens } from './manifest';

const CATEGORY_PREFIX: Record<string, string> = {
  colors: 'color',
  typography: 'typography',
  spacing: 'spacing',
  radius: 'radius',
  shadows: 'shadow',
};

function tokenNameToVar(name: string): string {
  return name.replace(/([A-Z])/g, '-$1').toLowerCase();
}

export function themeToCssVariables(theme: ThemeTokens): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [category, tokens] of Object.entries(theme)) {
    if (!tokens || typeof tokens !== 'object') continue;
    const prefix = CATEGORY_PREFIX[category];
    if (!prefix) continue;
    for (const [name, value] of Object.entries(tokens)) {
      if (typeof value !== 'string') continue;
      const varName = `--nivara-${prefix}-${tokenNameToVar(name)}`;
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
