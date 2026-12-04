/**
 * Selector de elementos para el navegador integrado de OpenCode.
 *
 * Se inyecta como expresión en la pestaña compartida:
 *   evaluate({ tabID, script: <contenido de este archivo> })
 *
 * Deja un panel flotante que permite marcar elementos del DOM con el ratón.
 * Los resultados quedan en window.__ocPicker.picks y se leen con evaluate.
 *
 * Características:
 * - Resalta el elemento bajo el cursor con su etiqueta y clases.
 * - Cancela el clic para no navegar ni enviar formularios.
 * - Panel arrastrable, minimizable y ocultable con la tecla H.
 * - Escape o «Terminar» cierran el modo selección sin borrar las marcas.
 * - «Vaciar» quita las marcas y restaura los estilos originales.
 */
(() => {
    const existing = window.__ocPicker;
    if (existing && existing.active) {
        return { ok: true, already: true, picks: existing.picks.length };
    }

    const PANEL_ID = '__ocPickerUI';
    const previousPanel = document.getElementById(PANEL_ID);
    if (previousPanel) previousPanel.remove();
    const previousChip = document.getElementById(`${PANEL_ID}Chip`);
    if (previousChip) previousChip.remove();

    const picker = (window.__ocPicker = { active: true, picks: [], version: 3 });

    const escape = (value) => (window.CSS && CSS.escape ? CSS.escape(value) : value);

    const selectorFor = (element) => {
        const parts = [];
        let node = element;

        while (node && node.nodeType === 1 && node !== document.documentElement) {
            let selector = node.tagName.toLowerCase();

            if (node.id) {
                parts.unshift(`${selector}#${escape(node.id)}`);
                break;
            }

            const classes =
                typeof node.className === 'string'
                    ? node.className
                          .trim()
                          .split(/\s+/)
                          .filter((name) => name && name.indexOf('__') !== 0)
                          .slice(0, 3)
                    : [];

            if (classes.length) selector += `.${classes.map(escape).join('.')}`;

            const parent = node.parentElement;

            if (parent) {
                const siblings = Array.prototype.slice
                    .call(parent.children)
                    .filter((child) => child.tagName === node.tagName);

                if (siblings.length > 1) selector += `:nth-of-type(${siblings.indexOf(node) + 1})`;
            }

            parts.unshift(selector);
            node = node.parentElement;
        }

        return parts.join(' > ');
    };

    const hoverBox = document.createElement('div');
    hoverBox.style.cssText =
        'position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #7c3aed;background:rgba(124,58,237,0.12);border-radius:4px;display:none;';

    const hoverLabel = document.createElement('div');
    hoverLabel.style.cssText =
        'position:fixed;pointer-events:none;z-index:2147483647;background:#7c3aed;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:2px 6px;border-radius:4px;display:none;max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';

    const panel = document.createElement('div');
    panel.id = PANEL_ID;
    panel.style.cssText =
        'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#18181b;color:#e4e4e7;font:13px/1.5 system-ui,sans-serif;padding:0 0 12px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.45);width:300px;border:1px solid #3f3f46;overflow:hidden;';
    panel.innerHTML =
        '<div id="__ocHead" style="display:flex;align-items:center;gap:6px;cursor:move;padding:8px 10px;background:#27272a;border-bottom:1px solid #3f3f46;user-select:none;touch-action:none">' +
        '<span style="font-weight:600;color:#c4b5fd">Modo selector</span>' +
        '<span style="flex:1"></span>' +
        '<button id="__ocMin" title="Minimizar (H)" style="cursor:pointer;background:#3f3f46;color:#e4e4e7;border:0;border-radius:5px;padding:1px 8px;font:inherit;line-height:1.4">_</button>' +
        '</div>' +
        '<div style="padding:8px 12px 0 12px">' +
        '<div style="margin-bottom:6px">Clic en los elementos que quieras cambiar.</div>' +
        '<div style="margin-bottom:8px">Seleccionados: <b id="__ocCount">0</b> &middot; arrastra esta caja si te tapa algo</div>' +
        '<div style="display:flex;gap:8px">' +
        '<button id="__ocDone" style="cursor:pointer;background:#22c55e;color:#052e16;border:0;border-radius:6px;padding:6px 10px;font:inherit;font-weight:600">Terminar</button>' +
        '<button id="__ocClear" style="cursor:pointer;background:#3f3f46;color:#e4e4e7;border:0;border-radius:6px;padding:6px 10px;font:inherit">Vaciar</button>' +
        '<button id="__ocHide" style="cursor:pointer;background:#3f3f46;color:#e4e4e7;border:0;border-radius:6px;padding:6px 10px;font:inherit">Ocultar</button>' +
        '</div>' +
        '</div>';

    const chip = document.createElement('div');
    chip.id = `${PANEL_ID}Chip`;
    chip.style.cssText =
        'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#18181b;color:#c4b5fd;font:13px/1.4 system-ui,sans-serif;padding:8px 12px;border-radius:999px;border:1px solid #7c3aed;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer;display:none;user-select:none;';
    chip.textContent = 'Selector';

    document.body.append(hoverBox, hoverLabel, panel, chip);

    const inUI = (element) => panel.contains(element) || chip.contains(element);

    const updateCount = () => {
        const counter = panel.querySelector('#__ocCount');
        if (counter) counter.textContent = String(picker.picks.length);
        chip.textContent = `Selector (${picker.picks.length})`;
    };
    picker.refresh = updateCount;

    const onMove = (event) => {
        if (!picker.active) return;

        const element = event.target;

        if (!element || element.nodeType !== 1 || inUI(element)) {
            hoverBox.style.display = 'none';
            hoverLabel.style.display = 'none';

            return;
        }

        const rect = element.getBoundingClientRect();
        hoverBox.style.display = 'block';
        hoverBox.style.left = `${rect.left}px`;
        hoverBox.style.top = `${rect.top}px`;
        hoverBox.style.width = `${rect.width}px`;
        hoverBox.style.height = `${rect.height}px`;

        hoverLabel.style.display = 'block';
        hoverLabel.textContent =
            element.tagName.toLowerCase() +
            (element.id ? `#${element.id}` : '') +
            (typeof element.className === 'string' && element.className.trim()
                ? `.${element.className.trim().split(/\s+/).join('.')}`
                : '');
        hoverLabel.style.left = `${Math.max(4, rect.left)}px`;
        hoverLabel.style.top = `${rect.top > 24 ? rect.top - 22 : rect.bottom + 4}px`;
    };

    const onClick = (event) => {
        if (!picker.active || inUI(event.target)) return;

        event.preventDefault();
        event.stopPropagation();

        const element = event.target;
        const rect = element.getBoundingClientRect();
        const text = (element.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160);

        const pick = {
            index: picker.picks.length + 1,
            selector: selectorFor(element),
            tag: element.tagName.toLowerCase(),
            id: element.id || null,
            classes:
                typeof element.className === 'string' && element.className.trim()
                    ? element.className.trim()
                    : null,
            text: text || null,
            outerHTML: element.outerHTML.slice(0, 900),
            rect: {
                x: Math.round(rect.left),
                y: Math.round(rect.top),
                w: Math.round(rect.width),
                h: Math.round(rect.height),
            },
            previousOutline: element.style.outline,
        };

        picker.picks.push(pick);
        element.setAttribute('data-oc-pick', String(pick.index));
        element.style.outline = '2px dashed #7c3aed';
        element.style.outlineOffset = '1px';
        updateCount();
    };

    const showPanel = () => {
        panel.style.display = 'block';
        chip.style.display = 'none';
    };

    const showChip = () => {
        panel.style.display = 'none';
        chip.style.display = 'block';
    };

    const stop = () => {
        picker.active = false;
        hoverBox.style.display = 'none';
        hoverLabel.style.display = 'none';
        panel.innerHTML =
            '<div style="padding:12px 14px"><div style="font-weight:600;color:#c4b5fd">Seleccion terminada</div>' +
            `<div>Elementos marcados: ${picker.picks.length}</div>` +
            '<div style="opacity:.75">Ya puedo leerlos yo.</div></div>';
        chip.style.display = 'none';
        document.removeEventListener('mousemove', onMove, true);
        document.removeEventListener('click', onClick, true);
        document.removeEventListener('keydown', onKey, true);
    };
    picker.stop = stop;

    function onKey(event) {
        if (event.key === 'Escape') {
            stop();

            return;
        }

        if (event.key === 'h' || event.key === 'H') {
            const tag = (document.activeElement && document.activeElement.tagName) || '';
            if (/input|textarea|select/i.test(tag)) return;

            if (panel.style.display === 'none') showPanel();
            else showChip();
        }
    }

    let drag = null;
    panel.querySelector('#__ocHead').addEventListener('pointerdown', (event) => {
        if (event.target && event.target.id === '__ocMin') return;

        const rect = panel.getBoundingClientRect();
        drag = { dx: event.clientX - rect.left, dy: event.clientY - rect.top, width: rect.width };
        panel.style.left = `${rect.left}px`;
        panel.style.top = `${rect.top}px`;
        panel.style.right = 'auto';
        panel.style.bottom = 'auto';
        event.stopPropagation();
    });

    document.addEventListener(
        'pointermove',
        (event) => {
            if (!drag) return;

            const x = Math.max(0, Math.min(window.innerWidth - drag.width, event.clientX - drag.dx));
            const y = Math.max(0, Math.min(window.innerHeight - 40, event.clientY - drag.dy));
            panel.style.left = `${x}px`;
            panel.style.top = `${y}px`;
        },
        true,
    );

    document.addEventListener('pointerup', () => (drag = null), true);

    panel.querySelector('#__ocMin').addEventListener('click', (event) => {
        event.stopPropagation();
        showChip();
    });

    panel.querySelector('#__ocHide').addEventListener('click', (event) => {
        event.stopPropagation();
        showChip();
    });

    chip.addEventListener('click', (event) => {
        event.stopPropagation();
        showPanel();
    });

    panel.querySelector('#__ocDone').addEventListener('click', (event) => {
        event.stopPropagation();
        stop();
    });

    panel.querySelector('#__ocClear').addEventListener('click', (event) => {
        event.stopPropagation();

        picker.picks.forEach((pick) => {
            const element = document.querySelector(`[data-oc-pick="${pick.index}"]`);

            if (element) {
                element.style.outline = pick.previousOutline || '';
                element.removeAttribute('data-oc-pick');
            }
        });

        picker.picks = [];
        updateCount();
    });

    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);

    return { ok: true, installed: true, version: picker.version };
})();
