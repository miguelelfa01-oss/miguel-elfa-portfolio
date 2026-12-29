# Publish with GitHub and Vercel

Repository name: `miguel-elfa-portfolio` (suggested).

The site is static HTML, CSS, and JavaScript. `vercel.json` serves `dist/`; there is no install or build command and no environment variables are required.

1. Push this project to your GitHub repository.
2. Import that repository in Vercel with Framework Preset **Other** and Output Directory **dist**. Leave Build and Install Commands empty.
3. Deploy. Subsequent pushes to the production branch can publish automatically.

When editing CSS or JavaScript, run `python tools/prepare-assets.py` before committing so the fingerprinted production files match the source. The welcome script is included in the generated main bundle.

The existing Sites deployment stays available independently.

## Security header maintenance

The security-preparation branch adds enforced Content Security Policy, MIME sniffing protection, clickjacking protection, a no-referrer policy, and disables unused camera/microphone/location permissions on this portfolio origin. The policy permits only same-origin scripts and SHA-256 hashes of the exact inline scripts in the checked-in static export. Inline CSS is allowed because the current animation code uses dynamic styles. The privacy-hardened Source Trail export from source commit `76bfd9a9919178f0977c2d550080a4a888e6fc14` uses local chart images or explicit external links, so the CSP does not permit remote image loads. Build it with `SOURCE_TRAIL_BASE_PATH=/source-trail npm run build`; copy the complete `out/` directory into `dist/source-trail/` and then regenerate the CSP. This does not block visitors from viewing browser-delivered source and does not replace security controls on the separately hosted apps.

After changing or replacing any HTML, particularly the Source Trail static export, run:

```
python tools/update-security-policy.py
python tools/update-security-policy.py --check
python tools/test-security-policy.py
```

The last command uses Python Playwright and Chromium (install these locally if missing). It serves the static files with the exact checked-in headers on loopback and tests portfolio links, Source Trail hydration/sample workflow, and rejection of an unapproved inline script. It does not deploy or contact application APIs. A new export can change script hashes; do not work around a failure by enabling unrestricted inline JavaScript. Review all new scripts before regenerating hashes. Verify actual response headers and critical flows in an approved preview before production promotion.

The `security/portfolio-hardening` branch is excluded from automatic Git deployments by its exact branch name in `vercel.json`. Production stays unchanged until separately approved. The portfolio repository is currently public and the website links to its source. If you decide to make the repository private, remove or relabel those links and verify Vercel retains repository access; previously copied public files cannot be recalled. Public frontend assets remain inspectable even with a private repository.
