// Falla si aparece un color escrito a mano fuera de src/estilos/tokens.css (regla de OT-01 / D-036).
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const raiz = new URL('../src/', import.meta.url).pathname
const permitido = 'estilos/tokens.css'
const patron = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g
const hallazgos = []

function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) recorrer(ruta)
    else if (/\.(css|tsx?)$/.test(nombre) && relative(raiz, ruta) !== permitido) {
      readFileSync(ruta, 'utf8').split('\n').forEach((linea, i) => {
        if (linea.match(patron)) hallazgos.push(`${relative(raiz, ruta)}:${i + 1}: ${linea.trim()}`)
      })
    }
  }
}

recorrer(raiz)
if (hallazgos.length) {
  console.error('Colores sueltos fuera de tokens.css:\n' + hallazgos.join('\n'))
  process.exit(1)
}
console.log('OK: todos los colores salen de tokens.css')
