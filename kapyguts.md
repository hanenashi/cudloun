# Kapyguts: Kapybara Tweak Field Notes

Nerdy TL;DR for Cudloun sessions that touch live Kapybara pages.

Kapybara currently lives at:

```text
https://kapybara.okoun.cz/
```

It is expected to become the future Okoun frontend, but the DOM is still moving. Treat these notes as a current snapshot, not a stability guarantee.

## First Rule

Use Kapyguts before inventing one-off selectors.

```js
window.Cudloun.kapyguts.inspect()
```

For logged-in display user parsing, prefer:

```js
window.Cudloun.kapyguts.currentUser()
window.Cudloun.kapyguts.currentUserCandidates()
```

Kapyguts lives in:

```text
modules/sys-kapyguts.js
```

The canonical source publishes the same dictionary as both
`window.Cudloun.kapyguts` and `window.Kapyguts`. The standalone
[`kapylup.user.js`](kapylup.user.js) loads this file directly with `@require`;
it does not carry a second selector table.

It exposes:

- `isKapybara()`
- `route()`
- `currentUser()`
- `currentUserCandidates()`
- `isBoardPage()`
- `isFavoritesPage()`
- `isMessagesPage()`
- `allPosts()`
- `visiblePosts()`
- `unreadPosts()`
- `firstUnreadPost()`
- `postParts(post)`
- `pageChromeParts()`
- `colorThemeState()`
- `pageHeader()`
- `pageHeaderParts()`
- `homeParts()`
- `topicsParts()`
- `activeUsersParts()`
- `favoritesParts()`
- `accessParts()`
- `avatarMenuParts()`
- `boardHeaderParts()`
- `boardLayoutParts()`
- `messagesParts()`
- `messageParts(message)`
- `fontSettingsParts()`
- `fontSettingsState()`
- `postDisplayParts()`
- `postDisplayState()`
- `visibleMenus(kind)`
- `visiblePostMenus()`
- `allComposers()`
- `composerParts(section)`
- `observeComposers(callback, scope, onRemoved)`
- `explain(element)`
- `inspect()`

## Selector Coach

Select an element in DevTools and pass the console's `$0` reference to:

```js
Cudloun.kapyguts.explain($0)
```

The read-only result contains:

```js
{
  ok: true,
  component: "post body",
  element: $0,
  target: /* nearest recognized component */,
  recommendedSelector: "article.post .body",
  selector: "article.post .body",
  avoid: [".🐟-content", ".🇸-trfpop"],
  notes: [/* short Czech guidance */],
  css: "article.post .body {\n  /* vlastní styl */\n}"
}
```

Known mappings cover post parts, composers, global and board headers, mobile
navigation, Favorites rows, messages, test settings panels, viewport stripes,
and legacy classic-Okoun `div.code` blocks. Selecting a descendant is enough:
Kapyguts walks to the nearest recognized component and returns that node as
`target`.

Classes beginning with `🇸-` and internal `🐟-` classes are reported under
`avoid`. The mapped `.🐟-stripes` viewport painter is the intentional
exception. For unknown elements, Kapyguts only constructs conservative
fallbacks from a stable ID, `data-testid`, `aria-label`, or `role`; otherwise
it returns `ok: false` instead of suggesting an unsafe generic selector.

## Access Notes

Kapybara may show its own access gate and has a separate login form. Keep access mechanics, credentials, cookies, and local automation details in private local notes, not in public Cudloun docs.

Rechecked unauthenticated desktop and Pixel-width layouts on 2026-08-17.
Kapybara now exposes mobile sign-in through both the fixed bottom navigation
and a hamburger-triggered bottom sheet, while the direct form remains stable:

```text
mobile trigger: button[aria-label="Otevřít menu"]
mobile sheet:   [role="dialog"][aria-label="menu"]
sheet login:    [role="dialog"][aria-label="menu"] a[href="/login"]
bottom login:   nav[aria-label="Spodní navigace"] a[href^="/login"]
direct route:   /login
```

The bottom navigation also contains protected Vzkazník and Oblíbené links
whose targets begin with `/login`; use `accessParts().mobileLoginLink` rather
than choosing the first matching link. The helper normalizes direct, mobile,
sheet, and form surfaces and reports `authenticationRequired` and
`loginAvailable` without reading any credential value.

The direct login form still uses:

```text
input[autocomplete="username"]
input[autocomplete="current-password"]
button[type="submit"]
```

Do not print credentials, access codes, cookies, or local automation details in logs.

## Main Screen

Rechecked on desktop on 2026-08-04. The home route is `/`; its sibling tab
route for new clubs is `/new-boards`. Prefer the labeled navigation and the
section-qualified row selector over generic `.row` or `.list` hooks:

```text
nav[aria-label="Hlavní navigace"]
nav[aria-label="Domovská navigace"]
nav[aria-label="Domovská navigace"] a[href]
nav[aria-label="Domovská navigace"] a[aria-current="page"]
section.boards-section
section.boards-section ul.list
section.boards-section a.row[href^="/boards/"]
```

`homeParts()` returns the two navigation regions, all four home tabs, the
active tab, board section/list/rows, mobile navigation, and a compact `ready`
flag. On the inspected active-clubs screen it found four tabs and twenty club
rows.

## Discovery And Favorites (2026-10-08)

The other home tabs are live on both desktop and 390px layouts:

```text
/new-boards          newly created clubs
/topics              topic cards and subtopic chips
/topics/:id          clubs within a topic, with club filters
/active-users        currently present users and profile triggers
```

Use `topicsParts()` for `section.topics article.topic-card`, each overlay
`a.card-link[href^="/topics/"]`, and the `section.topic-boards` detail page.
Within a detail page, `nav[aria-label="Filtr klubů"]` has tabs for all, new,
and deleted clubs; the club rows are scoped to `section.topic-boards ul.list`.
`activeUsersParts()` maps `section.active-users` rows and the accessible
`button.avatar-trigger[aria-label^="Profil uživatele"]` profile controls.

Favorites currently has topic/activity sort links, an unread-only switch,
per-club pin buttons, and a cross-link to My clubs:

```text
/fav/topics
/fav/topics?unread
/fav/activity
/my/boards/topics
```

`favoritesParts()` scopes these to `section.favorites-page`. The unread
control is a link with `role="switch"`; its presence is not its on/off state.
The view group has `aria-label="Zobrazení oblíbených klubů"`, and pin controls
have their own `aria-label`. Reading these nodes is safe; clicking pin or
read-state controls changes user data and was not part of this audit.

## Board Page Lab Species

### Desktop recheck: 2026-11-17

The running gateway successfully opened `nepotrebny_pokus` (48 rendered
posts). `article.post[data-post-id][data-thread-id]`, the
`button.entry-placeholder` launcher, view radios, and labeled pagers still
match. This resolves the historical launcher uncertainty below for this
board and desktop session; the composer itself was not opened in this audit.

`boardHeaderParts()` now also exposes:

```text
searchInput:   input[type='search'][aria-label='Hledat v klubu']
authorFilter:  input[type='search'][aria-label='Filtrovat podle uživatele']
topicPath:     header.board-header nav[aria-label='Téma']
topicApproval: header.board-header .topic-path .pending-approval
detailsToggle: header.board-header [role='button'][aria-controls='board-details']
favoriteButton: header.board-header button[aria-pressed][aria-label='Odebrat z oblíbených']
```

The favorite hook also accepts `Přidat do oblíbených` for the opposite state;
only the selected state was observed here. The topic path displayed
`čeká na schválení`. The moderator/details toggle had `aria-expanded="false"`.
Read these attributes for state; clicking favorite controls changes account data.

Desktop club search is an inline search combobox, so a missing header
`searchButton` does not mean search is unavailable. `imageToggle` now has the
accessible label `S obrázky nebo videi`, and `aria-pressed` records its state.
View radios use `aria-checked` (Chronologicky, Vlákna, Galerie). Mobile behavior
and expanded menus were not rechecked in this pass.

Baseline page inspected on 2026-06-11:

```text
https://kapybara.okoun.cz/boards/boatd_name
```

Observed route:

```text
route.type: board
route.boardId: boatd_name
posts: 50
```

Useful post selectors:

```text
article.post
article.post[data-post-id]
article.post[data-thread-id]
article.post[data-unread]
.avatar-col
.avatar
.post-main
.post-header
.author
.meta
button.date
.reply-ref
.body
.markdown
article.post .body img[src]
article.post .body .okimg-sized
.actions
.reply-action
button[aria-label="menu"]
```

Kapybara's current unread state is semantic: unread articles carry the empty
`data-unread` attribute. `unreadPosts()` returns them in rendered DOM order and
`firstUnreadPost()` returns the first one or `null`. The optional First Unread
module consumes only these helpers and never changes the marker itself.

Cross-account recheck on 2026-11-17: Blaznik posted test `1074829990` through
classic Okoun; Blasnik's Kapybara reader immediately rendered it with
`unread edge-unread threaded root-level`, `data-unread=""` and
`data-counted-unread=""`. Thus the current Kapyguts unread selector remains
valid in threaded board view. The additional counted marker's lifecycle was
not established; do not substitute it for `data-unread`. This verifies another
account's fresh post rather than inferring unread behavior from one's own post.

Reverse-direction count probe: user1 (Blasnik) posted `1074829996` through
Kapybara; an independent user2 (Blaznik) Kapybara session saw the home-page
club row change from 51 posts/no unread badge to `1 nový` (`+1` compact),
out of 52 posts. Merely loading the club and leaving after two seconds kept
the badge. Scrolling that article into view and waiting six seconds removed
both `data-unread` and `data-counted-unread`; the next home visit showed 52
posts with no unread badge. This confirms a viewport-sensitive read lifecycle
in this session; six seconds is the test wait, not a measured native threshold.
The club was absent from user2's Favorites, so this count was measured on the
home row. Home club links included `?r=...`; avoid exact-href matching.

`postParts(post)` returns:

```text
post
row
avatarColumn
avatar
avatarImage
content
header
author
meta
dateWrap
dateButton
replyMeta
body
markdown
images
actions
reply
postMenuButton
```

`postImage` and `postImageWrapper` are the shared reader-side hooks for
inline images. The opt-in OPU Originals module uses `postImage` to find exact
OPU `/thumbs/` sources; `postParts(post).images` lists a post's images without
requiring each consumer to inspect Kapybara's generated classes.

Kapybara post links use stable anchors:

```text
/boards/boatd_name/c/1074607522#p1074607522
```

Individual posts use:

```text
id="p1074607522"
data-post-id="1074607522"
data-thread-id="1074607385"
```

## Board Post Shape

### Post reactions (2026-11-19)

Live inspection in `nepotrebny_pokus` confirmed the reaction opener
`article.post button[aria-label='Reagovat']` inside `.rx-group`. It exposes
`aria-haspopup='dialog'` and `aria-expanded`. At a 390×844 viewport, a native
click opened `[role='dialog'][aria-label='Reagovat']`, containing
`[role='group'][aria-label='Reakce']`. The picker was a compact pill popover
(`.🐟-popover--pill`), rather than the post menu's bottom sheet.

| Glyph (`svg[data-glyph]`) | Accessible option label | Symbol |
| --- | --- | --- |
| `FISH` | Dát rybu | fish |
| `PLUS1` | Bažedyťžejo | +1 |
| `BANG` | Zaujalo mě | ! |
| `BANG3` | Paráda | !!! |
| `PALM` | Facepalm | facepalm |

Each option is a button with `aria-pressed` (all false in the inspected
picker). Icons are inline SVG using `currentColor`; Facepalm includes a
generated SVG mask ID, which must not be used as a selector. These glyph
values identify the displayed icons; do not assume they are backend API keys.

`postParts(post)` exposes `reactionGroup` and `reactionButton`.
`reactionParts(post)` additionally returns `open`, the portalled `picker`,
and option records `{button, label, glyph, pressed}`. A picker is associated
only with a trigger whose `aria-expanded` is true, preventing another post's
open picker from being mistaken for this post's state. Helpers only read DOM.

Desktop clicks in this session repeatedly left the trigger closed; the mobile
picker was verified after resizing the same browser. No page errors appeared
in that successful run. The desktop interaction issue remains unexplained.
No reaction was added/removed in this audit, and existing aggregate badges,
voter lists, persistence and multi-reaction rules were not verified. The
inspected board page had no existing reaction buttons beyond the openers.

### Views and nested threads (2026-11-17)

Live desktop checks in `nepotrebny_pokus` switched Chronologicky → Vlákna →
Galerie and used the gallery's `Zpět na seznam příspěvků` radio to return.
Chronological and threaded lists both contained 49 articles. Threaded mode
keeps the board URL and groups root/reply posts in `.threads section.thread`;
single-post groups carry `.single`. Articles gain `.threaded`; roots have
`.root-level`. View radios expose `data-value` and `aria-checked`.

Gallery navigates to `?view=gallery`, with `.gallery-grid a.gallery-cell`
instead of articles. Revisiting the bare board URL in this session retained
gallery until its return control was clicked. Do not assume zero articles
means the board failed to load.

A reply's `a.thread-link` opens `/boards/:board/t/:rootId`, optionally with
`?p=:postId#article-:postId`. This is a separate `main.thread-page[aria-label='Vlákno']`;
it lacks the board's view radios. Compact `.board-thread-sections a.row-activate`
links navigate to other discussions under “Nejnovější diskuse” and “Starší vlákna”.
The targeted post had `.highlighted-post`. Parent references still use `/c/:id#p:id`.

Thread `1074686378` exposed nested rows with `data-row-kind` values `root`,
`post`, `readFold`, and `manualFold`. `data-row-depth` was -1 for the root,
0 for direct replies, and 1 for nested replies; `data-row-parent` was `root`
or a parent post ID. Automatic read folds summarize counts/authors. Clicking
`button.branch-toggle[aria-expanded]` expands one level and may expose a deeper
read fold; collapsing the branch produces a `manualFold` summary instead.
The `button.summary` surface is also present, but was not separately clicked.
Only rendered posts count toward `allPosts()`; folded replies can be absent.

Use `threadParts()` for these groups, rows, branch toggles, summaries, navigation
links, post thread links, and gallery cells. `route().threadId` distinguishes
the thread detail while preserving `route().type === 'board'` compatibility.
These observations are desktop-only; mobile threading was not checked.

Kapybara board posts:

```text
article.post
data-post-id
data-thread-id
```

## Persistent And Board Headers

### Hlubina selector audit (2026-12-10)

[Trendspotter's Hlubina stylesheet](https://raw.githubusercontent.com/trendspotter/okoun-cz/main/okoun-kapybara.user.css)
(inspected version 1.43.0) supplied useful selector leads. These were checked
against the native `nepotrebny_pokus` page through the existing headed gateway;
Hlubina itself was not installed or executed. The page loaded normally after
an earlier transient Cloudflare challenge.

Confirmed native surfaces:

| Hook | Live observation / Kapyguts mapping |
| --- | --- |
| `html[data-ui-mode]` | `standard`, independently of `data-theme='traditional'`; exposed as `pageChromeParts().uiMode` and `inspect().pageChrome.uiMode` |
| `header[data-drawer-bar='header']` | Native global header; `pageChromeParts().headerDrawerBar` |
| `.title-row[data-drawer-bar='sticky']` | Club title toolbar; `boardHeaderParts().stickyTitleRow` |
| `.plain-board-layout` | `boardLayoutParts().layout` |
| `.plain-board-main` | `boardLayoutParts().main` |
| `.plain-board-main .side-scope` | `boardLayoutParts().sideScope` |
| `.board-toolbar` | `boardLayoutParts().toolbar` |
| `.board-toolbar form[role='search'][aria-label='Hledat v klubu']` | `boardLayoutParts().searchForm` |

The search forms also carried `.bsf-pill`, but two such forms were present.
Use the labeled search form instead of selecting the first generic pill.
The old board-qualified title selectors still matched this live page. A
fallback now resolves the sticky row's title link/actions if it is relocated
outside the board header; that fallback is fixture-tested, not a claim that
relocation happened during this audit. The selector coach recognizes the new
layout, toolbar, search, and sticky-row surfaces.

UI mode is returned verbatim (or an empty string when absent). Only
`standard` was live-observed; `legacy` is a stylesheet lead, not a verified
live contract. Feature modules should explicitly detect the mode they support
and tolerate missing layout nodes.

Hlubina's `.hbx-*`, `data-hbx` attributes and `--hb-*` variables belong to its
own add-on/presentation layer and are not mapped as native Kapybara elements.
Its `.saved-posts`, `.my-images`, `.notifications-page`, `.help-wiki` and
`.topic-sidebar` references remain candidates for a separate live page audit.
No skin rules were copied: Hlubina intentionally changes layout, clipping,
scrolling and visibility, so those rules cannot establish native behavior.

### Post menus and mobile navigation recheck (2026-11-17)

`postParts(post).postMenuButton` still resolves `button[aria-label='menu']`.
Desktop opened a role menu; at 390×844 the same trigger opened
`[role='dialog'][aria-label='menu příspěvku']` containing `[role='menu']`.
Observed actions included save, copy direct link, mark oldest new, delete,
and report. The other-user mobile example additionally offered mute-user and
block-user actions. Treat the item list as permission/account dependent;
no account-changing menu action was clicked. `visiblePostMenus()` already
recognizes these containers; nested sheet/menu results can overlap.

`postParts(post).dismissButton` now maps `button[aria-label='Skrýt příspěvek']`.
The × was present on the other-user mobile post with `aria-pressed='false'`,
but absent on the inspected own desktop post. Do not assume every post has
one or confuse it with delete. Its click/persistence behavior remains untested.

The mobile nav still uses `nav[aria-label='Spodní navigace']` (class `.bar`).
Its computed corner radius was `999px`, position `absolute`, and bottom inset
8px, within a fixed `.mobile-bottom-nav` wrapper. At this viewport its box
was 351×52px, x=12, y=784. `mobileNavigationParts()` exposes the nav, fixed
shell, links, user button and computed radius/position; style the nav for pill
corners, and the shell for viewport positioning. The measurements belong to
this session's layout/preferences, not a guaranteed fixed size.

Rechecked on desktop on 2026-08-04 in `nepotrebny_pokus`:

```text
global page header:  header:has(a[aria-label="Okoun home"], .logo)
home marker:         a[aria-label="Okoun home"], .logo
desktop actions:     .desktop-right
board header:        header.board-header
board title row:     .board-header .title-row
board title link:    .board-header .title-link
board actions:       .board-header .title-row .title-actions
mobile bottom nav:   nav[aria-label="Spodní navigace"]
```

On 2026-10-08 the live mobile nav used `.bar` instead of the older
`.mobile-bottom-nav` class. Its accessible label and `button.user-item` remained
stable. Home, club, Favorites, and Vzkazník layouts were rechecked at desktop
and 390px widths; native new-post and reply composers still matched their
Kapyguts selectors.

On desktop, the global page header is sticky at `top: 0` while the board header
scrolls away. At mobile width, the global page header scrolls away and the
board title row becomes the sticky toolbar at `top: 0`. Use `pageHeaderParts()`
for the desktop header and its native action group, and `boardHeaderParts()` for
the mobile board toolbar, so modules do not repeat that responsive lookup.

The `:has()` qualification matters on Vzkazník, where every message card also
contains a plain `<header>`. The previous negative-class selector matched all
of those message headers even though `pageHeader()` later filtered them.

Current board controls also have shared mappings:

```text
button.entry-placeholder, button.new-post.mobile
button.images-toggle[aria-pressed]
button[role="radio"][data-toggle-group-item]
nav.pager[aria-label="Stránkování příspěvků"]
```

`boardHeaderParts()` includes these as `newPostButton`, `imageToggle`,
`viewToggles`, and `pagers` in addition to the header fields. It also exposes
`searchButton` (`Hledat v klubu`) and `actionsButton` (`Další akce`). Opening
the latter is read-only: the current menu offers the classic-site link, club
administration, deletion marking, blocked-user display, and read-state
actions. On mobile it is a dialog around a role menu; do not depend on the
desktop-only popover shell.

## Inline Video Cues (2026-10-09)

On `/boards/testis`, Kapybara appended a play control after OPU `.mp4` links in
Markdown, HTML, and custom-label posts. The shared hook is:

```text
button.okoun-play-cue[data-cue-provider="video"]
```

The button has no child nodes. `data-cue-src` contains the MP4 URL and
`data-cue-id` is a cue identifier, not an icon URL. In the inspected page the
same video cue ID appeared on all three corresponding links.

Those three test posts include text beside the link and initially have no
`.okoun-embed` or `<video>`. Older post `1074763322` in `/boards/kapybara`
currently has a visible `.okoun-embed.okoun-embed--video` preview card, while
still having no `<video>` until activation. Its cue has `data-cue-open="true"`.
Thus an expanded preview does not imply that the video file has already loaded
or started playing.

Do not infer from that older example that a standalone MP4 URL creates a card.
On 2026-10-09, the user posted several fresh URL-only variants through
Kapybara's Lexical editor and reported that none rendered an embed card. The
trigger for the old card remains unverified: it may involve saved embed data,
an authoring choice, or behavior that changed after that post was created.
Compare a fresh post's stored/rendered structure with the old one before
designing a Cudloun option around this distinction.

The play glyph is drawn by CSS, not downloaded as a separate image. Kapybara's
`.okoun-play-cue::before` pseudo-element uses `background: currentColor` with a
CSS `mask` set to an encoded `data:image/svg+xml,...` URI. `::after` enlarges
the hit area. When `data-cue-open="true"`, the mask switches from the play
triangle to an X. No external icon resource appeared in the page's resource
list.

To retrieve the actual inline icon value in DevTools, select a play button and
run:

```js
getComputedStyle($0, "::before").maskImage
```

This returns a `url("data:image/svg+xml,...")` value that can be reused as a
CSS mask. It is not a hosted image URL; keeping the button and styling its
pseudo-element is the simplest way to retain Kapybara's current icon and
color behavior.

## Viewport Edge Stripes

Observed on desktop on 2026-07-22 in the `kapybara` board:

```text
.🐟-stripes
```

This decorative `aria-hidden` element is fixed across the viewport at
`z-index: 2000`. Its native `linear-gradient` paints 12 px blue strips at the
far left and right edges. It is not an `html`/`body` border, which makes it easy
to miss while inspecting the page shell. At mobile width the same element
remains present, but its computed background image is `none`.

Kapyguts owns this exceptional emoji-prefixed hook as
`selectors.viewportStripes`. Use `pageChromeParts()` to obtain
`viewportStripes`, `stripeBackground`, and `stripesActive` instead of repeating
the selector in feature modules. `inspect()` exposes the same facts under
`pageChrome`.

## Color Schemes and Palette Prototype (2026-10-11)

Koles's temporary [Okoun barvy palette prototype](https://media.okoun.cz/tmp/okoun-barvy/index.html)
uses real Kapybara HTML/CSS snapshots of the home and club pages. It previews
mobile (400 px) and desktop, with `traditional`, `light`, and `dark` base schemes.
The tool offers older named variants, a primary-color tuner, swapped backgrounds,
button treatments, logo and edge-stripe options, a contrast readout, and a
custom editor. Variant links use hash parameters (`#v=...`, `#k=...`, or a
base64-encoded `#c=...`). Saved custom variants live in that page's
`localStorage`, so they will not automatically transfer to Kapybara or Cudloun.
The page added Kolo 11 link-color experiments by 2026-10-12. Its 75 named
variant records and base palettes are archived in `okoun-barvy-data.json`;
the generated Kolo 10/11 tuner combinations are not in that data object.

The preview applies `data-theme` to its snapshot root and overrides CSS custom
properties for colors including `page-bg`, `bg`, `header-bg`, `bg-paper`,
`primary`, `primary-text`, `primary-contrast`, `text-primary`, `info`,
`unread-bg`, and `stripe`. Button styles need additional CSS. On the live
`/boards/testis` page, `data-theme="traditional"` and those computed colors
were present, but the effective CSS variable prefix was **misencoded**
(`--ðŸŸ-`) rather than the preview's `--🐟-`. Treat both as observations,
not a promise that Kapybara will keep either spelling.

Kapyguts now exposes `colorThemeState()` (also `inspect().colorTheme`). It
reads the native scheme, discovers the effective prefix from the computed
`page-bg` property, and returns `tokens` and `propertyNames` for the keys
above. It does not change Kapybara's theme:

```js
const { nativeScheme, tokenPrefix, tokens, propertyNames } =
  Cudloun.kapyguts.colorThemeState();
```

For a Cudloun switcher, use this read-only result to detect compatibility
before applying any override. Avoid hard-coding either prefix. Keep a way to
return to Kapybara's native scheme, and do not run the palette switcher at the
same time as the older `kapybara-theme` skin.

## Native Font Settings (Temporary Experiment)

Observed on desktop and mobile on 2026-07-20 after Koles announced the test in
the `kapybara` board. Kapybara itself labels this menu item `[test]` and Koles
described its location as very temporary, so keep all dependencies behind the
Kapyguts helpers below.

On 2026-10-08, direct visits to `/test/fonts` and `/test/posts` rendered
Kapybara's not-found page. Treat the mappings below as historical until a
replacement is observed; do not route users there.

Responsive account-menu entry points:

```text
desktop: button.avatar-button[aria-label="Uživatelské menu"][aria-haspopup="menu"]
mobile:  nav[aria-label="Spodní navigace"] button.user-item[aria-haspopup]
link:    a[role="menuitem"][href="/test/fonts"]
```

In the 2026-07-20 snapshot, desktop opened a menu with
`data-dropdown-menu-content` and mobile opened
`[role="dialog"][aria-label="uživatelské menu"]` containing a role menu.
On 2026-10-08 both triggers were present, but automated clicks exposed no
menu; that interaction needs manual confirmation before relying on it.
`avatarMenuParts()` normalizes both into `trigger`, `menu`, `items`,
`fontSettingsLink`, and `open`.

Native routes:

```text
/test/fonts
/test/fonts?k=chatk_colit  (serif experiment shared by Koles)
```

The settings panel and durable controls observed on both layouts:

```text
.fs-panel[role="dialog"][aria-labelledby="fs-title"]
#fs-chrome
#fs-chrome-headers
#fs-content
#fs-code
#fs-brand
label.fs-size-row input[type="number"]
button.fs-copy
button.fs-close[aria-label="Zavřít"]
```

`fontSettingsParts()` maps the five select roles, their five size inputs, the
low-DPR fallback switch, and reset/cancel/save actions. Since the number inputs
and action buttons lack unique IDs, Kapyguts resolves them by their Czech labels
inside the panel rather than by layout position. `fontSettingsState()` is a
read-only value snapshot and identifies the `chatk_colit` serif experiment.

Never depend on the generated emoji-prefixed classes or generated menu IDs.
Expect this whole contract to change or disappear while the native page remains
a test.

## Native Post Display Settings (Temporary Experiment)

Observed on desktop and mobile on 2026-07-22. Kapybara labels the account-menu
entry `[test] Zobrazení příspěvků` and says the page is temporary. Keep all
dependencies behind Kapyguts so its removal cannot break feature modules.

```text
menu link: a[role="menuitem"][href="/test/posts"]
route:     /test/posts
panel:     .pd-panel[role="dialog"][aria-labelledby="pd-title"]
close:     button.pd-close[aria-label="Zavřít"]
```

The panel offers switches labeled `Větší mezera` and `Oddělovač`, plus
`aria-pressed` choices for five avatar shapes, contain/cover filling, and no
outline/1 px outline. `postDisplayParts()` resolves these controls by their
Czech labels, and `postDisplayState()` returns their read-only values.

Measured native presentation contract:

```text
post gap:       12 px normally, 16 px with larger gap
shape radius:   circle 50%, square/rectangle 0, rounded 22%
shape aspect:   square 1, rectangle 4 / 5
image fit:      contain or cover
avatar outline: none or 1px solid var(--🐟-border)
```

Kapybara currently stores the experiment in its own local browser state. Do not
read or overwrite that storage from Kapyguts; Cudloun's Post Tweaks module owns
an independent copy so it remains useful after the native experiment vanishes.

## New Post and Reply Composers

Rechecked the native new-post composer on 2026-11-17 in `nepotrebny_pokus`.
There are now two `button.mode-toggle[aria-pressed]` controls: Markdown and
HTML. Do not infer Markdown mode from an arbitrary pressed mode button.
`composerParts().modeToggle` now selects the Markdown/formatted-text switch
by its accessible label; `htmlToggle` exposes the separately labeled HTML
button. Switching to Markdown changes its label from `Přepnout na Markdown`
to `Přepnout na formátovaný text`; the editor still contains
`code[data-language="markdown"]` inside the Lexical contenteditable.
The rich toolbar includes `Další formátování` and `Nápověda k editoru`.
The HTML button was observed, but an HTML-mode transition was not verified.

Live test post `1074829952` confirmed multiline Markdown submission with
paragraphs, bold, italic, inline code and a two-item list rendering as native
`p`, `strong`, `em`, `code`, `ul` and `li` elements. The gateway's old
`execCommand` insertion did not preserve the exact multiline source in this
session. Playwright contenteditable `fill()` passed the pre-submit exact-text
check and the rendered-post check. Restored drafts must be detected before
filling; a test's own draft can be cleared explicitly, but unrelated drafts
must be preserved.

Observed on desktop on 2026-07-17 in `nepotrebny_pokus`:

```text
section.new-post-composer[aria-label="Nový příspěvek"]
section.reply-composer[aria-label="Odpověď"]
.composer
.composer-editor
.composer-content-editable[role="textbox"][contenteditable="true"]
.composer-toolbar-slot
[role="toolbar"][aria-label="Formátování textu"]
button[aria-label="Vložit obrázek"]
button.mode-toggle[aria-pressed]
code[data-language="markdown"]
```

Posting probe on 2026-10-09: `/boards/testis` loaded with five posts and the
visible text `Napsat příspěvek…` / `PŘISPĚT`, but the gateway's exact
`button.entry-placeholder` selector found no launcher. This failed before any
submit click. The precise replacement element could not be captured because
subsequent headless and GNOME headed visits reached Cloudflare's `Just a
moment...` security verification. Reinspect the launcher in a normally
accessible session before updating `boardNewPostButton` or the gateway poster;
the 2026-07-17 selector above is historical, not a verified current posting
path. No standalone-video test post was submitted in this probe.

The composer is dynamic and uses a Lexical editor, not a textarea. Its `<>`
mode is also Lexical: Markdown source lives in a
`code[data-language="markdown"]` node inside the same contenteditable editor.
The mode toggle exposes `aria-pressed` and localized accessible labels. Native URL
image insertion creates a decorator node marked with:

```text
data-lexical-decorator="true"
```

The native image dialog currently offers:

```text
Ze souboru
Z mých obrázků
Z URL
```

Prefer the semantic classes, roles, and accessible labels above. Do not couple
tweaks to the generated classes. Composer helpers should be added to Kapyguts
before individual modules depend on these facts.

## Favorites

Observed route:

```text
https://kapybara.okoun.cz/fav/topics?unread
```

Useful hooks:

```text
.favorites-page
a[href^="/fav/topics"]
a[href^="/fav/activity"]
a[href^="/boards/"]
.new-pill
.pill-full
.pill-compact
.posts-count
.topic-path
```

Rows are board links, not MUI list items.

## Messages

Rechecked on desktop on 2026-08-04. The route stays `/messages`; selecting a
conversation updates the two-pane view without navigating away.

```text
https://kapybara.okoun.cz/messages
```

Useful hooks:

```text
.messages-page
.messages-shell
.conversation-list
.conversation-search-field
button.new-message-button[aria-label="Nová zpráva"]
.conversation-item
.conversation-item.selected
.conversation-detail
button[aria-label="Zpět na konverzace"]
.inline-compose
button.collapsed-composer
button.collapsed-send
.messages-scroll
.message-list
article.message
.message-card
.message-meta
.message-menu
button.message-menu-trigger[aria-label="Další možnosti"]
.message-body
.message-body .markdown
.message-actions
button.reply-button
```

`messagesParts()` maps the list and detail panes, search/new-message controls,
selected conversation, collapsed composer controls, message list, message
articles, and cards. `messageParts(message)` maps one incoming/outgoing article
to its card header, avatar, metadata, menu, body, Markdown, actions, reply
button, and direction. The inspected desktop screen contained thirty
conversation buttons and twenty-five loaded message cards; selecting the next
conversation preserved exactly one selected row and replaced the detail list.
At mobile width Kapybara renders either the conversation list or the detail
pane, never both: `messagesParts().layout` reports `list`, `detail`, or `split`,
and `ready` accepts all three valid responsive states.

Do not quote Vzkaznik text into public notes or logs. Treat it as private user content. Record structure, counts, selectors, and layout only.

## Generated Classes

Kapybara currently uses some semantic classes plus generated emoji-prefixed scoped classes such as:

```text
🇸-u7z253
🐟-main
```

Use the semantic classes first. Do not rely on the generated classes unless there is no alternative and the tweak is explicitly experimental.

The known exception is `.🐟-stripes`: it has no semantic alternative and is
centralized behind Kapyguts' `viewportStripes` selector.

## Update Discipline

When future Cudloun work discovers a durable Kapybara DOM fact, update this file.

Keep it practical:

- verified selector
- page/route where it was observed
- desktop vs mobile difference
- helper that should own the knowledge
