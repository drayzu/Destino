# Destino (Horizontes)

El remake de Destino, hecho en la rama local `remake` (es solo historia: no subirla). Antes de tocar nada, leer **GUION-remake.md** (la idea, las reglas, los momentos) y la primera parte de **ESTADO.md**. Lo de toda la serie está en `../PLAN.md` y `../AVANCE.md`.

- Los demás documentos (BIBLIA, CAMARA, CHASIS, DIRECCION, ESCALETA, GIRO, GUION) son de la versión anterior (`c639387`). Sirven como historia, no como reglas.
- Servidor: `npx vite --port 5197 --strictPort` y http://localhost:5197/ (en Brave). Si ya corre, no arrancar otro.
- Antes de dar algo por terminado: `npx tsc --noEmit`, `tools/pruebas.mjs` (barrido, saltos, scroll, mano y, solo, ritmo), `tools/cortes.mjs` y `tools/envivo.mjs` (solo) en lo que se tocó y mirar hojas de cuadros (`tools/hoja.mjs`), también en celular (`CAP=390x844`).
- **Ni tubos, ni hilos gruesos que se retuercen, ni cadenas de puntos, ni cuerpos largos con anillos** (el porqué, en `../CLAUDE.md`). Revisar sobre todo los cambios entre formas.
- **No publicar sin el sí de Diego**: un push a `main` sale al aire al instante. Commits sin coautoría.
- No correr prettier. Responder a Diego en español, en lenguaje simple.
