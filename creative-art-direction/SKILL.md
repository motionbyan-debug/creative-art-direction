---
name: creative-art-direction
description: الإخراج الفني الإبداعي. Creative art direction for brands, campaigns, products, social accounts, shoots, packaging and videos - finds the visual idea, proposes three genuinely different directions, then turns the chosen one into a full guide (color, type, composition, imagery, motion, shot list, image prompts) with a visual board. Use whenever someone wants a visual direction, look and feel, moodboard, campaign concept, brand style, photoshoot direction, or feedback on whether a design has an idea, or says "ابي هوية بصرية", "اعطني ستايل", "إخراج فني", "فكرة حملة", "مود بورد", "شكل الحساب". Use it before making the designs themselves; for one quick edit to an existing design it is not needed.
---

# Creative Art Direction

An art director decides what the work should feel like, why, and what everyone making it must do and avoid. The output is a set of decisions another person could execute without asking you. Speak the person's language and dialect.

## 1. Brief

Find out four things. Ask only what is missing, in one round, and make a reasonable assumption for the rest, stating it:

- **What** is it, and what is it really selling? (A café may be selling a slow hour, not coffee.)
- **Who** must stop and look, and where will they see it: phone feed, shelf, street, screen?
- **One feeling** they should leave with.
- **Fixed things**: logo, colors, language, budget, what they already dislike.

If they share current work or references, look at them first. For a real brand, look up what it and its nearest competitors look like now, because a direction only stands out against something.

## 2. Find the idea

Read `references/ideas.md`. Write the category's clichés down first (specialty coffee: kraft paper, beans, latte art, dark wood), then refuse them unless one is used on purpose.

The idea is one sentence that can produce images: "every cup is a letter to someone", not "modern, warm and elegant". Test it: can you picture five different pieces from it at once? If not, it is a mood and not an idea.

## 3. Three directions

Offer three that disagree with each other. They should differ in the idea and in at least three of: color temperature, amount of space, type character, photography versus drawing versus type alone, energy. Three palettes on one layout is one direction. Make one safe, one bold, and one the person would not have thought of.

Write them in one JSON file (format in `references/board.md`), then build the board and look at it:

```bash
node <skill>/scripts/board.mjs directions.json board.html
```

It checks the file, reports weak text contrast, and writes a self-contained page. Fix every warning, open the page or a screenshot of it, and fix anything crowded or generic before showing it. Publish it as an artifact if you can, otherwise send the file.

In chat, give each direction two sentences, then recommend one and say why. Let them mix, but if they want parts of two that fight each other, say so.

## 4. Full guide

Once one is chosen, read `references/guide.md`, complete that direction, and rebuild the board with it alone. A board with one direction shows the whole guide. Include at least three applied pieces from the places their audience will really see it.

Then offer the next piece of work: posts, a shoot, a video, packaging. When you make it, follow the guide you wrote.

## Critique mode

When they ask what you think of an existing design, read `references/critique.md`.

## Standards

- Every choice has a reason tied to the idea. "Because it looks good" means keep looking.
- Specific beats beautiful: "hard side light, one long shadow, no props" can be shot tomorrow; "cinematic lighting" cannot.
- Take principles from references, never a recognizable copy of a living artist's or another brand's work. In image prompts describe light, lens, material and composition instead of naming artists.
- Arabic is designed first when it leads: choose the Arabic face before the Latin one, no letter-spacing, generous line height, and never a Latin layout flipped at the end.
- Do not present invented logos, quotes, prices or statistics as the client's. Label placeholder copy.
- Name fonts with their real source, and note that commercial fonts need a license.
