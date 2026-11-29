// Accessibility and native-platform behaviour: dialog, names, keyboard paths.
import { test, assert, eq, includes, excludes, makeEditor, caret, select, textNode, key, sleep } from '../lib.js';

const mod = (ed, name) => ed.getModule(name);
const history = (ed) => ed.getModule('History');
const menuEl = (ed) => mod(ed, 'BlockControl').menu.el;
const menuItem = (menu, text) => Array.from(menu.querySelectorAll('[role^="menuitem"]'))
    .find(item => item.textContent.includes(text));
const ctrlSlash = (ed) => key(ed.editorEl, '/', { code: 'Slash', ctrlKey: true });

export default async function () {
    // ---------- dialog ----------

    await test('a11y: modal is a named native modal dialog', async () => {
        const ed = makeEditor('<p>a</p>');
        let closed = 0;
        ed.modal.open({ title: 'T', body: document.createElement('div'), onClose: () => closed++ });
        const dialog = ed.modal.container;
        eq(dialog.tagName, 'DIALOG');
        assert(dialog.matches(':modal'), 'opened with showModal()');
        eq(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent, 'T');
        // A close request from the browser (backdrop click, back gesture).
        const ev = new Event('cancel', { cancelable: true });
        dialog.dispatchEvent(ev);
        eq(ev.defaultPrevented, true);
        eq(dialog.open, false);
        eq(ed.modal.isOpen, false);
        eq(closed, 1, 'onClose ran once');
    });

    await test('a11y: replacing an open modal leaves the new one open', async () => {
        const ed = makeEditor('<p>a</p>');
        ed.modal.open({ title: 'one', body: document.createElement('div') });
        ed.modal.open({ title: 'two', body: document.createElement('div') });
        await sleep(20); // the first dialog's queued close event
        eq(ed.modal.isOpen, true);
        eq(ed.modal.container.open, true);
        ed.modal.close();
    });

    await test('a11y: insert from a modal lands at the caret although the page is inert', async () => {
        const ed = makeEditor('<p>first</p><p>last</p>');
        ed.editorEl.focus();
        caret(textNode(ed.editorEl, 'first'), 5);
        mod(ed, 'Image').openModal();
        ed.modal.container.querySelector('input:not([type="file"])').value = '/uploads/cat.jpg';
        ed.modal.save();
        includes(ed.getContent(), '<p>first</p><figure><img src="/uploads/cat.jpg" alt=""');
        eq(document.activeElement, ed.editorEl, 'focus returned to the editor');
    });

    await test('a11y: link modal applies to the selection and validates accessibly', async () => {
        const ed = makeEditor('<p>hello world</p>');
        ed.editorEl.focus();
        const node = textNode(ed.editorEl, 'world');
        select(node, 6, node, 11);
        mod(ed, 'FloatingToolbar').openLinkModal();
        const url = ed.modal.container.querySelector('input');
        eq(url.inputMode, 'url');
        url.value = 'javascript:alert(1)';
        ed.modal.save();
        eq(url.getAttribute('aria-invalid'), 'true');
        const described = document.getElementById(url.getAttribute('aria-describedby'));
        assert(described && described.textContent, 'field is described by the error');
        eq(document.activeElement, url);
        url.value = 'https://e.example/';
        url.dispatchEvent(new Event('input', { bubbles: true }));
        eq(url.hasAttribute('aria-invalid'), false);
        eq(described.textContent, '');
        ed.modal.save();
        includes(ed.getContent(), '<a href="https://e.example/">world</a>');
    });

    await test('a11y: toolbar actions run on release, so a modal is not light-dismissed at once', async () => {
        const ed = makeEditor('<p>a</p>');
        const press = (button) => {
            const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 });
            button.dispatchEvent(ev);
            return ev;
        };
        const image = ed.toolbar.buttons.get('image');
        eq(press(image).defaultPrevented, true, 'focus stays in the editor');
        eq(ed.modal.isOpen, false, 'nothing on press');
        image.click();
        eq(ed.modal.isOpen, true);
        ed.modal.close();

        const node = textNode(ed.editorEl, 'a');
        ed.editorEl.focus();
        select(node, 0, node, 1);
        const link = mod(ed, 'FloatingToolbar').toolbar.querySelector('[data-name="link"]');
        press(link);
        eq(ed.modal.isOpen, false);
        link.click();
        eq(ed.modal.isOpen, true);
        ed.modal.close();
    });

    // ---------- names and roles ----------

    await test('a11y: editor takes the textarea label, clicking it focuses the editor', async () => {
        const label = document.createElement('label');
        label.htmlFor = 'redactix-a11y-ta';
        label.textContent = 'Article body';
        const ta = document.createElement('textarea');
        ta.id = 'redactix-a11y-ta';
        ta.className = 'redactix-test';
        ta.required = true;
        document.getElementById('sandbox').append(label, ta);
        const { default: Redactix } = await import('../../redactix/Redactix.js');
        new Redactix({ selector: '#redactix-a11y-ta' });
        const ed = ta.redactix;
        try {
            eq(ed.editorEl.getAttribute('role'), 'textbox');
            eq(ed.editorEl.getAttribute('aria-multiline'), 'true');
            eq(ed.editorEl.getAttribute('aria-label'), 'Article body');
            eq(ed.editorEl.getAttribute('aria-required'), 'true');
            label.click();
            eq(document.activeElement, ed.editorEl);
        } finally {
            ed.destroy();
            label.remove();
        }
        eq(makeEditor('').editorEl.getAttribute('aria-label'), 'Rich text editor');
    });

    await test('a11y: toolbar is one tab stop with named buttons and pressed state', async () => {
        const ed = makeEditor('<p>a</p>');
        const bar = ed.toolbar.element;
        eq(bar.getAttribute('role'), 'toolbar');
        const buttons = Array.from(bar.querySelectorAll('button'));
        buttons.forEach(b => assert(b.getAttribute('aria-label'), 'named: ' + b.dataset.command));
        bar.querySelectorAll('svg').forEach(svg => eq(svg.getAttribute('aria-hidden'), 'true'));
        if (!('focusGroup' in HTMLElement.prototype)) {
            eq(buttons.filter(b => b.tabIndex === 0).length, 1, 'one tab stop');
            buttons[0].focus();
            key(buttons[0], 'ArrowRight');
            eq(document.activeElement, buttons[1]);
            key(buttons[1], 'End');
            eq(document.activeElement, buttons[buttons.length - 1]);
        }
        const html = ed.toolbar.buttons.get('html');
        eq(html.getAttribute('aria-pressed'), 'false');
        mod(ed, 'HtmlMode').toggleHtmlMode();
        eq(html.getAttribute('aria-pressed'), 'true');
        eq(buttons[0].getAttribute('aria-disabled'), 'true');
        mod(ed, 'HtmlMode').toggleHtmlMode();
        eq(html.getAttribute('aria-pressed'), 'false');
        eq(buttons[0].hasAttribute('aria-disabled'), false);
    });

    await test('a11y: floating toolbar reports formatting state', async () => {
        const ed = makeEditor('<p><b>bold</b></p>');
        ed.editorEl.focus();
        const node = textNode(ed.editorEl, 'bold');
        select(node, 0, node, 4);
        const floating = mod(ed, 'FloatingToolbar');
        floating.updateButtonStates();
        const button = (name) => floating.toolbar.querySelector(`[data-name="${name}"]`);
        eq(floating.toolbar.getAttribute('role'), 'toolbar');
        eq(button('bold').getAttribute('aria-pressed'), 'true');
        eq(button('italic').getAttribute('aria-pressed'), 'false');
        eq(button('link').hasAttribute('aria-pressed'), false, 'link opens a dialog, not a toggle');
    });

    // ---------- keyboard paths ----------

    await test('a11y: Ctrl+/ opens the block menu, arrows move, Escape restores the caret', async () => {
        const ed = makeEditor('<p>one</p><p>two</p>');
        ed.editorEl.focus();
        caret(textNode(ed.editorEl, 'one'), 2);
        eq(ctrlSlash(ed).defaultPrevented, true);
        const menu = menuEl(ed);
        const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'));
        assert(items.every(i => i.tagName === 'BUTTON'), 'items are buttons');
        eq(document.activeElement, items[0], 'focus entered the menu');
        key(items[0], 'ArrowDown');
        eq(document.activeElement, items[1]);
        key(items[1], 'ArrowUp');
        key(items[0], 'ArrowUp');
        eq(document.activeElement, items[items.length - 1], 'wraps');
        key(document.activeElement, 'Escape');
        eq(mod(ed, 'BlockControl').menu.isOpen, false);
        eq(document.activeElement, ed.editorEl);
        eq(window.getSelection().anchorNode, textNode(ed.editorEl, 'one'));
        eq(window.getSelection().anchorOffset, 2);
    });

    await test('a11y: move up / down is the keyboard alternative to dragging', async () => {
        const ed = makeEditor('<p>one</p><p>two</p><p>three</p>');
        ed.editorEl.focus();
        caret(textNode(ed.editorEl, 'one'), 1);
        ctrlSlash(ed);
        eq(menuItem(menuEl(ed), 'Move up'), undefined, 'first block cannot move up');
        menuItem(menuEl(ed), 'Move down').click();
        includes(ed.getContent(), '<p>two</p><p>one</p><p>three</p>');
        eq(window.getSelection().anchorNode, textNode(ed.editorEl, 'one'), 'caret stays in the moved block');
        history(ed).undo();
        includes(ed.getContent(), '<p>one</p><p>two</p><p>three</p>');
    });

    await test('a11y: Ctrl+/ works on list items, inner blocks and table cells', async () => {
        const ed = makeEditor('<ul><li>a</li><li>b</li></ul><aside><p>in</p><p>side</p></aside><table><tbody><tr><td>cell</td></tr></tbody></table>');
        ed.editorEl.focus();
        caret(textNode(ed.editorEl, 'b'), 1);
        ctrlSlash(ed);
        menuItem(menuEl(ed), 'Move up').click();
        includes(ed.getContent(), '<ul><li>b</li><li>a</li></ul>');

        caret(textNode(ed.editorEl, 'side'), 1);
        ctrlSlash(ed);
        menuItem(menuEl(ed), 'Move up').click();
        includes(ed.getContent(), '<aside><p>side</p><p>in</p></aside>');

        caret(textNode(ed.editorEl, 'cell'), 1);
        ctrlSlash(ed);
        const table = mod(ed, 'Table');
        eq(table.isMenuOpen(), true, 'table menu');
        assert(table.contextMenu.contains(document.activeElement), 'focus entered the table menu');
        key(document.activeElement, 'Escape');
        eq(table.isMenuOpen(), false);
        eq(document.activeElement, ed.editorEl);
    });

    await test('a11y: block handles are labelled buttons outside the tab order', async () => {
        const ed = makeEditor('<p>a</p>');
        ['handle', 'listHandle', 'containerHandle'].forEach(name => {
            const handle = mod(ed, 'BlockControl')[name];
            eq(handle.tagName, 'BUTTON');
            eq(handle.type, 'button');
            eq(handle.tabIndex, -1);
            assert(handle.getAttribute('aria-label'));
        });
        eq(mod(ed, 'Table').cellHandle.tagName, 'BUTTON');
        assert(mod(ed, 'Table').rowHandle.getAttribute('aria-label'));
    });

    await test('a11y: slash menu announces the highlighted option', async () => {
        const ed = makeEditor('<p><br></p>');
        ed.editorEl.focus();
        caret(ed.editorEl.querySelector('p'), 0);
        document.execCommand('insertText', false, '/');
        const slash = mod(ed, 'SlashCommands');
        eq(slash.isOpen, true);
        const active = () => document.getElementById(ed.editorEl.getAttribute('aria-activedescendant'));
        eq(ed.editorEl.getAttribute('aria-controls'), slash.menu.id);
        eq(active().getAttribute('aria-selected'), 'true');
        const first = active();
        key(ed.editorEl, 'ArrowDown');
        assert(active() !== first, 'moved');
        eq(first.getAttribute('aria-selected'), 'false');
        slash.closeMenu();
        eq(ed.editorEl.hasAttribute('aria-activedescendant'), false);
        eq(ed.editorEl.hasAttribute('aria-controls'), false);
    });

    await test('a11y: find panel is a labelled non-modal dialog', async () => {
        const ed = makeEditor('<p>abc</p>');
        const find = mod(ed, 'FindReplace');
        find.open();
        eq(find.panel.tagName, 'DIALOG');
        eq(find.panel.open, true);
        eq(find.panel.matches(':modal'), false);
        find.panel.querySelectorAll('input').forEach(i => assert(i.getAttribute('aria-label')));
        eq(find.panel.querySelector('.redactix-find-count').getAttribute('role'), 'status');
        assert(find.panel.querySelector('search'), 'search landmark');
        find.close();
    });

    await test('a11y: embed source tabs follow the tabs pattern', async () => {
        const ed = makeEditor('<p>a</p>');
        mod(ed, 'Embed').openModal();
        const [url, custom] = ed.modal.container.querySelectorAll('[role="tab"]');
        eq(url.getAttribute('aria-selected'), 'true');
        custom.click();
        eq(custom.getAttribute('aria-selected'), 'true');
        eq(url.getAttribute('aria-selected'), 'false');
        const panel = document.getElementById(custom.getAttribute('aria-controls'));
        eq(panel.getAttribute('role'), 'tabpanel');
        eq(panel.style.display, '');
        ed.modal.close();
    });

    await test('a11y: fullscreen makes the rest of the page inert and restores it', async () => {
        const outside = document.createElement('div');
        const alreadyInert = document.createElement('div');
        alreadyInert.inert = true;
        document.body.append(outside, alreadyInert);
        try {
            const ed = makeEditor('<p>a</p>');
            const fs = mod(ed, 'Fullscreen');
            fs.enter();
            eq(outside.inert, true);
            eq(menuEl(ed).inert, false, 'portaled block menu stays usable');
            eq(ed.wrapper.inert, false);
            fs.exit();
            eq(outside.inert, false);
            eq(alreadyInert.inert, true, 'host state untouched');
            fs.enter();
            ed.destroy();
            eq(outside.inert, false, 'destroy restores too');
        } finally {
            outside.remove();
            alreadyInert.remove();
        }
    });

    await test('a11y: file upload is reachable by keyboard', async () => {
        const ed = makeEditor('<p>a</p>', { uploadUrl: '/redactix_images_demo.php' });
        mod(ed, 'Image').openModal();
        const input = ed.modal.container.querySelector('input[type="file"]');
        eq(input.hidden, false);
        input.focus();
        eq(document.activeElement, input);
        ed.modal.close();
    });

    await test('a11y: gallery images reorder with arrow keys', async () => {
        const ed = makeEditor('<figure class="redactix-gallery"><div class="redactix-gallery-grid"><img src="/uploads/cat.jpg" alt="one"><img src="/uploads/default.jpg" alt="two"></div></figure><p>x</p>');
        mod(ed, 'Gallery').openModal(ed.editorEl.querySelector('figure'));
        const handles = () => ed.modal.container.querySelectorAll('.redactix-gallery-handle');
        eq(handles()[0].tagName, 'BUTTON');
        handles()[0].focus();
        key(handles()[0], 'ArrowDown');
        eq(document.activeElement, handles()[1], 'focus follows the moved row');
        ed.modal.save();
        const alts = Array.from(ed.editorEl.querySelectorAll('figure img'), i => i.alt);
        eq(alts.join(), 'two,one');
    });

    // ---------- saved HTML ----------

    await test('a11y: header cells carry scope and keep it through paste', async () => {
        const ed = makeEditor('<p>a</p>');
        caret(textNode(ed.editorEl, 'a'), 1);
        const table = mod(ed, 'Table');
        const el = table.insertTable(2, 2, true);
        eq(el.querySelectorAll('th[scope="col"]').length, 2);
        table.currentCell = el.querySelector('tbody td');
        table.toggleHeaderCell();
        eq(el.querySelector('tbody th').getAttribute('scope'), 'row');
        table.currentCell = el.querySelector('tbody th');
        table.toggleHeaderCell();
        eq(el.querySelector('tbody td').hasAttribute('scope'), false);
        const pasted = ed.core.sanitizePasteRoot('<table><tbody><tr><th scope="row" onclick="x()">r</th></tr></tbody></table>');
        includes(pasted.innerHTML, 'scope="row"');
        excludes(pasted.innerHTML, 'onclick');
    });

    await test('a11y: embeds get an iframe title', async () => {
        const ed = makeEditor('<p>a</p>');
        caret(textNode(ed.editorEl, 'a'), 1);
        mod(ed, 'Embed').applyEmbed(null, { mode: 'url', url: 'https://youtu.be/dQw4w9WgXcQ', html: '', caption: '' });
        includes(ed.getContent(), 'title="YouTube"');
        mod(ed, 'Embed').applyEmbed(null, { mode: 'custom', url: '', html: '<iframe src="https://w.example.com/x" title="Mine"></iframe>', caption: '' });
        includes(ed.getContent(), 'title="Mine"');
        excludes(ed.getContent(), 'title="w.example.com"');
    });
}
