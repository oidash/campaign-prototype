// Makes the site from the one-file build: the prototype at the first address and the same prototype open on the plans at /pricing/.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const page = readFileSync("dist/index.html", "utf8")
const make = (home, title) =>
  page
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>\n    <meta name="site-home" content="${home}" />\n    <meta name="robots" content="noindex" />`)
    .replace(/\s*<meta name="claude:search"[^>]*>/, "")

mkdirSync("docs/pricing", { recursive: true })
writeFileSync("docs/index.html", make("./", "New campaign, Email Marketing"))
writeFileSync("docs/pricing/index.html", make("../", "Pricing, Email Marketing"))
writeFileSync("docs/.nojekyll", "")
