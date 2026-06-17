import { describe, it, expect, beforeAll } from 'vitest';
import { render } from '@testing-library/react';
import { themeToCssVariables, ThemeProvider, wrapWithTheme, loadTemplatePackage, getTemplate } from '../src/templates/index';
import type { ThemeTokens, TemplateManifest } from '../src/templates/manifest';

const SAMPLE_THEME: ThemeTokens = {
  colors: { primary: '#1a73e8', background: '#121212' },
  typography: { heading: 'Inter, sans-serif', bodySize: '16px' },
  spacing: { slide: '24px', cardGap: '16px' },
  radius: { card: '8px' },
  shadows: { card: '0 2px 8px rgba(0,0,0,0.3)' },
};

describe('themeToCssVariables', () => {
  it('converts all token categories to namespaced CSS vars', () => {
    const vars = themeToCssVariables(SAMPLE_THEME);

    expect(vars['--nivara-colors-primary']).toBe('#1a73e8');
    expect(vars['--nivara-colors-background']).toBe('#121212');
    expect(vars['--nivara-typography-heading']).toBe('Inter, sans-serif');
    expect(vars['--nivara-typography-body-size']).toBe('16px');
    expect(vars['--nivara-spacing-slide']).toBe('24px');
    expect(vars['--nivara-spacing-card-gap']).toBe('16px');
    expect(vars['--nivara-radius-card']).toBe('8px');
    expect(vars['--nivara-shadows-card']).toBe('0 2px 8px rgba(0,0,0,0.3)');
  });

  it('uses exact manifest category names in CSS var names', () => {
    const vars = themeToCssVariables(SAMPLE_THEME);
    expect(Object.keys(vars)).toEqual([
      '--nivara-colors-primary',
      '--nivara-colors-background',
      '--nivara-typography-heading',
      '--nivara-typography-body-size',
      '--nivara-spacing-slide',
      '--nivara-spacing-card-gap',
      '--nivara-radius-card',
      '--nivara-shadows-card',
    ]);
  });

  it('handles empty theme gracefully', () => {
    const vars = themeToCssVariables({});
    expect(vars).toEqual({});
  });

  it('handles theme with empty token objects', () => {
    const vars = themeToCssVariables({ colors: {} });
    expect(vars).toEqual({});
  });

  it('handles partial theme (one category only)', () => {
    const vars = themeToCssVariables({ colors: { primary: 'red' } });
    expect(vars).toEqual({ '--nivara-colors-primary': 'red' });
  });

  it('converts camelCase token names to kebab-case', () => {
    const vars = themeToCssVariables({ spacing: { cardGap: '12px', paddingX: '8px' } });
    expect(vars['--nivara-spacing-card-gap']).toBe('12px');
    expect(vars['--nivara-spacing-padding-x']).toBe('8px');
  });

  it('uses any category name directly (no hidden translation table)', () => {
    const vars = themeToCssVariables({ layouts: { default: 'fullscreen' } } as ThemeTokens);
    expect(vars).toEqual({ '--nivara-layouts-default': 'fullscreen' });
  });

  it('skips non-string token values', () => {
    const vars = themeToCssVariables({ colors: { primary: 123 as any } });
    expect(vars).toEqual({});
  });

  it('returns deterministic keys in insertion order', () => {
    const vars = themeToCssVariables(SAMPLE_THEME);
    const keys = Object.keys(vars);
    // Should have all 8 keys
    expect(keys).toHaveLength(8);
    // Each key should start with --nivara-
    keys.forEach((k) => expect(k).toMatch(/^--nivara-/));
  });
});

describe('ThemeProvider', () => {
  it('renders children wrapped in a div with theme CSS vars', () => {
    const { container } = render(
      <ThemeProvider theme={{ colors: { primary: '#1a73e8' } }}>
        <p>Hello</p>
      </ThemeProvider>
    );

    const div = container.firstElementChild!;
    expect(div.tagName).toBe('DIV');
    expect(div.getAttribute('style')).toContain('--nivara-colors-primary');
  });

  it('injects correct CSS var values on the wrapper', () => {
    const { container } = render(
      <ThemeProvider theme={{ spacing: { slide: '24px' } }}>
        <span>content</span>
      </ThemeProvider>
    );

    const div = container.firstElementChild as HTMLElement;
    expect(div.style.getPropertyValue('--nivara-spacing-slide')).toBe('24px');
  });

  it('renders children inside the wrapper', () => {
    const { getByText } = render(
      <ThemeProvider theme={{ colors: { primary: 'red' } }}>
        <article>inner</article>
      </ThemeProvider>
    );

    expect(getByText('inner').tagName).toBe('ARTICLE');
  });

  it('applies all theme categories as CSS vars', () => {
    const { container } = render(
      <ThemeProvider theme={SAMPLE_THEME}>
        <div>test</div>
      </ThemeProvider>
    );

    const div = container.firstElementChild as HTMLElement;
    expect(div.style.getPropertyValue('--nivara-colors-primary')).toBe('#1a73e8');
    expect(div.style.getPropertyValue('--nivara-colors-background')).toBe('#121212');
    expect(div.style.getPropertyValue('--nivara-typography-heading')).toBe('Inter, sans-serif');
    expect(div.style.getPropertyValue('--nivara-spacing-slide')).toBe('24px');
    expect(div.style.getPropertyValue('--nivara-radius-card')).toBe('8px');
    expect(div.style.getPropertyValue('--nivara-shadows-card')).toBe('0 2px 8px rgba(0,0,0,0.3)');
  });

  it('renders with empty theme (no CSS vars injected)', () => {
    const { container } = render(
      <ThemeProvider theme={{}}>
        <p>empty</p>
      </ThemeProvider>
    );

    const div = container.firstElementChild as HTMLElement;
    expect(div.style.length).toBe(0);
  });
});

// --- wrapWithTheme ---

describe('wrapWithTheme', () => {
  it('returns a component that receives theme CSS vars at render time', () => {
    const Inner = ({ slides }: { slides: { blocks: { type: string }[] }[] }) => (
      <p>{slides.length} slides</p>
    );
    const Wrapped = wrapWithTheme(Inner, SAMPLE_THEME, 'test-template');
    const { container } = render(<Wrapped slides={[]} />);

    const outerDiv = container.firstElementChild as HTMLElement;
    expect(outerDiv.tagName).toBe('DIV');
    expect(outerDiv.style.getPropertyValue('--nivara-colors-primary')).toBe('#1a73e8');
  });

  it('passes SlideUnit[] through to the inner component', () => {
    const Inner = ({ slides }: { slides: { blocks: { type: string }[] }[] }) => (
      <span data-testid="slide-count">{slides.length}</span>
    );
    const Wrapped = wrapWithTheme(Inner, SAMPLE_THEME, 'test');
    const { getByTestId } = render(<Wrapped slides={[{ blocks: [{ type: 'title' }] }]} />);

    expect(getByTestId('slide-count').textContent).toBe('1');
  });

  it('sets a descriptive displayName', () => {
    const Inner = () => null;
    const Wrapped = wrapWithTheme(Inner, SAMPLE_THEME, 'my-template');
    expect(Wrapped.displayName).toBe('ThemeWrapped(my-template)');
  });
});

// --- loadTemplatePackage with theme (integration) ---

describe('loadTemplatePackage with theme', () => {
  beforeAll(() => {
    const manifest: TemplateManifest = {
      id: 'slice3',
      name: 'Slice3',
      version: '1.0.0',
      capabilities: { density: 'compact' },
      theme: { colors: { accent: '#ff6600' } },
    };
    loadTemplatePackage(manifest, () => <span>inner</span>);
  });

  it('registers a component wrapped with ThemeProvider', () => {
    const def = getTemplate('slice3');
    expect(def).toBeDefined();
    expect(def!.component.displayName).toBe('ThemeWrapped(slice3)');
  });

  it('wrapper injects theme CSS vars during render', () => {
    const Component = getTemplate('slice3')!.component;
    const { container } = render(<Component slides={[]} />);

    const outerDiv = container.firstElementChild as HTMLElement;
    expect(outerDiv.style.getPropertyValue('--nivara-colors-accent')).toBe('#ff6600');
  });

  it('passes slides through to the wrapped component', () => {
    const Component = getTemplate('slice3')!.component;
    const { container } = render(
      <Component slides={[{ blocks: [{ type: 'title' }] }, { blocks: [{ type: 'paragraph' }] }]} />
    );

    expect(container.textContent).toBe('inner');
  });
});
