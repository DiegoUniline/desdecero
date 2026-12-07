/** Calificación 1–5 con botones numerados de 32 px (D-052): se ve el número y se toca fácil; clic en el mismo nivel lo quita. */
export function Calificacion({ valor, nombre, alCambiar }: { valor: number | null; nombre: string; alCambiar: (n: number | null) => void }) {
  return (
    <span className="nivel" role="radiogroup" aria-label={`Qué tan bueno eres en ${nombre}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} de 5`}
          className={`nivel__punto${valor !== null && n <= valor ? ' nivel__punto--lleno' : ''}`}
          onClick={() => alCambiar(valor === n ? null : n)}
        >
          {n}
        </button>
      ))}
    </span>
  )
}
