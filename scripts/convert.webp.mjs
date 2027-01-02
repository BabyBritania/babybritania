import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = process.cwd()
const PUBLIC_DIR = path.join(ROOT, 'public')
const DATA_FILE = path.join(ROOT, 'src', 'data', 'site.ts')
const EXT_RE = /\.(jpe?g|png)$/i
const QUALITY = 82

async function loadSharp() {
  try {
    const mod = await import('sharp')
    return mod.default
  } catch {
    console.error(
      'Module "sharp" introuvable. Installe-le en dev : npm i -D sharp',
    )
    process.exit(1)
  }
}

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full)))
    } else if (entry.isFile() && EXT_RE.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

async function main() {
  const sharp = await loadSharp()
  const files = await walkFiles(PUBLIC_DIR)

  if (files.length === 0) {
    console.log('Aucune image .jpg/.jpeg/.png trouvée dans public/.')
    return
  }

  let totalBefore = 0
  let totalAfter = 0

  for (const srcPath of files) {
    const outPath = srcPath.replace(EXT_RE, '.webp')
    const beforeStat = await fs.stat(srcPath)
    totalBefore += beforeStat.size

    await sharp(srcPath).webp({ quality: QUALITY }).toFile(outPath)

    const afterStat = await fs.stat(outPath)
    totalAfter += afterStat.size

    const relIn = path.relative(ROOT, srcPath)
    const relOut = path.relative(ROOT, outPath)
    console.log(
      `${relIn} -> ${relOut} (${Math.round(afterStat.size / 1024)} Ko)`,
    )
  }

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    const updated = raw.replace(
      /\.(jpe?g|png)(?=["'`])/gi,
      '.webp',
    )
    if (updated !== raw) {
      await fs.writeFile(DATA_FILE, updated, 'utf8')
      console.log('Mis à jour : src/data/site.ts')
    }
  } catch {
    console.log('src/data/site.ts non modifié (absent ou chemin différent).')
  }

  const savedPct =
    totalBefore > 0 ? Math.round((1 - totalAfter / totalBefore) * 100) : 0
  console.log(
    `Terminé : ${files.length} fichier(s), gain ~${savedPct}% (${Math.round(totalBefore / 1024)} Ko -> ${Math.round(totalAfter / 1024)} Ko).`,
  )
}

main()