// background.js - Burp Scope Proxy
// Based on PwnFox-For-Chromium proxy-extension + header-extension-template
// Modified to: only route scoped targets to Burp, everything else DIRECT
// X-PwnFox-Color header is also only added to scoped requests

const DEFAULT_PROXY = {
    host: '127.0.0.1',
    port: 8080
};

// ─── PAC Script builder ────────────────────────────────────────────────────
// Original used fixed_servers (all traffic to Burp).
// We use pac_script so only scoped domains are proxied.

function buildPacScript(targets, host, port) {
    if (!targets || targets.length === 0) {
        return `function FindProxyForURL(url, host) { return "DIRECT"; }`;
    }

    const conditions = targets.map(t => {
        // Normalize: strip protocol and trailing path
        const clean = t.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

        // Explicit wildcard *.domain.com → match subdomains only
        if (clean.startsWith('*.')) {
            const domain = clean.slice(2);
            return `dnsDomainIs(host, ".${domain}")`;
        }

        // Explicit dot prefix .domain.com → match domain + all subdomains
        if (clean.startsWith('.')) {
            const domain = clean.slice(1);
            return `dnsDomainIs(host, ".${domain}") || host === "${domain}"`;
        }

        // Default: exact domain match only, no subdomains
        return `host === "${clean}"`;
    });

    return `function FindProxyForURL(url, host) {
    if (
        ${conditions.join(' ||\n        ')}
    ) {
        return "PROXY ${host}:${port}";
    }
    return "DIRECT";
}`;
}

// ─── Apply / clear proxy ───────────────────────────────────────────────────

function applyProxy(targets, host, port, enabled) {
    if (!enabled || !targets || targets.length === 0) {
        chrome.proxy.settings.set({ value: { mode: 'direct' }, scope: 'regular' }, () => {
            if (chrome.runtime.lastError) console.error('Proxy clear error:', chrome.runtime.lastError);
        });
        updateBadge(false);
        return;
    }

    const config = {
        mode: 'pac_script',
        pacScript: { data: buildPacScript(targets, host, port) }
    };

    chrome.proxy.settings.set({ value: config, scope: 'regular' }, () => {
        if (chrome.runtime.lastError) {
            console.error('Proxy apply error:', chrome.runtime.lastError);
        }
    });

    updateBadge(true);
}

// ─── X-PwnFox-Color header (from header-extension-template) ───────────────
// Original added this header to ALL requests (urlFilter: "*").
// We restrict it to only requests going to scoped domains,
// using requestDomains condition so Burp can still color-code them.

function applyColorHeader(targets, color) {
    // Always remove existing rule first (same pattern as original removeRuleIds: [1])
    const updateConfig = { removeRuleIds: [1] };

    if (targets && targets.length > 0 && color) {
        // Extract base domains for requestDomains filter
        const domains = targets.map(t => {
            const clean = t.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
            return clean.startsWith('*.') ? clean.slice(2)
                 : clean.startsWith('.') ? clean.slice(1)
                 : clean;
        });

        updateConfig.addRules = [
            {
                id: 1,
                priority: 1,
                action: {
                    type: 'modifyHeaders',
                    requestHeaders: [
                        {
                            operation: 'set',
                            header: 'x-pwnfox-color',
                            value: color
                        }
                    ]
                },
                condition: {
                    // Only add header to requests matching scoped domains
                    // (original used urlFilter: "*" which matched everything)
                    requestDomains: domains,
                    resourceTypes: [
                        'main_frame', 'sub_frame', 'stylesheet', 'script',
                        'image', 'font', 'object', 'xmlhttprequest', 'ping',
                        'csp_report', 'media', 'websocket', 'webtransport',
                        'webbundle', 'other'
                    ]
                }
            }
        ];
    }

    chrome.declarativeNetRequest.updateDynamicRules(updateConfig, () => {
        if (chrome.runtime.lastError) {
            console.error('Header rule error:', chrome.runtime.lastError);
        }
    });
}

// ─── Badge ─────────────────────────────────────────────────────────────────

function updateBadge(active) {
    chrome.action.setBadgeText({ text: active ? 'ON' : '' });
    chrome.action.setBadgeBackgroundColor({ color: active ? '#e8412a' : '#666666' });
}

// ─── Main apply (reads from storage and applies everything) ────────────────

function applyAll() {
    chrome.storage.local.get(['targets', 'burpHost', 'burpPort', 'enabled', 'pwnfoxColor'], (data) => {
        const targets  = data.targets      || [];
        const host     = data.burpHost     || DEFAULT_PROXY.host;
        const port     = data.burpPort     || DEFAULT_PROXY.port;
        const enabled  = data.enabled      !== false;
        const color    = data.pwnfoxColor  || 'red';

        applyProxy(targets, host, port, enabled);
        applyColorHeader(enabled ? targets : [], color);
    });
}

// ─── Listeners ─────────────────────────────────────────────────────────────

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local') applyAll();
});

chrome.runtime.onMessage.addListener((message) => {
    if (message.action === 'applySettings') applyAll();
});

chrome.proxy.onProxyError.addListener((details) => {
    console.error('Proxy error:', details);
});

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['targets', 'burpHost', 'burpPort', 'enabled', 'pwnfoxColor'], (data) => {
        const defaults = {};
        if (!data.burpHost)    defaults.burpHost    = DEFAULT_PROXY.host;
        if (!data.burpPort)    defaults.burpPort    = DEFAULT_PROXY.port;
        if (!data.targets)     defaults.targets     = [];
        if (data.enabled === undefined) defaults.enabled = false;
        if (!data.pwnfoxColor) defaults.pwnfoxColor = 'red';
        if (Object.keys(defaults).length) chrome.storage.local.set(defaults);
    });
    applyAll();
});

chrome.runtime.onStartup.addListener(applyAll);
