"""Generate/check a restrictive CSP for the existing static HTML export."""
import argparse
import base64
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / 'vercel.json'


class InlineScripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.parts = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == 'script' and 'src' not in dict(attrs):
            self.current = []

    def handle_data(self, data):
        if self.current is not None:
            self.current.append(data)

    def handle_endtag(self, tag):
        if tag == 'script' and self.current is not None:
            self.parts.append(''.join(self.current))
            self.current = None


def script_hashes():
    hashes = set()
    for path in sorted((ROOT / 'dist').rglob('*.html')):
        parser = InlineScripts()
        # read_text uses universal newlines, matching HTML input preprocessing.
        parser.feed(path.read_text(encoding='utf-8'))
        for code in parser.parts:
            if code:
                digest = base64.b64encode(hashlib.sha256(code.encode('utf-8')).digest()).decode('ascii')
                hashes.add(f"'sha256-{digest}'")
    return sorted(hashes)


def csp():
    # Source Trail currently supports pasted HTTPS chart images. Remove https:
    # from img-src after its privacy-hardened static export is integrated.
    return '; '.join([
        "default-src 'self'", "script-src 'self' " + ' '.join(script_hashes()),
        "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https:",
        "font-src 'self'", "media-src 'self' blob:", "connect-src 'self'",
        "worker-src 'self' blob:", "manifest-src 'self'", "frame-src 'none'",
        "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'",
    ]).strip()


def generated_config():
    config = json.loads(CONFIG.read_text(encoding='utf-8'))
    values = {
        'Content-Security-Policy': csp(),
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    }
    rules = config.setdefault('headers', [])
    rule = next((r for r in rules if r.get('source') == '/(.*)'), None)
    if rule is None:
        rule = {'source': '/(.*)', 'headers': []}
        rules.append(rule)
    # Preserve other header settings, but replace our own managed headers.
    managed = {key.lower() for key in values}
    rule['headers'] = [h for h in rule['headers'] if h['key'].lower() not in managed]
    rule['headers'] += [{'key': k, 'value': v} for k, v in values.items()]
    return config


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    config = generated_config()
    if args.check:
        if json.loads(CONFIG.read_text(encoding='utf-8')) != config:
            raise SystemExit('CSP is out of date. Run python tools/update-security-policy.py and retest.')
        print(f'CSP current: {len(script_hashes())} unique inline script hashes.')
    else:
        CONFIG.write_text(json.dumps(config, indent=2) + '\n', encoding='utf-8')
        print(f'CSP updated: {len(script_hashes())} unique inline script hashes.')


if __name__ == '__main__':
    main()
