// Arrastar um nome até um nível. Ao começar, os níveis cobrem a tela inteira,
// para caberem todos no celular sem precisar rolar a página.
const HOLD_MS = 250;      // no toque, segurar este tempo inicia o arraste (antes disso é rolagem)
const MOVE_TOLERANCE = 8; // no mouse, mover esta distância inicia o arraste

let press = null; // { button, player, pointerId, x, y, timer }
let drag = null;  // { overlay, ghost, target }

function moveTo(x, y) {
    drag.ghost.style.left = `${x}px`;
    drag.ghost.style.top = `${y}px`;
    const target = document.elementFromPoint(x, y)?.closest('[data-drop]') || null;
    if (target === drag.target) return;
    drag.target?.classList.remove('drop-active');
    target?.classList.add('drop-active');
    drag.target = target;
}

function finish() {
    clearTimeout(press?.timer);
    press = null;
    if (!drag) return;
    drag.overlay.remove();
    drag.ghost.remove();
    drag = null;
}

// getTargets(player) devolve [{ id, label, description, info, dotClass, disabled }]
export function enableDrag(root, { getTargets, onDrop }) {
    function start() {
        const overlay = document.createElement('div');
        overlay.className = 'drop-overlay';
        const title = document.createElement('p');
        title.className = 'drop-title';
        title.textContent = `Solte ${press.player} em um nível`;
        overlay.appendChild(title);
        getTargets(press.player).forEach(({ id, label, description, info, dotClass, disabled }) => {
            const row = document.createElement('div');
            row.className = 'drop-row';
            if (disabled) row.classList.add('drop-disabled');
            else row.dataset.drop = id;
            const dot = document.createElement('span');
            dot.className = `w-4 h-4 rounded-full shrink-0 ${dotClass}`;
            const name = document.createElement('span');
            name.className = 'flex-1';
            name.textContent = label;
            if (description) {
                const text = document.createElement('span');
                text.className = 'drop-description';
                text.textContent = description;
                name.appendChild(text);
            }
            const count = document.createElement('span');
            count.className = 'text-sm shrink-0';
            count.textContent = info;
            row.append(dot, name, count);
            overlay.appendChild(row);
        });
        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.textContent = press.player;
        document.body.append(overlay, ghost);
        drag = { overlay, ghost, target: null };
        moveTo(press.x, press.y);
    }

    root.addEventListener('pointerdown', (e) => {
        const button = e.target.closest('button[data-player]');
        if (!button || press || e.button !== 0) return;
        press = { player: button.dataset.player, pointerId: e.pointerId, x: e.clientX, y: e.clientY };
        if (e.pointerType !== 'mouse') press.timer = setTimeout(start, HOLD_MS);
    });

    document.addEventListener('pointermove', (e) => {
        if (!press || e.pointerId !== press.pointerId) return;
        if (!drag) {
            if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < MOVE_TOLERANCE) return;
            if (e.pointerType !== 'mouse') { finish(); return; }
            start();
        }
        moveTo(e.clientX, e.clientY);
    });

    document.addEventListener('pointerup', (e) => {
        if (!press || e.pointerId !== press.pointerId) return;
        const { player } = press;
        const dropId = drag?.target?.dataset.drop;
        if (drag) {
            // Evita que soltar o nome conte também como um toque
            const stopClick = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
            document.addEventListener('click', stopClick, { capture: true, once: true });
            setTimeout(() => document.removeEventListener('click', stopClick, { capture: true }), 50);
        }
        finish();
        if (dropId) onDrop(player, dropId);
    });

    document.addEventListener('pointercancel', (e) => {
        if (press && e.pointerId === press.pointerId) finish();
    });
    // Enquanto arrasta, o dedo não rola a página nem abre o menu do navegador
    document.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', (e) => { if (drag || press?.timer) e.preventDefault(); });
}
