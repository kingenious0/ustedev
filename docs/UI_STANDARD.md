# UsteDev UI Standard

Every screen is built from the shared components and tokens. If a page needs something new, it becomes a shared component first — never a one-off style on the page.

## 1. Density
Rows and cards are as short as the content allows. Controls hug their content and never stretch to container height. Buttons inside rows are 32px tall (8px radius); form inputs/buttons are 40–44px. A typical feed post is ~140–200px tall (3–4 per laptop screen).

## 2. Flat structure
One container with a 1px `#222226` border and 12px radius; items separated by 1px hairlines. Never a bordered box inside a bordered box. Hover background `#131315` on rows.

## 3. Reuse & tokens
Build every screen from: `VotePill`, `Badge`, `Tag`, `Avatar`, `Button`/`ChipButton`, `Field`/`Input`, `MentionTextarea`, `Tabs`/`Chips`, `PostRow`/`ProjectRow`/`SecretRow`, `Comment`, `AttachmentList`, `EmptyState`, `Ted`, `RowMenu`, `Hideable`. Colours, radii, type and spacing come from tokens (`src/app/globals.css` variables + `tailwind.config.ts`) — never raw hex in components. Ted is the only place gradients/shading are allowed.

Writing boxes (`MentionTextarea` + `useAutoResize`): always `resize-none`; min-height 100px mobile / 120px desktop for comments and edit forms, 200px for main composers; grow with the text up to 400px then scroll inside; native scrollbar hidden (`scrollbar-width: none` + `::-webkit-scrollbar { display: none }` in globals.css).

## 4. No junk
Empty or missing values render nothing: no labels, no "nothing"/"N/A"/"undefined" placeholders, no empty rows. Treat literal junk values ("nothing", "n/a", "-") as empty (`isBlankValue` in `src/lib/format.ts`).

## 5. Four states on every screen
- **Loading:** skeleton rows matching real row height for lists; Ted `loading` for whole-page loads.
- **Empty:** Ted `idle` + a clear call to action.
- **Error:** Ted `error` + a Retry button.
- **Success:** Ted `shipped` for posted/published moments (and on shipped-badge hover).

## 6. Signed-out behaviour
Every page decides its signed-out version: read-only where possible, with a Join prompt on any action (vote, save, comment, post). Never show an error for being signed out. The feed shows a join strip instead of the composer.

## 7. One primary action per view
Amber is the only accent and belongs to the one primary action (Create/Post/Join). Destructive or rare actions (Report, Delete, Hide) live in the `⋯` menu (`RowMenu`), never loose in the UI. Author menus add Edit/Delete.

## 8. Media
Every attachment gets a preview (images: reserved aspect ratio, lazy-loaded, no layout shift) or a file row. Projects show a 140×96 cover thumb in rows. Files count in the action row (paperclip).

## 9. Responsive
Check 390px, 768px and 1280px. ≥1024px: three columns (196/1fr/300, max 1180; post/new-post 1fr/300 max 1080). 768–1023px: right rail hidden. <768px: single column, left rail becomes a bottom tab bar (Feed, Projects, New, Secrets, Profile), right-rail cards drop below content, search becomes an icon. Touch targets ≥44px (feed row controls are 32px tall per the feed spec, with ≥44px hit areas where the standard allows).

## 10. Accessibility
Real `<button>`/`<a>` elements only. Visible 2px amber focus ring. `aria-label` on icon-only buttons, `aria-pressed` on toggles (votes, saves, chips), labels on every input, menus close on Escape/outside-click and return focus. Text contrast ≥4.5:1 (meta `#85858c` is the floor). Colour is never the only signal (badges carry text). Animations respect `prefers-reduced-motion`.

## 11. Forbidden
Gradients (except Ted), glows, drop shadows, grain overlays, emoji in UI chrome (emoji only inside user content), pill-shaped tags, nested cards/bordered boxes, left-border accent cards. Icons: inline stroke SVG, 1.7px, round caps, one consistent set (`src/components/icons.tsx`).

## Process (per page)
1. Screenshot live at 1280px and 390px.
2. Compare against `design-reference/` if one exists, else against this standard + Feed v2 patterns. Don't invent a new look.
3. Issue table: issue · severity · fix.
4. Fix with shared components (new component → shared set, not the page).
5. Re-screenshot, confirm issues gone, run build/lint/typecheck/tests.
6. Report before/after + anything changed outside the table, then wait for `next`.

**Ask before proceeding** if a page needs a design decision the standard/references don't cover, if a fix needs a database change (show the migration first), or before adding a library.
