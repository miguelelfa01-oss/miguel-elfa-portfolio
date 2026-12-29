"""Exercise the exact checked-in header policy against a local static preview."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / 'vercel.json').read_text(encoding='utf-8'))
HEADERS = {h['key']: h['value'] for r in CONFIG['headers'] if r['source'] == '/(.*)' for h in r['headers']}


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for key, value in HEADERS.items():
            self.send_header(key, value)
        super().end_headers()

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == '/__local-csp-test':
            body = b'<html><script>window.unapprovedScriptRan = true</script><img src=https://example.invalid/csp-test.png><p>Test</p></html>'
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()


def check():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT / 'dist')))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}'
    try:
        with sync_playwright() as pw:
            executable = os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
            browser = pw.chromium.launch(**({"executable_path": executable, "args": ["--no-sandbox"]} if executable else {}))
            for width, height in [(1280, 720), (390, 844)]:
                page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
                failures = []
                page.on('pageerror', lambda error: failures.append(str(error)))
                page.on('console', lambda msg: failures.append(msg.text) if msg.type == 'error' and ('Content Security Policy' in msg.text or 'violates' in msg.text) else None)
                response = page.goto(url + '/')
                assert response.status == 200
                assert response.headers['x-content-type-options'] == 'nosniff'
                assert response.headers['x-frame-options'] == 'DENY'
                assert response.headers['content-security-policy'] == HEADERS['Content-Security-Policy']
                assert page.locator('h1').count() == 1
                for project in ['ReadySetDay', 'Gram & Go', 'GigTala', 'Source Trail']:
                    assert page.get_by_role('link', name=f'Try {project}').count() == 1, project
                page.goto(url + '/source-trail/')
                page.get_by_role('button', name='Try a sample').wait_for(state='visible', timeout=15000)
                page.get_by_role('button', name='Try a sample').click()
                page.get_by_role('button', name='Check article').click(timeout=15000)
                page.wait_for_timeout(500)
                assert page.locator('body').inner_text().strip()
                assert not failures, failures
                page.close()
                print(f'{width}x{height}: portfolio links and Source Trail sample passed with enforced CSP')
            page = browser.new_page()
            external_failures = []
            external_responses = []
            page.on('requestfailed', lambda req: external_failures.append(req.failure) if req.url.startswith('https://example.invalid') else None)
            page.on('response', lambda res: external_responses.append(res.status) if res.url.startswith('https://example.invalid') else None)
            page.goto(url + '/__local-csp-test')
            assert not external_responses, external_responses
            assert external_failures and any('csp' in str(reason).lower() for reason in external_failures), external_failures
            assert page.evaluate('window.unapprovedScriptRan === undefined')
            print('Unknown inline script and remote image request blocked by actual Chromium CSP enforcement')
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    check()
