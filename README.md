# Toolyara
Static, browser-side utilities site. No server dependencies or external tracking.
 
## Build
Run `python build.py` to regenerate the 24 static HTML pages, sitemap and robots.txt. The tool logic lives in `dist/app.js`, styles in `dist/style.css`. The static hosting artifact is the `dist/` directory.

## Production SEO
- Every tool has its own crawlable, semantic HTML URL, title, description, canonical, tool guidance, FAQ, related links, and WebApplication/BreadcrumbList structured data.
- On custom domain migration, replace the `origin` variable in build.py, rebuild and deploy.
- Make the site publicly accessible and verify your own domain with Search Console, then submit /sitemap.xml and inspect index coverage.
- Measure real search impressions and clicks; expand the pages with verified user needs and original examples. No traffic or ranking is guaranteed.
- The canonical URLs default to the proposed production domain https://toolyara.netlify.app. Confirm and connect your actual domain, or change the origin variable before launch.

## Advertising
Ad inventory placeholders are intentionally hidden at `[data-ad-slot]`. No ad scripts, publisher ID, analytics, or ads.txt authorization are set up yet.
After account approval, configure your own publisher ID/slot IDs, insert the network's official script (with applicable consent), unhide only valid placements, and publish the exact ads.txt entry provided by the network. Keep ads away from upload, download and other action buttons. Review and update the privacy policy and terms before enabling ads, analytics or collecting personal data.
 
## Notes
Image conversion uses browser Canvas; JPG to PDF builds a local multipage PDF. Results may be limited by browser memory. Target image compression reduces quality and/or dimensions. Calculator results are estimates, not professional advice.
