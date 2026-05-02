# pwnfox-chrome

Chrome extension that proxies only scoped targets  and color-codes the traffic using `X-PwnFox-Color` header.

## Why

PwnFox for Firefox had color-coded traffic in Burp but Firefox is slow compared to Chrome. This extension brings the same functionality to Chrome — without proxying everything, only your scoped targets.

## Features

- Only routes scoped domains to Burp Suite — everything else goes direct
- Adds `X-PwnFox-Color` header to scoped requests for color-coded HTTP History in Burp
- Exact domain match by default — no unwanted subdomain noise
- Wildcard support: `*.domain.com` for subdomains, `.domain.com` for both
- Toggle on/off without losing your targets
- No JAR required — works with any Burp Suite installation

## Requirements

- Chrome or any Chromium-based browser
- Burp Suite (any version)
- PwnFox JAR optional — only needed if you want color-coded requests in HTTP History

## Installation

1. Download and unzip the extension
2. Open `chrome://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** → select the `burp-scope-proxy` folder

## Usage

1. Click the extension icon in the toolbar
2. Set your Burp listener (`127.0.0.1:8080` by default)
3. Add your targe
