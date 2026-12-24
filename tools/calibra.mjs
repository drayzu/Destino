// The exposure (`gana`) of each backdrop and stretch, measured. node tools/calibra.mjs [n/of] [telones|tramos|todo] [share burnt]
import { abrir } from './cromo.mjs';
const [n, de] = (process.argv[2] ?? '1/1').split('/').map(Number), que = process.argv[3] ?? 'todo', meta = process.argv[4] ?? 0.004;
const TEL = { gas: [66, 60, 108, 498], mar: [90, 97, 734], sol: [120, 124, 126], agua: [131, 147, 150], tierra: [173, 180, 226, 238, 243], luna: [252, 256, 260], granja: [189, 193], interior: [282, 286, 290], marte: [302, 306, 309], venus: [318, 322, 325], mercurio: [344, 347, 351], espejo: [400, 406], jupiter: [415.6, 416.2], saturno: [422, 424, 428], lona: [437, 444, 464], semilla: [474, 480, 488], ajeno: [525, 530], mente: [579, 584, 589, 596], pompa: [710, 712], incendio: [716, 718, 721] };
const c = await abrir({ port: 9390 + n });
await c.ir('index.html?debug&cap=1600x900&n=262144', 300); await c.evaluar('viaje.listo()');
if (que !== 'tramos') for (const [i, [t, bs]] of Object.entries(TEL).entries()) if (i % de === n - 1) console.log(JSON.stringify(await c.evaluar(`viaje.calibraTelon('${t}', ${JSON.stringify(bs)}, ${meta})`)));
if (que !== 'telones') { const T = await c.evaluar('viaje.tramos()'), total = await c.evaluar('viaje.total');
  for (const [i, [id, d]] of T.entries()) if (i % de === n - 1) { const z = T[i + 1]?.[1] ?? total, bs = [0.35, 0.5, 0.65, 0.8, 0.95].map((k) => +(d + (z - d) * k).toFixed(2)); console.log(JSON.stringify(await c.evaluar(`viaje.calibra(${JSON.stringify(bs)}, ${meta})`))); } }
process.exit((await c.cerrar()) ? 1 : 0);
