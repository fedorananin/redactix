// The BlockControl context menu: rendering, placement and closing.
//
// The menu is portaled to <body> (so no overflow on the host page clips it)
// and placed with position:fixed via the shared placePopover(). It mirrors
// the wrapper's theme classes so the CSS variables resolve the same way.
//
// Modules can contribute groups through an optional hook:
//   getBlockMenuItems(block) → [{ label?, items: [{ icon, label, action, danger?, active? }] }]
// Callout (emoji) and QuoteCard (caption / author photo) use it.

import { placePopover, mirrorTheme } from '../../ui/popover.js';
import { pushEscapeLayer } from '../../core/layers.js';
import { bindMenuKeys, focusFirstMenuItem, createMenuItem, createMenuDivider, captureFocus } from '../../ui/a11y.js';
import { TEXT_BLOCK_TAGS, isAllowedIn } from '../../core/schema.js';
import { isListEl } from './BlockResolver.js';
import { currentPresetClass } from './BlockCommands.js';

// Text block types offered under "Transform to".
const TRANSFORMS = [
    { tag: 'P', key: 'blockControl.paragraph', icon: '¶' },
    { tag: 'H1', key: 'blockControl.heading1', icon: 'H1' },
    { tag: 'H2', key: 'blockControl.heading2', icon: 'H2' },
    { tag: 'H3', key: 'blockControl.heading3', icon: 'H3' },
    { tag: 'ASIDE', key: 'blockControl.callout', icon: '💡' }
];

export default class BlockMenu {
    constructor(ctrl) {
        this.ctrl = ctrl;
        this.instance = ctrl.instance;
        this.popEscape = null;
        this.restoreFocus = null;

        this.el = document.createElement('div');
        this.el.className = 'redactix-block-menu';
        this.el.setAttribute('role', 'menu');
        this.el.setAttribute('aria-label', ctrl.t('a11y.blockMenu'));
        this.el.style.display = 'none';
        bindMenuKeys(this.el, () => this.hide());
        document.body.appendChild(this.el);
        this.instance.onDestroy(() => {
            this.hide();
            this.el.remove();
        });
    }

    get isOpen() {
        return this.el.style.display === 'block';
    }

    contains(node) {
        return !!node && this.el.contains(node);
    }

    /**
     * Open the menu for `block`, anchored to `anchorEl` (a handle, or the
     * block itself). `keyboard` moves focus into the menu.
     */
    open(block, anchorEl, { keyboard = false } = {}) {
        const root = this.instance.editorEl;
        if (!block || !root.contains(block)) {
            this.hide();
            return;
        }
        this.restoreFocus = captureFocus();
        this.build(block);

        // `redactix-wrapper` defines the CSS variables; theme / RTL / lite
        // classes are mirrored from the real wrapper.
        this.el.className = 'redactix-block-menu redactix-wrapper';
        mirrorTheme(this.el, this.instance.wrapper);
        this.el.classList.toggle('redactix-lite-mode', !!this.instance.config.liteMode);

        this.el.style.display = 'block';
        placePopover(this.el, anchorEl.getBoundingClientRect(), { side: 'bottom', align: 'start', offset: 5 });

        if (!this.popEscape) {
            this.popEscape = pushEscapeLayer(() => this.hide(), { scope: [this.instance.wrapper, this.el] });
        }
        if (keyboard) focusFirstMenuItem(this.el);
    }

    hide() {
        // Give focus (and the caret) back only if the menu had taken it.
        const hadFocus = this.el.contains(document.activeElement);
        this.el.style.display = 'none';
        if (hadFocus && this.restoreFocus) this.restoreFocus();
        this.restoreFocus = null;
        if (this.popEscape) {
            this.popEscape();
            this.popEscape = null;
        }
    }

    build(block) {
        const ctrl = this.ctrl;
        const t = (k) => ctrl.t(k);
        const root = this.instance.editorEl;
        const liteMode = !!this.instance.config.liteMode;
        const tag = block.tagName;
        const groups = [];

        // Transform (text blocks and callouts).
        if (TEXT_BLOCK_TAGS.includes(tag) || tag === 'ASIDE') {
            const host = block.parentElement;
            const items = TRANSFORMS
                .filter(tr => tr.tag !== tag && isAllowedIn(host, tr.tag, root))
                .map(tr => ({ icon: tr.icon, label: t(tr.key), action: () => ctrl.transformBlock(tr.tag) }));
            if (items.length) groups.push({ label: t('blockControl.transformTo'), items });
        }

        // Presets (callout / quote-card).
        const presetSet = this.presetsFor(block);
        if (presetSet) {
            const current = currentPresetClass(block, presetSet.presets);
            groups.push({
                label: presetSet.label,
                items: presetSet.presets.map(preset => {
                    const active = (preset.class === null && !current) || preset.class === current;
                    return {
                        icon: active ? '✓' : ' ',
                        label: preset.label,
                        active,
                        action: () => ctrl.setPresetClass(preset.class, presetSet.presets)
                    };
                })
            });
        }

        // Module-contributed groups.
        this.instance.modules.forEach(m => {
            if (typeof m.getBlockMenuItems !== 'function') return;
            try {
                const extra = m.getBlockMenuItems(block);
                if (Array.isArray(extra)) groups.push(...extra.filter(g => g && g.items && g.items.length));
            } catch (err) {
                console.error('Redactix: ' + m.name + '.getBlockMenuItems failed', err);
            }
        });

        // Media edit entries (modules owned elsewhere — looked up by name).
        if (tag === 'FIGURE') {
            const media = [
                { cls: 'redactix-embed', module: 'Embed', group: 'embed.menuGroup', label: 'embed.edit', lite: false },
                { cls: 'redactix-video', module: 'Video', group: 'video.menuGroup', label: 'video.edit', lite: true },
                { cls: 'redactix-gallery', module: 'Gallery', group: 'gallery.menuGroup', label: 'gallery.edit', lite: false }
            ];
            media.forEach(entry => {
                if (!block.classList.contains(entry.cls) || (liteMode && !entry.lite)) return;
                const mod = ctrl.getModule(entry.module);
                if (!mod || typeof mod.openModal !== 'function') return;
                groups.push({
                    label: t(entry.group),
                    items: [{ icon: '✎', label: t(entry.label), action: () => mod.openModal(block) }]
                });
            });
        }

        // List type.
        if (tag === 'LI' || isListEl(block)) {
            const listTag = tag === 'LI' ? block.parentElement.tagName : tag;
            const items = [];
            if (listTag !== 'UL') items.push({ icon: '•', label: t('blockControl.bulleted'), action: () => ctrl.convertListType('UL') });
            if (listTag !== 'OL') items.push({ icon: '1.', label: t('blockControl.numbered'), action: () => ctrl.convertListType('OL') });
            groups.push({ label: t('blockControl.listType'), items });
        }

        // Moving: the keyboard alternative to dragging the handle.
        const moves = [];
        if (ctrl.commands.canMove(block, -1)) moves.push({ icon: '↑', label: t('blockControl.moveUp'), action: () => ctrl.moveBlock(-1) });
        if (ctrl.commands.canMove(block, 1)) moves.push({ icon: '↓', label: t('blockControl.moveDown'), action: () => ctrl.moveBlock(1) });

        // Actions.
        const actions = [
            ...moves,
            { icon: '⊕', label: t('blockControl.insertBlockBelow'), action: () => ctrl.insertElementAfter() },
            { icon: '⧉', label: t('blockControl.duplicate'), action: () => ctrl.duplicateBlock() }
        ];
        if (!liteMode) {
            const attributes = ctrl.getModule('Attributes');
            if (attributes) {
                actions.push({
                    icon: '⚙',
                    label: t('blockControl.attributes'),
                    action: () => {
                        // A separator is edited through its <hr>.
                        let target = block;
                        if (target.classList.contains('redactix-separator')) {
                            target = target.querySelector('hr') || target;
                        }
                        attributes.openModal(target);
                    }
                });
            }
        }
        actions.push({ icon: '🗑', label: t('delete'), danger: true, action: () => ctrl.deleteBlock() });
        groups.push({ label: t('blockControl.actions'), items: actions });

        this.render(groups);
    }

    presetsFor(block) {
        if (block.tagName === 'ASIDE') {
            return { label: this.ctrl.t('blockControl.calloutStyle'), presets: this.ctrl.calloutPresets };
        }
        if (block.tagName === 'FIGURE' && block.classList.contains('quote-card')) {
            return { label: this.ctrl.t('blockControl.quoteStyle'), presets: this.ctrl.quotePresets };
        }
        return null;
    }

    render(groups) {
        this.el.replaceChildren();
        groups.forEach((group, i) => {
            if (i > 0) this.el.appendChild(createMenuDivider());
            const groupEl = document.createElement('div');
            groupEl.className = 'redactix-menu-group';
            groupEl.setAttribute('role', 'group');
            if (group.label) {
                groupEl.setAttribute('aria-label', group.label);
                const label = document.createElement('div');
                label.className = 'redactix-menu-group-label';
                label.setAttribute('aria-hidden', 'true');
                label.textContent = group.label;
                groupEl.appendChild(label);
            }
            group.items.forEach(item => groupEl.appendChild(this.renderItem(item)));
            this.el.appendChild(groupEl);
        });
    }

    renderItem({ icon, label, action, danger = false, active = null }) {
        return createMenuItem({
            icon: icon || '',
            label,
            danger,
            active,
            action: () => {
                this.hide();
                action();
            }
        });
    }
}
