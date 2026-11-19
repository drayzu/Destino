import * as THREE from 'three';

export const solNave = new THREE.Vector3(-0.32, 0.80, -0.50).normalize();
// All metal surfaces and the shadows cast by the habitats use this direction.
export const LUZ_NAVE = /* glsl */ `
  uniform vec3 uSolMundo;
  vec3 luzNave() { return normalize(mat3(viewMatrix) * uSolMundo); }
`;

/** One periodic maintenance drawing for the three rotating habitats. RGB holds
 * surface reflectance and alpha the independent light from occupied windows. */
export function acabadoHabitat(): THREE.DataTexture {
  const ancho = 4096, alto = 512;
  function lienzo() {
    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    return canvas.getContext('2d')!;
  }
  const piel = lienzo(), luz = lienzo();
  let estado = 15619;
  const azar = () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
  function rect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  rect(piel, 0, 0, ancho, alto, '#464b4c');
  for (let s = 0; s < 16; s++) {
    const x = s * 256;
    // The ceramic blankets overlap like shingles. Their joints break at
    // different stations on the fore and aft shoulders.
    for (const [inicio, fin] of [[23, 201], [283, 488]]) {
      const corte = inicio + 48 + Math.floor(azar() * 65);
      for (const [y, h] of [[inicio, corte - inicio], [corte, fin - corte]]) {
        const division = 65 + Math.floor(azar() * 102);
        for (const [dx, w] of [[0, division], [division, 256 - division]]) {
          const v = 133 + Math.round(azar() * 37);
          rect(piel, x + dx + 1, y + 1, w - 2, h - 2, `rgb(${v + 7},${v + 6},${v + 1})`);
          rect(piel, x + dx + 2, y + 2, w - 5, 1.3, '#d3cec1');
          rect(piel, x + dx + 2, y + h - 4, w - 5, 1.5, '#797d79');
          for (const pos of [5, w - 6]) {
            rect(piel, x + dx + pos, y + 5, 2, 3, '#515658');
            rect(piel, x + dx + pos, y + h - 8, 2, 3, '#515658');
          }
        }
      }
    }
    // A glazed gallery broken by expansion joints. Each group shares a light
    // level, while a handful of individual windows are dark.
    rect(piel, x, 212, 256, 58, '#242e33');
    for (let sector = 0; sector < 4; sector++) {
      const ocupacion = 0.08 + 0.92 * azar() ** 2;
      for (let j = 0; j < 6; j++) {
        for (const y of [222, 241]) {
          const nivel = azar() < 0.21 ? 0 : ocupacion * (0.65 + 0.35 * azar());
          const wx = x + sector * 64 + 5 + j * 9;
          rect(piel, wx, y, 6, 8, '#405059');
          rect(luz, wx, y, 6, 8, `rgba(255,255,255,${nivel})`);
        }
      }
    }
    // Flush maintenance doors, a heat exchanger and a stencilled bay number.
    if (s % 4 === 0 || s % 4 === 3) {
      const puerta = x + 32 + Math.floor(azar() * 48);
      rect(piel, puerta, 315, 58, 87, '#646a69');
      rect(piel, puerta + 2, 317, 54, 83, '#989a93');
      rect(piel, puerta + 44, 354, 4, 11, '#474c4b');
      rect(piel, puerta + 7, 331, 14, 3, '#72634e');
    }
    if (s % 3 !== 1) {
      rect(piel, x + 156, 54, 66, 43, '#555f60');
      for (let j = 0; j < 7; j++) rect(piel, x + 159, 57 + j * 5, 60, 2, '#929790');
    }
    piel.save();
    piel.translate(x + 195, 447);
    piel.rotate(-Math.PI / 2);
    piel.fillStyle = '#525b5b';
    piel.font = 'bold 21px monospace';
    piel.fillText(String(s + 1).padStart(2, '0'), 0, 0);
    rect(piel, 0, 5, 24, 3, '#a67648');
    piel.restore();
    // Narrow exposed metal retainers along the edges of the insulation.
    for (const y of [14, 205, 275, 496]) {
      rect(piel, x, y, 256, 3, '#9ca7a4');
      rect(piel, x, y + 3, 256, 2, '#394144');
    }
  }
  const pixels = piel.getImageData(0, 0, ancho, alto).data;
  const emision = luz.getImageData(0, 0, ancho, alto).data;
  for (let i = 0; i < pixels.length; i += 4) {
    const grano = Math.round(6 * (azar() - 0.5));
    pixels[i] += grano;
    pixels[i + 1] += grano;
    pixels[i + 2] += grano;
    pixels[i + 3] = emision[i + 3];
  }
  const mapa = new THREE.DataTexture(new Uint8Array(pixels.buffer), ancho, alto);
  mapa.wrapS = THREE.RepeatWrapping;
  mapa.magFilter = THREE.LinearFilter;
  mapa.minFilter = THREE.LinearMipmapLinearFilter;
  mapa.generateMipmaps = true;
  mapa.anisotropy = 4;
  mapa.needsUpdate = true;
  return mapa;
}
