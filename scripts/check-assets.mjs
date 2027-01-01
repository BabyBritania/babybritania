import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const siteFile = path.join(root, 'src', 'data', 'site.ts')
const allowMissing = process.argv.includes('--allow-missing')

const content = fs.readFileSync(siteFile, 'utf8')
const showClips = /\bshowClips\s*:\s*true\b/.test(content)

const matches = [...content.matchAll(/['"](\/[^'"]+\.(?:jpg|jpeg|png|webp|avif))['"]/gi)]
let paths = [...new Set(matches.map((m) => m[1]))]

if (!showClips) {
  paths = paths.filter((p) => !/^\/clip-\d+\./i.test(p))
}

let missing = 0
for (const assetPath of paths) {
  const fullPath = path.join(publicDir, assetPath.slice(1))
  if (!fs.existsSync(fullPath)) {
    console.warn(`[missing] public${assetPath}`)
    missing += 1
  } else {
    console.log(`[ok]      public${assetPath}`)
  }
}

console.log(`Checked ${paths.length} assets · ${missing} missing`)

if (missing > 0 && !allowMissing) {
  process.exitCode = 1
}