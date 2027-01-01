import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const siteFile = path.join(root, 'src', 'data', 'site.ts')

const content = fs.readFileSync(siteFile, 'utf8')
const matches = [...content.matchAll(/['"](\/[^'"]+\.(?:jpg|jpeg|png|webp|avif))['"]/gi)]
const paths = [...new Set(matches.map((m) => m[1]))]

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

if (missing > 0) {
  process.exitCode = 1
}