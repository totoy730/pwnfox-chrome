# pwnfox-chrome 🔒

Chrome extension that routes only scoped targets to Burp Suite and color-codes the traffic using `X-PwnFox-Color` header.

## The problem

- PwnFox → colors in Burp ✅ but ALL traffic goes through proxy ❌
- Firefox → color-coded traffic ✅ but slow compared to Chrome ❌
- **pwnfox-chrome → scoped routing + colors in Chrome** ✅

## Features

- Routes only scoped domains to Burp — everything else goes direct
- Injects `X-PwnFox-Color` header for color-coded Burp HTTP History
- Exact domain match by default — no subdomain noise
- Wildcard support: `*.domain.com` for subdomains, `.domain.com` for both
- Toggle on/off without losing your targets

## Installation

**Chrome extension**

1. Download and unzip the extension
2. Chrome → `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** → select the `burp-scope-proxy` folder

**Burp Suite**

1. Burp → Extensions → Add → Java
2. Load `PwnFox.jar` (handles `X-PwnFox-Color` headers automatically)
3. PwnFox JAR is optional — only needed for color-coded HTTP History

## Usage

1. Click the extension icon in the toolbar
2. Set your Burp listener (`127.0.0.1:8080` by default)
3. Add your target domain (e.g. `target.com`)
4. Toggle **ON**

Only that domain's traffic will appear in Burp HTTP History, color-coded.

## Credits

- [PwnFox](https://github.com/yeswehack/PwnFox) by YesWeHack — color header concept
- [PwnFox-For-Chromium](https://github.com/adeadfed/PwnFox-For-Chromium) by adeadfed — Chromium proxy extension concept

## License

MIT
