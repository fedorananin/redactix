// Keyboard and focus helpers shared by the toolbars, menus and tab strips.

/**
 * Arrow-key target inside a set of items: Left/Right (mirrored in RTL) or
 * Up/Down, wrapping at the ends, plus Home/End. Returns null for keys that
 * are not navigation, so the caller only preventDefault()s what it handles.
 */
function nextItem(items, current, key, { vertical = false, rtl = false } = {}) {
    if (!items.length) return null;
    const forward = vertical ? 'ArrowDown' : (rtl ? 'ArrowLeft' : 'ArrowRight');
    const backward = vertical ? 'ArrowUp' : (rtl ? 'ArrowRight' : 'ArrowLeft');
    if (key === 'Home') return items[0];
    if (key === 'End') return items[items.length - 1];
    if (key !== forward && key !== backward) return null;
    const i = items.indexOf(current);
    const step = key === forward ? 1 : -1;
    if (i < 0) return items[step > 0 ? 0 : items.length - 1];
    return items[(i + step + items.length) % items.length];
}

/**
 * Make `bar` a single tab stop with arrow-key movement between its buttons.
 * Uses native `focusgroup` where the browser has it, a roving tabindex
 * otherwise. Call after the buttons have been added.
 *
 * @param {HTMLElement} bar  Container with role="toolbar" / "tablist".
 * @param {Object} [opts]
 * @param {string} [opts.kind='toolbar']  focusgroup behaviour token.
 * @param {Function} [opts.onMove]  Called with the newly focused item.
 */
export function initRovingFocus(bar, { kind = 'toolbar', onMove = null } = {}) {
    const items = () => Array.from(bar.querySelectorAll('button'));

    if ('focusGroup' in HTMLElement.prototype) {
        bar.setAttribute('focusgroup', `${kind} wrap`);
        if (onMove) {
            bar.addEventListener('focusin', (e) => {
                if (items().includes(e.target)) onMove(e.target);
            });
        }
        return;
    }

    const setCurrent = (current) => {
        items().forEach(item => { item.tabIndex = item === current ? 0 : -1; });
    };
    const list = items();
    setCurrent(list.find(i => i.getAttribute('aria-selected') === 'true') || list[0]);

    bar.addEventListener('focusin', (e) => {
        if (!items().includes(e.target)) return;
        setCurrent(e.target);
        if (onMove) onMove(e.target);
    });
    bar.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const rtl = window.getComputedStyle(bar).direction === 'rtl';
        const target = nextItem(items(), e.target, e.key, { rtl });
        if (!target) return;
        e.preventDefault();
        target.focus();
    });
}

/** Enabled items of a role="menu" element, in DOM order. */
function menuItems(menu) {
    return Array.from(menu.querySelectorAll('[role^="menuitem"]'));
}

/** Focus the first item of a menu (keyboard opening). */
export function focusFirstMenuItem(menu) {
    const first = menuItems(menu)[0];
    if (first) first.focus({ preventScroll: true });
}

/**
 * Up / Down / Home / End inside a menu, and Tab to leave it. Bind once per
 * menu element; `onLeave` closes the menu.
 */
export function bindMenuKeys(menu, onLeave) {
    menu.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Tab') {
            e.preventDefault();
            onLeave();
            return;
        }
        const target = nextItem(menuItems(menu), document.activeElement, e.key, { vertical: true });
        if (!target) return;
        e.preventDefault();
        target.focus({ preventScroll: true });
    });
}

/** One menu entry. Labels may come from user config — always text. */
export function createMenuItem({ label, icon = null, danger = false, active = null, action }) {
    const item = document.createElement('button');
    item.type = 'button';
    item.tabIndex = -1;
    item.className = 'redactix-menu-item' +
        (danger ? ' redactix-menu-item-danger' : '') +
        (active ? ' is-active' : '');
    // `active` null = plain command; true / false = one of a set (preset).
    if (active === null) {
        item.setAttribute('role', 'menuitem');
    } else {
        item.setAttribute('role', 'menuitemradio');
        item.setAttribute('aria-checked', String(!!active));
    }
    if (icon !== null) {
        const iconEl = document.createElement('span');
        iconEl.className = 'redactix-menu-icon';
        iconEl.setAttribute('aria-hidden', 'true');
        iconEl.textContent = icon;
        item.appendChild(iconEl);
    }
    const labelEl = document.createElement('span');
    labelEl.textContent = label;
    item.appendChild(labelEl);
    item.addEventListener('click', (e) => {
        e.stopPropagation();
        action();
    });
    return item;
}

export function createMenuDivider() {
    const divider = document.createElement('hr');
    divider.className = 'redactix-menu-divider';
    return divider;
}

/**
 * Snapshot of the focused element and the document selection. The returned
 * function puts both back (used when a menu that took focus closes).
 */
export function captureFocus() {
    const active = document.activeElement;
    const selection = window.getSelection();
    const range = selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    return () => {
        if (active && active.isConnected && typeof active.focus === 'function') {
            active.focus({ preventScroll: true });
        }
        if (range && range.startContainer.isConnected) {
            selection.removeAllRanges();
            selection.addRange(range);
        }
    };
}
