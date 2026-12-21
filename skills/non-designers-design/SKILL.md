---
name: non-designers-design
description: >-
  Design, redesign, and critique visual layouts using Robin Williams's four
  principles (Contrast, Repetition, Alignment, Proximity), color relationships,
  typography rules, type categories, and six type contrasts. Use for cards,
  flyers, newsletters, brochures, postcards, ads, résumés, slides, and web/UI
  layouts, or when choosing or pairing fonts and colors.
metadata:
  source: "The Non-Designer's Design Book, Fourth Edition (Robin Williams, 2015)"
  focus: "Visual layout, typography, and color"
---

# The Non-Designer's Design

Visual design method from Robin Williams. **Priority:** user request → brand/project
constraints → this skill. Goal: clear communication, not decoration.

## Core rules

- **Name the problem.** Diagnose and explain using principle names.
- **Don't be a wimp.** Decisive contrast, generous white space, asymmetry when stronger;
  timid differences create conflict.
- **Apply in order:** Proximity → Alignment → Repetition → Contrast → type → color →
  cleanup. Most pieces use all four.
- **Center deliberately.** Centered is formal/sedate/weak-edged—never the default.
- **Break rules only on purpose:** know the rule, then break it completely.
- **Communication first.** Proof for print; for screen, keep semantic structure and
  accessibility.

## Workflow

1. **Brief:** audience, medium/format, goal/action, content/assets, brand and production
   constraints. Ask only what matters; state assumptions.
2. **Content:** choose one focal point; rank primary/secondary/tertiary; group related
   items; cut needless words (e.g., “email”, “web site”). Use marked placeholders if copy
   is missing.
3. **Structure (low-fi first):** apply proximity → alignment → repetition → contrast;
   sketch a wireframe/blocks; squint-test eye stops and reading path.
4. **Type:** choose roles and categories; limit families; add strong contrast; keep body
   readable.
5. **Color:** deliberate scheme; tints/shades; check tone contrast and correct color model.
6. **Cleanup + medium:** fix typographic details; apply medium-specific practices.
7. **Present:** explain choices by principle; in reviews prioritize structural fixes.

## Four principles (essentials)

| Principle | Do | Avoid |
| --- | --- | --- |
| **Proximity** | Group related items; space between groups > within; heads close to their text; bullets close to items | Too many eye stops; equal space between unrelated groups; trapped white space; filling corners |
| **Alignment** | One text alignment per piece; connect elements by edges/baselines; align graphics to strong text edges | Arbitrary placement; mixed centered/flush; centering heads over flush-left/indented copy; timid breakouts |
| **Repetition** | Repeat font/weight/color/rule/bullet/spacing/motif; strengthen natural consistency; unify series/brand | Over-repetition that overwhelms or confuses focus |
| **Contrast** | Make different things very different (size, weight, structure, form, direction, color, rules, space); one focal point | Near-misses (12 vs 14 pt; 0.5 vs 1 pt); competing focus; everything bold/large |

**Tests:** Squint and count eye stops (>3–5 in a small piece = group). If two elements are
neither identical nor clearly different, that is conflict—find the similarity and change
one. White space is a design element: keep it flowing, not trapped.

## Typography quick rules

- **Relationship:** concord (one family; calm) / conflict (similar but not same; avoid) /
  contrast (clearly distinct; preferred).
- **Limit:** ≤2 families from different categories with clear roles; a third only with
  unmistakable role/contrast. Never pair same-category faces; never two scripts or
  script+italic; avoid two fancy faces.
- **Categories:** oldstyle (slanted bracketed serifs, moderate thick/thin; body copy),
  modern (thin horizontal serifs, radical thick/thin; display), slab (thick slab serifs,
  low contrast; body/display), sans (monoweight, no serifs; headings/display), script
  (sparingly, short accents), decorative (short display; one per piece).
- **Six contrasts:** size, weight, structure, form (caps/lowercase, roman/italic),
  direction (horizontal vs tall narrow column; slant only with a stated reason), color
  (warm/cool; black-text “color” from weight/spacing). Combine at least two.
- **Decisive differences:** light vs black (not regular vs semibold); serif vs sans plus
  size/weight; make big/small ratio obvious.
- **Essentials:** one space after punctuation; curly quotes/apostrophes; correct its/it's;
  proper hyphen/en dash/em dash; no underline-button emphasis; limit ALL CAPS; first
  paragraph not indented; one-em indent OR paragraph spacing (not both); real bullets; fix
  widows/orphans; kern large display type.

## Color quick rules

- **Schemes:** complementary (opposites; dominant + accent), analogous (neighbors; calm),
  triad (equidistant), split complement (color + neighbors of opposite), monochromatic
  (one hue + tints/shades).
- **Shade** = +black; **tint** = +white. Tints/shades enrich any scheme.
- **Tone/value:** similar tones turn muddy; keep strong contrast or vary proportions.
- **Warm advances / cool recedes:** use less warm, more cool; don't equalize visual weight.
- **Choose from:** season/mood, company/logo colors, sampled image colors, or a fixed
  series palette. For multi-piece projects pick the palette first.
- **Models:** CMYK for print; RGB for screen; work in RGB, convert to CMYK last.

## Review mode

Diagnose before prescribing: name problem + principle, then give a specific fix.
High-impact first: eye stops/grouping → alignment → repetition → contrast/focal point →
type/color → typographic cleanup. Report severity (High/Medium/Low) with concrete actions
and short rationale. For redesigns keep content and brand constraints unless asked to
change them.

## Output

- **Advice:** brief diagnosis + prioritized specific changes (size/weight/position/color)
  + principle behind each; ASCII wireframe when layout matters.
- **Implementation:** clean HTML/CSS/SVG for screen; CSS variables for palette; font stacks
  with fallbacks; responsive defaults; semantic/accessible markup; no filler.
- **Questions:** ask only if missing info materially changes the design; otherwise state
  assumptions.
- Do not quote long book passages; apply ideas in original words and designs.

## References (load only as needed)

For simple tasks, use this file alone. Load only the reference(s) the task needs—not all by
default—and apply them silently rather than echoing them. Keep answers concise.

| File | Read when |
| --- | --- |
| `references/principles.md` | Detailed checks/fixes for proximity, alignment, repetition, contrast |
| `references/typography.md` | Font pairing, categories, contrasts, typography cleanup |
| `references/color.md` | Palette design, wheel schemes, tones, CMYK/RGB |
| `references/projects.md` | Medium-specific rules (cards, flyers, newsletters, brochures, ads, résumés, web/UI) |
| `references/review-checklist.md` | Full audit checklist and review output template |

For web/UI, map principles to grid/spacing, component repetition, and type/color hierarchy;
add accessible contrast, focus states, and responsive behavior. The book is print-first;
treat screen guidance as adaptation.
