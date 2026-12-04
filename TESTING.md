# Brief Builder: test steps and flow list

Run it with `npm run dev`, then open http://localhost:3417. Test on a wide screen (1280px or more) so the drag bar shows, then once on a phone or the browser's phone view.

## The flow at a glance

```
Home
 └─ 1 Brief      pick landing page or basic website → business name → logo (words or image/GIF)
                 → customers, what you do, main goal → colours and fonts
 └─ 2 Layout     list of sections (left) · drag bar · live preview (right)
      ├─ click anything in the preview → its field opens and gets the cursor
      ├─ drag a section or an element from the bar → drop where the accent line shows
      ├─ toolbar on the selected section: move up, move down, duplicate, remove (Undo for 8 s)
      └─ Desktop / Tablet / Phone switch, guides toggle, Compare layouts
 └─ 3 Review     check what is still sample text → copy the prompt → download PNG / brief pack zip
History (top bar) brings back earlier versions. Open a brief continues from brief.json or the zip.
```

## Step by step

Tick each line. "Expect" is what a pass looks like.

### A. Brief
1. Open the app and press **Start**. Expect step 1, Brief.
1a. Click **Browse templates** (or **Templates** in the top bar). Filter categories, preview a multi-page template across pages and Desktop/Phone, and click **Use template**. Expect Step 2 to open with the template's pages, style and sections. Use **Save current site as template** to save into **My templates**, and verify **Keep my business name, logo & contact details** preserves your brand identity when switching templates.
2. Choose **One landing page**, then **A basic website**. Expect the page list to change (one page vs Home, About, Services, Contact).
3. Type a business name. Expect the live preview on the right to update as you type.
4. Logo: switch to **Logo image**, upload a PNG, then an animated GIF. Expect it in the menu bar and footer, about 32px tall, and the GIF still moving.
5. Fill customers, what you do, main goal. Expect the checklist under the preview to tick each one.
6. Change colours and fonts: browse the **Colours library** (20 palettes across categories, quick swatches, or save/delete your own under **Saved**) and **Font library** (24 font pairs across 5 categories + search). Expect the preview to follow at once.

### B. Layout: the list
7. Press **Arrange sections** (or Step 2). Expect the section list, the drag bar and the preview.
8. On the Navigation bar card, click each layout picture (Logo left, Centred, Split, Links beside logo, Floating pill, With info strip). Expect the preview to change each time.
9. Open **Edit text and photos** on the navbar. In Links type `Classes: Yoga, Pilates` on its own line. Expect a dropdown with a caret in the preview; hover or tab to it to open it.
10. Set **Desktop menu** to Hamburger, and **Hamburger button shows** to Label. Expect a "Menu" button on desktop that turns to "Close" and opens the drawer.
11. In a heading field (or the floating preview editor), select words and press **Bold**, **Highlight**, or **Underline**. Expect `**words**` / `==words==` / `__words__` in the field and bold / coloured band / underline in the preview. Press again to remove it.
12. Move a section with the up and down arrows; remove one and press **Undo**. Expect it back in the same place.
12a. Open **Edit text and photos** on a section: under **Space above and below → Exact**, adjust Top, Bottom, Left and Right padding (`px`); under **This section's own look**, set Section colour, Text colour, Button colour (with swatches and **Reset**), pick a font category and pair, choose Heading weight / Heading size (`px`) / Body size (`px`), Corner radius (`px`), and entrance animation. Expect only that section to change, while the rest of the site keeps the Brief's defaults.

### C. Layout: click to edit (the Figma part)
13. Move the mouse over the preview. Expect a thin accent outline and a name tag on the section under the pointer.
14. Click a heading in the preview. Expect: that section's card opens on the left, the page scrolls to the heading's field, and the cursor is in it. Double-click any heading or paragraph in the preview to open the floating inline editor right over the canvas; select words and press **Highlight** or **Underline** to mark them live. Click a photo in the preview to jump to its uploads, or press the photo button on the floating toolbar to replace it directly.
15. Type in that field. Expect the preview to change and the outline to stay on the section.
16. Use the toolbar above the selected section: drag the **grip** on the left of the label to reorder the section in the preview (expect the drop line `"Move <Section> here"` and Navigation bar / Footer to have no grip and stay first / last), **Duplicate**, then **Remove**. Expect a copy right below, then the copy gone with an Undo offer.
17. Click a link or button in the preview. Expect nothing to navigate; the section is selected instead.

### D. Layout: drag in (the Canva part)
18. In the bar, open **Sections** and drag **Pricing** onto the preview. Expect an accent line with "Add Pricing here" between sections; drop it. Expect the new section there, selected, its card open.
19. Try dropping above the menu bar or below the footer. Expect the line to stay below the menu bar and above the footer.
20. Open **Elements** and drag **Heading** between two sections. Expect a new "Your own block" holding the heading.
21. Drag **Button** onto that block. Expect "Into Your own block" and a line between elements; drop above or below the heading. Expect the button in that spot.
22. Click an element tile without dragging. Expect it to join the block you are editing, or start a new block under the selected section.
22a. On a touch screen (or touch emulation), press and hold a tile in the bar for a moment, then drag. Expect a floating chip under your finger, the drop line in the preview, and automatic scrolling near the top or bottom edge; dropping adds the item. On tablets (1024–1279px wide), expect the narrow bar to stay visible.
23. In the block's card: change heading size, button look, pick an icon, set a divider to dots, upload a photo or GIF to Image, paste a video link, type a map address, and expand **Style (size, bold, colour, radius, padding)** on an element to tune its font size, weight, colour, radius and padding. Expect each in the preview.
24. Switch the block layout to **2 columns**, **3 columns**, **Side by side**, or **Free canvas (Canva)** (and test element width **Auto / Half / Full**). Click an element in the preview to see its toolbar (drag grip, edit text / replace photo, move up/down or layer forward/back, duplicate, remove) and drag its grip across other elements or sections to reorder.
24a. In **Free canvas (Canva)** (or via **New free canvas** in the Elements bar), drag any selected element freely inside the canvas to set exact X/Y coordinates with Figma snap guides, drag corner/edge handles to resize width/height, adjust Canvas height (px), or drop new elements directly onto exact canvas spots. Switch to Phone and expect elements to stack vertically without overlapping.

### E. Phone and tablet
25. Switch the preview to **Phone**. Expect nothing to stick out sideways: the footer links wrap onto two lines, and the menu bar shows the hamburger.
26. Open the hamburger in the phone preview. Expect the dropdown or drawer you chose, with dropdown children indented.
27. Set a section's **Show on** to Phones only. Expect a "Phones only" tag on its card, and the section hidden in the Desktop view.
28. Open the real app on a phone (or the browser's phone mode). Expect the list without the preview and the drag bar, with everything still usable by tapping.

### E2. Full screen sections and snapping
28a. Open a section's card, set **Section height** to **Full screen**. Expect a "Full screen" tag on the card and the section one screen tall in the preview, content in the middle.
28b. Switch the preview to Phone. Expect the section still one phone screen tall, and taller if its words need more room, never cut off.
28c. Tick **One section per screen (whole site)** (also in Brief, under Scrolling). Expect the desktop and tablet preview to stop at the top of each section; the phone preview scrolls freely.
28d. Open Review. Expect "Height: full screen" on that section and a "Scrolling" line in the design rules.

### E3. Effects and Advanced editor styles
28e. **Numbers count up**: put a **Numbers / Stats** section below the fold with **Numbers count up** set to Yes. Scroll it into view on desktop and expect the numbers to count up to their final values.
28f. **Moving logo strip**: switch **Logo strip** to **Moving strip**. Expect a continuous horizontal loop that pauses on hover.
28g. **Hero parallax**: switch **Hero** to **Full image** and set **Photo moves slower than the page** to Yes. Scroll on desktop and expect the background photo to shift smoothly; switch to Phone and expect the shift to clear.
28h. **Sideways scroll & Pinned title**: switch **Gallery** to **Sideways scroll** and **Features** to **Pinned title**. Scroll through both on desktop and expect the gallery row to slide horizontally while pinned and the features heading to stay pinned beside scrolling cards; switch to Phone and expect both to fall back to normal vertical/swipeable layouts.
28i. **Advanced editor styles**: switch to **Advanced** mode and trigger or simulate a stylesheet reload. Expect sections in the preview frame to keep their normal layout and sizes (`FrameStyles.tsx`).

### F. Review and send
29. Go to **Review & send**. Expect "still to fill in" for any sample text; clicking one jumps back to that field.
30. Toggle the AI prompt between **General** and **Elementor**. Expect the Elementor prompt to include Flexbox Container and Global Colors/Fonts setup. Click **Elementor JSON** on a page to download its Elementor 0.4 template JSON.
31. Download the PNG and the brief pack zip. Open the zip: `brief.json`, `prompt.md`, `design/*.png`, `elementor/*.json`, `elementor/prompt-elementor.md`, `elementor/bb-tokens.css`, `elementor/README-import.txt`, and any uploaded files in `assets/`.
32. Press **Start over**, then **Open a brief** and pick that zip. Expect everything back, uploads included.
33. Open **History**. Expect lines such as "added Your own block", "Your own block: added button", "element edited", and that bringing back an older version works.

### G. Comfort checks
34. Turn on dark mode. Expect readable text everywhere, one accent colour.
35. Turn on "reduce motion" in the system. Expect no sliding or smooth scrolling, only instant changes.
36. Use only the keyboard: Tab through the bar tiles and press Enter to add. Expect it to work without a mouse.

## UI/UX review: what was checked and fixed

| Area | Finding | Status |
|---|---|---|
| Phone footer | Links ran off both sides of the screen | Fixed: links wrap and centre on phones |
| Editor width | The whole editor scrolled sideways on desktop because the preview column could not shrink | Fixed |
| Preview header | "Click any part of the page…" was cut off on laptops | Fixed: shows only where there is room; the outline and tag say the same thing |
| Small laptops | The drag bar squeezed the preview below 1280px | Fixed: the bar shows from 1280px; "Add section" in the list still works below that |
| Click to edit | Finding the right field for a clicked word | Works by matching the clicked words to the field; falls back to opening the card |
| Drag targets | Dropping above the menu bar or below the footer would break the page | Blocked; the line snaps inside |
| Feedback | Every drop shows where it lands before you let go, and the new item is selected and opened after | Done |
| Undo | Removing from the toolbar or the list offers Undo for 8 seconds | Done |
| Preview & touch drag | Dragging sections in the preview via toolbar grip, touch hold-to-drag, edge auto-scroll, and narrow bar on tablets | Done |
| Section look & effects | Per-section colours/fonts/animation, count-up numbers, moving logo strip, hero parallax, sideways gallery, pinned features | Done |
| Advanced preview styles | Frame lost app stylesheets on dev style reloads (`FrameStyles.tsx` keeps them in sync) | Fixed |
| Template Gallery & saved presets | 8 curated starter templates, live multi-page preview, Keep identity option, and Save/Delete custom templates | Done |
| Inline canvas editing & columns | Double-click inline text + floating Highlight/Underline, quick photo replace, element drag reorder, and 2/3-column `Your own block` layouts | Done |
| WordPress Elementor export | `General` / `Elementor` prompt toggle, per-page Elementor `0.4` Flexbox Container JSON, `bb-tokens.css`, and import README inside the zip | Done |
| Review sidebar scroll | Sticky right sidebar overlapped the prompt toggle on shorter screens when all cards were expanded | Fixed: `max-h` + `overflow-y-auto` keeps cards stacked cleanly |
| Colors & Font Libraries | 20 categorized palettes (+ Save/Delete custom palettes, quick swatches) and 24 Google Font pairings (+ category filter & search) | Done |
| Granular styling controls | Inline **Bold** (`**words**`), 4-sided section padding (T/B/L/R), per-section text colour, font category, weight, `px` sizes, corner radius, and per-element style controls | Done |
| Free canvas (Canva + Figma) | `Free canvas` mode with direct drag-anywhere, 7 resize handles, magnetic snap lines, layer Z-index controls, phone stacking, and Elementor absolute export | Done |
| Public hosting (GitHub Pages) | Static export (`STATIC_EXPORT=1`) + `.github/workflows/deploy.yml` auto-deploys `main` to `https://sheep212121.github.io/site-brief-builder/` | Done |
| Style Studio visual workflow | 5-step wizard (`Palette`, 6 comparable `Styles` w/ 3-cap, 18-section `Library` & live comparison modal, `Brand` industry/24-font presets & cover photo, side-by-side `Compare` / `Full page` / `Canva` / `Design brief`) | Done |
| Headings, gaps, backgrounds & SVGs | Balanced hero headlines (`text-balance`, wider `max-w`), equal top/bottom gap lock, section background `Solid` / `Gradient` / `Image` / `Video`, heading & element width/height/radius/gradients, one-click `Free drag`, custom SVG upload & paste | Done |

## Conclusion

**Where it stands (4 Dec 2026).** A client can go from a blank start to a finished brief without help: pick a landing page or basic site, set name, logo, colours and fonts, build and reorder the page (including per-section styling, free elements, and scroll/motion effects), then copy one prompt and download the PNG and zip for the designer or an AI builder.

**What was tested in the browser and passed**
- Click to edit: clicking a heading in the preview opened its card and put the cursor in that exact field.
- Drag in & touch drag: a heading dropped between sections made a new block; a button dropped into that block landed in the right spot; the drop line and its label showed before letting go; touch hold-to-drag showed the floating chip, drop line, and added the section.
- Section toolbar & preview reorder grip: dragging the grip reordered sections in both preview and left list (keeping Navigation bar first and Footer last); duplicate and remove worked, with Undo.
- Section look controls: per-section colour, button colour (with Reset), fonts, and entrance animation applied only to the edited section.
- Effects: Hero parallax, Logos moving strip (with hover pause), Features pinned title, Gallery sideways scroll, and Stats count-up all behaved as expected on Desktop and cleared/fell back cleanly on Phone (390px).
- Phone view: nothing sticks out sideways; the footer links wrap.
- Full screen: the hero grew from 454px to one screen (800px desktop, 760px phone); snapping is on for desktop and tablet and off on phones.
- Advanced editor frame styles: simulated style reload kept section sizes normal (gallery 724px instead of 5,505px).
- Keyboard-only use: Tab and Enter in the left Add rail switched tabs and added both an element and a section.
- History wording & restore: saved versions and `Now` accurately listed added elements, reordered sections, style/height changes, section own look changes, and effect toggles; restoring an earlier version worked.
- Review prompt & zip round trip: prompt described free elements, full-screen sections, scrolling rule, per-section look/animation, and all effects; downloading the zip, pressing Start over, and importing via **Open a brief** restored the business name, pages, sections, custom look/effects, and uploaded logo image.
- Template Gallery: category filters, multi-page Desktop/Phone preview, applying a template, saving/deleting under **My templates**, and preserving business identity when switching templates all passed.
- Inline editing, element drag & columns: double-clicking Hero `h1` opened the floating editor and applied live `<mark data-mark="hl">` and `<span data-mark="ul">`; `2 columns` and `3 columns` layouts, quick image upload (`test-logo.png`), and element grip drag-reordering in the preview all passed.
- Elementor export & Review sidebar: `General` / `Elementor` prompt toggle worked with mouse and keyboard without sidebar overlap; downloaded `kopi-crumb-home-elementor.json` (`version: "0.4"`, 8 containers) and zip (`elementor/01-home.json`, `elementor/prompt-elementor.md`, `elementor/bb-tokens.css`, `elementor/README-import.txt`, `prompt.md`, `brief.json`, `assets/`, `design/*.png`).
- Colors & Font Libraries + granular styling: verified 20 palettes across categories, saving/applying/deleting `"Agency Teal"`, 24 font pairings with category tabs and search (`Playfair`, `Fraunces`, `Poppins`), inline **Bold** (`<strong data-mark="b">`), 4-sided padding (`96/96/48/48`), per-section text colour/font weight/px sizes/radius, per-element styles, and matching Elementor JSON output (`pulseboard-home-elementor.json`).
- Nested text marks: verified **Bold + Highlight + Underline** (`__==**...**==__`) stack and toggle cleanly without duplicate markers and render nested `<span data-mark="ul"><mark data-mark="hl"><strong data-mark="b">` in preview and Elementor JSON.
- Free canvas (Canva + Figma): verified **New free canvas**, live drag (`X/Y%`), 7-handle corner/edge resize (`W%` and `px` height), `Bring forward` / `Send backward` (`zIndex`), exact drop coordinates from the bar, clean vertical stacking on Phone (`390px`), prompt coordinates, and Elementor `_position: "absolute"` JSON (`daniel-lim-home-elementor.json`).
- Style Studio 5-step flow: verified `Palette` (29 palettes + `Terracotta` + custom `#274b81` modal), `Style` (6 live style thumbnails + max-3 shortlist cap on `Corporate`, `Editorial`, `Spotlight`), `Sections` (category filter 18→4, layout comparison modal switching `Services` to `Heading + list`, reordering, `Add Free Canvas (Canva)`), `Brand` (switching Industry to `Beauty & wellness` / `Bloom Ritual` + 24-font pairing browser filtering `Serif` → `Cormorant Garamond`), `Studio Preview` (`Compare styles`, `Full page`, `Customize (Canva)` dragging `[data-free-el]` to `13.1% / 22.7%`, `Your design brief` `Copy brief` + AI prompt General/Elementor + `bloom-ritual-home-elementor.json` 58,604 bytes).
- Balanced headings, backgrounds, gradients & custom SVGs: verified `"Bread worth waking up for"` balanced on Minimal Hero with symmetric `80px` top/bottom padding and `"Keep top & bottom gaps equal"`, one-click `Free drag words & boxes (Canva)` converting Hero into `[data-elements="free"]` with live dragging (`--fx: 19%; --fy: 23.3%`), element Width (`480px`) / Height (`240px`) / Radius (`16px` / `24px`) + Text gradient + Image gradient overlay, section Gradient (`Forest dawn`) & Photo URL (`https://picsum.photos/id/42/1200/800`) background layers, and custom `<svg>` icon rendered at `48px`.
- Type check, lint, normal production build, and GitHub Pages static export build (`STATIC_EXPORT=1`) pass with no errors.

**Not checked in automated browser tool**
- Live `prefers-reduced-motion: reduce` media emulation (not exposed by the automated browser harness; reduced-motion CSS rules and JS fallbacks were verified in source).

**Verdict.** The core flow, Figma/Canva-style canvas editing, touch drag, per-section styling, effects, History, and zip round trip are complete and verified.
