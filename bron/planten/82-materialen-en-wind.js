/* roodbruine schors van een pilea: vezels en scheurtjes in de lengte, hier en daar een losse schilfer */
function schorsTex() {
  const W = 512, H = 1024, [kc, k] = doek(W), [bc, b] = doek(W); kc.height = bc.height = H; const r = dobbel(818), x0 = W * .06, w = W * .93; k.fillStyle = '#634639'; k.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  const rond = f => { for (const dx of [-w, 0, w]) for (const dy of [-H, 0, H]) { for (const c of [k, b]) { c.save(); c.translate(dx, dy); } f(); for (const c of [k, b]) c.restore(); } };
  const streep = (x, y, l, d, kl, al, gr, ag) => { const s1 = (r() - .5) * 9, s2 = (r() - .5) * 9; rond(() => { for (const [c, q, a] of [[k, kl, al], [b, gr, ag]]) { c.globalAlpha = a; c.strokeStyle = q; c.lineWidth = d; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + s1, y + l * .3, x + s2, y + l * .7, x + s1 * .5, y + l); c.stroke(); } }); };
  const px = () => x0 + r() * w, kl = ['#46302a', '#775747', '#8f6f5c', '#54392f', '#a08470', '#68453a'];
  for (let i = 0; i < 60; i++) streep(px(), r() * H, 120 + r() * 260, 14 + r() * 26, kl[Math.floor(r() * 6)], .22, r() < .5 ? '#6a6a6a' : '#989898', .25);
  for (let i = 0; i < 620; i++) { const q = r(); streep(px(), r() * H, 26 + r() * 150, .8 + r() * 3, kl[Math.floor(q * 6)], .3 + r() * .4, q < .5 ? '#585858' : '#b0b0b0', .4); }
  /* schilfers: lichter plaatje met een donkere rand eronder */
  for (let i = 0; i < 46; i++) { const x = px(), y = r() * H, a = 9 + r() * 17, h = 12 + r() * 40, z = Array.from({ length: 9 }, () => .65 + r() * .6), vorm = (c, d) => { c.beginPath(); z.forEach((q, j) => { const g = j / 9 * 6.283; c[j ? 'lineTo' : 'moveTo'](x + Math.cos(g) * a * q, y + d + Math.sin(g) * h * q); }); c.closePath(); c.fill(); }; const t = .25 + r() * .3, lk = r() < .5 ? '#b08a6e' : '#8f6450'; rond(() => { k.globalAlpha = .5; k.fillStyle = '#24140e'; vorm(k, 3.5); b.globalAlpha = .7; b.fillStyle = '#303030'; vorm(b, 3.5); k.globalAlpha = t; k.fillStyle = lk; vorm(k, 0); b.globalAlpha = .75; b.fillStyle = '#c4c4c4'; vorm(b, 0); }); }
  for (let i = 0; i < 95; i++) { const x = px(), y = r() * H, l = 24 + r() * 110; streep(x + 2, y, l, 1.6, '#b98f72', .4, '#d0d0d0', .5); streep(x, y, l, 1.4 + r() * 2.6, '#1d100b', .8, '#101010', .9); }
  /* dwarsrimpels van oude knopen */
  for (let i = 0; i < 15; i++) { const y = r() * H, a = r() * 6.28, o = .5 + r() * .4; rond(() => { for (const [c, q] of [[k, '#2a1811'], [b, '#2c2c2c']]) { c.globalAlpha = o * .55; c.strokeStyle = q; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= 24; x++) c[x ? 'lineTo' : 'moveTo'](x0 + x / 24 * w, y + Math.sin(x / 24 * 6.283 + a) * 5 + Math.sin(x / 24 * 25.13 + a * 3) * 2.5); c.stroke(); } }); }
  k.globalAlpha = b.globalAlpha = 1; k.fillStyle = '#fff'; k.fillRect(0, 0, W * .035, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W * .035, H);
  const uit = [tex(kc, true), tex(bc)]; for (const t of uit) t.wrapT = T3.RepeatWrapping; return { map: uit[0], bumpMap: uit[1], bumpScale: 1.6 };
}
/* ---------- materialen ---------- */
let M;
/* wind: elk punt beweegt mee met zijn gewicht; bladeren wiebelen ook om hun eigen steel */
const windCode = `
attribute vec3 aW; uniform vec3 uZ; uniform vec3 uZ2; uniform float uF; uniform float uT; attribute vec3 aOud; uniform float uM;`, windDoe = `#include <begin_vertex>
transformed += aOud * uM;
float gw = aW.x; vec3 zz = mix(uZ, uZ2, clamp(gw, 0., 1.)) * (1. + .12 * sin(position.x * .11 + position.z * .16 + uT * 1.3)); transformed += vec3(zz.x, zz.y - dot(zz.xz, zz.xz) * gw * .012, zz.z) * gw;
transformed += objectNormal * aW.y * uF * (sin(uT * (5.2 + fract(aW.z) * 2.4) + aW.z * 6.3) + .4 * sin(uT * 9.1 + aW.z * 3.));`;
function metWind(naam, w) { const m = materialen()[naam]; if (!w) return m; if (w.mats[naam]) return w.mats[naam]; const k = w.mats[naam] = m.clone(), basis = m.onBeforeCompile;
  k.onBeforeCompile = s => { if (naam !== 'stengel') basis(s); Object.assign(s.uniforms, w.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + windCode).replace('#include <begin_vertex>', windDoe); }; k.customProgramCacheKey = () => 'wind-' + naam; return k; }
const nieuweWind = () => ({ mats: {}, u: { uZ: { value: V(0, 0, 0) }, uZ2: { value: V(0, 0, 0) }, uF: { value: 0 }, uT: { value: 0 }, uM: { value: 0 } } });
function materialen() {
  if (M) return M;
  const blad = (t, ruw, kl = [.56, .66, .56], onder = ['.17,.27,.10', .55], dik = .08) => { const m = new T3[STIJL.fijn ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ ...t, ...(STIJL.fijn ? { clearcoat: .45, clearcoatRoughness: .32 } : {}), vertexColors: true, side: T3.DoubleSide, alphaTest: .45, alphaToCoverage: true, color: new T3.Color(...kl), roughness: ruw, bumpScale: STIJL.fijn ? 1.8 : 1, envMapIntensity: STIJL.fijn ? .5 : .35 });
    /* onderkant van een blad is lichter en doffer; een beetje licht schijnt door het blad heen */
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLaag; varying float vLaag;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLaag = aLaag; transformed -= objectNormal * aLaag * ' + dik.toFixed(3) + ';'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLaag;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vLaag > .1 && vLaag < .9) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.42,.13) * min(vColor.rgb, vec3(1.6)), .6);\nif(!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(' + onder[0] + ') * min(vColor.rgb * vColor.rgb, vec3(3.2)), ' + onder[1] + ');').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.10,.12,.03);' + (STIJL.licht ? '\nvec3 zonAchter = normalize((viewMatrix * vec4(.35, .6, -1., 0.)).xyz); float door = clamp(dot(-normal, zonAchter), 0., 1.); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.55, 1.7, .35) * pow(door, 1.15) * 1.15;' : '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(!gl_FrontFacing) roughnessFactor = .8;'); }; m.customProgramCacheKey = () => 'blad' + onder + dik; return m; };
  const potMat = (k, ruw, t) => new T3.MeshStandardMaterial({ color: k, roughness: ruw, map: t || null, envMapIntensity: .7 });
  M = { stengel: new T3.MeshStandardMaterial({ ...schorsTex(), vertexColors: true, side: T3.DoubleSide, roughness: .55, envMapIntensity: .6 }), wortel: new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: .92, envMapIntensity: .45 }),
    /* bladeren pas tekenen als een soort voor het eerst in beeld komt */
    pothos: () => blad(pothosTex(), .4, [.74, .77, .7], undefined, .035), pilea: () => blad(pileaTex(), .44, [.66, .72, .6], undefined, .08), monstera: () => blad(monsTex(), .46, [.52, .62, .54], undefined, .05),
    calathea: () => blad(calaTex(), .82, [.72, .76, .68], ['.20,.055,.10', .82], .03), zamio: () => STIJL.zamio ? blad(zamTex(), .27, [.62, .7, .62], ['.20,.31,.14', .5], .13) : blad(zamioTex(), .3, [.5, .6, .5], undefined, .13), alocasia: () => STIJL.polly ? blad(polTex(), .32, [.9, .93, .92], ['.15,.05,.065', .85], .07) : blad(aloTex(), .3, [.8, .86, .82], ['.17,.05,.09', .8], .05), retic: () => blad(retTex(), .34, [.66, .72, .6], undefined, .045), coleus: () => blad(colTex(), .68, [.82, .82, .84], ['.36,.20,.20', .5], .03), hoya: () => blad(hoyTex(), .27, [.86, .87, .8], ['.30,.44,.22', .5], .16), calli: () => blad(calTex(), .6, [.8, .84, .76], ['.36,.50,.20', .55], .15),
    loco: () => blad(locoTex(), .2, [.78, .84, .82], ['.16,.075,.10', .82], .05), spat: () => blad(spatTex(), .31, [.64, .66, .62], ['.22,.35,.15', .5], .03), zenzi: () => blad(zenTex(), .24, [.6, .64, .6], ['.27,.42,.16', .55], .06), trad: () => blad(trTex(), .42, [.9, .88, .9], ['.42,.05,.30', .86], .05),
    potten: ['#e9a9ab', '#efd07c', '#a3c79b', '#efa877', '#9fc3d9', '#c5aedb'].map(k => potMat(k, .85)),
    aarde: new T3.MeshStandardMaterial({ color: '#4a382b', roughness: 1, envMapIntensity: .3 }) };
  for (const k in M) if (typeof M[k] === 'function') { const maak = M[k]; delete M[k]; Object.defineProperty(M, k, { configurable: true, get() { const m = maak(); Object.defineProperty(M, k, { value: m }); return m; } }); }
  return M;
}
