# Destino (Horizontes) · rama `camara-nueva`

Se está rehaciendo la cámara de toda la obra, acto por acto. Antes de tocar nada, leer **CAMARA.md** (las reglas, la receta paso a paso, el guion de cada acto y lo que no se hace). CHASIS.md explica el motor y dónde está cada cosa.

- El servidor ya corre en http://localhost:5197/. No arrancar otro. Las herramientas necesitan `PUERTO=5197`.
- Un acto por sesión. El ejemplo a copiar es `chasis/actos/sistema/` (ruta en `camara.ts`).
- Antes de dar algo por terminado: `npx tsc --noEmit -p .`, `tools/guardias.mjs`, `tools/destellos.mjs`, `tools/direccion.mjs --imagen`, y mirar las hojas de cuadros.
- No correr prettier. No cambiar largos, textos ni orden. No hacer commits sin que Diego lo pida.
- Responder a Diego en español, en lenguaje simple.
