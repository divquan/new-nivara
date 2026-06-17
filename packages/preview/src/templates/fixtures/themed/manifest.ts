import type { TemplateManifest } from '../../manifest';

export const manifest: TemplateManifest = {
  id: 'fixture.themed',
  name: 'Themed Fixture',
  version: '2.1.0',
  description: 'A template with full theme and asset references',
  capabilities: {
    density: 'spacious',
    maxBlocksPerSlide: 6,
    slideCapacity: 15,
    supportedBlockTypes: [
      'title', 'heading', 'paragraph', 'bullets', 'quote', 'image', 'callout', 'divider',
    ],
  },
  theme: {
    colors: {
      primary: '#6200ea',
      secondary: '#03dac6',
      background: '#fafafa',
      surface: '#ffffff',
      text: '#1c1b1f',
    },
    typography: {
      heading: '"Roboto", "Helvetica", sans-serif',
      body: '"Roboto", "Helvetica", sans-serif',
      headingSize: '28px',
      bodySize: '16px',
    },
    spacing: {
      slide: '32px',
      block: '24px',
      inline: '12px',
    },
    radius: {
      card: '12px',
      button: '20px',
    },
    shadows: {
      card: '0 4px 12px rgba(0,0,0,0.08)',
      elevated: '0 8px 24px rgba(0,0,0,0.12)',
    },
  },
  assets: [
    { id: 'font-roboto', type: 'font', url: 'https://fonts.example.com/roboto-v30.woff2' },
    { id: 'font-roboto-italic', type: 'font', url: 'https://fonts.example.com/roboto-italic-v30.woff2' },
    { id: 'icon-arrow', type: 'icon', url: 'https://assets.example.com/arrow.svg' },
    { id: 'style-theme', type: 'style', url: 'https://assets.example.com/themed.css' },
    { id: 'img-logo', type: 'image', url: 'https://assets.example.com/logo.png', integrity: 'sha256-abc123' },
  ],
};
