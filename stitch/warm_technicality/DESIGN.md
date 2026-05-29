---
name: Warm Technicality
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#54433e'
  inverse-surface: '#313030'
  inverse-on-surface: '#f3f0ef'
  outline: '#87736d'
  outline-variant: '#dac1ba'
  surface-tint: '#924a31'
  primary: '#8f482f'
  on-primary: '#ffffff'
  primary-container: '#ad5f45'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb59d'
  secondary: '#5e5f5b'
  on-secondary: '#ffffff'
  secondary-container: '#e3e3de'
  on-secondary-container: '#646561'
  tertiary: '#00685f'
  on-tertiary: '#ffffff'
  tertiary-container: '#0f8378'
  on-tertiary-container: '#f4fffc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59d'
  on-primary-fixed: '#390c00'
  on-primary-fixed-variant: '#75331c'
  secondary-fixed: '#e3e3de'
  secondary-fixed-dim: '#c7c7c2'
  on-secondary-fixed: '#1b1c19'
  on-secondary-fixed-variant: '#464744'
  tertiary-fixed: '#94f3e6'
  tertiary-fixed-dim: '#77d7ca'
  on-tertiary-fixed: '#00201d'
  on-tertiary-fixed-variant: '#005049'
  background: '#fcf9f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  heading-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: -0.01em
  heading-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 22px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  code-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  sidebar_width: 260px
  gutter: 20px
---

## Brand & Style
The design system for this visual Git client balances the inherent complexity of version control with a serene, professional atmosphere. It targets developers who value clarity and "calm tech" over high-density, high-stress interfaces. 

The style is **Corporate Modern with a Tactile warmth**, moving away from cold, blue-tinted developer tools toward a more organic, paper-like aesthetic. It utilizes heavy whitespace, subtle transitions, and a refined geometric structure to make the Git graph and codebase exploration feel less like a chore and more like a high-end editorial experience.

## Colors
This palette avoids pure blacks and digital blues, opting for a **Warm Terracotta** accent that feels grounded and approachable. 

- **Surfaces**: The primary workspace is pure white to maximize text legibility. The navigation and sidebars use a warm cream (#f5f4ef) to create a clear structural distinction without harsh contrast.
- **Accents**: Use the Terracotta sparingly for primary actions, active branch indicators, and links.
- **Feedback**: Hover states utilize a subtle deepening of the warm gray palette rather than a dramatic color shift.

## Typography
The typography system prioritizes legibility and a geometric structure. 

- **UI Elements**: Uses Inter (as the accessible equivalent to Styrene) for all interface labels, buttons, and navigation. 
- **Code & Metadata**: JetBrains Mono is utilized for SHAs, file paths, and diff views to ensure character alignment and technical precision.
- **Hierarchy**: Headlines are kept relatively small (16-18px) to maintain a professional, utility-focused density while using Medium weights to establish hierarchy over 14-15px body text.

## Layout & Spacing
The layout follows a **Fixed Sidebar / Fluid Content** model optimized for desktop usage. 

- **Generous Padding**: A minimum of 16px (md) padding is required for all container interiors. 
- **The "Breathing" Sidebar**: The sidebar uses 20px horizontal padding to ensure branch names and repository lists never feel cramped against the edge of the window.
- **Grid**: A standard 12-column grid is used for the main dashboard view, while the Diff view uses a 50/50 split with a 1px vertical divider.
- **Vertical Rhythm**: A 4px base unit governs all spacing, with most elements utilizing 16px or 24px gaps to maintain an airy feel.

## Elevation & Depth
This design system avoids heavy shadows, instead relying on **Tonal Layers** and **Subtle Outlines**.

- **Level 0 (Base)**: Sidebar (#f5f4ef).
- **Level 1 (Surface)**: Main content area (#ffffff).
- **Level 2 (Float)**: Cards, Popovers, and Inputs. These use a 1px border (#e5e4df) and a very soft, diffused shadow: `0 2px 8px rgba(26, 26, 26, 0.04)`.
- **Transitions**: Interaction states (like hovering over a commit in the timeline) should use a subtle background color shift to #eeede8 rather than an elevation increase.

## Shapes
The shape language is consistently rounded to reinforce the "Warm" brand personality.

- **Standard Containers**: Inputs, buttons, and cards utilize a **8px (0.5rem)** corner radius.
- **Large Elements**: Modal overlays and main content panels use **16px (1rem)** for a softer structural feel.
- **Git Graph**: Commit nodes should be perfect circles, while the connecting lines should use a 4px corner radius on all bends to avoid sharp "V" or "L" shapes.

## Components
- **Buttons**: Primary buttons use the Terracotta background with white text. Secondary buttons use a white background with a #e5e4df border and primary text.
- **Inputs**: Use a white background, #e5e4df border, and 8px radius. On focus, the border shifts to the primary accent color with a subtle 2px outer glow.
- **The Git Timeline**: A vertical line in #e5e4df. Commits are circles with a 2px white border. The current checkout is indicated by a solid Terracotta fill.
- **Branch Chips**: Soft-rounded labels with the secondary background (#f5f4ef) and secondary text, using JetBrains Mono for the branch name.
- **Diff Views**: Deletions use a very pale red tint, and additions use a very pale green tint, ensuring they do not clash with the warm cream and terracotta primary palette.
- **Cards**: Used for commit details or PR summaries. Always bordered with #e5e4df, never shadowed heavily.