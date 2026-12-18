# Mobile typography

The portfolio uses role-based typography below 768px. Desktop styles remain in the components. Sizes use rem units so browser font preferences and the site's text-size controls continue to work.

| Role | Default size / line height | Usage |
| --- | --- | --- |
| Display | 36 / 40px | Homepage hero |
| Page | 32 / 40px | Route titles |
| Heading | 28 / 36px | Section headings and About name |
| Title | 20 / 28px | Card and dialog titles |
| Body | 16 / 24px | Descriptions, paragraphs, substantive lists, mobile navigation |
| Label | 14 / 20px | Buttons, filter controls, supporting headings |
| Caption | 12 / 16px | Eyebrows, category badges, compact supporting information |

These values are a portfolio-specific scale, not a claim that every product uses one universal standard. Material separates display, headline, title, body, and label roles. Carbon's expressive typography uses 16px body text with a 24px line height, while compact product interfaces can use 14px. Atlassian likewise distinguishes body styles and keeps smaller text for supporting information.

- Material: https://m3.material.io/styles/typography/applying-type
- Carbon: https://www.carbondesignsystem.com/building-blocks/foundations/typography/type-sets
- Atlassian: https://atlassian.design/foundations/typography/applying-typography/

Token definitions live in `src/styles/themes/tokens.css`; mobile-only role rules live in `src/app/globals.css`. Assign a `mobile-type-*` class according to a text element's purpose. Keep body copy at the body role rather than shrinking it to fit a card. Decorative brand lettering and metric values retain their distinct visual roles. Form fields use the body role.
