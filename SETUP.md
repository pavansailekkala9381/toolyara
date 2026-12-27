# Toolyara — Local development and GitHub

This ZIP includes the complete standalone web application source exported from the published site: 20 utilities, 24 HTML pages, the shared JavaScript and CSS, a favicon, SEO metadata and the Python page generator. The exported project has been rebranded to Toolyara. The standalone export omits the hosting-platform project ID and Git repository metadata/credentials.

## 1. Prerequisites

Install Python 3 and Git for Windows. VS Code is optional. No npm packages, database, API key, or backend setup is required.

## 2. Start locally on Windows

Extract the ZIP to a folder of your choice. Open the extracted Toolyara folder in VS Code (File > Open Folder), or open PowerShell in the folder containing build.py.

Run:

```powershell
py -3 -m http.server 8000 --directory dist
```

Alternatively, double-click start-local.bat (Python must already be installed). Open http://localhost:8000 in your browser. Press Ctrl+C in the terminal to stop the server. Do not open individual HTML pages via file://; the site uses root-relative paths.

If the py launcher is not installed but Python is on PATH, use:

```powershell
python -m http.server 8000 --directory dist
```

## 3. Make changes and regenerate HTML

- build.py: tool metadata, page templates, site branding, FAQ, canonical URLs, sitemap, robots.txt.
- dist/app.js: all functional tools, search/filter behavior and file processing.
- dist/style.css: responsive design and styling.
- dist/favicon.png: browser tab icon.
- dist/<tool-slug>/index.html: generated tool pages.

For changes to page content or SEO, edit build.py and run the generator from the project root:

```powershell
py -3 -X utf8 build.py
```

The UTF-8 option ensures the generator can write non-ASCII text on Windows. The prebuilt dist/ files work immediately; regeneration is only needed after changing the generator.

If you decide on a new brand, replace the hardcoded Toolyara references (including header and footer markup in build.py, examples and output filenames in dist/app.js, and documentation) before rebuilding.

## 4. Push to GitHub

Create a new empty repository on GitHub. Do not initialize the GitHub repository with a README, license or .gitignore if you want a straightforward initial push.

Run these commands inside the extracted Toolyara folder:

```powershell
git init
git add .
git commit -m "Initial commit: online utility website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Replace YOUR_USERNAME and YOUR_REPOSITORY with your actual GitHub details. Authenticate using GitHub's supported sign-in flow if prompted. If Git has no configured author, first set your own name and email with git config.

## 5. Deploy from GitHub (Netlify)

Import the new GitHub repository into your Netlify account. Set the publish directory to dist, and leave the build command blank (the generated pages are already in the repository). The included netlify.toml specifies the publish directory.

Before launching under a custom domain, update the origin variable at the top of build.py to your actual HTTPS domain and run the generator. This updates canonical URLs, the sitemap, Open Graph URLs and robots.txt. Commit and push again. The export uses https://toolyara.netlify.app as the proposed production domain for SEO. It is not confirmation that the domain is registered or connected. If you use a different domain, update the origin and regenerate before submitting the sitemap.

## 6. Monetization and quality checks

Follow README.md for Search Console and advertising configuration. AdSense scripts and publisher IDs are not included. Ad placeholders are hidden until valid placements are configured. Review privacy and terms information before enabling tracking or advertising. Traffic, search ranking, and ad approval are not guaranteed.

Test each tool with representative and edge-case inputs on your own laptop before public launch. The original website's calculator and text functionality were browser-tested, while end-to-end image upload testing was blocked by browser permissions.
