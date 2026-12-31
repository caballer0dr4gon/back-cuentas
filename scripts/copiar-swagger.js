import { copyFileSync } from 'node:fs'

for (const archivo of ['swagger-ui.css', 'swagger-ui-bundle.js']) {
  copyFileSync(
    new URL(import.meta.resolve(`swagger-ui-dist/${archivo}`)),
    new URL(`../public/docs/${archivo}`, import.meta.url),
  )
}
