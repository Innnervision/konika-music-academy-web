import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const distDir = path.join(root, 'kma-dist')
const builtHtml = path.join(distDir, 'app.html')
const targetHtml = path.join(root, 'index.html')
const srcAssets = path.join(distDir, 'kma-app')
const dstAssets = path.join(root, 'kma-app')

if (!fs.existsSync(builtHtml)) {
  console.error('Missing kma-dist/app.html — run vite build first.')
  process.exit(1)
}

fs.copyFileSync(builtHtml, targetHtml)
if (fs.existsSync(dstAssets)) {
  fs.rmSync(dstAssets, { recursive: true, force: true })
}
if (fs.existsSync(srcAssets)) {
  fs.cpSync(srcAssets, dstAssets, { recursive: true })
}
const srcSkyboxes = path.join(root, 'public', 'skyboxes')
const dstSkyboxes = path.join(root, 'skyboxes')
if (fs.existsSync(srcSkyboxes)) {
  fs.rmSync(dstSkyboxes, { recursive: true, force: true })
  fs.cpSync(srcSkyboxes, dstSkyboxes, { recursive: true })
}
console.log('Synced kma-dist/app.html -> index.html, kma-app/, and skyboxes/ cleanly.')
