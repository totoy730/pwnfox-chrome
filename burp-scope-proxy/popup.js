// popup.js - Burp Scope Proxy

const enableToggle = document.getElementById('enableToggle');
const toggleLbl    = document.getElementById('toggleLbl');
const dot          = document.getElementById('dot');
const statusMsg    = document.getElementById('statusMsg');
const burpHost     = document.getElementById('burpHost');
const burpPort     = document.getElementById('burpPort');
const saveBtn      = document.getElementById('saveBtn');
const colorSelect  = document.getElementById('colorSelect');
const targetInput  = document.getElementById('targetInput');
const addBtn       = document.getElementById('addBtn');
const targetsList  = document.getElementById('targetsList');
const countEl      = document.getElementById('count');
const clearBtn     = document.getElementById('clearBtn');
const fInfo        = document.getElementById('fInfo');

let state = { targets: [], burpHost: '127.0.0.1', burpPort: 8080, enabled: false, pwnfoxColor: 'red' };

// Load from storage
chrome.storage.local.get(['targets', 'burpHost', 'burpPort', 'enabled', 'pwnfoxColor'], (data) => {
    state.targets     = data.targets      || [];
    state.burpHost    = data.burpHost     || '127.0.0.1';
    state.burpPort    = data.burpPort     || 8080;
    state.enabled     = data.enabled      === true;
    state.pwnfoxColor = data.pwnfoxColor  || 'red';

    burpHost.value       = state.burpHost;
    burpPort.value       = state.burpPort;
    enableToggle.checked = state.enabled;
    colorSelect.value    = state.pwnfoxColor;

    render();
});

// Toggle
enableToggle.addEventListener('change', () => {
    state.enabled = enableToggle.checked;
    chrome.storage.local.set({ enabled: state.enabled });
    renderStatus();
});

// Save burp settings + color
saveBtn.addEventListener('click', () => {
    state.burpHost    = burpHost.value.trim() || '127.0.0.1';
    state.burpPort    = parseInt(burpPort.value) || 8080;
    state.pwnfoxColor = colorSelect.value;
    chrome.storage.local.set({
        burpHost: state.burpHost,
        burpPort: state.burpPort,
        pwnfoxColor: state.pwnfoxColor
    });
    saveBtn.textContent = '✓ Saved';
    setTimeout(() => { saveBtn.textContent = 'Save'; }, 1200);
});

// Also save color immediately on change
colorSelect.addEventListener('change', () => {
    state.pwnfoxColor = colorSelect.value;
    chrome.storage.local.set({ pwnfoxColor: state.pwnfoxColor });
});

// Add target
targetInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTarget(); });
addBtn.addEventListener('click', addTarget);

function addTarget() {
    const raw = targetInput.value.trim().toLowerCase();
    if (!raw) return;
    const normalized = raw.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!normalized || state.targets.includes(normalized)) {
        targetInput.value = '';
        return;
    }
    state.targets.push(normalized);
    chrome.storage.local.set({ targets: state.targets });
    targetInput.value = '';
    render();
}

function removeTarget(i) {
    state.targets.splice(i, 1);
    chrome.storage.local.set({ targets: state.targets });
    render();
}

clearBtn.addEventListener('click', () => {
    state.targets = [];
    chrome.storage.local.set({ targets: [] });
    render();
});

// ─── Render ────────────────────────────────────────────────────────────────

function renderTargets() {
    targetsList.innerHTML = '';
    countEl.textContent = state.targets.length;

    if (state.targets.length === 0) {
        targetsList.innerHTML = '<li class="empty">No targets — add one above</li>';
        return;
    }

    state.targets.forEach((t, i) => {
        const li = document.createElement('li');
        li.className = 't-item';
        li.innerHTML = `
            <span class="t-arrow">▶</span>
            <span class="t-host">${t}</span>
            <button class="t-remove" data-i="${i}" title="Remove">✕</button>
        `;
        targetsList.appendChild(li);
    });

    targetsList.querySelectorAll('.t-remove').forEach(btn => {
        btn.addEventListener('click', () => removeTarget(parseInt(btn.dataset.i)));
    });
}

function renderStatus() {
    const active = state.enabled && state.targets.length > 0;

    toggleLbl.textContent = state.enabled ? 'ON' : 'OFF';
    dot.classList.toggle('on', active);
    statusMsg.classList.toggle('on', active);

    if (!state.enabled) {
        statusMsg.textContent = 'Inactive — all traffic direct';
    } else if (state.targets.length === 0) {
        statusMsg.textContent = 'Enabled but no targets yet';
    } else {
        const n = state.targets.length;
        statusMsg.textContent = `${n} target${n > 1 ? 's' : ''} → ${state.burpHost}:${state.burpPort}`;
    }

    fInfo.textContent = state.targets.length === 0
        ? 'No targets defined'
        : `${state.targets.length} target${state.targets.length > 1 ? 's' : ''} in scope`;
}

function render() {
    renderTargets();
    renderStatus();
}
