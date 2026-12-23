// Makes the PDFs of the article pages from the built site (python -m mkdocs build), without a server.
// Only pages that changed since their last PDF get a new one. pdf-hashes.json remembers what each PDF was made from.
//
//   node generate-pdfs.js            make the PDFs of the pages that changed
//   node generate-pdfs.js --all      make all PDFs
//   node generate-pdfs.js --check    only list the PDFs that are missing or out of date
const { chromium } = require("playwright");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// The pages are opened as if they're online, so the links in the PDFs work. The files come from the site folder.
const baseUrl = "https://docs.trainingworkx.com";
const pagesAtOnce = 4;
const hashesFile = path.join(__dirname, "pdf-hashes.json");
const siteDir = path.join(__dirname, "site");

const docsPdfDir = path.join(__dirname, "docs", "assets", "pdfs");
const sitePdfDir = path.join(siteDir, "assets", "pdfs");

function getHtmlFiles(dir, fileList = [])
{
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries)
    {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory())
        {
            if (entry.name === "pdfs") continue;
            getHtmlFiles(fullPath, fileList);
        }
        else if (entry.isFile() && entry.name === "index.html")
        {
            fileList.push(fullPath);
        }
    }

    return fileList;
}

// Hidden pages don't get a PDF, see hooks/hidden_pages.py
function isHidden(htmlPath)
{
    return fs.readFileSync(htmlPath, "utf8").includes('<meta name="robots" content="noindex">');
}

function getRouteAndSlug(htmlPath)
{
    const relative = path.relative(siteDir, path.dirname(htmlPath));
    const normalized = relative.replace(/\\/g, "/");

    // Skip root homepage and the language homepages
    if (!normalized || normalized === "." || ["nl", "de", "fr"].includes(normalized))
        return null;

    const route = `/${normalized}/`;
    const slug = normalized.replace(/[\\\/]+/g, "-").toLowerCase();

    return { route, slug, htmlPath };
}

const pdfOptions = {
    format: "A4",
    printBackground: true,
    margin: {
        top: "12mm",
        right: "12mm",
        bottom: "12mm",
        left: "12mm"
    }
};

const fileHashes = new Map();

function hashFile(file)
{
    if (!fileHashes.has(file))
    {
        let data = fs.existsSync(file) ? fs.readFileSync(file) : "missing";
        // Git can give text files other line endings on another computer
        if (file.endsWith(".css")) data = data.toString().replace(/\r\n/g, "\n");
        fileHashes.set(file, crypto.createHash("sha256").update(data).digest("hex"));
    }
    return fileHashes.get(file);
}

// Everything that decides what the PDF of a page looks like: the article, its images and the stylesheets.
// The menu, header and footer aren't printed, so changes there don't count.
function getPageHash(htmlPath)
{
    const html = fs.readFileSync(htmlPath, "utf8").replace(/\r\n/g, "\n");
    const start = html.indexOf("<article");
    const end = html.lastIndexOf("</article>");
    const article = start >= 0 && end > start ? html.slice(start, end) : html;

    const hash = crypto.createHash("sha256");
    hash.update(JSON.stringify(pdfOptions));
    hash.update(article);

    const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
    const images = [...article.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map(match => match[1]);
    for (const url of [...stylesheets, ...images])
    {
        hash.update(url);
        if (/^(https?:|data:|\/\/)/.test(url)) continue;
        hash.update(hashFile(path.resolve(path.dirname(htmlPath), decodeURIComponent(url.split(/[?#]/)[0]))));
    }

    return hash.digest("hex");
}

function readHashes()
{
    return fs.existsSync(hashesFile) ? JSON.parse(fs.readFileSync(hashesFile, "utf8")) : {};
}

function writeHashes(hashes)
{
    const sorted = Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => a < b ? -1 : 1));
    fs.writeFileSync(hashesFile, JSON.stringify(sorted, null, 2) + "\n");
}

const contentTypes = {
    ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2"
};

// Answers a request for the docs site with the file from the site folder
async function serveFromSite(route)
{
    let file = path.join(siteDir, decodeURIComponent(new URL(route.request().url()).pathname));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });

    return route.fulfill({
        body: fs.readFileSync(file),
        contentType: contentTypes[path.extname(file).toLowerCase()] || "application/octet-stream"
    });
}

function drawProgress(current, total)
{
    const percent = Math.round((current / total) * 100);
    const barLength = 30;
    const filled = Math.round((percent / 100) * barLength);

    const bar = "█".repeat(filled) + "-".repeat(barLength - filled);
    process.stdout.write(`\r[${bar}] ${percent}%  (${current}/${total})`);
}

// OneDrive or the virus scanner can briefly lock a file (for example while syncing a PDF from an earlier run),
// which makes writing it fail with "UNKNOWN: unknown error, open". Try again a few times before giving up.
async function writeFileWithRetry(file, data, attempts = 5)
{
    for (let attempt = 1; ; attempt++)
    {
        try
        {
            fs.writeFileSync(file, data);
            return;
        }
        catch (error)
        {
            if (attempt >= attempts) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
}

async function makePdf(context, { route, slug })
{
    const page = await context.newPage();
    try
    {
        await page.emulateMedia({ media: "print" });
        await page.goto(baseUrl + route, { waitUntil: "load", timeout: 60000 });

        // Images further down the page may only load when you scroll to them, and the fonts can come in later
        await page.evaluate(async () =>
        {
            const images = [...document.querySelectorAll("article img")];
            images.forEach(image => image.loading = "eager");
            await Promise.all(images.map(image => image.decode().catch(() => { })));
            await document.fonts.ready;
        });
        await page.waitForTimeout(300);

        const pdfBuffer = await page.pdf(pdfOptions);
        await writeFileWithRetry(path.join(docsPdfDir, `${slug}.pdf`), pdfBuffer);
        await writeFileWithRetry(path.join(sitePdfDir, `${slug}.pdf`), pdfBuffer);
    }
    finally
    {
        await page.close();
    }
}

(async () =>
{
    const checkOnly = process.argv.includes("--check");
    const makeAll = process.argv.includes("--all");

    const pages = getHtmlFiles(siteDir)
        .filter(htmlPath => !isHidden(htmlPath))
        .map(getRouteAndSlug)
        .filter(Boolean);
    const hashes = readHashes();

    for (const page of pages)
    {
        page.hash = getPageHash(page.htmlPath);
        page.missing = !fs.existsSync(path.join(docsPdfDir, `${page.slug}.pdf`));
    }
    const outdated = pages.filter(page => makeAll || page.missing || hashes[page.slug] !== page.hash);

    if (outdated.length === 0)
    {
        console.log(`All ${pages.length} PDFs are up to date.`);
        return;
    }

    if (checkOnly)
    {
        console.log(`${outdated.length} of ${pages.length} PDFs are out of date:`);
        for (const page of outdated)
            console.log(`  ${page.route}${page.missing ? "  (no PDF yet, so its PDF button doesn't work)" : ""}`);
        return;
    }

    fs.mkdirSync(docsPdfDir, { recursive: true });
    fs.mkdirSync(sitePdfDir, { recursive: true });

    console.log(`Generating ${outdated.length} of ${pages.length} PDFs...`);

    const browser = await chromium.launch({
        channel: "msedge",
        headless: true
    });
    const failed = [];
    try
    {
        const context = await browser.newContext();
        await context.route(baseUrl + "/**", serveFromSite);

        const queue = [...outdated];
        let done = 0;
        drawProgress(done, outdated.length);

        await Promise.all(Array.from({ length: pagesAtOnce }, async () =>
        {
            for (let page = queue.shift(); page; page = queue.shift())
            {
                try
                {
                    await makePdf(context, page);
                    // Saved right away, so an interrupted run continues where it stopped
                    hashes[page.slug] = page.hash;
                    writeHashes(hashes);
                }
                catch (error)
                {
                    failed.push(`${page.route}: ${error.message}`);
                }
                drawProgress(++done, outdated.length);
            }
        }));
    }
    finally
    {
        await browser.close();
    }

    if (failed.length > 0) throw new Error("These PDFs failed:\n  " + failed.join("\n  "));
    console.log("\nPDF generation complete.");
})().catch(error =>
{
    console.error("\n" + error.message);
    process.exit(1);
});
