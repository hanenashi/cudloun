const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");

function node({ text = "", attrs = {}, value = "", disabled = false, one = {}, many = {}, matches = [], closest = {} } = {}) {
  return {
    textContent: text,
    value,
    disabled,
    querySelector(selector) { return one[selector] || null; },
    querySelectorAll(selector) { return many[selector] || []; },
    getAttribute(name) { return attrs[name] ?? null; },
    matches(selector) { return matches.includes(selector); },
    closest(selector) { return closest[selector] || null; },
  };
}

function loadModule(search = "?k=chatk_colit", pathname = "/test/fonts") {
  const document = node();
  const Cudloun = { log: { info() {} } };
  const window = {
    Cudloun,
    location: {
      hostname: "kapybara.okoun.cz",
      pathname,
      search,
      hash: "",
      href: `https://kapybara.okoun.cz${pathname}${search}`,
    },
    getComputedStyle(element) {
      return element.themeStyle || { backgroundImage: element.backgroundImage || "none" };
    },
  };
  const context = { window, document, URLSearchParams, console };
  vm.createContext(context);
  const source = fs.readFileSync(path.join(root, "modules/sys-kapyguts.js"), "utf8");
  vm.runInContext(source, context, { filename: "modules/sys-kapyguts.js" });
  return Cudloun.kapyguts;
}

function explainElement({ tag = "DIV", classes = [], attrs = {}, closest = {} } = {}) {
  return {
    nodeType: 1,
    tagName: tag,
    classList: classes,
    parentElement: null,
    getAttribute(name) { return attrs[name] ?? null; },
    closest(selector) { return closest[selector] || null; },
  };
}

test("reaction picker state belongs only to the expanded post trigger", () => {
  const guts = loadModule();
  const s = guts.selectors;
  const glyph = node({ attrs: { "data-glyph": "PLUS1" } });
  const option = node({ attrs: { "aria-label": "Bažedyťžejo", "aria-pressed": "true" }, one: { "svg[data-glyph]": glyph } });
  const picker = node({ many: { [s.reactionOption]: [option] } });
  const scope = node({ one: { [s.reactionPicker]: picker } });
  const opened = node({ one: { [s.postReactionButton]: node({ attrs: { "aria-expanded": "true" } }) } });
  const closed = node({ one: { [s.postReactionButton]: node({ attrs: { "aria-expanded": "false" } }) } });
  const state = guts.reactionParts(opened, scope);
  assert.equal(state.picker, picker);
  assert.equal(state.options[0].glyph, "PLUS1");
  assert.equal(state.options[0].pressed, true);
  assert.equal(guts.reactionParts(closed, scope).picker, null);
  assert.equal(guts.reactionParts(null, scope).options.length, 0);
});

test("drawer title fallback survives relocation and absent board layout", () => {
  const guts = loadModule();
  const title = node();
  const actions = node();
  const sticky = node({ one: { "a.title-link": title, ".title-actions": actions } });
  const scope = node({ one: { [guts.selectors.boardStickyTitleRow]: sticky } });
  const parts = guts.boardHeaderParts(scope);
  assert.equal(parts.header, null);
  assert.equal(parts.titleRow, sticky);
  assert.equal(parts.titleLink, title);
  assert.equal(parts.actions, actions);
  assert.equal(guts.boardLayoutParts(scope).layout, null);
});

test("UI mode is independent of palette and preserves unknown modes", () => {
  const guts = loadModule();
  for (const mode of ["standard", "legacy", "future"] ) {
    const scope = node();
    scope.documentElement = node({ attrs: { "data-ui-mode": mode, "data-theme": "dark" } });
    assert.equal(guts.pageChromeParts(scope).uiMode, mode);
  }
  assert.equal(guts.pageChromeParts(node()).uiMode, "");
});

test("Kapyguts recognizes the native font test route", () => {
  const kapyguts = loadModule();
  assert.equal(kapyguts.version, "0.6.9");
  assert.equal(kapyguts.route().type, "font-settings");
  assert.equal(kapyguts.selectors.nativeFontSettingsLink, "a[role='menuitem'][href='/test/fonts']");
});

test("Kapyguts normalizes Kapybara's current mobile sign-in surfaces", () => {
  const kapyguts = loadModule("", "/");
  const hiddenDesktopLogin = node({ text: "Přihlásit", attrs: { href: "/login" } });
  const mobileMessages = node({ text: "Vzkazník", attrs: { href: "/login?redirectTo=%2Fmessages" } });
  const mobileLogin = node({ text: "Přihlásit", attrs: { href: "/login?redirectTo=%2Fsettings" } });
  const sheetLogin = node({ text: "Přihlásit", attrs: { href: "/login" } });
  const trigger = node({ attrs: { "aria-label": "Otevřít menu" } });
  const menu = node();
  const scope = node({
    one: {
      "button[aria-label='Otevřít menu']": trigger,
      "[role='dialog'][aria-label='menu']": menu,
      "[role='dialog'][aria-label='menu'] a[href='/login']": sheetLogin,
      "a[href='/login']": hiddenDesktopLogin,
    },
    many: {
      "a[href^='/login']": [hiddenDesktopLogin, mobileMessages, mobileLogin, sheetLogin],
      "nav[aria-label='Spodní navigace'] a[href^='/login']": [mobileMessages, mobileLogin],
    },
  });

  const parts = kapyguts.accessParts(scope);
  assert.equal(parts.authenticationRequired, true);
  assert.equal(parts.loginAvailable, true);
  assert.equal(parts.directLoginLink, sheetLogin);
  assert.equal(parts.mobileLoginLink, mobileLogin);
  assert.equal(kapyguts.selectors.mobileAvatarMenuTrigger,
    "nav[aria-label='Spodní navigace'] button.user-item[aria-haspopup]");
  assert.equal(parts.siteMenuTrigger, trigger);
  assert.equal(parts.siteMenu, menu);
});

test("Kapyguts recognizes the unchanged direct login form", () => {
  const kapyguts = loadModule("", "/login");
  const submit = node();
  const form = node({ one: { "button[type='submit']": submit } });
  const username = node({ closest: { form } });
  const password = node({ closest: { form } });
  const scope = node({
    one: {
      "input[autocomplete='username']": username,
      "input[autocomplete='current-password']": password,
    },
  });

  const parts = kapyguts.accessParts(scope);
  assert.equal(parts.form, form);
  assert.equal(parts.submitButton, submit);
  assert.equal(parts.loginAvailable, true);
  assert.equal(parts.authenticationRequired, true);
});

test("Kapyguts owns Kapybara's semantic unread-post marker", () => {
  const kapyguts = loadModule("", "/boards/demo");
  const unread = node({ attrs: { "data-post-id": "123", "data-unread": "" } });
  const scope = node({ many: { "article.post[data-unread]": [unread] } });

  assert.equal(kapyguts.selectors.unreadPost, "article.post[data-unread]");
  assert.deepEqual(Array.from(kapyguts.unreadPosts(scope)), [unread]);
  assert.equal(kapyguts.firstUnreadPost(scope), unread);
  assert.equal(kapyguts.firstUnreadPost(node()), null);
});

test("Kapyguts maps current top-level Kapybara routes and stable live controls", () => {
  assert.equal(loadModule("", "/").route().type, "home");
  assert.equal(loadModule("", "/new-boards").route().type, "new-boards");
  assert.equal(loadModule("", "/fav").route().type, "favorites");
  assert.equal(loadModule("", "/messages").route().type, "messages");
  assert.equal(loadModule("", "/topics/8").route().type, "topics");
  assert.equal(loadModule("", "/active-users").route().type, "active-users");

  const kapyguts = loadModule();
  assert.equal(kapyguts.selectors.pageHeader, "header:has(a[aria-label='Okoun home'], .logo)");
  assert.equal(kapyguts.selectors.postMenuButton, "button[aria-label='menu']");
});

test("Kapyguts describes the current home navigation and club rows", () => {
  const kapyguts = loadModule("", "/");
  const primaryNavigation = node();
  const navigation = node();
  const activeTab = node({ attrs: { href: "/" } });
  const tabs = [activeTab, node({ attrs: { href: "/new-boards" } })];
  const boardsSection = node();
  const boardList = node();
  const boardRows = [node(), node()];
  const mobileBottomNav = node();
  const scope = node({
    one: {
      "nav[aria-label='Hlavní navigace']": primaryNavigation,
      "nav[aria-label='Domovská navigace']": navigation,
      "nav[aria-label='Domovská navigace'] a[aria-current='page']": activeTab,
      "section.boards-section": boardsSection,
      "section.boards-section ul.list": boardList,
      "nav[aria-label='Spodní navigace']": mobileBottomNav,
    },
    many: {
      "nav[aria-label='Domovská navigace'] a[href]": tabs,
      "section.boards-section a.row[href^='/boards/']": boardRows,
    },
  });

  const parts = kapyguts.homeParts(scope);
  assert.equal(parts.ready, true);
  assert.equal(parts.primaryNavigation, primaryNavigation);
  assert.equal(parts.activeTab, activeTab);
  assert.deepEqual(Array.from(parts.tabs), tabs);
  assert.deepEqual(Array.from(parts.boardRows), boardRows);
  assert.equal(parts.mobileBottomNav, mobileBottomNav);
});

test("Kapyguts maps topic discovery, present users, and Favorites controls", () => {
  const kapyguts = loadModule();
  const topicsSection = node();
  const card = node();
  const cardLink = node();
  const topicBoardsSection = node();
  const topicFilter = node();
  const topicBoardRow = node();
  const activeUsersSection = node();
  const activeUserRow = node();
  const profileButton = node();
  const favoritesPage = node();
  const unreadSwitch = node();
  const viewGroup = node();
  const viewLink = node();
  const favoriteRow = node();
  const pinButton = node();
  const scope = node({
    one: {
      [kapyguts.selectors.topicsSection]: topicsSection,
      [kapyguts.selectors.topicBoardsSection]: topicBoardsSection,
      [kapyguts.selectors.topicBoardFilter]: topicFilter,
      [kapyguts.selectors.activeUsersSection]: activeUsersSection,
      [kapyguts.selectors.favoritesPage]: favoritesPage,
      [kapyguts.selectors.favoritesUnreadSwitch]: unreadSwitch,
      [kapyguts.selectors.favoritesViewGroup]: viewGroup,
    },
    many: {
      [kapyguts.selectors.topicCard]: [card],
      [kapyguts.selectors.topicCardLink]: [cardLink],
      [kapyguts.selectors.topicBoardRow]: [topicBoardRow],
      [kapyguts.selectors.activeUserRow]: [activeUserRow],
      [kapyguts.selectors.activeUserProfileButton]: [profileButton],
      [kapyguts.selectors.favoritesViewLink]: [viewLink],
      [kapyguts.selectors.favoriteBoardRow]: [favoriteRow],
      [kapyguts.selectors.favoritesPinButton]: [pinButton],
    },
  });

  assert.equal(kapyguts.topicsParts(scope).ready, true);
  assert.deepEqual(Array.from(kapyguts.topicsParts(scope).cardLinks), [cardLink]);
  assert.equal(kapyguts.topicsParts(scope).boardFilter, topicFilter);
  assert.deepEqual(Array.from(kapyguts.topicsParts(scope).boardRows), [topicBoardRow]);
  assert.equal(kapyguts.activeUsersParts(scope).ready, true);
  assert.deepEqual(Array.from(kapyguts.activeUsersParts(scope).profileButtons), [profileButton]);
  assert.equal(kapyguts.favoritesParts(scope).ready, true);
  assert.equal(kapyguts.favoritesParts(scope).unreadSwitch, unreadSwitch);
  assert.deepEqual(Array.from(kapyguts.favoritesParts(scope).pinButtons), [pinButton]);
});

test("Kapyguts describes current Vzkazník panes and message cards", () => {
  const kapyguts = loadModule("", "/messages");
  const searchInput = node();
  const searchField = node({ one: { input: searchInput } });
  const conversationItems = [node(), node()];
  const selectedConversation = conversationItems[0];
  const cardParts = {
    header: node(),
    ".avatar": node(),
    ".message-meta": node(),
    ".message-menu": node(),
    "button.message-menu-trigger[aria-label='Další možnosti']": node(),
    ".message-body": node(),
    ".message-body .markdown": node(),
    ".message-actions": node(),
    "button.reply-button": node(),
  };
  const card = node({ one: cardParts, matches: [".message-card"] });
  const message = node({
    one: { ".message-card": card },
    matches: ["article.message", ".outgoing"],
  });
  const page = node();
  const conversationList = node();
  const detail = node();
  const scope = node({
    one: {
      "section.messages-page": page,
      ".messages-shell": node(),
      ".conversation-list": conversationList,
      ".conversation-search-field": searchField,
      "button.new-message-button[aria-label='Nová zpráva']": node(),
      ".conversation-item.selected": selectedConversation,
      "section.conversation-detail": detail,
      ".inline-compose": node(),
      "button.collapsed-composer": node(),
      "button.collapsed-send": node(),
      ".messages-scroll": node(),
      ".message-list": node(),
    },
    many: {
      ".conversation-item": conversationItems,
      "article.message": [message],
      ".message-card": [card],
    },
  });

  const pageParts = kapyguts.messagesParts(scope);
  const parts = kapyguts.messageParts(message);
  assert.equal(pageParts.ready, true);
  assert.equal(pageParts.layout, "split");
  assert.equal(pageParts.searchInput, searchInput);
  assert.equal(pageParts.selectedConversation, selectedConversation);
  assert.deepEqual(Array.from(pageParts.messages), [message]);
  assert.equal(parts.card, card);
  assert.equal(parts.menuButton, cardParts["button.message-menu-trigger[aria-label='Další možnosti']"]);
  assert.equal(parts.markdown, cardParts[".message-body .markdown"]);
  assert.equal(parts.direction, "outgoing");
});

test("Kapyguts treats mobile Vzkazník list-only and detail-only panes as ready", () => {
  const kapyguts = loadModule("", "/messages");
  const listScope = node({
    one: {
      "section.messages-page": node(),
      ".conversation-list": node(),
    },
  });
  const detailScope = node({
    one: {
      "section.messages-page": node(),
      "section.conversation-detail": node(),
      "button[aria-label='Zpět na konverzace']": node(),
    },
  });

  assert.equal(kapyguts.messagesParts(listScope).ready, true);
  assert.equal(kapyguts.messagesParts(listScope).layout, "list");
  assert.equal(kapyguts.messagesParts(detailScope).ready, true);
  assert.equal(kapyguts.messagesParts(detailScope).layout, "detail");
  assert.ok(kapyguts.messagesParts(detailScope).backButton);
});

test("Kapyguts explains known components with stable selectors and CSS skeletons", () => {
  const kapyguts = loadModule();
  const body = explainElement({ classes: ["body", "🐟-content", "🇸-trfpop"] });
  const paragraph = explainElement({ tag: "P", classes: ["🇸-paragraph"] });
  paragraph.parentElement = body;
  paragraph.closest = (selector) => selector === "article.post .body" ? body : null;

  const result = kapyguts.explain(paragraph);
  assert.equal(result.ok, true);
  assert.equal(result.component, "post body");
  assert.equal(result.element, paragraph);
  assert.equal(result.target, body);
  assert.equal(result.recommendedSelector, "article.post .body");
  assert.equal(result.selector, "article.post .body");
  assert.deepEqual(Array.from(result.avoid), [".🇸-paragraph", ".🐟-content", ".🇸-trfpop"]);
  assert.match(result.notes.join(" "), /generované nebo interní/);
  assert.equal(result.css, "article.post .body {\n  /* vlastní styl */\n}");
});

test("Kapyguts identifies classic code blocks and explains their whitespace fix", () => {
  const kapyguts = loadModule();
  const legacyCode = explainElement({ classes: ["code", "🇸-legacy"] });
  legacyCode.closest = (selector) => selector === "article.post .body > .code" ? legacyCode : null;

  const result = kapyguts.explain(legacyCode);
  assert.equal(result.component, "legacy code block");
  assert.equal(result.recommendedSelector, "article.post .body > .code");
  assert.match(result.notes.join(" "), /white-space: pre-wrap/);
  assert.deepEqual(Array.from(result.avoid), [".🇸-legacy"]);
});

test("Kapyguts uses conservative accessible fallbacks and handles missing selections", () => {
  const kapyguts = loadModule();
  const button = explainElement({
    tag: "BUTTON",
    attrs: { "aria-label": "Vlastní ovládání" },
  });
  const fallback = kapyguts.explain(button);
  assert.equal(fallback.component, "unknown element");
  assert.equal(fallback.recommendedSelector, 'button[aria-label="Vlastní ovládání"]');

  const missing = kapyguts.explain(null);
  assert.equal(missing.ok, false);
  assert.equal(missing.recommendedSelector, "");
  assert.match(missing.notes[0], /explain\(\$0\)/);
});

test("Kapyguts maps the temporary post-display route and labeled controls", () => {
  const kapyguts = loadModule("", "/test/posts");
  const largerGap = node({ text: "Větší mezera", attrs: { "aria-checked": "true" } });
  const separator = node({ text: "Oddělovač", attrs: { "aria-checked": "false" } });
  const optionLabels = [
    "Kruh (výchozí)", "Čtverec", "Zaoblený čtverec", "Obdélník 4:5", "Zaoblený 4:5",
    "contain (letterbox)", "cover (ořez)", "Bez", "1px linka",
  ];
  const optionButtons = optionLabels.map((label) => node({
    text: label,
    attrs: { "aria-pressed": ["Zaoblený 4:5", "cover (ořez)", "1px linka"].includes(label) ? "true" : "false" },
  }));
  const save = node({ text: "Uložit změny", disabled: false });
  const previewPost = node();
  const panel = node({
    many: {
      "button[role='switch']": [separator, largerGap],
      "button.av-seg-btn[aria-pressed]": optionButtons,
      button: [save, ...optionButtons, separator, largerGap],
      ".pd-section": [node(), node()],
      "article.post": [previewPost],
    },
  });
  const scope = node({ one: { ".pd-panel[role='dialog'][aria-labelledby='pd-title']": panel } });

  const parts = kapyguts.postDisplayParts(scope);
  const state = kapyguts.postDisplayState(scope);
  assert.equal(kapyguts.route().type, "post-display-settings");
  assert.equal(kapyguts.selectors.nativePostDisplayLink, "a[role='menuitem'][href='/test/posts']");
  assert.equal(parts.ready, true);
  assert.equal(parts.segmentButtons.length, 9);
  assert.equal(parts.previewPosts[0], previewPost);
  assert.equal(state.largerGap, true);
  assert.equal(state.separator, false);
  assert.equal(state.shape, "roundedRect");
  assert.equal(state.fit, "cover");
  assert.equal(state.ring, "hairline");
  assert.equal(state.dirty, true);
});

test("Kapyguts owns the viewport edge-stripe painter", () => {
  const kapyguts = loadModule();
  const stripes = node();
  stripes.backgroundImage = "linear-gradient(to right, blue 0 12px, transparent 12px)";
  const scope = node({ one: { ".🐟-stripes": stripes } });

  const parts = kapyguts.pageChromeParts(scope);
  assert.equal(kapyguts.selectors.viewportStripes, ".🐟-stripes");
  assert.equal(parts.viewportStripes, stripes);
  assert.equal(parts.stripesActive, true);
  assert.match(parts.stripeBackground, /linear-gradient/);
});

test("Kapyguts discovers live color tokens even when their prefix is misencoded", () => {
  const kapyguts = loadModule();
  const prefix = "--ðŸŸ-";
  const values = {
    [`${prefix}page-bg`]: "#e5eeff",
    [`${prefix}primary`]: "#b85f00",
    [`${prefix}unread-bg`]: "#fff",
  };
  const element = node({ attrs: { "data-theme": "traditional" } });
  element.themeStyle = {
    *[Symbol.iterator]() { yield* Object.keys(values); },
    getPropertyValue(name) { return values[name] || ""; },
  };

  const state = kapyguts.colorThemeState({ documentElement: element });
  assert.equal(state.ready, true);
  assert.equal(state.nativeScheme, "traditional");
  assert.equal(state.tokenPrefix, prefix);
  assert.equal(state.propertyNames.primary, `${prefix}primary`);
  assert.equal(state.tokens.primary, "#b85f00");
  assert.equal(state.tokens["unread-bg"], "#fff");
  assert.equal(state.tokens.stripe, "");
  assert.deepEqual(Object.keys(state.tokens), Array.from(kapyguts.colorTokenKeys));
});

test("Kapyguts maps native font controls without relying on layout order", () => {
  const kapyguts = loadModule();
  const selects = Object.fromEntries([
    ["Chrome", "#fs-chrome"],
    ["Headers", "#fs-chrome-headers"],
    ["Content", "#fs-content"],
    ["Code", "#fs-code"],
    ["Brand", "#fs-brand"],
  ].map(([value, selector]) => [selector, node({ value })]));
  const sizeLabels = ["Ovládání", "Nadpisy a záhlaví", "Obsah", "Kód (neproporcionální)", "Logo a značka"];
  const rows = sizeLabels.map((label, index) => node({
    text: `${label} jednotka`,
    one: { "input[type='number']": node({ value: String(16 + index) }) },
  }));
  const lowDpr = node({ text: "Náhrada písma při nízkém DPR (Tahoma na 1×)", attrs: { "aria-checked": "true" } });
  const reset = node({ text: "Obnovit výchozí" });
  const cancel = node({ text: "Zrušit" });
  const save = node({ text: "Uložit změnyUložit", disabled: true });
  const panel = node({
    one: selects,
    many: {
      "label.fs-size-row": rows,
      "button[role='switch']": [lowDpr],
      button: [reset, cancel, save],
    },
  });
  const scope = node({ one: { ".fs-panel[role='dialog'][aria-labelledby='fs-title']": panel } });

  const parts = kapyguts.fontSettingsParts(scope);
  const state = kapyguts.fontSettingsState(scope);
  assert.equal(parts.ready, true);
  assert.equal(parts.actions.save, save);
  assert.deepEqual(Object.keys(parts.sizes), ["chrome", "headers", "content", "code", "brand"]);
  assert.equal(state.serifExperiment, true);
  assert.equal(state.fonts.content, "Content");
  assert.equal(state.sizes.brand, "20");
  assert.equal(state.lowDprFallback, true);
  assert.equal(state.dirty, false);
});
