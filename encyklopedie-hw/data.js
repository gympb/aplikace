/* Encyklopedie HW – data: výkresy (SCENES), heslář (HESLA), systematika (KATEGORIE), prohlídky (TOURS) a stavebnice (BUILD_OPT).
   Samostatný soubor dat – výjimka z PRAVIDLA.md bod 7 schválená správcem 3. 12. 2026. Data jsou v hotové podobě, aplikace z nich jen odvozuje rejstříky. */
"use strict";
const LEVELS = [
  { n: 'Pracoviště', m: '1 m' },
  { n: 'Skříň', m: '10 cm' },
  { n: 'Deska a karty', m: '1 cm' },
  { n: 'Uvnitř součástky', m: '1 mm' },
  { n: 'Mikrosvět', m: 'µm–nm' }
];

const fan = (f, cu, cv, r) => ({ f, t: 'fan', cu, cv, r });

const rc = (f, u, v, w, h, c) => ({ f, t: 'rect', u, v, w, h, c });

const ci = (f, cu, cv, r, c) => ({ f, t: 'circ', cu, cv, r, c });

const ln = (f, pts, c) => ({ f, t: 'line', pts, c });

const lines = (f, u, v, w, h, n, dir, c) => ({ f, t: 'lines', u, v, w, h, n, dir, c });

const grid = (f, u, v, w, h, nu, nv, c) => ({ f, t: 'grid', u, v, w, h, nu, nv, c });
const BX = (p, s, t, dc, e) => ({ p, s, t, dc, e });
const CY = (cx, cy, z, r, h, t, dc, e) => ({ p: [cx - r, cy - r, z], s: [2 * r, 2 * r, h], t, dc, e, cy: true });
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const scr = (f, cu, cv, r) => ({ f, t: 'screw', cu, cv, r });
const chip = (f, u, v, w, h, pins, side) => ({ f, t: 'chip', u, v, w, h, pins, side });
const tr = (f, u, v, w, h, n, seed) => ({ f, t: 'traces', u, v, w, h, n, seed });
const slots = (f, u, v, w, h, n, dir) => ({ f, t: 'slots', u, v, w, h, n, dir });
const caps = (f, pts, r) => ({ f, t: 'caps', pts, r });
const lab = (f, u, v, w, h) => ({ f, t: 'label', u, v, w, h });
/* otvor se stěnami, port (usba, usbc, rj45, hdmi, dp, jack, sma, sata, btn), kolíky/otvory konektoru, slot pro kartu, pole kontaktů */
const hole = (f, u, v, w, h, d) => ({ f, t: 'hole', u, v, w, h, d });
const port = (f, u, v, k, c) => ({ f, t: 'port', u, v, k, c });
const pins = (f, u, v, nu, nv, p, k, skip, c) => ({ f, t: 'pins', u, v, nu, nv, p, k, skip, c });
const slot = (f, u, v, L, W, dir, key, c, gw) => ({ f, t: 'slot', u, v, L, W, dir, key, c, gw });
const dots = (f, u, v, w, h, nu, nv, c, k) => ({ f, t: 'dots', u, v, w, h, nu, nv, c, k });

/* Zaoblení hran: jen plastové a lisované kryty (poloměr v px). */
const ROUND = { monitor: 4, mys: 14, klavesnice: 3, 'predni-panel': 3, ventilatory: 6, ups: 4, reproduktory: 4, gpu: 3, 'gpu-chladic': 3, hdd: 2.5, 'hdd-pouzdro': 2.5, 'ram-chladic': 1.5 };

const RGB_SVG = `<svg viewBox="0 0 640 230" class="schema" role="img" aria-label="Pixely na obrazovce: každý pixel má tři subpixely – červený, zelený a modrý. Vpravo skládání barev: červená a zelená dají žlutou, zelená a modrá azurovou, červená a modrá purpurovou, všechny tři bílou.">
<rect x="10" y="10" width="236" height="194" rx="8" style="fill:#111;stroke:none"/><g>${[0,1,2,3].map(r => [0,1,2,3,4].map(c => `<g transform="translate(${20 + c * 44} ${20 + r * 46})"><rect width="12" height="38" rx="2" style="fill:#E5322D;stroke:none"/><rect x="13" width="12" height="38" rx="2" style="fill:#2FB24C;stroke:none"/><rect x="26" width="12" height="38" rx="2" style="fill:#2F6FE0;stroke:none"/></g>`).join('')).join('')}</g>
<text x="120" y="216" class="s">obrazovka zblízka: pixely a subpixely R, G, B</text>
<rect x="360" y="6" width="230" height="200" rx="10" style="fill:#000;stroke:none"/><g style="isolation:isolate"><circle cx="440" cy="80" r="56" style="fill:#FF0000;mix-blend-mode:screen"/><circle cx="510" cy="80" r="56" style="fill:#00FF00;mix-blend-mode:screen"/><circle cx="475" cy="138" r="56" style="fill:#0000FF;mix-blend-mode:screen"/></g>
<text x="475" y="226" class="s">skládání světla: R + G + B = bílá</text></svg>`;
const LCDOLED_SVG = `<svg viewBox="0 0 640 250" class="schema" role="img" aria-label="Srovnání vrstev: LCD má vzadu LED podsvícení, které svítí stále, před ním polarizátor, tekuté krystaly, barevné filtry a druhý polarizátor. OLED má jen vrstvu svítících diod, každý subpixel svítí sám.">
<text x="160" y="22">LCD (s LED podsvícením)</text><text x="480" y="22">OLED</text>
<g class="sch-b">
<rect x="40" y="200" width="240" height="26" rx="4" class="nb"/><text x="160" y="218" class="s">LED podsvícení – svítí pořád</text>
<rect x="40" y="166" width="240" height="24" rx="4"/><text x="160" y="183" class="s">polarizátor</text>
<rect x="40" y="132" width="240" height="24" rx="4" class="sb"/><text x="160" y="149" class="s">tekuté krystaly – propustí, nebo zastíní</text>
<rect x="40" y="98" width="240" height="24" rx="4"/><text x="160" y="115" class="s">barevné filtry R G B</text>
<rect x="40" y="64" width="240" height="24" rx="4"/><text x="160" y="81" class="s">polarizátor a sklo</text>
<rect x="360" y="132" width="240" height="40" rx="4" class="nb"/><text x="480" y="150" class="s">organické diody</text><text x="480" y="165" class="s">každý subpixel svítí sám</text>
<rect x="360" y="98" width="240" height="24" rx="4"/><text x="480" y="115" class="s">ochranné sklo</text></g>
<text x="160" y="48" class="s">černá = světlo zastíněné (trochu prosvítá)</text><text x="480" y="84" class="s">černá = dioda nesvítí vůbec</text></svg>`;
const CMYK_SVG = `<svg viewBox="0 0 640 230" class="schema" role="img" aria-label="Skládání barev CMYK: azurová, purpurová a žlutá se na bílém papíře překrývají; kde se překrývají dvě, vznikne modrá, červená nebo zelená, uprostřed tmavá barva. Vedle černá K.">
<rect x="40" y="6" width="290" height="200" rx="10" style="fill:#fff;stroke:#ccc"/>
<g style="isolation:isolate"><circle cx="150" cy="80" r="56" style="fill:#00AEEF;mix-blend-mode:multiply;stroke:none"/><circle cx="220" cy="80" r="56" style="fill:#EC008C;mix-blend-mode:multiply;stroke:none"/><circle cx="185" cy="138" r="56" style="fill:#FFF200;mix-blend-mode:multiply;stroke:none"/></g>
<text x="185" y="226" class="s">C + M + Y na papíře (barvy se odečítají)</text>
<rect x="390" y="40" width="60" height="60" rx="6" style="fill:#00AEEF;stroke:none"/><text x="420" y="118" class="s">C azurová</text>
<rect x="470" y="40" width="60" height="60" rx="6" style="fill:#EC008C;stroke:none"/><text x="500" y="118" class="s">M purpurová</text>
<rect x="390" y="130" width="60" height="60" rx="6" style="fill:#FFF200;stroke:none"/><text x="420" y="208" class="s">Y žlutá</text>
<rect x="470" y="130" width="60" height="60" rx="6" style="fill:#111;stroke:none"/><text x="500" y="208" class="s">K černá</text></svg>`;
const STL_SVG = `<svg viewBox="0 0 640 230" class="schema" role="img" aria-label="Formát STL: hladký kruhový tvar modelu se v souboru STL nahradí trojúhelníky. Málo trojúhelníků dá hranatý tvar a malý soubor, hodně trojúhelníků hladší tvar a větší soubor.">
<circle cx="110" cy="100" r="70" style="fill:#CFE3F5;stroke:var(--ink);stroke-width:1.5"/><text x="110" y="205">3D model</text><text x="110" y="222" class="s">hladký tvar v programu</text>
<path d="M195 100 L232 100" class="arr"/><path d="M226 94 L234 100 L226 106" class="arr"/>
<polygon points="320.0,30.0 361.1,43.4 386.6,78.4 386.6,121.6 361.1,156.6 320.0,170.0 278.9,156.6 253.4,121.6 253.4,78.4 278.9,43.4" style="fill:#CFE3F5;stroke:var(--ink);stroke-width:1.5"/><path d="M320 100L320.0 30.0M320 100L361.1 43.4M320 100L386.6 78.4M320 100L386.6 121.6M320 100L361.1 156.6M320 100L320.0 170.0M320 100L278.9 156.6M320 100L253.4 121.6M320 100L253.4 78.4M320 100L278.9 43.4" style="stroke:#3A6EA5;stroke-width:1;fill:none"/><text x="320" y="205">STL – málo trojúhelníků</text><text x="320" y="222" class="s">hranatý, malý soubor</text>
<polygon points="530.0,30.0 542.2,31.1 553.9,34.2 565.0,39.4 575.0,46.4 583.6,55.0 590.6,65.0 595.8,76.1 598.9,87.8 600.0,100.0 598.9,112.2 595.8,123.9 590.6,135.0 583.6,145.0 575.0,153.6 565.0,160.6 553.9,165.8 542.2,168.9 530.0,170.0 517.8,168.9 506.1,165.8 495.0,160.6 485.0,153.6 476.4,145.0 469.4,135.0 464.2,123.9 461.1,112.2 460.0,100.0 461.1,87.8 464.2,76.1 469.4,65.0 476.4,55.0 485.0,46.4 495.0,39.4 506.1,34.2 517.8,31.1" style="fill:#CFE3F5;stroke:var(--ink);stroke-width:1.5"/><path d="M530 100L530.0 30.0M530 100L542.2 31.1M530 100L553.9 34.2M530 100L565.0 39.4M530 100L575.0 46.4M530 100L583.6 55.0M530 100L590.6 65.0M530 100L595.8 76.1M530 100L598.9 87.8M530 100L600.0 100.0M530 100L598.9 112.2M530 100L595.8 123.9M530 100L590.6 135.0M530 100L583.6 145.0M530 100L575.0 153.6M530 100L565.0 160.6M530 100L553.9 165.8M530 100L542.2 168.9M530 100L530.0 170.0M530 100L517.8 168.9M530 100L506.1 165.8M530 100L495.0 160.6M530 100L485.0 153.6M530 100L476.4 145.0M530 100L469.4 135.0M530 100L464.2 123.9M530 100L461.1 112.2M530 100L460.0 100.0M530 100L461.1 87.8M530 100L464.2 76.1M530 100L469.4 65.0M530 100L476.4 55.0M530 100L485.0 46.4M530 100L495.0 39.4M530 100L506.1 34.2M530 100L517.8 31.1" style="stroke:#3A6EA5;stroke-width:1;fill:none"/><text x="530" y="205">STL – hodně trojúhelníků</text><text x="530" y="222" class="s">hladší, větší soubor</text></svg>`;
const MYS_SVG = `<svg viewBox="0 70 640 225" class="schema" role="img" aria-label="Schéma optické myši: zdroj světla svítí šikmo na podložku, čočka promítá kousek povrchu na snímač, procesor v myši porovnává po sobě jdoucí snímky a posun posílá počítači.">
<defs><marker id="ma" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="sch-ar"/></marker></defs>
<path d="M30 262 H430" style="stroke:var(--ink);stroke-width:2;fill:none"/><text x="60" y="284" class="s" style="text-anchor:start">podložka (stůl)</text>
<path d="M50 250 C50 150 120 92 240 92 C360 92 420 150 420 250 Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>
<path d="M50 250 H420" style="stroke:var(--ink3);stroke-width:1.5;stroke-dasharray:4 3;fill:none"/>
<circle cx="150" cy="200" r="10" style="fill:#E5322D;stroke:var(--ink);stroke-width:1.5"/><text x="70" y="236" class="s" style="text-anchor:start">1 LED / laser</text>
<path d="M158 207 L238 258" style="stroke:#E5322D;stroke-width:3;fill:none"/>
<path d="M238 258 L246 222" style="stroke:#E5322D;stroke-width:2;stroke-dasharray:4 3;fill:none"/>
<ellipse cx="248" cy="214" rx="22" ry="6" style="fill:#CFE3F5;stroke:var(--ink);stroke-width:1.5"/><text x="280" y="232" class="s" style="text-anchor:start">2 čočka</text>
<path d="M248 208 L248 182" style="stroke:#E5322D;stroke-width:2;stroke-dasharray:4 3;fill:none"/>
<rect x="218" y="160" width="60" height="22" rx="3" style="fill:#3A3D42;stroke:var(--ink)"/><text x="248" y="175" style="fill:#fff;font-size:12px">snímač</text><text x="248" y="150" class="s">3 kamera: tisíce snímků/s</text>
<rect x="300" y="160" width="74" height="22" rx="3" style="fill:#3A3D42;stroke:var(--ink)"/><text x="337" y="175" style="fill:#fff;font-size:12px">procesor</text>
<path d="M278 171 L298 171" class="arr" marker-end="url(#ma)"/>
<text x="337" y="200" class="s">4 porovná snímky</text>
<path d="M374 171 C410 171 420 120 452 112" class="arr" marker-end="url(#ma)"/><text x="458" y="108" class="s" style="text-anchor:start">5 USB / rádio → počítač</text>
<text x="240" y="122" class="s">řez myší</text>
<text x="540" y="150" style="font-size:13px">jak myš pozná pohyb</text>
<rect x="470" y="162" width="60" height="60" rx="4" style="fill:#E9E3D6;stroke:var(--ink);stroke-width:1.5"/><clipPath id="mc470"><rect x="470" y="162" width="60" height="60" rx="4"/></clipPath><g clip-path="url(#mc470)"><circle cx="486.3" cy="171.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="494.6" cy="174.1" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="477.5" cy="186.9" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="521.7" cy="207.6" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="513.8" cy="177.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="501.9" cy="180.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="483.0" cy="171.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="485.1" cy="214.2" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="517.1" cy="207.9" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="515.6" cy="176.1" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="490.1" cy="198.6" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="512.1" cy="210.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="519.8" cy="170.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="505.5" cy="200.9" r="3.2" style="fill:#6B6256;stroke:none"/></g><text x="500" y="240" class="s">snímek 1</text>
<rect x="560" y="162" width="60" height="60" rx="4" style="fill:#E9E3D6;stroke:var(--ink);stroke-width:1.5"/><clipPath id="mc560"><rect x="560" y="162" width="60" height="60" rx="4"/></clipPath><g clip-path="url(#mc560)"><circle cx="567.3" cy="166.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="575.6" cy="169.1" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="558.5" cy="181.9" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="602.7" cy="202.6" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="594.8" cy="172.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="582.9" cy="175.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="564.0" cy="166.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="566.1" cy="209.2" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="598.1" cy="202.9" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="596.6" cy="171.1" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="571.1" cy="193.6" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="593.1" cy="205.4" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="600.8" cy="165.5" r="3.2" style="fill:#6B6256;stroke:none"/><circle cx="586.5" cy="195.9" r="3.2" style="fill:#6B6256;stroke:none"/></g><text x="590" y="240" class="s">snímek 2</text>
<path d="M534 192 L556 192" class="arr" marker-end="url(#ma)"/><text x="545" y="262" class="s">vzor se posunul → myš se pohnula</text>
</svg>`;
const LASER_SVG = `<svg viewBox="0 0 640 310" class="schema" role="img" aria-label="Schéma laserové tiskárny: laser a otočné zrcadlo osvítí fotoválec, nabíjecí váleček ho nabije, vyvolávací váleček s tonerem nanese toner, přenosový váleček ho přenese na papír a fixační jednotka ho zapeče.">
<defs><marker id="lz" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="sch-ar"/></marker></defs>
<g class="sch-b"><rect x="30" y="20" width="120" height="44" rx="6" class="nb"/><text x="90" y="40">Laser</text><text x="90" y="56" class="s">a otočné zrcadlo</text></g>
<path d="M150 42 L272 111" style="stroke:#E5322D;stroke-width:3;fill:none"/><text x="214" y="64" class="s" style="text-anchor:start">2 osvit</text>
<circle cx="260" cy="160" r="50" style="fill:#2E7D5B;stroke:var(--ink);stroke-width:1.5"/><text x="260" y="158" style="fill:#fff">fotoválec</text><text x="260" y="176" class="s" style="fill:#e8f5ec">otáčí se</text>
<circle cx="203" cy="117" r="13" class="cyl"/><text x="186" y="105" class="s" style="text-anchor:end">1 nabíjecí váleček</text>
<circle cx="322" cy="158" r="13" class="cyl"/>
<rect x="340" y="120" width="130" height="64" rx="8" style="fill:#3A3D42;stroke:var(--ink)"/><text x="405" y="146" style="fill:#fff">toner</text><text x="405" y="164" class="s" style="fill:#ddd">kazeta s práškem</text>
<text x="405" y="202" class="s">3 vyvolávací váleček</text>
<rect x="30" y="217" width="580" height="6" style="fill:#fff;stroke:var(--ink3)"/>
<path d="M40 238 H130" marker-end="url(#lz)" class="arr"/><text x="40" y="256" class="s" style="text-anchor:start">papír</text>
<circle cx="260" cy="238" r="14" class="cyl"/><text x="282" y="258" class="s" style="text-anchor:start">4 přenosový váleček</text>
<circle cx="555" cy="203" r="13" style="fill:#F0A33A;stroke:var(--ink)"/><circle cx="555" cy="237" r="13" style="fill:#ddd;stroke:var(--ink)"/>
<text x="555" y="172" class="s">5 fixace: zapečení</text><text x="555" y="188" class="s">kolem 200 °C</text>
<text x="320" y="296" class="s">1 nabití → 2 osvit laserem → 3 nanesení toneru → 4 přenos na papír → 5 zapečení</text></svg>`;
const INKOUST_SVG = `<svg viewBox="0 0 640 280" class="schema" role="img" aria-label="Schéma inkoustové tiskárny: tisková hlava se zásobníky C, M, Y, K jezdí po vodicí tyči napříč papírem a tryskami stříká kapičky inkoustu; papír se posouvá podávacími válečky.">
<defs><marker id="ik" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sch-ar"/></marker></defs>
<rect x="40" y="40" width="560" height="8" rx="4" style="fill:#B9BEC4;stroke:var(--ink3)"/><text x="600" y="32" class="s" style="text-anchor:end">vodicí tyč</text>
<g transform="translate(230 30)"><rect width="150" height="80" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/>
<rect x="12" y="10" width="28" height="44" rx="3" style="fill:#00AEEF;stroke:none"/><rect x="44" y="10" width="28" height="44" rx="3" style="fill:#EC008C;stroke:none"/><rect x="76" y="10" width="28" height="44" rx="3" style="fill:#FFF200;stroke:none"/><rect x="108" y="10" width="28" height="44" rx="3" style="fill:#111;stroke:none"/>
<rect x="12" y="62" width="124" height="10" rx="2" style="fill:#3A3D42;stroke:none"/></g>
<text x="305" y="128" class="s">tisková hlava s tryskami</text>
<path d="M200 70 H130" marker-end="url(#ik)" class="arr"/><path d="M410 70 H480" marker-end="url(#ik)" class="arr"/><text x="130" y="62" class="s">hlava jezdí sem a tam</text>
${[0,1,2,3,4,5,6].map(i => `<circle cx="${252 + i * 17}" cy="${150 + (i % 3) * 8}" r="3" style="fill:${['#00AEEF','#EC008C','#FFF200','#111'][i % 4]};stroke:none"/>`).join('')}
<path d="M80 190 L560 190 L540 250 L60 250 Z" style="fill:#fff;stroke:var(--ink3)"/>
<rect x="250" y="196" width="140" height="10" rx="2" style="fill:#7FB394;stroke:none"/><rect x="230" y="212" width="170" height="10" rx="2" style="fill:#B9BEC4;stroke:none"/>
<circle cx="70" cy="200" r="12" class="cyl"/><circle cx="570" cy="200" r="12" class="cyl"/><text x="70" y="232" class="s">podávací válečky</text>
<path d="M590 260 V210" marker-end="url(#ik)" class="arr"/><text x="600" y="272" class="s" style="text-anchor:end">papír se posouvá po řádcích</text></svg>`;
const SCHEMA_SVG = `<svg viewBox="0 0 640 330" class="schema" role="img" aria-label="Schéma počítače: procesor uprostřed, vlevo paměť RAM, nahoře grafická karta a SSD, dole čipová sada s USB, SATA, sítí a zvukem">
<defs><marker id="sa" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sch-ar"/></marker></defs>
<g class="sch-l"><path d="M230 165H140"/><path d="M320 120V70"/><path d="M380 130L470 70"/><path d="M320 210V250"/><path d="M380 270H470"/><path d="M260 270H170"/><path d="M380 285L470 310"/><path d="M260 285L170 310"/></g>
<g class="sch-b"><rect x="230" y="120" width="180" height="90" rx="10" class="cpu"/><text x="320" y="152">Procesor (CPU)</text><text x="320" y="174" class="s">jádra · cache · grafika</text><text x="320" y="192" class="s">řadič paměti · PCIe</text>
<rect x="20" y="130" width="120" height="70" rx="8"/><text x="80" y="160">Paměť RAM</text><text x="80" y="180" class="s">DDR5 · ~90 GB/s</text>
<rect x="250" y="10" width="140" height="60" rx="8"/><text x="320" y="36">Grafická karta</text><text x="320" y="54" class="s">PCIe x16 · ~64 GB/s</text>
<rect x="470" y="40" width="150" height="60" rx="8"/><text x="545" y="66">SSD M.2 (NVMe)</text><text x="545" y="84" class="s">PCIe x4 · ~16 GB/s</text>
<rect x="260" y="250" width="120" height="50" rx="8"/><text x="320" y="270">Čipová sada</text><text x="320" y="288" class="s">dříve jižní můstek</text>
<rect x="470" y="250" width="150" height="40" rx="8"/><text x="545" y="275">USB · síť · Wi-Fi</text>
<rect x="20" y="250" width="150" height="40" rx="8"/><text x="95" y="275">SATA disky · zvuk</text>
<rect x="470" y="300" width="150" height="26" rx="6" class="dim"/><text x="545" y="318" class="s">klávesnice, myš, tiskárna</text>
<rect x="20" y="300" width="150" height="26" rx="6" class="dim"/><text x="95" y="318" class="s">reproduktory, mikrofon</text></g></svg>`;
const MOSTKY_SVG = `<svg viewBox="0 0 640 360" class="schema" role="img" aria-label="Schéma počítače s dvěma můstky: procesor nahoře, pod ním severní můstek s pamětí a grafikou AGP, pod ním jižní můstek s PCI, IDE, USB, zvukem a BIOSem">
<g class="sch-l"><path d="M320 70V110"/><path d="M230 140H140"/><path d="M410 140H490"/><path d="M320 170V220"/><path d="M230 250H140"/><path d="M410 250H490"/><path d="M260 280L170 320"/><path d="M380 280L470 320"/></g>
<g class="sch-b"><rect x="230" y="10" width="180" height="60" rx="10" class="cpu"/><text x="320" y="36">Procesor (CPU)</text><text x="320" y="54" class="s">jen jádro a cache</text>
<rect x="230" y="110" width="180" height="60" rx="10" class="nb"/><text x="320" y="136">Severní můstek</text><text x="320" y="154" class="s">řadič paměti · grafika</text>
<rect x="20" y="110" width="120" height="60" rx="8"/><text x="80" y="136">Paměť RAM</text><text x="80" y="154" class="s">SDRAM, DDR</text>
<rect x="490" y="110" width="130" height="60" rx="8"/><text x="555" y="136">Grafická karta</text><text x="555" y="154" class="s">AGP, později PCIe</text>
<rect x="230" y="220" width="180" height="60" rx="10" class="sb"/><text x="320" y="246">Jižní můstek</text><text x="320" y="264" class="s">pomalé vstupy a výstupy</text>
<rect x="20" y="220" width="120" height="60" rx="8"/><text x="80" y="246">Disky</text><text x="80" y="264" class="s">IDE, SATA</text>
<rect x="490" y="220" width="130" height="60" rx="8"/><text x="555" y="246">Sloty PCI</text><text x="555" y="264" class="s">zvuk, síť, modem</text>
<rect x="40" y="320" width="160" height="32" rx="6" class="dim"/><text x="120" y="341" class="s">USB, klávesnice, myš</text>
<rect x="440" y="320" width="160" height="32" rx="6" class="dim"/><text x="520" y="341" class="s">BIOS, hodiny, zvuk</text>
<text x="420" y="94" class="s" style="text-anchor:start">sběrnice FSB</text></g></svg>`;
const VONNEUMANN_SVG = `<svg viewBox="0 0 640 320" class="schema" role="img" aria-label="Von Neumannovo schéma: řadič a aritmeticko-logická jednotka tvoří procesor, propojené s operační pamětí a se vstupním a výstupním zařízením; řídicí signály a data">
<defs><marker id="vn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="sch-ar"/></marker></defs>
<rect x="190" y="20" width="260" height="190" rx="12" class="dim"/><text x="320" y="42" class="s">procesor</text>
<g class="sch-b"><rect x="220" y="55" width="200" height="56" rx="8" class="cpu"/><text x="320" y="80">Řadič</text><text x="320" y="98" class="s">řídí ostatní části</text>
<rect x="220" y="135" width="200" height="56" rx="8" class="nb"/><text x="320" y="160">ALU</text><text x="320" y="178" class="s">aritmeticko-logická jednotka</text>
<rect x="250" y="250" width="140" height="56" rx="8" class="sb"/><text x="320" y="275">Operační paměť</text><text x="320" y="293" class="s">program i data</text>
<rect x="20" y="135" width="130" height="56" rx="8"/><text x="85" y="160">Vstup</text><text x="85" y="178" class="s">klávesnice, myš</text>
<rect x="490" y="135" width="130" height="56" rx="8"/><text x="555" y="160">Výstup</text><text x="555" y="178" class="s">monitor, tiskárna</text></g>
<g class="sch-l"><path d="M150 163H218" marker-end="url(#vn)"/><path d="M422 163H488" marker-end="url(#vn)"/><path d="M300 193V248" marker-start="url(#vn)" marker-end="url(#vn)"/><path d="M340 113V133" marker-start="url(#vn)" marker-end="url(#vn)"/></g>
<g class="sch-c"><path d="M220 83H85V133" marker-end="url(#vn)"/><path d="M420 83H555V133" marker-end="url(#vn)"/><path d="M420 100H440V278H392" marker-end="url(#vn)"/></g>
<text x="150" y="76" class="s">řízení</text><text x="500" y="76" class="s">řízení</text><text x="290" y="232" class="s" style="text-anchor:end">data a instrukce</text></svg>`;

/* ================= VÝKRESY =================
   Scéna = jeden výkres: n, lvl (úroveň), intro, base (podklad), parts (díly).
   Díl: id, heslo (když se heslo jmenuje jinak než díl), n, en, d (krátký popis), rel, omyl, odhad {q, a}, child (scéna, do které se díl rozkládá),
   under (kreslí se dřív – je uvnitř jiného dílu), e (vektor rozložení v mm), b (kvádry), cab (kabely).
   Kvádr BX(p [x,y,z], s [šířka x, hloubka y, výška z], materiál, kresby, vlastní vektor rozložení); válec CY(cx, cy, z, r, výška, …).
   Stěny pro kresby: top (u=x, v=y), px (u=y, v=z), py (u=x, v=z). */
const SCENES = {
  pracoviste: {
    n: 'Pracoviště', lvl: 0,
    intro: 'Minimální sestava osobního počítače: vlastní počítač ve skříni a tři základní periferie – monitor, klávesnice a myš. Další periferie (tiskárny, reproduktory, webkamery…) najdeš v rejstříku hesel. Klepnutím na skříň se podíváš dovnitř.',
    base: [
      BX([-260, -120, -30], [1960, 880, 30], 'wood')],
    parts: [
      { id: 'monitor', n: 'Monitor', en: 'monitor, display',
        d: 'Zobrazuje obraz, který vytvoří grafická karta nebo grafické jádro procesoru. Dnešní monitory jsou ploché panely LCD nebo OLED a obraz dostávají kabelem DisplayPort nebo HDMI.',
        rel: ['skrin', 'kabely', 'webkamera', 'gpu', 'projektor'],
        omyl: ['Počítač je to, co stojí na stole – monitor.', 'Monitor jen zobrazuje obraz. Počítač je ve skříni (nebo v notebooku); když monitor vypneš, počítač běží dál.'],
        e: [0, -40, 230],
        b: [
          { ...BX([220, 95, 0], [200, 170, 8], 'metal', [rc('top', 70, 60, 60, 40, 'thin')]), r: 4 },
          BX([300, 112, 8], [40, 22, 250], 'metal', [rc('py', 12, 20, 16, 50, 'dk')]),
          { ...BX([110, 120, 150], [420, 25, 300], 'dark'), r: 6 },
          BX([15, 145, 120], [610, 14, 370], 'dark', [rc('py', 7, 22, 596, 341, 'screen'), rc('py', 7, 22, 596, 18, 'dk'), rc('py', 14, 26, 12, 10, 'lt'), rc('py', 34, 26, 12, 10, 'lt'), rc('py', 54, 26, 12, 10, 'lt'), lab('py', 40, 120, 250, 200), lab('py', 320, 80, 260, 240), ln('py', [[80, 330], [200, 220]], 'thin'), ci('py', 590, 9, 2.5, 'ledg'), rc('px', 3, 30, 8, 30, 'dk'), ci('px', 7, 80, 3, 'sc')])] },
      { id: 'klavesnice', n: 'Klávesnice', en: 'keyboard',
        d: 'Vstupní zařízení. Po stisku klávesy pošle počítači kód klávesy, ne písmeno. Jaký znak se napíše, rozhodne až operační systém podle nastaveného rozložení kláves.',
        rel: ['skrin', 'kabely'],
        e: [0, 200, 70],
        b: [
          { ...BX([80, 430, 0], [440, 135, 18], 'dark', [grid('top', 8, 6, 290, 16, 13, 1, 'key'), grid('top', 8, 28, 290, 76, 15, 4, 'key'), grid('top', 8, 106, 64, 18, 3, 1, 'key'), rc('top', 76, 107, 144, 15, 'key'), grid('top', 224, 106, 74, 18, 4, 1, 'key'), grid('top', 306, 6, 50, 16, 3, 1, 'key'), grid('top', 306, 28, 50, 38, 3, 2, 'key'), grid('top', 323, 87, 17, 18, 1, 1, 'key'), grid('top', 306, 106, 50, 18, 3, 1, 'key'), grid('top', 364, 28, 68, 96, 4, 5, 'key'), ci('top', 380, 13, 2, 'ledg'), ci('top', 395, 13, 2, 'ledg'), ci('top', 410, 13, 2, 'ledg')]), r: 3 }] },
      { id: 'mys', n: 'Myš', en: 'mouse',
        d: 'Optický snímač na spodní straně myši fotografuje podložku tisíckrát za sekundu. Z posunu mezi snímky myš spočítá, kam se pohnula.',
        rel: ['skrin', 'kabely'],
        e: [70, 210, 100],
        b: [
          Object.assign(BX([620, 455, 0], [64, 118, 38], 'dark', []), { mys: true })] },
      { id: 'skrin', n: 'Počítačová skříň', en: 'PC case',
        d: 'Skříň ukrývá vlastní počítač: základní desku, procesor, paměti, disky, grafickou kartu a zdroj. Klepni na „Rozložit dál“ a podívej se dovnitř.',
        rel: ['monitor', 'klavesnice', 'mys', 'reproduktory', 'ups', 'kabely'],
        omyl: ['Na skříni nezáleží, je to jen obal.', 'Ve skříni se špatným prouděním vzduchu se součástky přehřívají. Procesor a grafická karta pak samy sníží frekvenci a počítač je pomalejší.'],
        child: 'skrin',
        e: [230, -30, 60],
        b: [
          BX([950, 80, 0], [450, 214, 460], 'metal', [rc('py', 18, 18, 414, 424, 'screen'), rc('py', 60, 210, 250, 200, 'thin'), rc('py', 70, 240, 220, 26, 'dk'), ci('py', 160, 360, 36, 'thin'), rc('py', 20, 30, 140, 70, 'dk'), rc('px', 14, 30, 186, 400, 'dk'), lines('px', 24, 50, 166, 360, 12, 'v', 'thin'), ci('px', 180, 444, 7, 'sc'), ci('px', 180, 444, 4.5, 'dk2'), lines('top', 60, 30, 330, 150, 14, 'v', 'thin'), port('px', 22, 440, 'usba'), port('px', 40, 440, 'usba'), port('px', 60, 441.5, 'usbc'), port('px', 76, 439, 'jack', 'jk'), ci('px', 200, 444, 2, 'ledg'), rc('py', 240, 320, 60, 60, 'dk'), ci('py', 270, 350, 22, 'thin'), scr('py', 30, 440, 5), scr('py', 420, 440, 5), scr('py', 30, 30, 5), scr('py', 420, 30, 5)])] }
    ] },
  skrin: {
    n: 'Skříň', lvl: 1,
    intro: 'Počítač s odejmutou bočnicí. Díly jsou přišroubované k šasi skříně a většina z nich je zasunutá do základní desky. Rozebírej posuvníkem a sleduj, co je pod čím.',
    base: [],
    parts: [
      { id: 'sasi', heslo: 'skrin', n: 'Skříň (šasi, bočnice, přední panel)', en: 'case: chassis, side panel, front panel',
        d: 'Kovová kostra (šasi), ke které se šroubuje základní deska, zdroj, disky i ventilátory. Odnímatelná bočnice (často skleněná) chrání součástky a usměrňuje proudění vzduchu. Přední panel nese tlačítko zapnutí, porty USB a zvukové konektory, které kabely vedou do konektorů na základní desce.',
        rel: ['zakladni-deska', 'zdroj', 'hdd', 'ventilatory'],
        e: [0, 0, 0],
        b: [
          BX([0, 0, 0], [452, 4, 460], 'metal', [rc('py', 328, 220, 14, 60, 'dk'), rc('py', 328, 300, 14, 60, 'dk'), rc('py', 328, 380, 14, 60, 'dk'), rc('py', 180, 120, 90, 50, 'thin'), scr('py', 345, 60, 4), scr('py', 345, 440, 4), slots('py', 360, 260, 70, 160, 6, 'h')]),
          BX([0, 4, 0], [452, 210, 4], 'metal', [slots('top', 180, 30, 250, 150, 10, 'v')]),
          BX([0, 4, 4], [4, 210, 452], 'metal'),
          BX([0, 214, 0], [452, 4, 460], 'glass', [ln('py', [[40, 430], [150, 320]], 'thin'), ln('py', [[70, 440], [190, 320]], 'thin')], [-420, 300, 140]),
          BX([452, 0, 0], [16, 218, 460], 'dark', [rc('px', 18, 30, 182, 380, 'dk'), lines('px', 26, 40, 166, 360, 14, 'v', 'thin'), ci('top', 8, 22, 6.5, 'sc'), ci('top', 8, 22, 4, 'dk2'), port('top', 1.45, 38, 'usba'), port('top', 1.45, 48, 'usba'), port('top', 3.8, 60, 'usbc'), port('top', 4.4, 68, 'jack', 'jk'), ci('top', 8, 86, 2, 'sc'), scr('top', 8, 200, 3)], [220, 0, 0])] },
      { id: 'zdroj', n: 'Zdroj (PSU)', en: 'power supply unit',
        d: 'Mění střídavé napětí ze zásuvky (230 V) na stejnosměrná napětí 12 V, 5 V a 3,3 V, která potřebují součástky počítače.',
        rel: ['zakladni-deska', 'gpu', 'hdd', 'sasi'],
        omyl: ['Do součástek počítače jde napětí 230 V ze zásuvky.', 'Zdroj síťové napětí oddělí a změní na nízká stejnosměrná napětí (12, 5 a 3,3 V); procesor nakonec pracuje zhruba s 1 V.'],
        child: 'zdroj',
        e: [-40, 160, -190],
        b: [
          BX([6, 24, 6], [160, 150, 86], 'dark', [fan('top', 80, 75, 60), rc('py', 18, 22, 70, 44, 'lt'), lines('py', 24, 30, 58, 28, 4, 'u', 'thin'), scr('py', 6, 6, 3), scr('py', 154, 6, 3), scr('py', 6, 80, 3), scr('py', 154, 80, 3), slots('px', 15, 10, 120, 60, 9, 'v')])] },
      { id: 'zakladni-deska', n: 'Základní deska', en: 'motherboard',
        d: 'Velký plošný spoj, který propojuje všechny díly. Má patici pro procesor, sloty pro paměti a rozšiřující karty, konektory pro disky i porty na zadním panelu. Integrovaná je síťová karta (LAN) a zvuková karta se zvukovými výstupy, některé desky mají i Wi-Fi a Bluetooth.',
        rel: ['procesor', 'ram', 'gpu', 'ssd-m2', 'hdd', 'zdroj', 'ventilatory', 'sasi'],
        odhad: { q: 'Kolik vrstev měděných spojů má plošný spoj základní desky?', a: 'Obvykle 6 až 10, u dražších desek i víc. Vodivé cesty vedou i uvnitř desky, nejen po jejím povrchu.' },
        child: 'deska',
        e: [0, 50, 0],
        b: [
          BX([8, 4, 200], [305, 4, 244], 'pcb', [rc('py', 0, 150, 24, 88, 'lt'), rc('py', 30, 150, 22, 80, 'dk'), rc('py', 60, 216, 110, 20, 'dk'), rc('py', 140, 145, 54, 54, 'lt'), rc('py', 148, 153, 38, 38, 'thin'), rc('py', 220, 115, 7, 122, 'dk'), rc('py', 232, 115, 7, 122, 'dk'), rc('py', 244, 115, 7, 122, 'dk'), rc('py', 256, 115, 7, 122, 'dk'), rc('py', 288, 120, 12, 56, 'dk'), rc('py', 30, 58, 200, 6, 'dk'), rc('py', 30, 36, 50, 6, 'dk'), rc('py', 30, 16, 200, 6, 'dk'), rc('py', 190, 100, 8, 14, 'dk'), rc('py', 238, 28, 40, 40, 'dk'), ci('py', 120, 30, 11, 'lt'), rc('py', 288, 12, 12, 34, 'dk'), ln('py', [[200, 172], [215, 172], [215, 120]], 'thin'), ln('py', [[60, 100], [120, 100], [140, 120]], 'thin'), scr('py', 8, 8, 3.5), scr('py', 297, 8, 3.5), scr('py', 8, 236, 3.5), scr('py', 297, 236, 3.5), scr('py', 150, 236, 3.5), scr('py', 150, 100, 3.5), tr('py', 60, 70, 150, 70, 9, 3), tr('py', 200, 30, 90, 80, 6, 11), caps('py', [[62, 200], [70, 200], [78, 200], [86, 200], [130, 205], [130, 195]], 3), chip('py', 40, 100, 14, 14, 4, 'all'), chip('py', 200, 130, 10, 10, 3, 'all'), chip('py', 260, 70, 12, 12, 4, 'all'), ci('py', 290, 200, 2.5, 'gold')])] },
      { id: 'procesor', n: 'Procesor (CPU)', en: 'central processing unit',
        d: 'Vykonává instrukce programů: počítá, porovnává a řídí tok dat. Většina procesorů má v sobě i integrovanou grafickou kartu, takže počítač zobrazí obraz i bez samostatné grafiky. Je vložený v patici (socketu) základní desky a shora ho chladí chladič.',
        rel: ['zakladni-deska', 'chladic', 'ram', 'ssd-m2'],
        omyl: ['Procesor s vyšší frekvencí (GHz) je vždy rychlejší.', 'Záleží také na počtu jader, na tom, kolik práce jádro udělá za jeden takt, a na velikosti cache.'],
        odhad: { q: 'Kolik tranzistorů obsahuje dnešní procesor?', a: 'Řádově desítky miliard. Jeden tranzistor má rozměry v desítkách nanometrů.' },
        child: 'procesor',
        e: [0, 170, 0],
        b: [
          BX([152, 8, 349], [42, 5, 42], 'metal', [rc('py', 5, 5, 32, 32, 'thin'), rc('py', 3, 3, 4, 4, 'gold')])] },
      { id: 'chladic', n: 'Chladič procesoru', en: 'CPU cooler',
        d: 'Odvádí teplo z procesoru: tepelné trubice ho vedou do žeber a ventilátor žebra ofukuje. Mezi procesorem a chladičem je tenká vrstva teplovodivé pasty.',
        rel: ['procesor', 'ventilatory'],
        omyl: ['Čím víc teplovodivé pasty, tím lepší chlazení.', 'Pasta vede teplo hůř než kov, jen vyplňuje drobné nerovnosti mezi procesorem a chladičem. Stačí tenká vrstva.'],
        e: [0, 290, 50],
        b: [
          BX([143, 14, 340], [60, 12, 60], 'metal', [scr('top', 6, 6, 3), scr('top', 54, 54, 3)]),
          BX([130, 26, 326], [62, 136, 126], 'metal', [lines('top', 3, 2, 56, 132, 13, 'v', 'thin'), lines('py', 3, 3, 56, 120, 13, 'v', 'thin'), caps('top', [[14, 30], [14, 55], [14, 80], [14, 105]], 3.4), lines('py', 3, 3, 56, 120, 26, 'v', 'thin')]),
          BX([192, 26, 326], [26, 136, 126], 'dark', [fan('px', 68, 63, 58)])] },
      { id: 'ram', n: 'Operační paměť (RAM)', en: 'random-access memory',
        d: 'Rychlá pracovní paměť pro právě spuštěné programy a jejich data. Po vypnutí počítače se její obsah ztratí.',
        rel: ['procesor', 'zakladni-deska', 'ssd-m2'],
        omyl: ['V operační paměti (RAM) jsou uložené soubory.', 'Soubory jsou natrvalo na disku (SSD, HDD). Do RAM se načtou, jen když s nimi program pracuje, a po vypnutí se z ní smažou.'],
        odhad: { q: 'Jak dlouho vydrží data v paměťové buňce DRAM bez obnovování?', a: 'Jen desítky milisekund. Paměť proto každou buňku průběžně obnovuje, zhruba každých 64 ms.' },
        child: 'ram',
        e: [20, 150, 190],
        b: [
          BX([228, 8, 315], [7, 34, 125], 'dark', [rc('px', 4, 8, 26, 108, 'thin'), lab('px', 8, 30, 18, 50), rc('px', 2, 2, 30, 4, 'gold')]),
          BX([240, 8, 315], [7, 34, 125], 'dark', [rc('px', 4, 8, 26, 108, 'thin'), lab('px', 8, 30, 18, 50), rc('px', 2, 2, 30, 4, 'gold')])] },
      { id: 'ssd-m2', n: 'SSD disk M.2', en: 'M.2 solid-state drive',
        d: 'Polovodičový disk velikosti žvýkačky zasunutý přímo do základní desky. Data ukládá do paměťových čipů NAND flash a nemá žádné pohyblivé části.',
        rel: ['zakladni-deska', 'procesor', 'ram', 'raid'],
        odhad: { q: 'Kolik vrstev paměťových buněk mají nad sebou dnešní čipy 3D NAND?', a: 'Přes 200, nejnovější i přes 300 vrstev.' },
        child: 'ssd',
        e: [0, 150, -70],
        b: [
          BX([118, 8, 296], [80, 3, 22], 'pcb', [rc('py', 6, 4, 16, 14, 'dk'), rc('py', 28, 3, 20, 16, 'dk'), rc('py', 52, 3, 20, 16, 'dk'), rc('py', 74, 2, 6, 18, 'gold'), lab('py', 30, 4, 42, 14), ci('py', 2, 11, 1.6, 'gold')])] },
      { id: 'gpu', n: 'Grafická karta (GPU)', en: 'graphics card',
        d: 'Vytváří obraz pro monitor a zvládá i výpočty, které jdou rozdělit na tisíce malých úloh najednou (3D grafika, umělá inteligence). Je zasunutá do slotu PCI Express. Mají ji hlavně herní a pracovní počítače; většině počítačů stačí grafika v procesoru.',
        rel: ['zakladni-deska', 'zdroj', 'procesor'],
        child: 'gpu',
        e: [0, 270, -30],
        b: [
          BX([4, 8, 236], [4, 124, 46], 'metal', [slots('py', 1, 10, 2, 30, 3, 'v')]),
          BX([10, 8, 236], [282, 118, 46], 'dark', [rc('top', 10, 8, 262, 102, 'thin'), lines('top', 150, 20, 110, 78, 9, 'v', 'thin'), rc('py', 120, 14, 22, 18, 'lt'), rc('py', 148, 14, 22, 18, 'lt'), scr('top', 6, 6, 3), scr('top', 276, 6, 3), scr('top', 6, 112, 3), scr('top', 276, 112, 3), slots('top', 20, 20, 110, 75, 7, 'v'), rc('py', 20, 30, 80, 6, 'lt'), slots('px', 10, 8, 100, 30, 6, 'h')])] },
      { id: 'hdd', n: 'Pevný disk (HDD)', en: 'hard disk drive',
        d: 'Ukládá data magneticky na rotující plotny. Je pomalejší než SSD, ale za stejnou cenu pojme víc dat.',
        rel: ['zakladni-deska', 'zdroj', 'sasi', 'raid'],
        odhad: { q: 'Jak vysoko nad plotnou se pohybuje čtecí hlava?', a: 'Jen několik nanometrů. Smítko prachu nebo otisk prstu by pro hlavu byl jako balvan na dálnici.' },
        child: 'hdd',
        e: [150, 90, -170],
        b: [
          BX([270, 50, 6], [147, 102, 26], 'metal', [rc('top', 16, 14, 76, 70, 'lt'), lines('top', 22, 22, 60, 50, 6, 'u', 'thin'), ci('top', 116, 51, 10, 'thin'), ci('top', 116, 51, 4, 'thin'), scr('top', 6, 6, 3), scr('top', 141, 6, 3), scr('top', 6, 96, 3), scr('top', 141, 96, 3), scr('top', 116, 51, 2.5), rc('py', 10, 6, 40, 12, 'dk')])] },
      { id: 'ventilatory', n: 'Ventilátory skříně', en: 'case fans',
        d: 'Přední ventilátory nasávají studený vzduch, zadní vyfukuje teplý ven. Otáčky řídí základní deska podle teploty.',
        rel: ['chladic', 'zakladni-deska'],
        e: [140, 0, 0],
        b: [
          BX([420, 34, 168], [25, 150, 140], 'dark', [fan('px', 75, 70, 64), scr('px', 8, 8, 3), scr('px', 142, 8, 3), scr('px', 8, 132, 3), scr('px', 142, 132, 3)]),
          BX([420, 34, 312], [25, 150, 140], 'dark', [fan('px', 75, 70, 64), scr('px', 8, 8, 3), scr('px', 142, 8, 3), scr('px', 8, 132, 3), scr('px', 142, 132, 3)]),
          BX([6, 60, 322], [25, 124, 124], 'dark', [fan('px', 62, 62, 56), scr('px', 8, 8, 3), scr('px', 116, 8, 3), scr('px', 8, 116, 3), scr('px', 116, 116, 3)], [-130, 0, 0])] }
    ] },
  deska: {
    n: 'Základní deska', lvl: 2,
    intro: 'Základní deska ležící naplocho. Posuvníkem z ní „vytáhneš“ patice, sloty a konektory a uvidíš, co kam patří.',
    base: [
      BX([0, 0, -1.6], [305, 244, 1.6], 'pcb', [ci('top', 298, 234, 3.6, 'gold'), ci('top', 298, 88, 3.6, 'gold'), ci('top', 298, 10, 3.6, 'gold'), ci('top', 140, 234, 3.6, 'gold'), ci('top', 140, 88, 3.6, 'gold'), ci('top', 140, 10, 3.6, 'gold'), ci('top', 8, 234, 3.6, 'gold'), ci('top', 8, 88, 3.6, 'gold'), ci('top', 8, 10, 3.6, 'gold'), ci('top', 298, 234, 1.7, 'dk'), ci('top', 298, 88, 1.7, 'dk'), ci('top', 298, 10, 1.7, 'dk'), ci('top', 140, 234, 1.7, 'dk'), ci('top', 140, 88, 1.7, 'dk'), ci('top', 140, 10, 1.7, 'dk'), ci('top', 8, 234, 1.7, 'dk'), ci('top', 8, 88, 1.7, 'dk'), ci('top', 8, 10, 1.7, 'dk'), tr('top', 150, 20, 140, 26, 14, 9), tr('top', 90, 40, 70, 34, 10, 4), tr('top', 160, 92, 90, 16, 8, 2), tr('top', 30, 110, 60, 100, 12, 6), tr('top', 230, 150, 40, 60, 8, 13), chip('top', 263, 150, 8, 8, 4, 'all'), chip('top', 262, 214, 7, 7, 4, 'all'), chip('top', 28, 96, 12, 12, 5, 'all'), chip('top', 110, 16, 6, 6, 3, 'all'), caps('top', [[250, 226], [250, 233], [256, 233], [256, 226]], 2.2), caps('top', [[166, 150], [166, 160], [166, 170], [166, 180], [166, 190]], 2.4), ln('top', [[244, 206], [244, 241], [302, 241]], 'thin'), ci('top', 198, 136, 1.6, 'thin'), ci('top', 218, 136, 1.6, 'thin'), rc('top', 4, 228, 20, 3, 'thin'), rc('top', 28, 228, 14, 3, 'thin')])],
    parts: [
      { id: 'socket', n: 'Patice procesoru (socket)', en: 'CPU socket',
        d: 'Patice s více než tisícem kontaktů, do které se vkládá procesor. Typ patice určuje, které procesory lze na desku osadit.',
        rel: ['vrm', 'dimm', 'chipset', 'procesor'],
        e: [30, 10, 110],
        b: [
          BX([174, 153, 0], [46, 46, 3.2], 'dark', [dots('top', 3, 3, 40, 40, 24, 24, 'gl', 0.28), rc('top', 1.2, 1.2, 1.6, 1.6, 'gold')]),
          BX([170, 149, 3.2], [54, 7, 1.4], 'metal', [scr('top', 3.5, 3.5, 2.2), scr('top', 50.5, 3.5, 2.2)]),
          BX([170, 196, 3.2], [54, 7, 1.4], 'metal', [scr('top', 3.5, 3.5, 2.2), scr('top', 50.5, 3.5, 2.2)]),
          BX([170, 156, 3.2], [7, 40, 1.4], 'metal'),
          BX([217, 156, 3.2], [7, 40, 1.4], 'metal'),
          BX([227, 150, 1.2], [2, 52, 2], 'metal'),
          BX([227, 145, 1.2], [9, 2.5, 2], 'metal')] },
      { id: 'vrm', n: 'Napájecí obvody procesoru (VRM)', en: 'voltage regulator module',
        d: 'Mění 12 V ze zdroje na napětí kolem 1 V, které procesor potřebuje, a dodávají proud přes 100 A. Bývají pod hliníkovým chladičem.',
        rel: ['socket', 'eps', 'zdroj'],
        e: [0, 0, 70],
        b: [
          BX([257, 136, 0], [18, 98, 26], 'metal', [lines('top', 1, 2, 16, 94, 8, 'v', 'thin'), slots('py', 1, 3, 16, 21, 8, 'v')]),
          BX([167, 220, 0], [86, 16, 26], 'metal', [lines('top', 2, 1, 82, 14, 7, 'u', 'thin'), slots('px', 1, 3, 14, 21, 7, 'v')])] },
      { id: 'chipset', n: 'Čipová sada (chipset)', en: 'chipset, PCH',
        d: 'Rozšiřuje možnosti procesoru o další porty USB a SATA a další linky PCI Express.',
        rel: ['socket', 'sata', 'pcie', 'io'],
        e: [0, 0, 70],
        b: [
          BX([41, 34, 0], [42, 42, 9], 'metal', [rc('top', 6, 6, 30, 30, 'thin'), lines('top', 8, 8, 26, 26, 6, 'u', 'thin')])] },
      { id: 'dimm', n: 'Sloty pro paměti (DIMM)', en: 'DIMM slots',
        d: 'Sloty pro moduly RAM. Každý typ paměti (DDR4, DDR5) má zářez jinde, takže modul nejde zasunout do nesprávného slotu.',
        rel: ['socket', 'ram'],
        e: [0, 0, 55],
        b: [
          BX([102, 82, 0], [6.4, 141, 8.3], 'dark', [slot('top', 0, 0, 141, 6.4, 'v', [68], 'kbd', 1.7)]),
          BX([112.5, 82, 0], [6.4, 141, 8.3], 'dark', [slot('top', 0, 0, 141, 6.4, 'v', [68], 'kbd', 1.7)]),
          BX([123, 82, 0], [6.4, 141, 8.3], 'dark', [slot('top', 0, 0, 141, 6.4, 'v', [68], 'kbd', 1.7)]),
          BX([133.5, 82, 0], [6.4, 141, 8.3], 'dark', [slot('top', 0, 0, 141, 6.4, 'v', [68], 'kbd', 1.7)]),
          BX([102, 77, 0], [6.4, 5, 11], 'paper'),
          BX([112.5, 77, 0], [6.4, 5, 11], 'paper'),
          BX([123, 77, 0], [6.4, 5, 11], 'paper'),
          BX([133.5, 77, 0], [6.4, 5, 11], 'paper'),
          BX([102, 223, 0], [6.4, 5, 11], 'paper'),
          BX([112.5, 223, 0], [6.4, 5, 11], 'paper'),
          BX([123, 223, 0], [6.4, 5, 11], 'paper'),
          BX([133.5, 223, 0], [6.4, 5, 11], 'paper')] },
      { id: 'pcie', n: 'Sloty PCI Express', en: 'PCIe slots',
        d: 'Sloty pro rozšiřující karty. Nejdelší slot x16 je určený pro grafickou kartu.',
        rel: ['gpu', 'chipset', 'socket', 'karty'],
        e: [0, -60, 35],
        b: [
          BX([176, 112, 0], [89, 7.6, 11.3], 'metal', [slot('top', 0, 0, 89, 7.6, 'u', [76.9], 'sc', 1.9)]),
          BX([169, 112, 0], [7, 7.6, 13], 'paper'),
          BX([240, 82, 0], [25, 7.6, 11.3], 'dark', [slot('top', 0, 0, 25, 7.6, 'u', [12.9], 'kbd', 1.9)]),
          BX([176, 52, 0], [89, 7.6, 11.3], 'dark', [slot('top', 0, 0, 89, 7.6, 'u', [76.9], 'kbd', 1.9)]),
          BX([169, 52, 0], [7, 7.6, 13], 'paper')] },
      { id: 'm2', n: 'Slot M.2', en: 'M.2 slot',
        d: 'Konektor pro SSD disk ve tvaru destičky, připojený přímo linkami PCI Express.',
        rel: ['ssd-m2', 'socket', 'chipset'],
        e: [0, 0, 85],
        b: [
          BX([150, 125, 0], [6, 22, 3.8], 'dark', [hole('px', 1.4, 1.2, 19.2, 1.4, 0.5), rc('px', 5.4, 1.2, 1.2, 1.4, 'kbd'), ln('px', [[2, 1.9], [20.4, 1.9]], 'cont')]),
          CY(238, 136, 0, 2.6, 3.8, 'metal', [ci('top', 2.6, 2.6, 1.1, 'dk')])] },
      { id: 'sata', n: 'Porty SATA', en: 'SATA ports',
        d: 'Konektory pro datové kabely k 2,5" a 3,5" diskům a optickým mechanikám.',
        rel: ['hdd', 'chipset'],
        e: [-60, 0, 25],
        b: [
          BX([9, 30, 0], [11, 6.6, 9], 'dark', [port('top', 0.6, 0.7, 'sata')]),
          BX([9, 38.2, 0], [11, 6.6, 9], 'dark', [port('top', 0.6, 0.7, 'sata')]),
          BX([9, 46.4, 0], [11, 6.6, 9], 'dark', [port('top', 0.6, 0.7, 'sata')]),
          BX([9, 54.6, 0], [11, 6.6, 9], 'dark', [port('top', 0.6, 0.7, 'sata')])] },
      { id: 'uefi', n: 'Čip firmwaru (UEFI)', en: 'firmware chip',
        d: 'Paměť flash s firmwarem UEFI (dříve BIOS). Po zapnutí otestuje hardware a spustí zavaděč operačního systému.',
        rel: ['cmos', 'chipset'],
        e: [0, 0, 60],
        b: [
          BX([60, 108, 0], [5.2, 5.2, 1.6], 'dark', [ci('top', 1, 1, 0.45, 'lt'), rc('py', 0.45, 0, 0.45, 0.7, 'gold'), rc('py', 1.72, 0, 0.45, 0.7, 'gold'), rc('py', 2.99, 0, 0.45, 0.7, 'gold'), rc('py', 4.26, 0, 0.45, 0.7, 'gold'), rc('px', 0.45, 0, 0.45, 0.7, 'gold'), rc('px', 1.72, 0, 0.45, 0.7, 'gold'), rc('px', 2.99, 0, 0.45, 0.7, 'gold'), rc('px', 4.26, 0, 0.45, 0.7, 'gold')])] },
      { id: 'cmos', n: 'Baterie CMOS', en: 'CMOS battery',
        d: 'Knoflíková baterie, která napájí hodiny reálného času, když je počítač odpojený od sítě.',
        rel: ['uefi'],
        e: [0, 0, 45],
        b: [
          CY(100, 32, 0, 11.5, 1.8, 'dark'),
          CY(100, 32, 1.8, 10, 3.2, 'metal', [ci('top', 10, 10, 8.6, 'thin'), ln('top', [[7.6, 10], [12.4, 10]]), ln('top', [[10, 7.6], [10, 12.4]])]),
          BX([88, 30.5, 5], [24, 3, 0.5], 'metal')] },
      { id: 'io', n: 'Zadní panel konektorů', en: 'rear I/O panel',
        d: 'Porty vyvedené na zadní stranu skříně: USB, síťový konektor RJ-45, zvuk a případně video výstupy grafického jádra procesoru.',
        rel: ['chipset', 'socket'],
        e: [80, 0, 30],
        b: [
          BX([285, 128, 0], [20, 15, 20.5], 'metal', [port('px', 1, 2.4, 'usba', 'usb2'), port('px', 1, 12.2, 'usba', 'usb2')]),
          BX([285, 146, 0], [20, 18, 33], 'metal', [port('px', 2.45, 1.6, 'usba'), port('px', 2.45, 9.4, 'usba'), port('px', 1, 18.8, 'rj45')]),
          BX([285, 167, 0], [20, 18, 17.5], 'metal', [port('px', 0.95, 2, 'dp'), port('px', 1.5, 10.6, 'hdmi')]),
          BX([285, 188, 0], [20, 14, 19], 'metal', [port('px', 0.45, 2.2, 'usba', 'usbr'), port('px', 2.8, 12.8, 'usbc')]),
          BX([285, 205, 0], [20, 10, 20], 'metal', [port('px', 1, 1.8, 'sma'), port('px', 1, 10.8, 'sma')]),
          BX([285, 218, 0], [20, 12, 34], 'dark', [port('px', 2.4, 2, 'jack', 'jp'), port('px', 2.4, 13, 'jack', 'jg'), port('px', 2.4, 24, 'jack', 'jb')])] },
      { id: 'atx24', n: 'Napájecí konektor ATX', en: '24-pin ATX connector',
        d: 'Hlavní napájení desky ze zdroje.',
        rel: ['zdroj', 'eps'],
        e: [-70, 0, 30],
        b: [
          BX([7, 128, 0], [11, 53, 13], 'dark', [pins('top', 1.1, 1.3, 2, 12, 4.2, 'mf')]),
          BX([18, 151, 3], [1.6, 7, 9], 'dark')] },
      { id: 'eps', n: 'Napájení procesoru (EPS)', en: '8-pin EPS connector',
        d: 'Samostatný 8pinový konektor 12 V ze zdroje pro napájecí obvody procesoru.',
        rel: ['vrm', 'zdroj', 'atx24'],
        e: [0, 50, 40],
        b: [
          BX([145, 226, 0], [19, 11, 13], 'dark', [pins('top', 1.1, 1.3, 4, 2, 4.2, 'mf')]),
          BX([151, 237, 3], [7, 1.6, 9], 'dark')] },
      { id: 'headery', n: 'Konektory pro skříň (headery)', en: 'headers',
        d: 'Kolíkové konektory pro tlačítka a porty předního panelu, ventilátory a osvětlení.',
        rel: ['ventilatory'],
        e: [0, -70, 15],
        b: [
          BX([20, 3, 0], [12.7, 5.1, 2.5], 'dark', [pins('top', 0, 0, 5, 2, 2.54, null, [9])]),
          BX([45, 3, 0], [12.7, 5.1, 2.5], 'dark', [pins('top', 0, 0, 5, 2, 2.54, null, [4])]),
          BX([70, 1.5, 0], [23, 9.6, 9], 'dark', [hole('top', 1.2, 1.2, 20.6, 7.2, 2), pins('top', 1.5, 2.6, 10, 2, 2, 'dot'), hole('top', 9.5, 8.4, 4, 1.2, 0.5)]),
          BX([100, 2.5, 0], [11, 6, 7.5], 'dark', [hole('top', 1, 2.2, 9, 1.6, 0.6), ln('top', [[1.6, 3.2], [9.6, 3.2]], 'cont')]),
          BX([120, 4, 0], [10.2, 2.6, 2.5], 'dark', [pins('top', 0, 0.03, 4, 1, 2.54)]),
          BX([120, 6.6, 0], [10.2, 1, 6], 'dark'),
          BX([140, 4, 0], [10.2, 2.6, 2.5], 'dark', [pins('top', 0, 0.03, 4, 1, 2.54, null, [2])])] }
    ] },
  gpu: {
    n: 'Grafická karta', lvl: 2,
    intro: 'Grafická karta je samostatný malý počítač: má vlastní procesor, paměť, napájení i chlazení. Rozebráním sundáš chladič a uvidíš grafický čip obklopený pamětmi.',
    base: [
      BX([0, 0, -1.6], [280, 112, 1.6], 'pcb', [tr('top', 186, 14, 80, 84, 14, 6), tr('top', 10, 20, 60, 70, 8, 2), tr('top', 96, 6, 150, 14, 8, 5), ci('top', 118, 30, 2.6, 'gold'), ci('top', 162, 30, 2.6, 'gold'), ci('top', 118, 84, 2.6, 'gold'), ci('top', 162, 84, 2.6, 'gold'), ci('top', 118, 30, 1.2, 'dk'), ci('top', 162, 30, 1.2, 'dk'), ci('top', 118, 84, 1.2, 'dk'), ci('top', 162, 84, 1.2, 'dk'), chip('top', 88, 15, 6, 6, 3, 'lr'), chip('top', 88, 30, 6, 6, 3, 'lr'), chip('top', 88, 45, 6, 6, 3, 'lr'), chip('top', 88, 60, 6, 6, 3, 'lr'), chip('top', 88, 75, 6, 6, 3, 'lr'), chip('top', 88, 90, 6, 6, 3, 'lr'), caps('top', [[66, 20], [66, 36], [66, 52], [66, 68], [66, 84], [66, 100]], 3.2), chip('top', 210, 30, 8, 8, 4, 'all'), chip('top', 30, 90, 7, 7, 3, 'all')])],
    parts: [
      { id: 'gpu-cip', n: 'Grafický čip', en: 'GPU die',
        d: 'Tisíce jednodušších výpočetních jader, která pracují souběžně na stejném typu úlohy.',
        rel: ['vram', 'gpu-vrm', 'gpu-chladic'],
        e: [0, 0, 100],
        b: [
          BX([123, 40, 0], [34, 34, 1.4], 'pcb', [caps('top', [[3, 3], [31, 3], [3, 31], [31, 31]], 1.2)]),
          BX([129, 46, 1.4], [22, 22, 0.8], 'metal', [rc('top', 2, 2, 18, 18, 'thin')])] },
      { id: 'vram', n: 'Grafická paměť (VRAM)', en: 'video memory',
        d: 'Paměťové čipy GDDR kolem grafického čipu. Drží textury, modely a vypočtený obraz.',
        rel: ['gpu-cip'],
        e: [0, 0, 70],
        b: [
          BX([166, 64, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([166, 41, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([107, 64, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([107, 41, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([144, 81, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([126, 81, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([144, 21, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')]),
          BX([126, 21, 0], [14, 12, 1.1], 'dark', [ci('top', 1.6, 1.6, 0.7, 'lt'), ln('top', [[4, 5], [11, 5]], 'chipl'), ln('top', [[4, 7.5], [10, 7.5]], 'chipl')])] },
      { id: 'gpu-vrm', n: 'Napájecí obvody karty', en: 'VRM',
        d: 'Mění 12 V ze zdroje na nízké napětí pro grafický čip a paměti.',
        rel: ['gpu-cip', 'gpu-napajeni'],
        e: [0, 0, 60],
        b: [
          BX([73, 14, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')]),
          BX([73, 29, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')]),
          BX([73, 44, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')]),
          BX([73, 59, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')]),
          BX([73, 74, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')]),
          BX([73, 89, 0], [11, 11, 7], 'dark', [rc('top', 1.5, 1.5, 8, 8, 'thin')])] },
      { id: 'gpu-chladic', n: 'Chladič a ventilátory', en: 'cooler',
        d: 'Výkonná karta může mít příkon přes 300 W, proto má masivní chladič s tepelnými trubicemi.',
        rel: ['gpu-cip'],
        e: [0, 0, 190],
        b: [
          { ...BX([8, 6, 3], [262, 100, 21], 'metal', [lines('py', 1, 1, 260, 19, 70, 'v', 'thin'), ln('px', [[20, 4], [80, 4]], 'thin')]), r: 0 },
          BX([0, 0, 24], [280, 112, 12], 'dark', [ci('top', 48, 56, 47, 'thin'), ci('top', 140, 56, 47, 'thin'), ci('top', 232, 56, 47, 'thin'), fan('top', 48, 56, 44), fan('top', 140, 56, 44), fan('top', 232, 56, 44), lines('px', 8, 3, 96, 6, 6, 'u', 'thin')])] },
      { id: 'pcie-konektor', n: 'Konektor PCI Express', en: 'PCIe edge connector',
        d: 'Zlacené kontakty zasunuté do slotu x16 na základní desce. Vedou data i část napájení.',
        rel: ['pcie', 'gpu-cip'],
        e: [0, -40, -30],
        b: [
          BX([155, -8, -1.6], [71.2, 8, 1.6], 'pcb', [grid('top', 0, 0, 71.2, 7.2, 71, 1, 'gold')]),
          BX([227.8, -8, -1.6], [11.6, 8, 1.6], 'pcb', [grid('top', 0, 0, 11.6, 7.2, 11, 1, 'gold')])] },
      { id: 'gpu-napajeni', n: 'Přídavné napájení', en: 'power connectors',
        d: 'Výkonné karty berou ze zdroje stovky wattů přes 8pinové nebo 16pinové konektory.',
        rel: ['gpu-vrm', 'zdroj'],
        e: [0, 40, 25],
        b: [
          BX([30, 100, 0], [21, 10, 8.8], 'dark', [pins('py', 1.5, 0.5, 6, 2, 3, 'mf'), hole('py', 4.6, 7.1, 1.3, 1, 0.35), hole('py', 7.6, 7.1, 1.3, 1, 0.35), hole('py', 10.6, 7.1, 1.3, 1, 0.35), hole('py', 13.6, 7.1, 1.3, 1, 0.35)]),
          BX([37, 106, 8.8], [7, 4, 1.2], 'dark')] },
      { id: 'vystupy', n: 'Video výstupy', en: 'display outputs',
        d: 'Konektory DisplayPort a HDMI pro monitory.',
        rel: ['gpu-cip', 'monitor'],
        e: [80, 0, 0],
        b: [
          BX([266, 6, 0], [14, 86, 7], 'metal'),
          BX([280, -4, -6], [2, 120, 44], 'metal', [port('px', 9, 7.5, 'dp'), port('px', 30, 7.5, 'dp'), port('px', 51, 7.5, 'dp'), port('px', 73, 7.2, 'hdmi'), slots('px', 8, 20, 104, 18, 9, 'v'), scr('px', 116, 40, 2)])] }
    ] },
  zdroj: {
    n: 'Zdroj', lvl: 2,
    intro: 'Zdroj s odejmutým víkem. Proud prochází zleva doprava: filtr, usměrňovač, PFC, spínací tranzistory, transformátor a výstupní kondenzátory.',
    base: [
      BX([0, 0, -3], [150, 140, 3], 'metal', [tr('top', 10, 60, 130, 70, 12, 8), caps('top', [[60, 50], [70, 50], [140, 50], [140, 60]], 3)]),
      BX([0, 0, 0], [3, 140, 60], 'metal', [port('px', 108, 32, 'btn'), lines('px', 10, 10, 80, 44, 12, 'v', 'thin')]),
      BX([3, 0, 0], [147, 3, 60], 'metal'),
      BX([4, 4, 0], [142, 132, 1.6], 'pcb')],
    parts: [
      { id: 'filtr', n: 'Vstupní filtr', en: 'EMI filter',
        d: 'Brání tomu, aby rušení ze zdroje pronikalo zpět do elektrické sítě a naopak.',
        rel: ['usmernovac'],
        e: [-90, -40, 70],
        b: [
          BX([8, 8, 1.6], [20, 18, 18], 'dark', [ci('top', 10, 9, 7, 'gold'), ci('top', 10, 9, 3, 'dk')]),
          BX([8, 30, 1.6], [18, 8, 13], 'paper', [rc('py', 3, 3, 12, 7, 'thin')]),
          BX([30, 30, 1.6], [6, 12, 9], 'dark')] },
      { id: 'usmernovac', n: 'Usměrňovač', en: 'rectifier',
        d: 'Změní střídavé napětí sítě na stejnosměrné, přibližně 325 V.',
        rel: ['filtr', 'pfc'],
        e: [-10, -90, 100],
        b: [
          BX([44, 10, 1.6], [24, 7, 26], 'dark', [lines('py', 2, 4, 20, 18, 4, 'u', 'thin')])] },
      { id: 'pfc', n: 'Obvod PFC', en: 'power factor correction',
        d: 'Korekce účiníku: zařídí, aby zdroj odebíral ze sítě proud rovnoměrně, a ne v krátkých špičkách.',
        rel: ['usmernovac', 'spinac'],
        e: [10, -50, 140],
        b: [
          CY(90, 28, 1.6, 16, 14, 'gold', [ci('top', 16, 16, 7, 'dk'), ci('top', 16, 16, 12, 'thin')]),
          CY(124, 26, 1.6, 12, 46, 'metal', [ln('top', [[12, 4], [12, 20]], 'thin')])] },
      { id: 'spinac', n: 'Spínací tranzistory', en: 'switching transistors',
        d: 'Spínají napětí desítky tisíckrát za sekundu. Díky vysoké frekvenci stačí malý a lehký transformátor.',
        rel: ['pfc', 'transformator'],
        e: [0, 50, 100],
        b: [
          BX([30, 58, 1.6], [80, 5, 40], 'metal', [lines('py', 4, 4, 72, 32, 9, 'v', 'thin'), lines('top', 2, 0, 76, 5, 16, 'v', 'thin')]),
          BX([36, 63, 1.6], [8, 4, 12], 'dark'),
          BX([56, 63, 1.6], [8, 4, 12], 'dark'),
          BX([76, 63, 1.6], [8, 4, 12], 'dark')] },
      { id: 'transformator', n: 'Transformátor', en: 'transformer',
        d: 'Sníží napětí a galvanicky oddělí výstup od sítě, takže na součástkách není nebezpečné napětí.',
        rel: ['spinac', 'kondenzatory'],
        e: [0, 40, 165],
        b: [
          BX([40, 82, 1.6], [32, 30, 30], 'dark', [rc('top', 4, 4, 24, 22, 'lt'), lines('px', 3, 4, 24, 22, 5, 'u', 'thin'), rc('py', 2, 4, 28, 22, 'gold')])] },
      { id: 'kondenzatory', n: 'Kondenzátory', en: 'capacitors',
        d: 'Vyhlazují výstupní napětí, aby bylo co nejstálejší.',
        rel: ['transformator'],
        e: [80, 50, 120],
        b: [
          CY(96, 90, 1.6, 6, 18, 'metal', [ln('top', [[3, 6], [9, 6]], 'thin'), ln('top', [[6, 3], [6, 9]], 'thin')]),
          CY(112, 90, 1.6, 6, 18, 'metal', [ln('top', [[3, 6], [9, 6]], 'thin'), ln('top', [[6, 3], [6, 9]], 'thin')]),
          CY(96, 108, 1.6, 6, 18, 'metal', [ln('top', [[3, 6], [9, 6]], 'thin'), ln('top', [[6, 3], [6, 9]], 'thin')]),
          CY(112, 108, 1.6, 6, 18, 'metal', [ln('top', [[3, 6], [9, 6]], 'thin'), ln('top', [[6, 3], [6, 9]], 'thin')]),
          CY(130, 99, 1.6, 7, 24, 'metal', [ln('top', [[3, 7], [11, 7]], 'thin'), ln('top', [[7, 3], [7, 11]], 'thin')])] },
      { id: 'ventilator-zdroje', n: 'Ventilátor zdroje', en: 'PSU fan',
        d: 'Chladí vnitřek zdroje. Kvalitní zdroje ho při malé zátěži zastaví úplně.',
        rel: ['spinac', 'transformator'],
        e: [0, 0, 220],
        b: [
          BX([0, 0, 64], [150, 140, 6], 'metal', [ci('top', 75, 70, 66, 'dk2'), fan('top', 75, 70, 62), ci('top', 75, 70, 66, 'thin'), ci('top', 75, 70, 50, 'thin'), ci('top', 75, 70, 34, 'thin'), ln('top', [[9, 70], [141, 70]], 'thin'), ln('top', [[75, 4], [75, 136]], 'thin'), scr('top', 10, 10, 3), scr('top', 140, 10, 3), scr('top', 10, 130, 3), scr('top', 140, 130, 3)])] }
    ] },
  ram: {
    n: 'Modul RAM', lvl: 2,
    intro: 'Modul operační paměti DDR5 (asi 13 × 3 cm). Pod pasivním chladičem jsou paměťové čipy, uprostřed řídicí obvody.',
    base: [],
    parts: [
      { id: 'dram-cip', n: 'Paměťové čipy DRAM', en: 'DRAM chips',
        d: 'V čipech jsou miliardy paměťových buněk. Každá buňka uchová jeden bit jako elektrický náboj.',
        rel: ['pmic', 'ram-kontakty'],
        child: 'dram-cip',
        e: [0, 0, 22],
        b: [
          BX([6, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([18, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([30, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([42, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([54, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([78, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([90, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([102, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([114, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')]),
          BX([126, 6, 1.2], [10, 13, 1], 'dark', [ci('top', 1.5, 1.5, 0.6, 'lt'), ln('top', [[3, 6], [8, 6]], 'chipl'), ln('top', [[3, 8.5], [7, 8.5]], 'chipl')])] },
      { id: 'spd', n: 'Čip SPD', en: 'serial presence detect',
        d: 'Malá paměť s údaji o modulu (kapacita, rychlost, časování). Základní deska je čte při startu.',
        rel: ['ram-kontakty', 'uefi'],
        e: [0, 0, 40],
        b: [
          BX([67.5, 20, 1.2], [4, 4, 0.8], 'dark')] },
      { id: 'pmic', n: 'Řídicí obvod napájení (PMIC)', en: 'power management IC',
        d: 'U pamětí DDR5 je regulátor napětí přímo na modulu, ne na základní desce.',
        rel: ['dram-cip'],
        e: [0, 0, 32],
        b: [
          BX([66.5, 8, 1.2], [9, 9, 1.2], 'dark')] },
      { id: 'ram-pcb', n: 'Plošný spoj modulu', en: 'module PCB',
        d: 'Vícevrstvá destička, která propojuje čipy s kontakty.',
        rel: ['dram-cip', 'ram-kontakty'],
        e: [0, 0, 0],
        b: [
          BX([0, 0, 0], [133, 31, 1.2], 'pcb', [ln('top', [[20, 22], [60, 22]], 'thin'), ln('top', [[80, 22], [120, 22]], 'thin')])] },
      { id: 'ram-kontakty', n: 'Kontakty', en: 'edge connector',
        d: 'Modul DDR5 má 288 kontaktů a zářez mimo střed, aby nešel zasunout obráceně.',
        rel: ['dimm', 'ram-pcb'],
        e: [0, 25, -8],
        b: [
          BX([2, 31, 0], [60, 4, 1.2], 'gold', [lines('top', 1, 0, 58, 4, 24, 'v', 'thin')]),
          BX([66, 31, 0], [65, 4, 1.2], 'gold', [lines('top', 1, 0, 63, 4, 26, 'v', 'thin')])] },
      { id: 'ram-chladic', n: 'Pasivní chladič', en: 'heat spreader',
        d: 'Plech, který pomáhá rozvádět teplo. Běžné moduly ho mít nemusí.',
        rel: ['dram-cip'],
        e: [0, 0, 55],
        b: [
          BX([-1, -1, 2.6], [135, 28, 1.2], 'metal', [rc('top', 10, 6, 40, 12, 'thin'), lab('top', 60, 6, 50, 14)])] }
    ] },
  ssd: {
    n: 'SSD M.2', lvl: 2,
    intro: 'Polovodičový disk ve tvaru destičky 22 × 80 mm: řadič, mezipaměť a paměťové čipy NAND.',
    base: [],
    parts: [
      { id: 'radic', n: 'Řadič', en: 'controller',
        d: 'Malý procesor disku. Rozkládá zápisy rovnoměrně mezi buňky, opravuje chyby a s počítačem komunikuje protokolem NVMe.',
        rel: ['nand', 'dram-cache', 'm2-konektor'],
        e: [0, 0, 16],
        b: [
          BX([5, 5, 0.8], [12, 12, 1.2], 'dark', [ci('top', 2, 2, 0.8, 'lt'), ln('top', [[3, 6], [9, 6]], 'chipl'), ln('top', [[3, 8], [8, 8]], 'chipl')])] },
      { id: 'nand', n: 'Paměťové čipy NAND flash', en: 'NAND flash',
        d: 'Uchovávají data i bez napájení. Buňky jsou naskládané ve stovkách vrstev nad sebou.',
        rel: ['radic'],
        child: 'nand',
        e: [0, 0, 30],
        b: [
          BX([32, 3, 0.8], [18, 16, 1.4], 'dark', [lab('top', 3, 3, 12, 10)]),
          BX([54, 3, 0.8], [18, 16, 1.4], 'dark', [lab('top', 3, 3, 12, 10)])] },
      { id: 'dram-cache', n: 'Mezipaměť DRAM', en: 'DRAM cache',
        d: 'Drží tabulku, ve které řadič hledá, kde na disku leží která data. Levnější disky ji nemají.',
        rel: ['radic'],
        e: [0, 0, 22],
        b: [
          BX([20, 6, 0.8], [8, 10, 1], 'dark')] },
      { id: 'm2-konektor', n: 'Konektor M.2', en: 'M.2 edge connector',
        d: 'Zlacené kontakty s výřezem (klíčem) M, který zapadne do slotu M.2.',
        rel: ['m2', 'radic'],
        e: [25, 0, -6],
        b: [
          BX([80, 1, 0], [4, 13, 0.8], 'gold'),
          BX([80, 15.5, 0], [4, 5.5, 0.8], 'gold')] },
      { id: 'ssd-pcb', n: 'Plošný spoj 2280', en: 'PCB',
        d: 'Číslo 2280 znamená rozměr 22 × 80 mm.',
        rel: ['radic', 'nand'],
        e: [0, 0, 0],
        b: [
          BX([0, 0, 0], [80, 22, 0.8], 'pcb', [ci('top', 2, 11, 1.6, 'lt'), ln('top', [[17, 11], [20, 11]], 'thin'), ln('top', [[28, 11], [32, 11]], 'thin')])] }
    ] },
  hdd: {
    n: 'Pevný disk', lvl: 2,
    intro: 'Pevný disk s odejmutým víkem: plotny na vřetenu, raménko s hlavami a elektronika na spodní straně.',
    base: [],
    parts: [
      { id: 'plotny', n: 'Plotny', en: 'platters',
        d: 'Hliníkové nebo skleněné disky s magnetickou vrstvou. Otáčejí se typicky 5 400 nebo 7 200krát za minutu.',
        rel: ['hlava', 'vreteno'],
        b: [
          CY(55, 51, 8, 47, 1.3, 'metal', [ci('top', 47, 47, 32, 'thin'), ci('top', 47, 47, 12, 'lt')], [0, 0, 60]),
          CY(55, 51, 13, 47, 1.3, 'metal', [ci('top', 47, 47, 32, 'thin'), ci('top', 47, 47, 12, 'lt')], [0, 0, 95])] },
      { id: 'hlava', n: 'Čtecí a zápisová hlava', en: 'read/write head',
        d: 'Vznáší se nad plotnou na tenkém polštáři vzduchu a čte i zapisuje magnetické stopy.',
        rel: ['plotny', 'ramenko'],
        e: [50, 20, 72],
        b: [
          BX([62, 78.5, 15], [8, 7, 1.5], 'dark')] },
      { id: 'ramenko', n: 'Raménko s aktuátorem', en: 'actuator arm',
        d: 'Cívka v poli silného magnetu natáčí raménko s hlavami nad správnou stopu.',
        rel: ['hlava', 'hdd-elektronika'],
        e: [50, 20, 40],
        b: [
          CY(125, 82, 4, 9, 16, 'metal'),
          BX([70, 78, 16], [55, 8, 2], 'metal'),
          BX([116, 62, 4], [26, 12, 8], 'dark')] },
      { id: 'vreteno', n: 'Motor vřetena', en: 'spindle motor',
        d: 'Roztáčí plotny na stálé otáčky.',
        rel: ['plotny', 'hdd-elektronika'],
        under: 1,
        e: [0, 0, 25],
        b: [
          CY(55, 51, 4, 11, 16, 'metal', [ci('top', 11, 11, 4, 'thin')])] },
      { id: 'hdd-elektronika', n: 'Řídicí elektronika', en: 'controller board',
        d: 'Deska s řadičem a mezipamětí na spodní straně disku.',
        rel: ['ramenko', 'vreteno', 'sata'],
        e: [0, 0, -60],
        b: [
          BX([4, 4, -3], [139, 94, 1.6], 'pcb', [rc('top', 20, 20, 18, 18, 'dk'), rc('top', 50, 22, 14, 14, 'dk'), rc('top', 80, 60, 12, 10, 'dk'), rc('top', 120, 40, 14, 8, 'dk'), tr('top', 10, 10, 120, 75, 10, 5), chip('top', 20, 20, 18, 18, 5, 'all'), chip('top', 50, 22, 14, 14, 4, 'lr')]),
          BX([141, 14, -9], [7, 46, 7.5], 'dark', [port('px', 3, 1.8, 'sata'), hole('px', 17, 2.8, 22, 1.9, 0.7), hole('px', 17, 1.4, 1.6, 1.5, 0.4), ln('px', [[19, 3.6], [38.5, 3.6]], 'cont')])] },
      { id: 'hdd-pouzdro', n: 'Pouzdro', en: 'enclosure',
        d: 'Uzavřené pouzdro chrání vnitřek před prachem. Některé velké disky jsou plněné heliem.',
        rel: ['plotny'],
        e: [0, 0, 0],
        b: [
          BX([0, 0, 0], [147, 102, 4], 'metal'),
          BX([0, 0, 4], [147, 3, 18], 'metal'),
          BX([0, 3, 4], [3, 99, 18], 'metal'),
          BX([0, 0, 22], [147, 102, 2], 'metal', [rc('top', 20, 15, 60, 40, 'lt'), ci('top', 55, 51, 4, 'thin')], [0, 0, 150])] }
    ] },
  procesor: {
    n: 'Procesor', lvl: 3,
    intro: 'Procesor sundaný z patice, rozložený do vrstev: víčko, teplovodivá vrstva, čipy, substrát a kontaktní plošky.',
    base: [],
    parts: [
      { id: 'ihs', n: 'Tepelný rozvaděč (víčko)', en: 'integrated heat spreader',
        d: 'Kovové víčko, které chrání čip a rozvádí teplo do chladiče.',
        rel: ['tim', 'chladic'],
        e: [0, 0, 34],
        b: [
          BX([2, 2, 2], [41, 33.5, 2.8], 'metal', [rc('top', 3, 3, 35, 27.5, 'thin'), lab('top', 8, 8, 25, 14), rc('top', 1, 1, 3, 3, 'gold')])] },
      { id: 'tim', n: 'Teplovodivá vrstva pod víčkem', en: 'thermal interface',
        d: 'Pájka nebo pasta mezi čipem a víčkem.',
        rel: ['ihs', 'cip'],
        e: [0, 0, 24],
        b: [
          BX([6, 8, 1.8], [31, 24, 0.2], 'gold')] },
      { id: 'cip', n: 'Čip (die)', en: 'die',
        d: 'Křemíková destička s vlastními obvody procesoru. Některé procesory mají pod víčkem několik menších čipů (chipletů).',
        rel: ['tim', 'substrat'],
        child: 'cip',
        e: [0, 0, 15],
        b: [
          BX([7, 9, 1.2], [9, 10, 0.6], 'metal'),
          BX([7, 21, 1.2], [9, 10, 0.6], 'metal'),
          BX([21, 10, 1.2], [15, 20, 0.6], 'metal')] },
      { id: 'substrat', n: 'Substrát', en: 'substrate',
        d: 'Malý vícevrstvý plošný spoj, který rozvádí tisíce spojů z čipu na kontakty.',
        rel: ['cip', 'kontakty', 'smd'],
        e: [0, 0, 0],
        b: [
          BX([0, 0, 0], [45, 37.5, 1.2], 'pcb', [ln('top', [[16, 15], [21, 15]], 'thin'), ln('top', [[16, 26], [21, 24]], 'thin'), caps('top', [[3, 4], [3, 8], [3, 12], [42, 4], [42, 8], [42, 12], [3, 26], [3, 30], [42, 26], [42, 30]], 0.6)])] },
      { id: 'kontakty', n: 'Kontaktní plošky', en: 'LGA pads',
        d: 'U patice LGA má procesor jen ploché plošky a pružné kolíky jsou v patici na desce.',
        rel: ['substrat', 'socket'],
        e: [0, 0, -14],
        b: [
          BX([1, 1, -0.3], [43, 35.5, 0.3], 'pcb', [dots('top', 1, 1, 41, 33.5, 40, 33, 'gl', 0.3), rc('top', 15, 12, 13, 11, 'thin')])] },
      { id: 'smd', n: 'Kondenzátory na substrátu', en: 'SMD capacitors',
        d: 'Drobné kondenzátory stabilizují napájení přímo u čipu.',
        rel: ['substrat'],
        e: [0, 0, 8],
        b: [
          BX([1, 1, 1.2], [2.5, 1.2, 0.5], 'dark'),
          BX([5, 1, 1.2], [2.5, 1.2, 0.5], 'dark'),
          BX([39, 1, 1.2], [2.5, 1.2, 0.5], 'dark'),
          BX([41, 34.5, 1.2], [2.5, 1.2, 0.5], 'dark'),
          BX([1, 34.5, 1.2], [2.5, 1.2, 0.5], 'dark'),
          BX([42, 16, 1.2], [2.5, 1.2, 0.5], 'dark')] }
    ] },
  cip: {
    n: 'Čip procesoru', lvl: 3,
    intro: 'Křemíkový čip procesoru shora. Bloky obvodů mají každý jinou úlohu; nejvíc plochy zabírají jádra a cache.',
    base: [
      BX([0, 0, -4], [120, 92, 4], 'metal', [tr('top', 2, 2, 116, 88, 18, 13)])],
    parts: [
      { id: 'jadra', heslo: 'jadro', n: 'Jádra procesoru', en: 'cores',
        d: 'Každé jádro umí samostatně vykonávat program. Dnešní procesory mají obvykle 6 až 24 jader.',
        rel: ['l3', 'propojeni'],
        child: 'jadro',
        e: [0, 0, 30],
        b: [
          BX([4, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([18, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([32, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([46, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([60, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([74, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([88, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')]),
          BX([102, 4, 0], [12, 24, 3], 'paper', [rc('top', 1, 1, 10, 7, 'thin'), rc('top', 1, 10, 4, 6, 'dk'), rc('top', 6, 10, 5, 12, 'thin')])] },
      { id: 'l3', n: 'Sdílená cache L3', en: 'L3 cache',
        d: 'Rychlá paměť SRAM společná pro všechna jádra. Zabírá velkou část plochy čipu.',
        rel: ['jadra', 'radic-pameti'],
        e: [0, 0, 18],
        b: [
          BX([4, 31, 0], [110, 20, 3], 'gold', [grid('top', 2, 2, 106, 16, 12, 2, 'thin'), lab('top', 40, 6, 30, 8)])] },
      { id: 'radic-pameti', n: 'Řadič paměti', en: 'memory controller',
        d: 'Řídí komunikaci s moduly RAM.',
        rel: ['l3', 'ram'],
        e: [-20, 20, 22],
        b: [
          BX([4, 55, 0], [28, 33, 3], 'dark', [lines('top', 3, 3, 22, 27, 5, 'u', 'thin')])] },
      { id: 'igpu', n: 'Grafické jádro (iGPU)', en: 'integrated GPU',
        d: 'Jednodušší grafický čip přímo v procesoru. Stačí pro kancelář i video.',
        rel: ['radic-pameti', 'propojeni'],
        e: [0, 20, 40],
        b: [
          BX([36, 55, 0], [40, 33, 3], 'pcb', [grid('top', 2, 2, 36, 29, 6, 4, 'thin'), lab('top', 10, 10, 20, 12)])] },
      { id: 'propojeni', n: 'Vnitřní propojení', en: 'interconnect',
        d: 'Síť sběrnic (kruh nebo mřížka), po které si jádra, cache a řadiče předávají data.',
        rel: ['jadra', 'l3', 'io-cast'],
        e: [0, 0, 8],
        b: [
          BX([2, 29, 3], [114, 1.5, 0.6], 'gold'),
          BX([2, 52, 3], [114, 1.5, 0.6], 'gold')] },
      { id: 'io-cast', n: 'Vstupy a výstupy', en: 'I/O',
        d: 'Řadiče linek PCI Express a USB, kterými procesor komunikuje s grafickou kartou, SSD a čipovou sadou.',
        rel: ['propojeni', 'pcie', 'm2'],
        e: [20, 20, 26],
        b: [
          BX([80, 55, 0], [36, 33, 3], 'dark', [lines('top', 3, 3, 30, 27, 6, 'u', 'thin')])] }
    ] },
  'dram-cip': {
    n: 'Čip DRAM', lvl: 3,
    intro: 'Uvnitř paměťového čipu jsou pravidelná pole buněk (banky), mezi nimi dekodéry adres a snímací zesilovače.',
    base: [
      BX([0, 0, -4], [120, 70, 4], 'metal', [tr('top', 2, 2, 116, 66, 12, 17)])],
    parts: [
      { id: 'banky', n: 'Paměťové banky', en: 'banks',
        d: 'Pole buněk uspořádaná do řádků a sloupců. Banky mohou pracovat souběžně.',
        rel: ['dekodery', 'zesilovace'],
        e: [0, 0, 25],
        b: [
          BX([4, 4, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([33, 4, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([62, 4, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([91, 4, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([4, 40, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([33, 40, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([62, 40, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')]),
          BX([91, 40, 0], [24, 26, 2], 'paper', [grid('top', 1, 1, 22, 24, 8, 8, 'thin')])] },
      { id: 'bunka-dram-odkaz', heslo: 'bunka-dram', n: 'Paměťová buňka DRAM', en: 'DRAM cell',
        d: 'Jeden tranzistor a jeden kondenzátor uchovají jeden bit.',
        rel: ['banky'],
        child: 'bunka-dram',
        e: [0, 0, 70],
        b: [
          BX([5, 5, 2], [3, 3, 2], 'dark')] },
      { id: 'zesilovace', n: 'Snímací zesilovače', en: 'sense amplifiers',
        d: 'Rozpoznají nepatrný náboj buňky jako 0 nebo 1 a hned ho obnoví.',
        rel: ['banky'],
        e: [0, 0, 40],
        b: [
          BX([4, 31, 0], [112, 8, 2], 'gold', [lines('top', 2, 1, 108, 6, 24, 'v', 'thin')])] },
      { id: 'dekodery', n: 'Dekodéry adres', en: 'address decoders',
        d: 'Z adresy vyberou správný řádek a sloupec buněk.',
        rel: ['banky'],
        e: [0, 0, 12],
        b: [
          BX([28.5, 4, 0], [4, 62, 2], 'dark'),
          BX([57.5, 4, 0], [4, 62, 2], 'dark'),
          BX([86.5, 4, 0], [4, 62, 2], 'dark')] }
    ] },
  nand: {
    n: 'Čip 3D NAND', lvl: 3,
    intro: 'Čip 3D NAND v řezu: vrstvy naskládané nad sebou, provrtané svislými sloupky. Každé křížení sloupku s vrstvou je jedna buňka.',
    base: [
      BX([-4, -4, -6], [108, 68, 6], 'metal')],
    parts: [
      { id: 'vrstvy', n: 'Vrstvy buněk', en: 'layers',
        d: 'Buňky jsou naskládané ve stovkách vrstev nad sebou jako patra mrakodrapu.',
        rel: ['bloky'],
        b: [
          BX([0, 0, 0], [100, 60, 4], 'paper', null, [0, 0, 0]),
          BX([0, 0, 5], [100, 60, 4], 'metal', null, [0, 0, 6]),
          BX([0, 0, 10], [100, 60, 4], 'paper', null, [0, 0, 12]),
          BX([0, 0, 15], [100, 60, 4], 'metal', null, [0, 0, 18]),
          BX([0, 0, 20], [100, 60, 4], 'paper', null, [0, 0, 24]),
          BX([0, 0, 25], [100, 60, 4], 'metal', null, [0, 0, 30]),
          BX([0, 0, 30], [100, 60, 4], 'paper', null, [0, 0, 36]),
          BX([0, 0, 35], [100, 60, 4], 'metal', null, [0, 0, 42])] },
      { id: 'bloky', n: 'Bloky a stránky', en: 'blocks and pages',
        d: 'Zapisuje se po stránkách, mazat jde jen celé bloky. Proto SSD potřebuje chytrý řadič.',
        rel: ['vrstvy', 'radic'],
        e: [0, 0, 60],
        b: [
          BX([0, 0, 40], [32, 60, 4], 'dark', [ci('top', 10, 18, 4, 'lt'), ci('top', 22, 18, 4, 'lt'), ci('top', 10, 42, 4, 'lt'), ci('top', 22, 42, 4, 'lt')]),
          BX([34, 0, 40], [32, 60, 4], 'dark', [ci('top', 10, 18, 4, 'lt'), ci('top', 22, 18, 4, 'lt'), ci('top', 10, 42, 4, 'lt'), ci('top', 22, 42, 4, 'lt')]),
          BX([68, 0, 40], [32, 60, 4], 'dark', [ci('top', 10, 18, 4, 'lt'), ci('top', 22, 18, 4, 'lt'), ci('top', 10, 42, 4, 'lt'), ci('top', 22, 42, 4, 'lt')])] },
      { id: 'bunka-nand-odkaz', heslo: 'bunka-nand', n: 'Paměťová buňka NAND', en: 'NAND cell',
        d: 'Tranzistor, který si pamatuje zachycený náboj i bez napájení.',
        rel: ['vrstvy'],
        child: 'bunka-nand',
        under: 1,
        e: [0, 0, 150],
        b: [
          CY(10, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(22, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(10, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(22, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(44, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(56, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(44, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(56, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(78, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(90, 18, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(78, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')]),
          CY(90, 42, 0, 3.6, 44, 'pcb', [ci('top', 3.6, 3.6, 1.6, 'dk')])] }
    ] },
  jadro: {
    n: 'Jádro procesoru', lvl: 4,
    intro: 'Jedno jádro procesoru a jeho funkční bloky. Vlastní výpočty dělají ALU a vektorová jednotka, ostatní bloky je zásobují daty a instrukcemi.',
    base: [
      BX([0, 0, -3], [100, 70, 3], 'metal', [tr('top', 2, 2, 96, 66, 14, 21)])],
    parts: [
      { id: 'dekoder', n: 'Dekodér instrukcí', en: 'instruction decoder',
        d: 'Rozloží instrukci programu na jednoduché vnitřní kroky.',
        rel: ['prediktor', 'alu', 'l1'],
        e: [0, 0, 30],
        b: [
          BX([4, 4, 0], [30, 18, 3], 'paper', [lines('top', 2, 2, 26, 14, 5, 'u', 'thin')])] },
      { id: 'prediktor', n: 'Prediktor skoků', en: 'branch predictor',
        d: 'Odhaduje, kterou větví program půjde, aby jádro nemuselo čekat. Trefí se ve velké většině případů.',
        rel: ['dekoder'],
        e: [0, 0, 45],
        b: [
          BX([4, 25, 0], [30, 14, 3], 'dark')] },
      { id: 'alu', n: 'Aritmeticko-logická jednotka (ALU)', en: 'arithmetic logic unit',
        d: 'Sčítá, odčítá a provádí logické operace s celými čísly.',
        rel: ['registry', 'dekoder'],
        e: [0, 0, 38],
        b: [
          BX([4, 43, 0], [24, 22, 3], 'pcb', [grid('top', 2, 2, 20, 18, 4, 3, 'thin')])] },
      { id: 'fpu', n: 'Vektorová jednotka', en: 'FPU / vector unit',
        d: 'Počítá s desetinnými čísly a umí jednou instrukcí zpracovat celou skupinu čísel.',
        rel: ['registry'],
        e: [0, 0, 52],
        b: [
          BX([31, 45, 0], [33, 20, 3], 'pcb', [lines('top', 2, 2, 29, 16, 6, 'v', 'thin')])] },
      { id: 'registry', n: 'Registry', en: 'registers',
        d: 'Nejrychlejší paměť přímo v jádře. Drží čísla, se kterými jádro právě počítá.',
        rel: ['alu', 'fpu', 'l1'],
        e: [0, 0, 64],
        b: [
          BX([31, 37, 0], [33, 5, 3], 'dark', [lines('top', 1, 1, 31, 3, 10, 'v', 'thin')])] },
      { id: 'l1', n: 'Cache L1', en: 'L1 cache',
        d: 'Nejmenší a nejrychlejší cache, oddělená pro instrukce a pro data.',
        rel: ['registry', 'l2', 'dekoder'],
        e: [0, 0, 20],
        b: [
          BX([38, 4, 0], [26, 30, 3], 'gold', [grid('top', 1, 1, 24, 28, 6, 6, 'thin')])] },
      { id: 'l2', n: 'Cache L2', en: 'L2 cache',
        d: 'Větší a o něco pomalejší cache každého jádra.',
        rel: ['l1', 'l3'],
        e: [0, 0, 15],
        b: [
          BX([68, 4, 0], [28, 62, 3], 'gold', [grid('top', 1, 1, 26, 60, 6, 12, 'thin')])] },
      { id: 'tranzistor-odkaz', heslo: 'tranzistor', n: 'Tranzistor', en: 'transistor',
        d: 'Elektricky ovládaný spínač. Ze tranzistorů se skládají hradla, z hradel všechny obvody jádra.',
        rel: ['alu', 'registry'],
        child: 'tranzistor',
        e: [0, 0, 90],
        b: [
          BX([12, 52, 3], [2.5, 2.5, 2], 'dark')] }
    ] },
  tranzistor: {
    n: 'Tranzistor', lvl: 4,
    intro: 'Tranzistor GAA (gate-all-around), jaký se používá v nejnovějších čipech. Rozměry jsou v nanometrech.',
    base: [
      BX([0, -5, -12], [130, 50, 12], 'metal', [lines('top', 2, 2, 126, 46, 10, 'v', 'thin')])],
    parts: [
      { id: 'source', n: 'Source (S)', en: 'source',
        d: 'Oblast, ze které proudí nosiče náboje do kanálu.',
        rel: ['kanal', 'drain'],
        e: [-40, 0, 0],
        b: [
          BX([0, 0, 0], [35, 40, 42], 'pcb', [rc('top', 8, 10, 18, 20, 'lt'), ci('top', 17, 20, 6, 'gold'), lines('py', 3, 4, 29, 34, 6, 'u', 'thin')])] },
      { id: 'drain', n: 'Drain (D)', en: 'drain',
        d: 'Oblast, do které nosiče náboje z kanálu odtékají.',
        rel: ['kanal', 'source'],
        e: [40, 0, 0],
        b: [
          BX([95, 0, 0], [35, 40, 42], 'pcb', [rc('top', 8, 10, 18, 20, 'lt'), ci('top', 17, 20, 6, 'gold'), lines('py', 3, 4, 29, 34, 6, 'u', 'thin')])] },
      { id: 'gate', n: 'Hradlo (gate)', en: 'gate',
        d: 'Napětí na hradle otevírá nebo zavírá kanál: tranzistor sepne (1) nebo rozepne (0).',
        rel: ['dielektrikum', 'kanal'],
        e: [0, 0, 110],
        b: [
          BX([48, 0, 0], [34, 40, 46], 'dark', [rc('top', 6, 8, 22, 24, 'thin'), rc('top', 10, 12, 14, 16, 'gold')])] },
      { id: 'kanal', n: 'Kanál', en: 'channel',
        d: 'U nejnovějších tranzistorů GAA tvoří kanál několik tenkých křemíkových pásků, které hradlo obklopuje ze všech stran.',
        rel: ['gate', 'source', 'drain'],
        under: 2,
        e: [0, 0, 0],
        b: [
          BX([35, 8, 6], [60, 24, 5], 'metal'),
          BX([35, 8, 18], [60, 24, 5], 'metal'),
          BX([35, 8, 30], [60, 24, 5], 'metal')] },
      { id: 'dielektrikum', n: 'Izolant hradla', en: 'gate dielectric',
        d: 'Vrstva tlustá jen několik atomů, která odděluje hradlo od kanálu.',
        rel: ['gate', 'kanal'],
        under: 1,
        e: [0, 0, 55],
        b: [
          BX([45, 5, 2], [40, 30, 38], 'glass')] }
    ] },
  'bunka-dram': {
    n: 'Buňka DRAM', lvl: 4,
    intro: 'Jeden bit operační paměti: přístupový tranzistor a kondenzátor, připojené na slovní a bitovou linku.',
    base: [
      BX([0, 0, -10], [100, 60, 10], 'metal')],
    parts: [
      { id: 'bd-tranzistor', n: 'Přístupový tranzistor', en: 'access transistor',
        d: 'Připojí kondenzátor k bitové lince, když je buňka vybraná.',
        rel: ['bd-kondenzator', 'slovni'],
        e: [0, 0, 0],
        b: [
          BX([30, 18, 0], [40, 24, 12], 'pcb', [rc('top', 15, 0, 10, 24, 'thin'), ci('top', 8, 12, 3, 'gold'), ci('top', 32, 12, 3, 'gold')])] },
      { id: 'bd-kondenzator', n: 'Kondenzátor', en: 'capacitor',
        d: 'Nabitý znamená 1, vybitý 0. Náboj pomalu uniká, proto se musí stále obnovovat.',
        rel: ['bd-tranzistor'],
        e: [0, 0, 70],
        b: [
          CY(60, 30, 18, 8, 72, 'metal', [ci('top', 8, 8, 4, 'thin')])] },
      { id: 'bitova', n: 'Bitová linka', en: 'bit line',
        d: 'Vodič, po kterém se bit čte a zapisuje.',
        rel: ['bd-tranzistor'],
        e: [0, -50, 40],
        b: [
          BX([0, 6, 22], [100, 8, 5], 'metal'),
          BX([34, 12, 12], [6, 6, 10], 'gold')] },
      { id: 'slovni', n: 'Slovní linka', en: 'word line',
        d: 'Vodič, který otevře přístupové tranzistory celého řádku najednou.',
        rel: ['bd-tranzistor'],
        e: [0, 60, 20],
        b: [
          BX([45, 0, 12], [10, 60, 6], 'dark')] }
    ] },
  'bunka-nand': {
    n: 'Buňka NAND', lvl: 4,
    intro: 'Jedna buňka 3D NAND: soustředné vrstvy kolem svislého křemíkového kanálu. Rozebráním je vytáhneš nad sebe.',
    base: [
      BX([10, 10, -8], [80, 80, 8], 'metal')],
    parts: [
      { id: 'bn-hradlo', n: 'Řídicí hradlo', en: 'control gate',
        d: 'Přiložené napětí buňku čte, zapisuje nebo maže.',
        rel: ['bn-past'],
        e: [0, 0, 160],
        b: [
          BX([20, 20, 30], [60, 60, 20], 'dark', [ci('top', 30, 30, 12, 'lt'), lines('py', 2, 3, 56, 14, 4, 'u', 'thin')])] },
      { id: 'bn-past', n: 'Vrstva pro záchyt náboje', en: 'charge trap',
        d: 'Zachycené elektrony mění, jak snadno tranzistor sepne. Tím si buňka pamatuje bity i bez napájení.',
        rel: ['bn-hradlo', 'bn-tunel'],
        under: 1,
        e: [0, 0, 110],
        b: [
          CY(50, 50, 30, 12, 20, 'gold', [ci('top', 12, 12, 9, 'dk')])] },
      { id: 'bn-tunel', n: 'Tunelový oxid', en: 'tunnel oxide',
        d: 'Tenký izolant, kterým elektrony při zápisu a mazání „protunelují“. Každý zápis ho trochu opotřebuje.',
        rel: ['bn-past', 'bn-kanal'],
        under: 2,
        e: [0, 0, 60],
        b: [
          CY(50, 50, 30, 9, 20, 'paper', [ci('top', 9, 9, 6, 'dk')])] },
      { id: 'bn-kanal', n: 'Kanál', en: 'channel',
        d: 'Svislý křemíkový sloupek, který prochází všemi vrstvami čipu.',
        rel: ['bn-tunel'],
        under: 3,
        e: [0, 0, 0],
        b: [
          CY(50, 50, 0, 6, 80, 'pcb', [ci('top', 6, 6, 3, 'dk')])] }
    ] }
};

/* ================= HESLA =================
   Jednotná šablona: n, en, zak (základní učivo), syn (synonyma pro hledání), k (odstavce; první věta = definice), zp (základní údaje),
   p (parametry 2026: [parametr, běžný počítač, špička]), o (historie: [rok, nadpis, text]), s (oddíly), omyl, tip, rel (viz též),
   port (ilustrace je nákres portu), b / cab / e (vlastní malý výkres u hesel, která nejsou na výkresech).
   Pořadí odpovídá systematice; zařazení do kategorií je v KATEGORIE. */
const HESLA = {
  typy: { n: 'Typy počítačů', en: 'types of computers', zak: true,
    syn: ['notebook', 'tablet', 'all-in-one', 'mini PC', 'herní konzole'],
    k: [
      'Počítače se liší podle toho, k čemu slouží a kde se používají. Uvnitř mají stejné součásti – procesor, paměť, úložiště a grafiku – ale v různé velikosti, výkonu a spotřebě. Čím menší počítač, tím víc součástí je napevno na jedné desce (paměť i SSD bývají připájené).'],
    zp: [
      ['Stolní počítač', 'nejvíc výkonu, snadné rozšíření'],
      ['Notebook', 'vše v jednom, baterie na 8–15 h'],
      ['Tablet a telefon', 'dotykový displej, úsporný procesor ARM (jiný druh procesoru než v PC, spotřebuje málo energie)'],
      ['Herní konzole', 'speciální počítač jen pro hry, připojený k televizi nebo přenosný (PlayStation 5, Xbox Series, Nintendo Switch 2); ovládá se herním ovladačem, hry se kupují v obchodě výrobce']],
    p: [
      ['Stolní počítač', '6–8 jader, 16–32 GB RAM', '16–24 jader, 128 GB RAM'],
      ['Notebook', '13–16″, 16 GB RAM, výdrž 8–15 h', 'herní notebooky s výkonnou grafikou'],
      ['Mini PC', '0,5–1 litr objemu', '—']],
    o: [
      ['1981', 'Osobní počítač', 'IBM PC zavádí „osobní počítač“ na stůl – do té doby se pracovalo na sálových počítačích a terminálech.'],
      ['1983', 'Přenosné počítače', 'Compaq Portable je „kufříkový“ klon PC vážící přes 12 kg.'],
      ['1989', 'Notebooky', 'Počítače velikosti sešitu s LCD displejem a baterií.'],
      ['1998', 'All-in-one', 'iMac G3 spojuje počítač a monitor do jednoho barevného těla.'],
      ['2008', 'Netbooky', 'Malé levné notebooky pro internet.'],
      ['2010', 'Tablety', 'iPad rozšiřuje dotykové tablety.'],
      ['2012', 'Raspberry Pi', 'Levný jednodeskový počítač pro výuku programování.'],
      ['2020', 'ARM v počítačích', 'Notebooky Apple s čipy M ukazují, že úsporné ARM procesory zvládnou i výkonnou práci.'],
      ['2026', 'AI počítače', 'Procesory mají vlastní jednotku pro umělou inteligenci (NPU); mini PC a notebooky tvoří většinu prodejů.']],
    s: [
      { h: 'Přehled typů', t: [['Typ', 'Typické použití', 'Zvláštnost'], [['Stolní počítač (tower, desktop)', 'práce, hry, výuka v učebně', 'nejvíc výkonu za peníze, snadný upgrade'], ['Malý počítač (SFF, mini PC, NUC)', 'kanceláře, školy, mediální centrum', 'tichý a úsporný, omezené rozšíření'], ['All-in-one', 'kancelář, recepce, domácnost', 'počítač je schovaný v monitoru'], ['Notebook', 'práce a studium kdekoli', 'baterie, vše v jednom; paměť bývá připájená'], ['Tablet a dva v jednom', 'čtení, kreslení perem, výuka', 'dotyková obrazovka, často architektura ARM'], ['Pracovní stanice', '3D, střih videa, výpočty', 'výkonné procesory, paměti ECC, profesionální grafika'], ['Server', 'služby pro mnoho uživatelů', 'běží nepřetržitě, zdvojené díly'], ['Jednodeskový počítač', 'výuka programování, elektronika', 'např. Raspberry Pi, celý počítač na jedné desce'], ['Chytrý telefon', 'komunikace, foto, aplikace', 'kapesní počítač s ARM procesorem'], ['Herní konzole', 'hry u televize nebo v ruce', 'stejný hardware u všech kusů, hry vyladěné přímo pro něj; uzavřený systém s obchodem výrobce']]] }],
    rel: ['skrin', 'server', 'procesor'],
    b: [
      BX([0, 0, 0], [180, 380, 400], 'dark', [slots('px', 30, 40, 120, 300, 10, 'v'), ci('px', 90, 370, 6, 'lt')]),
      BX([260, 120, 0], [320, 230, 14], 'metal', [grid('top', 20, 20, 280, 110, 14, 5, 'lt'), rc('top', 110, 150, 100, 60, 'lt')]),
      BX([260, 110, 14], [320, 8, 200], 'dark', [rc('py', 10, 10, 300, 180, 'screen')])] },
  schema: { n: 'Schéma počítače', en: 'computer block diagram', zak: true,
    k: [
      'Schéma ukazuje, jak spolu součásti počítače komunikují. Středem je procesor: přímo k němu je připojená operační paměť, grafická karta a nejrychlejší SSD. Pomalejší zařízení (USB, další disky, síť, zvuk) jsou připojená přes čipovou sadu, která s procesorem mluví jednou rychlou linkou.',
      'Rychlost propojení klesá od středu ven: procesor s pamětí si vyměňuje desítky gigabajtů za sekundu, disk SATA jen půl gigabajtu. Proto záleží na tom, kam je zařízení připojené – SSD v M.2 slotu u procesoru je mnohem rychlejší než disk na SATA.'],
    zp: [
      ['Procesor', 'zpracovává instrukce'],
      ['Operační paměť', 'drží rozpracovaná data, po vypnutí se smaže'],
      ['Úložiště', 'uchová data i bez napájení'],
      ['Vstup a výstup', 'klávesnice, myš, monitor, síť']],
    p: [
      ['Procesor – paměť (DDR5, 2 kanály)', 'kolem 90 GB/s', 'přes 120 GB/s'],
      ['Procesor – grafická karta (PCIe x16)', 'kolem 32–64 GB/s', '—'],
      ['Procesor – SSD (PCIe x4)', '8–16 GB/s', '—'],
      ['Procesor – čipová sada', 'kolem 8–16 GB/s', '—'],
      ['USB / SATA', '0,6–2,5 GB/s / 0,6 GB/s', 'USB4 až 10 GB/s']],
    o: [
      ['1945', 'Von Neumannovo schéma', 'John von Neumann popíše počítač, který má program uložený v paměti spolu s daty. Podle tohoto schématu se stavějí skoro všechny počítače dodnes.'],
      ['1981', 'Jedna sběrnice', 'V IBM PC jsou procesor, paměť i všechny karty na jedné společné sběrnici.'],
      ['90. léta', 'Severní a jižní můstek', 'Čipová sada má dva čipy: severní můstek propojuje procesor s pamětí a grafikou, jižní obsluhuje pomalá zařízení (disky, PCI, USB, zvuk).'],
      ['2003–2009', 'Paměť k procesoru', 'Řadič paměti se stěhuje do procesoru (AMD 2003, Intel 2008); severní můstek mizí.'],
      ['2011', 'Grafika v procesoru', 'Grafické jádro je na stejném čipu jako procesor.'],
      ['2020s', 'Systém na čipu', 'U čipů Apple M a notebooků je procesor, grafika i paměť v jednom pouzdře – data mají nejkratší cestu.']],
    s: [
      { h: 'Kudy tečou data dnes', html: SCHEMA_SVG },
      { h: 'Dříve: severní a jižní můstek (asi 1995–2010)', html: MOSTKY_SVG, p: ['Procesor tehdy obsahoval jen výpočetní jádro a cache. Vše ostatní obstarávala čipová sada ze dvou čipů. Severní můstek (northbridge, oranžově) byl blízko procesoru a obsluhoval rychlá zařízení: operační paměť (měl v sobě řadič paměti) a grafickou kartu přes slot AGP. S procesorem ho spojovala sběrnice FSB. Jižní můstek (southbridge, zeleně) obsluhoval pomalejší zařízení: disky IDE a SATA, sloty PCI, USB, zvuk, klávesnici a čip BIOSu.', 'Postupně se funkce severního můstku přestěhovaly do procesoru: nejdřív řadič paměti (AMD 2003, Intel 2008), pak linky PCI Express pro grafiku a grafické jádro. Dnešní čipová sada je vlastně bývalý jižní můstek.'] },
      { h: 'Von Neumannovo schéma (1945)', zak: true, html: VONNEUMANN_SVG, p: ['Matematik John von Neumann v roce 1945 popsal, z čeho se počítač skládá a jak pracuje. Počítač má pět částí: řadič, aritmeticko-logickou jednotku (ALU), operační paměť, vstupní a výstupní zařízení. Řadič a ALU dnes tvoří procesor.'], ul: ['Program i data jsou uložené ve stejné operační paměti jako čísla ve dvojkové soustavě – počítač se přeprogramuje jen změnou obsahu paměti, ne přepojením drátů.', 'Paměť je rozdělená na buňky stejné velikosti s adresami.', 'Instrukce se vykonávají postupně jedna za druhou; pořadí lze změnit skokem.', 'Cyklus procesoru: řadič načte z paměti instrukci (fetch), rozluští ji (decode), ALU ji provede (execute) a výsledek se uloží; pak se pokračuje další instrukcí.', 'Slabina: procesor i paměť sdílejí jednu cestu pro data i instrukce, takže procesor často čeká na paměť (von Neumannovo úzké hrdlo). Proto mají dnešní procesory vyrovnávací paměti cache a oddělené cache pro instrukce a data.'] }],
    rel: ['procesor', 'ram', 'zakladni-deska', 'chipset', 'pcie'],
    b: [
      BX([0, 0, 0], [80, 80, 20], 'metal', [rc('top', 15, 15, 50, 50, 'lt')]),
      BX([-120, 20, 0], [60, 40, 14], 'pcb'),
      BX([20, -110, 0], [40, 60, 14], 'dark'),
      BX([140, 20, 0], [60, 40, 14], 'dark')] },
  pcie: { n: 'Sloty PCI Express', en: 'PCIe slots', zak: true,
    syn: ['PCI Express', 'sběrnice', 'slot', 'ISA', 'PCI', 'AGP'],
    k: [
      'PCI Express je rychlé sériové propojení mezi procesorem a rozšiřujícími kartami nebo disky. Data jdou po linkách (lanes); každá linka má pár vodičů pro každý směr. Slot x16 má 16 linek a slouží pro grafickou kartu, x4 pro disky M.2, x1 pro menší karty.',
      'Každá generace PCIe zhruba zdvojnásobí rychlost jedné linky.'],
    zp: [
      ['Hlavní slot', 'PCIe x16 pro grafickou kartu'],
      ['Verze', 'PCIe 4.0 a 5.0']],
    p: [
      ['Generace na deskách', 'PCIe 4.0 a 5.0', 'PCIe 6.0 v serverech'],
      ['Rychlost linky', '2 GB/s (4.0), 4 GB/s (5.0) na směr', '8 GB/s (6.0)'],
      ['Slot x16', 'kolem 32 GB/s (4.0)', 'kolem 64 GB/s (5.0) na směr'],
      ['Linky z procesoru', '20–28', '—'],
      ['Specifikace', '—', 'PCIe 7.0 (2025)']],
    o: [
      ['1981', 'Sběrnice PC', 'IBM PC má 5 slotů s 8bitovou sběrnicí na 4,77 MHz; karty sdílejí jednu společnou sběrnici.'],
      ['1984', 'ISA', 'PC/AT rozšiřuje sloty na 16 bitů (8 MHz) – sběrnice ISA vydrží v počítačích přes 15 let.'],
      ['1992–1993', 'PCI', 'Sběrnice PCI (32 bitů, 33 MHz, 133 MB/s) se samočinným nastavením karet nahrazuje ISA.'],
      ['1997', 'AGP', 'Grafika dostává vlastní rychlý slot AGP.'],
      ['2003–2004', 'PCI Express 1.0', 'Sériové linky typu bod–bod místo sdílené sběrnice; 250 MB/s na linku.'],
      ['2007–2012', 'PCIe 2.0 a 3.0', 'Rychlost linky stoupá na 500 MB/s a téměř 1 GB/s.'],
      ['2019', 'PCIe 4.0', 'První spotřebitelské desky (AMD X570) a SSD s PCIe 4.0.'],
      ['2021–2022', 'PCIe 5.0', 'Intel Alder Lake a AMD AM5 přinášejí PCIe 5.0 pro grafiku a disky.'],
      ['2026', 'PCIe 6.0 v serverech', 'V počítačích vládne PCIe 5.0; servery přecházejí na PCIe 6.0, které posílá dva bity najednou (PAM4).']],
    rel: ['gpu', 'chipset', 'socket', 'karty'] },
  propojeni: { n: 'Vnitřní propojení', en: 'interconnect',
    k: [
      'Vnitřní propojení (interconnect) je síť sběrnic uvnitř procesoru, po které si jádra, cache, řadič paměti a vstupy a výstupy předávají data. Čím víc jader, tím důležitější je, aby propojení nebylo úzkým hrdlem.',
      'Intel používá kruhovou sběrnici (ring) v běžných procesorech a mřížku (mesh) v serverech, u procesorů skládaných z dlaždic (tiles) i propojení mezi nimi. AMD spojuje čiplety s jádry a čip vstupů a výstupů sběrnicí Infinity Fabric.'],
    p: [
      ['Topologie', 'kruh (ring), propojení čipletů', 'mřížka (mesh) v serverech'],
      ['Propustnost', 'desítky GB/s na čiplet', 'stovky GB/s až TB/s mezi dlaždicemi'],
      ['Spotřeba', 'jednotky wattů', 'u serverů desítky wattů']],
    o: [
      ['1981', 'Jedna vnější sběrnice', 'Procesor 8088 má jedinou vnější sběrnici; vnitřní propojení je jednoduché.'],
      ['2003–2008', 'HyperTransport a QPI', 'S řadičem paměti v procesoru přichází rychlé propojení bod–bod mezi procesory a čipovou sadou (AMD 2003, Intel 2008).'],
      ['2011', 'Kruhová sběrnice', 'Intel Sandy Bridge propojuje jádra, cache L3 a grafiku kruhem.'],
      ['2017', 'Infinity Fabric a mesh', 'AMD Ryzen spojuje bloky sběrnicí Infinity Fabric, Intel serverové procesory mřížkou.'],
      ['2019', 'Čiplety', 'Propojení vede mezi samostatnými čipy v jednom pouzdře.'],
      ['2023–2024', 'Dlaždice na podložce', 'Intel skládá procesor z dlaždic na křemíkové podložce (Foveros); propojení vede skrz ni.']],
    rel: ['jadro', 'l3', 'io-cast'] },
  'bit-bajt': { n: 'Bit a bajt', en: 'bit, byte', zak: true, vse: true,
    k: [
      'Bit je nejmenší jednotka informace: může mít hodnotu 0 nebo 1. Osm bitů tvoří bajt (B), který stačí na jeden znak textu nebo jedno číslo od 0 do 255.',
      'Velikost souborů, paměti a disků se udává v bajtech s předponami: kilobajt (kB), megabajt (MB), gigabajt (GB) a terabajt (TB). Výrobci disků počítají v desítkové soustavě (1 GB = 1 000 000 000 B), operační systém často ve dvojkové (1 GiB = 1 073 741 824 B) – proto se „1 TB“ disk ve Windows ukáže jako asi 931 GB.'],
    zp: [
      ['1 bajt', '8 bitů'],
      ['1 GB', 'miliarda bajtů'],
      ['1 TB', '1 000 GB']],
    o: [
      ['1956', 'Slovo bajt', 'Werner Buchholz z IBM zavádí slovo byte; osmibitový bajt se ustálí s IBM System/360 (1964).'],
      ['1981', 'Kilobajty', 'IBM PC má 16–256 KB paměti a disketu 160 KB.'],
      ['1998', 'Dvojkové předpony', 'Mezinárodní komise IEC zavádí předpony kibi, mebi, gibi, aby se odlišily od desítkových.'],
      ['2026', 'Terabajty', 'Běžný počítač má 16–32 GB paměti a 1–2 TB úložiště.']],
    s: [
      { h: 'Předpony', t: [['Jednotka', 'Desítková (SI)', 'Dvojková (IEC)'], [['kilo', '1 kB = 1 000 B', '1 KiB = 1 024 B'], ['mega', '1 MB = 1 000 kB', '1 MiB = 1 024 KiB'], ['giga', '1 GB = 1 000 MB', '1 GiB = 1 024 MiB'], ['tera', '1 TB = 1 000 GB', '1 TiB = 1 024 GiB']]] }],
    omyl: ['Disk „1 TB“ je vadný nebo ošizený, když Windows ukáže jen 931 GB.', 'Je v pořádku. Výrobce počítá v desítkové soustavě (1 TB = 1 000 000 000 000 B), Windows ve dvojkové (1 GiB = 1 073 741 824 B).'],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'gold'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  frekvence: { n: 'Frekvence a takt', en: 'frequency, clock rate', zak: true,
    k: [
      'Frekvence udává, kolikrát za sekundu se něco opakuje; jednotkou je hertz (Hz). Procesor pracuje v rytmu hodinového signálu (taktu): při 5 GHz proběhne pět miliard taktů za sekundu.',
      'Frekvence se objevuje i jinde: obnovovací frekvence monitoru (kolikrát za sekundu se překreslí obraz), frekvence pamětí, rádiové pásmo Wi-Fi (2,4, 5 a 6 GHz) nebo frekvence hlášení myši.'],
    zp: [
      ['1 Hz', 'jednou za sekundu'],
      ['1 GHz', 'miliardkrát za sekundu'],
      ['Procesor', '4–5 GHz']],
    o: [
      ['1981', '4,77 MHz', 'Procesor 8088 v IBM PC.'],
      ['2000', '1 GHz', 'AMD Athlon a Intel Pentium III překonávají 1 GHz.'],
      ['2004', 'Hranice 4 GHz', 'Vyšší takt naráží na spotřebu a teplo; výrobci přecházejí k více jádrům.'],
      ['2026', '5–6 GHz', 'Běžné procesory dosahují v režimu boost kolem 5 GHz, nejvýkonnější přes 6 GHz.']],
    omyl: ['Vyšší frekvence znamená vždy rychlejší procesor.', 'Záleží i na tom, kolik práce jádro udělá za jeden takt, a na počtu jader.'],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'lt'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  propustnost: { n: 'Rychlost přenosu dat', en: 'data rate, bandwidth', zak: true,
    k: [
      'Rychlost přenosu (propustnost) říká, kolik dat projde za sekundu. U sítí a portů se udává v bitech za sekundu (Mb/s, Gb/s), u disků a pamětí v bajtech za sekundu (MB/s, GB/s). Malé „b“ znamená bit, velké „B“ bajt – rozdíl je osminásobný.',
      'Skutečná rychlost bývá nižší než uvedená, protože část přenosu spotřebuje řízení a kontrola chyb.'],
    zp: [
      ['b/s', 'bity za sekundu (sítě, porty)'],
      ['B/s', 'bajty za sekundu (disky)'],
      ['Převod', '8 b = 1 B, takže 1 Gb/s ≈ 125 MB/s']],
    o: [
      ['1981', 'Kilobity', 'Sériový port přenáší 9,6 kb/s, modemy 300 b/s.'],
      ['1996', 'USB 1.0', '12 Mb/s.'],
      ['2008', 'USB 3.0', '5 Gb/s.'],
      ['2026', 'Desítky Gb/s', 'USB4 v2 až 80 Gb/s, SSD kolem 15 GB/s.']],
    s: [
      { h: 'Pro srovnání', t: [['Přenos', 'Rychlost'], [['USB 2.0', '480 Mb/s (asi 40 MB/s skutečně)'], ['Ethernet 1 Gb/s', 'asi 115 MB/s'], ['Pevný disk', '150–280 MB/s'], ['SSD PCIe 4.0', '5–7 GB/s'], ['Operační paměť DDR5', 'kolem 90 GB/s']]] }],
    omyl: ['Internet „1 Gb/s“ stáhne gigabajt za sekundu.', 'Gigabit (Gb) je osmina gigabajtu (GB), takže stažení 1 GB trvá nejméně 8 sekund.'],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'screen'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  rozliseni: { n: 'Rozlišení a pixel', en: 'resolution, pixel', zak: true,
    k: [
      'Obraz na displeji se skládá z bodů – pixelů. Rozlišení udává počet pixelů vodorovně a svisle (například 1920 × 1080). Čím víc pixelů na stejné ploše, tím jemnější obraz.',
      'Jemnost se vyjadřuje i hustotou: PPI (pixely na palec) u displejů, DPI (body na palec) u tiskáren, skenerů a myší. Palec měří 2,54 cm.'],
    zp: [
      ['Full HD', '1920 × 1080 bodů'],
      ['4K', '3840 × 2160 bodů'],
      ['PPI', 'pixely na palec (displej, obrázek)'],
      ['DPI', 'body na palec (tisk, sken, myš)']],
    o: [
      ['1981', '640 × 200', 'Karta CGA zvládne 640 × 200 bodů ve dvou barvách nebo 320 × 200 ve čtyřech.'],
      ['1987', 'VGA', '640 × 480 bodů v 16 barvách.'],
      ['2006', 'Full HD', 'Monitory a televize s rozlišením 1920 × 1080.'],
      ['2026', '4K a víc', 'Běžné monitory mají Full HD až QHD, lepší 4K.']],
    s: [
      { h: 'Hustota bodů: PPI a DPI', zak: true,
        ul: [
          'Rozlišení samo neříká, jak jemný obraz je. Full HD na telefonu vypadá ostře, stejný počet bodů na 65" televizi je hrubý. O jemnosti rozhoduje hustota – kolik bodů připadá na jeden palec (2,54 cm).',
          'PPI (pixels per inch, pixely na palec) – hustota pixelů displeje nebo digitálního obrázku.',
          'DPI (dots per inch, body na palec) – hustota bodů při tisku a skenování. U myši se tak udává citlivost: kolik kroků ohlásí při posunu o 2,54 cm.',
          'Výpočet PPI: úhlopříčka v pixelech (Pythagorova věta) dělená úhlopříčkou v palcích. 24" Full HD: √(1920² + 1080²) ≈ 2203 px, 2203 : 24 ≈ 92 PPI.',
          'Kolik PPI stačí, závisí na vzdálenosti oka. Telefon držíme ve 30 cm, takže potřebuje 400 PPI i víc; monitor je asi 60 cm daleko, stačí 90–160 PPI; televizi sledujeme ze 2–3 m, a i 4K na 65" (asi 68 PPI) proto vypadá ostře.',
          'Tisk potřebuje víc bodů než displej: tiskárna skládá každou barvu z drobných kapek nebo bodů toneru. Fotografie se tiskne ze souboru se 300 PPI, aby nebyly vidět pixely.',
          'Převod pro tisk: rozměr v pixelech : PPI = rozměr v palcích. Fotka 3000 × 2000 px při 300 PPI vyjde 10 × 6,7 palce, tedy asi 25 × 17 cm.'] },
      { h: 'Příklady hustoty', t: [['Zařízení nebo použití', 'Rozlišení', 'Hustota'], [
        ['Monitor 24" Full HD', '1920 × 1080', 'asi 92 PPI'],
        ['Monitor 27" QHD', '2560 × 1440', 'asi 109 PPI'],
        ['Monitor 27" 4K', '3840 × 2160', 'asi 163 PPI'],
        ['Notebook 15,6" Full HD', '1920 × 1080', 'asi 141 PPI'],
        ['Telefon 6,1"', '2556 × 1179', 'asi 460 PPI'],
        ['Televize 65" 4K', '3840 × 2160', 'asi 68 PPI'],
        ['Obrázek pro web', 'podle velikosti v px', 'PPI v souboru nehraje roli'],
        ['Tisk fotografie', '–', '300 PPI v souboru'],
        ['Plakát čtený z dálky', '–', '100–150 PPI stačí'],
        ['Laserová tiskárna', '–', '600–1 200 DPI'],
        ['Skenování dokumentu', '–', '300 DPI (text pro rozpoznání 300–400 DPI)'],
        ['Skenování fotky ke zvětšení', '–', '600–1 200 DPI'],
        ['Kancelářská myš', '–', '800–1 600 DPI']]],
        po: ['Hodnoty PPI jsou zaokrouhlené výpočty z rozlišení a úhlopříčky.'] },
      { h: 'Běžná rozlišení', t: [['Název', 'Pixely', 'Poznámka'], [['HD', '1280 × 720', '921 600 bodů'], ['Full HD', '1920 × 1080', 'asi 2 miliony bodů'], ['QHD (1440p)', '2560 × 1440', 'herní monitory'], ['4K UHD', '3840 × 2160', 'čtyřikrát víc bodů než Full HD'], ['8K', '7680 × 4320', 'televize']]] }],
    omyl: ['Když obrázku nastavím 300 DPI místo 72, bude na monitoru ostřejší.', 'Na obrazovce rozhoduje jen počet pixelů. Údaj DPI/PPI v souboru určuje pouze, jak velký se obrázek vytiskne.'],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'screen'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  prikon: { n: 'Příkon a výkon', en: 'power, wattage', zak: true,
    k: [
      'Příkon udává, kolik elektrické energie zařízení odebírá za sekundu; jednotkou je watt (W). Skoro všechna tato energie se v počítači promění v teplo, které musí odvést chlazení.',
      'U zdroje se uvádí maximální výkon, který dokáže dodat (například 750 W). Spotřeba energie za delší dobu se měří v kilowatthodinách (kWh) – za ty se platí.'],
    zp: [
      ['Jednotka', 'watt (W)'],
      ['Běžný počítač', '100–500 W při zátěži'],
      ['Notebook', '15–100 W']],
    o: [
      ['1981', '63 W', 'Zdroj IBM PC má výkon 63,5 W.'],
      ['2000s', 'Stovky wattů', 'Procesory a grafické karty potřebují aktivní chlazení a samostatné napájecí konektory.'],
      ['2026', 'Kilowatt', 'Nejvýkonnější grafická karta odebírá kolem 575 W, celá sestava až 1 000 W.']],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'gold'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  latence: { n: 'Latence a odezva', en: 'latency',
    k: [
      'Latence je zpoždění mezi požadavkem a odpovědí. Měří se v nanosekundách (paměti), mikrosekundách (SSD) nebo milisekundách (pevný disk, síť, monitor).',
      'Rychlost přenosu a latence jsou dvě různé věci: dálnice může mít mnoho pruhů (velká propustnost), a přesto trvá dlouho, než po ní auto dojede (velká latence).'],
    o: [
      ['1981', 'Stovky nanosekund', 'Paměť IBM PC má přístupovou dobu kolem 200–250 ns.'],
      ['1989', 'Cache', 'Vyrovnávací paměť v procesoru skrývá pomalejší RAM.'],
      ['2008', 'SSD', 'Odezva úložiště klesá z milisekund na desítky mikrosekund.']],
    s: [
      { h: 'Pro srovnání', t: [['Přístup k', 'Přibližná latence'], [['registru v jádře', 'pod 1 ns'], ['cache L1', 'kolem 1 ns'], ['operační paměti', 'kolem 80 ns'], ['SSD', 'desítky mikrosekund'], ['pevnému disku', '5–15 ms'], ['serveru přes internet', '10–100 ms']]] }],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'lt'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  'vyrobni-proces': { n: 'Výrobní proces (nanometry)', en: 'process node',
    k: [
      'Výrobní proces je technologie, kterou se čip vyrábí. Označuje se v nanometrech (například „3 nm“), ale toto číslo je dnes jen obchodní název generace – žádná část tranzistoru takový rozměr nemá.',
      'Novější proces znamená menší a úspornější tranzistory, takže se na čip vejde víc výkonu při stejné spotřebě. Čipy vyrábějí hlavně firmy TSMC, Samsung a Intel.'],
    o: [
      ['1981', '3 µm', 'Procesor 8088 (3 000 nm).'],
      ['2000', '180 nm', 'Pentium III a Athlon.'],
      ['2012', '22 nm', 'První tranzistory FinFET (Intel).'],
      ['2026', 'Třída 2 nm', 'První čipy s tranzistory GAA ve 2nm procesu (Apple M6, Intel 18A).']],
    omyl: ['Výrobní proces „3 nm“ znamená, že tranzistor měří 3 nanometry.', 'Číslo je jen obchodní název generace výroby; skutečné rozměry tranzistoru jsou desítky nanometrů.'],
    b: [
      BX([0, 0, 0], [70, 46, 5], 'paper', [rc('top', 6, 6, 58, 34, 'dk'), ln('top', [[12, 16], [52, 16]], 'thin'), ln('top', [[12, 24], [44, 24]], 'thin'), ln('top', [[12, 32], [48, 32]], 'thin')])] },
  procesor: { n: 'Procesor (CPU)', en: 'central processing unit', zak: true,
    syn: ['CPU', 'mikroprocesor', 'x86', 'ARM'],
    k: [
      'Procesor (CPU) vykonává instrukce programů: počítá, porovnává, přesouvá data a řídí ostatní části počítače. Dnešní procesor má několik jader, z nichž každé umí běžet samostatný program, a rychlou vyrovnávací paměť (cache), aby nemusel čekat na operační paměť.',
      'Většina dnešních procesorů má i integrovanou grafickou kartu (iGPU): grafické jádro přímo v procesoru, které sdílí operační paměť a posílá obraz do video výstupů na zadním panelu desky. Na kancelářskou práci, výuku a video stačí, takže samostatná grafická karta není nutná. Pro náročné hry a výpočty se přidává výkonnější samostatná karta. Procesory bez grafiky mají v označení písmeno F (Intel).',
      'Procesor se řídí instrukční sadou – seznamem příkazů, kterým rozumí. Procesory PC (Intel a AMD, architektura x86) patří k typu CISC (Complex Instruction Set Computing) se složitějšími instrukcemi. Procesory telefonů, tabletů a počítačů Apple s čipy M používají architekturu ARM typu RISC (Reduced Instruction Set Computing): jednodušší instrukce, které se provádějí velmi rychle a úsporně.',
      'Další parametr je šířka (bitová architektura): kolik bitů procesor zpracuje najednou. První procesory byly 4 a 8bitové, IBM PC měl 16bitový procesor, od 386 jsou 32bitové a dnes 64bitové. Teplo, které musí chladič odvést, udává TDP (Thermal Design Power) ve wattech.'],
    zp: [
      ['Počet jader', '6–8'],
      ['Frekvence', '4,5–5,2 GHz'],
      ['Výrobci', 'Intel, AMD (x86), Apple a Qualcomm (ARM)'],
      ['x86 a ARM', 'dva druhy procesorů, které rozumějí jiným příkazům (instrukcím): x86 je v běžných PC a noteboocích, úsporný ARM v telefonech, tabletech a počítačích Apple; programy se pro každý druh připravují zvlášť']],
    p: [
      ['Počet jader', '6–8', '16 (AMD Ryzen 9), 24 (Intel Core Ultra 9)'],
      ['Frekvence (boost)', '4,5–5,2 GHz', '5,7 GHz'],
      ['Cache L3', '16–32 MB', '128 MB (3D V-Cache)'],
      ['Integrovaná grafika', 'základní grafické jádro (AMD Radeon 2 CU, Intel Xe 4 jádra)', 'APU s grafikou na úrovni levných herních karet (Radeon 780M)'],
      ['Příkon', '65–125 W', '170–250 W'],
      ['Výrobní proces', '4–3 nm třídy', '—'],
      ['Tranzistory', 'miliardy', 'desítky miliard'],
      ['Architektura', 'x86-64 (CISC)', 'ARM (RISC) v počítačích Apple a v některých noteboocích'],
      ['Šířka', '64 bitů', '—']],
    o: [
      ['1981', 'Intel 8088', 'IBM PC pohání 16bitový procesor 8088 na 4,77 MHz s asi 29 000 tranzistory, vyrobený 3µm technologií. Na desku jde přidat koprocesor 8087 pro desetinná čísla.'],
      ['1984', '80286', 'IBM PC/AT s procesorem 286 přináší chráněný režim a adresování 16 MB paměti.'],
      ['1985', '80386', 'První 32bitový procesor pro PC, základ architektury x86 na další desetiletí.'],
      ['1989', '80486', 'Matematický koprocesor a cache jsou poprvé přímo v procesoru; přes milion tranzistorů.'],
      ['1993', 'Pentium', 'Dvě instrukce v jednom taktu (superskalární jádro).'],
      ['2000', '1 GHz', 'AMD Athlon a Intel Pentium III překonávají 1 GHz; začíná závod frekvencí.'],
      ['2003', '64 bitů', 'AMD Athlon 64 rozšiřuje x86 na 64 bitů a přesouvá řadič paměti do procesoru.'],
      ['2005', 'Vícejádra', 'Frekvence naráží na teplotní limity, výrobci proto dávají do procesoru dvě jádra.'],
      ['2010–2011', 'Grafika v procesoru', 'Intel přidává grafické jádro do pouzdra procesoru, se Sandy Bridge (2011) už na stejný čip. AMD nabízí procesory s grafikou pod názvem APU. Integrovaná grafika postupně nahradí grafiku v čipové sadě.'],
      ['2017', 'Ryzen', 'AMD Ryzen přináší 8 jader do běžných počítačů; konkurence se obnovuje.'],
      ['2019', 'Čiplety', 'Procesor se skládá z více čipů v jednom pouzdře: zvlášť jádra, zvlášť vstupy a výstupy.'],
      ['2020', 'ARM v počítačích', 'Apple přechází z procesorů Intel na vlastní čipy M1 s architekturou ARM – úsporné a výkonné.'],
      ['2021', 'Hybridní jádra', 'Intel kombinuje výkonná (P) a úsporná (E) jádra.'],
      ['2022', '3D cache', 'AMD vrství cache nad jádra (3D V-Cache); hry z velké cache výrazně těží.'],
      ['2026', 'Dnešek', 'V prodeji jsou AMD Ryzen 9000 (až 16 jader) a Intel Core Ultra 200S Plus (až 24 jader). Další generace (AMD Zen 6, Intel Nova Lake) se odkládají na rok 2027.']],
    s: [
      { h: 'Výrobci a řady procesorů', t: [['Výrobce', 'Řady pro běžné počítače', 'Výkonné stanice a servery'], [['Intel', 'Core 3/5/7, Core Ultra 5/7/9 (od roku 2023; dříve Core i3, i5, i7, i9)', 'Xeon'], ['AMD', 'Ryzen 3, 5, 7, 9', 'Threadripper, EPYC'], ['Apple', 'čipy M (M1 v roce 2020 až M6 v roce 2026), architektura ARM', 'varianty Pro, Max, Ultra']]] },
      { h: 'Šířka procesorů Intel', t: [['Rok', 'Procesor', 'Šířka'], [['1971', '4004', '4 bity'], ['1972', '8008', '8 bitů'], ['1974', '8080', '8 bitů'], ['1978', '8086', '16 bitů'], ['1979', '8088 (IBM PC, 1981)', '16 bitů uvnitř, 8bitová datová sběrnice'], ['1985', '80386', '32 bitů'], ['2003–2004', 'AMD64 / Intel 64', '64 bitů']]] },
      { h: 'Datová a adresní sběrnice', ul: [
        'Sběrnice je skupina vodičů, po kterých procesor komunikuje s pamětí a dalšími částmi počítače. Klasický procesor má tři: datovou, adresní a řídicí.',
        'Datová sběrnice přenáší samotná data a instrukce, oběma směry. Její šířka říká, kolik bitů projde najednou: procesor 8088 v IBM PC měl 8 datových vodičů, takže 16bitové číslo musel přenést nadvakrát.',
        'Adresní sběrnice určuje, se kterým místem v paměti procesor pracuje: procesor na ni pošle číslo (adresu) paměťové buňky. Vede jen jedním směrem – od procesoru k paměti.',
        'Šířka adresní sběrnice určuje, kolik paměti procesor může použít: n vodičů dá 2ⁿ adres. Procesor 8088 měl 20 adresních vodičů, tedy 2²⁰ = 1 MB paměti; 32bitová adresa stačí na 4 GB (proto 32bitová Windows viděla nejvýše 4 GB); dnešní 64bitové procesory používají adresy o 48 až 57 bitech.',
        'Řídicí sběrnice nese povely a signály: zda se čte, nebo zapisuje, a kdy jsou data na sběrnici platná.',
        'Dnes vede řadič paměti v procesoru adresy a data k modulům DDR po oddělených vodičích; ostatní zařízení místo společné sběrnice připojují sériové linky PCI Express.'] }],
    omyl: ['Procesor s vyšší frekvencí (GHz) je vždy rychlejší.', 'Záleží také na počtu jader, na tom, kolik práce jádro udělá za jeden takt, a na velikosti cache.'],
    rel: ['zakladni-deska', 'chladic', 'ram', 'ssd-m2'] },
  cip: { n: 'Čip (die)', en: 'die',
    k: [
      'Čip (die) je křemíková destička, na které je vyleptaný vlastní obvod procesoru – miliardy tranzistorů propojených desítkami vrstev kovových spojů. Vyrábí se po stovkách na kruhovém křemíkovém plátu (waferu) o průměru 300 mm, který se pak rozřeže.',
      'Dnešní procesory bývají složené z několika menších čipů (čipletů): čipy s jádry z nejmodernější výroby a čip vstupů a výstupů z levnější. Menší čipy mají méně výrobních vad a dají se kombinovat do různých modelů.'],
    p: [
      ['Plocha čipu', '70–120 mm² (čiplet s jádry)', '750 mm² (největší grafické čipy)'],
      ['Výrobní proces', 'třída 4–3 nm', 'první čipy třídy 2 nm'],
      ['Počet tranzistorů', 'jednotky až desítky miliard', 'přes 90 miliard (grafický čip)'],
      ['Kovové vrstvy', '15–20', '—']],
    o: [
      ['1981', '3 mikrometry', 'Čip procesoru 8088 má asi 29 000 tranzistorů vyrobených 3µm technologií.'],
      ['1989', 'Milion tranzistorů', 'Procesor 486 překonává milion tranzistorů (1µm technologie).'],
      ['2000', '180 nm', 'Výrobní proces klesá pod 200 nm; wafery 300 mm.'],
      ['2012', 'FinFET', 'Prostorové tranzistory (Intel Ivy Bridge, 22 nm) umožní další zmenšování.'],
      ['2019', 'Čiplety', 'AMD skládá procesor z čipletů 7 nm a čipu vstupů a výstupů.'],
      ['2026', 'Třída 2 nm', 'Apple M6 (srpen 2026) je první čip pro počítače vyrobený 2nm procesem s tranzistory GAA.']],
    omyl: ['Čip „3 nm“ má části velké 3 nanometry.', 'Označení je obchodní název generace výroby, ne rozměr. Skutečné rozměry jsou větší (desítky nm).'],
    rel: ['tim', 'substrat'] },
  jadro: { n: 'Jádro procesoru', en: 'cores', zak: true,
    k: [
      'Jádro procesoru je samostatná výpočetní jednotka, která umí vykonávat jeden program (u technologie SMT dva). Má vlastní dekodér instrukcí, výpočetní jednotky, registry a cache L1 a L2. Procesor s osmi jádry tak může souběžně počítat osm úloh.',
      'Moderní jádro provádí instrukce mimo pořadí (out-of-order) a spekulativně: odhadne, kudy program půjde, a počítá dopředu. Intel kombinuje výkonná jádra P s úspornými jádry E; AMD nabízí plná jádra Zen a úspornější Zen c.'],
    zp: [
      ['Počet jader v procesoru', '6–8 (výkonné až 16–24)'],
      ['Co jádro umí', 'samostatně vykonávat jeden program']],
    p: [
      ['Počet jader', '6–8', '16–24'],
      ['Vláken na jádro', '1–2 (SMT)', '—'],
      ['Instrukcí za takt', '6–8 dekódovaných', 'přes 8'],
      ['Cache na jádro', 'L1 80 KB, L2 1–3 MB', '—']],
    o: [
      ['1981', 'Jedno jednoduché jádro', 'Procesor 8088 provádí instrukce postupně, jednu instrukci za několik taktů.'],
      ['1993', 'Dvě instrukce za takt', 'Pentium má dvě souběžné výpočetní linky.'],
      ['1995', 'Mimo pořadí', 'Pentium Pro provádí instrukce mimo pořadí a překládá je na mikrooperace.'],
      ['2002', 'Hyper-Threading', 'Jedno jádro zpracovává dvě vlákna.'],
      ['2005', 'Dvě jádra', 'První dvoujádrové procesory pro PC.'],
      ['2021', 'Hybridní jádra', 'Intel kombinuje jádra P a E, podobně jako mobilní čipy ARM.'],
      ['2026', 'Až 24 jader', 'Běžné procesory mají 6–8 jader, nejvýkonnější 16 (AMD) a 24 (Intel).']],
    omyl: ['Víc jader zrychlí každý program.', 'Program musí umět práci rozdělit mezi jádra. Mnoho her a běžných aplikací využije naplno jen několik jader.'],
    rel: ['l3', 'propojeni'] },
  igpu: { n: 'Grafické jádro (iGPU)', en: 'integrated GPU', zak: true,
    k: [
      'Grafické jádro (iGPU) je grafický procesor zabudovaný přímo v procesoru. Používá operační paměť počítače místo vlastní VRAM a posílá obraz do výstupů HDMI a DisplayPort na zadním panelu desky nebo do displeje notebooku.',
      'Stačí na kancelář, internet, výuku i přehrávání videa ve 4K – umí ho dekódovat hardwarově. Procesory s výkonnější integrovanou grafikou (AMD je nazývá APU) zvládnou i méně náročné hry. Pro náročné 3D hry a výpočty se přidává samostatná grafická karta.'],
    zp: [
      ['Stačí na', 'kancelář, výuku, video, nenáročné hry'],
      ['Paměť', 'sdílí operační paměť']],
    p: [
      ['Výkon', 'základní (2–4 grafická jádra)', 'APU s 12 jednotkami RDNA 3; v noteboocích až 40'],
      ['Paměť', 'sdílí operační paměť', '—'],
      ['Výstupy', '2–4 monitory', '—'],
      ['Video', 'dekódování H.265, AV1', 'kódování AV1']],
    o: [
      ['1981', 'Grafika na kartě', 'IBM PC potřebuje grafickou kartu MDA nebo CGA.'],
      ['1999', 'Grafika v čipové sadě', 'Intel 810 má grafiku v severním můstku; levné počítače nepotřebují kartu.'],
      ['2010–2011', 'Grafika v procesoru', 'Intel přidává grafiku do pouzdra a pak přímo na čip (Sandy Bridge); AMD uvádí APU.'],
      ['2020', 'Sjednocená paměť', 'Čipy Apple M sdílejí rychlou paměť mezi procesorem a grafikou.'],
      ['2022', 'Grafika v každém Ryzenu', 'Všechny procesory AMD pro AM5 mají základní grafiku.'],
      ['2026', 'Výkonné APU', 'Integrovaná grafika v noteboocích dosahuje úrovně levných samostatných karet.']],
    rel: ['radic-pameti', 'propojeni'] },
  'radic-pameti': { n: 'Řadič paměti', en: 'memory controller',
    k: [
      'Řadič paměti (IMC, integrated memory controller) je část procesoru, která řídí komunikaci s moduly RAM: posílá adresy, čte a zapisuje data, hlídá časování a obnovování buněk. Od jeho kvality závisí, jak rychlé paměti počítač zvládne.',
      'Běžné procesory mají dva paměťové kanály; každý modul DDR5 má navíc dva nezávislé 32bitové podkanály. Pracovní stanice a servery mají 4 až 12 kanálů.'],
    p: [
      ['Kanály', '2 (DDR5)', '8–12 (servery)'],
      ['Podporovaná rychlost', 'DDR5-5600 až 6400', 'přes 8000 MT/s (přetaktování)'],
      ['Propustnost', 'kolem 90 GB/s', 'stovky GB/s (servery)']],
    o: [
      ['1981', 'Logika na desce', 'Paměť IBM PC řídí obvody na základní desce.'],
      ['90. léta', 'Severní můstek', 'Řadič paměti je v čipové sadě (severním můstku).'],
      ['2003', 'AMD Athlon 64', 'Řadič paměti se stěhuje do procesoru – kratší cesta k paměti.'],
      ['2008', 'Intel Nehalem', 'I Intel přesouvá řadič paměti do procesoru.'],
      ['2021–2022', 'DDR5', 'Řadiče přecházejí na DDR5 se dvěma podkanály na modul.'],
      ['2026', 'CUDIMM', 'Řadiče podporují moduly s vlastním generátorem hodin a rychlosti přes 8000 MT/s.']],
    rel: ['l3', 'ram'] },
  'io-cast': { n: 'Vstupy a výstupy', en: 'I/O',
    k: [
      'Část vstupů a výstupů (I/O) obsahuje řadiče, kterými procesor komunikuje s okolím: linky PCI Express pro grafickou kartu a disky M.2, propojení s čipovou sadou, u některých procesorů i USB a Thunderbolt a výstupy pro monitory.',
      'U AMD je to samostatný čip (I/O die) vedle čipletů s jádry, vyrobený starší a levnější technologií. Intel ji má v samostatné dlaždici (SoC tile).'],
    p: [
      ['Linky PCIe z procesoru', '20–28 (PCIe 5.0 a 4.0)', '128 (servery)'],
      ['USB v procesoru', '2–4 porty USB', 'USB4 / Thunderbolt (notebooky)'],
      ['Propojení s čipovou sadou', 'DMI 4.0 x8 / PCIe 4.0 x4', '—']],
    o: [
      ['1981', 'Vše na desce', 'Procesor 8088 má jen sběrnici; vše ostatní obstarávají čipy na desce.'],
      ['2009', 'PCIe v procesoru', 'Linky PCI Express pro grafiku se stěhují z čipové sady do procesoru.'],
      ['2019', 'Samostatný čip I/O', 'AMD Ryzen 3000 odděluje vstupy a výstupy do vlastního čipu.'],
      ['2021–2022', 'PCIe 5.0', 'Procesory nabízejí linky PCIe 5.0 pro grafiku a SSD.'],
      ['2026', 'Thunderbolt a USB4', 'Procesory pro notebooky mají Thunderbolt přímo v sobě.']],
    rel: ['propojeni', 'pcie', 'm2'] },
  alu: { n: 'Aritmeticko-logická jednotka (ALU)', en: 'arithmetic logic unit',
    k: [
      'Aritmeticko-logická jednotka (ALU) provádí základní operace s celými čísly: sčítání, odčítání, porovnání a logické operace (AND, OR, XOR, posuny). Je postavená z logických hradel, a ta z tranzistorů.',
      'Moderní jádro má několik ALU vedle sebe, takže v jednom taktu provede několik operací souběžně – pokud na sobě nezávisejí.'],
    p: [
      ['Šířka', '64 bitů', '—'],
      ['Počet ALU na jádro', '4–6', '—'],
      ['Doba operace', 'sčítání za 1 takt (asi 0,2 ns)', '—']],
    o: [
      ['1981', '16bitová ALU', 'Procesor 8088 má jednu 16bitovou ALU; sčítání trvá několik taktů.'],
      ['1985', '32 bitů', 'Procesor 386 počítá s 32bitovými čísly.'],
      ['1993', 'Dvě ALU', 'Pentium má dvě celočíselné linky.'],
      ['2003', '64 bitů', 'Architektura AMD64 rozšiřuje ALU na 64 bitů.'],
      ['2026', 'Šest ALU v jádře', 'Výkonná jádra mají kolem šesti celočíselných jednotek.']],
    rel: ['registry', 'dekoder'] },
  fpu: { n: 'Vektorová jednotka', en: 'FPU / vector unit',
    k: [
      'Vektorová a desetinná jednotka počítá s desetinnými čísly (čísla s plovoucí řádovou čárkou) a umí jednou instrukcí zpracovat celou skupinu čísel najednou (SIMD). Využívá se ve hrách, při úpravě fotek a videa, ve vědeckých výpočtech i umělé inteligenci.',
      'Instrukční sady se jmenují MMX, SSE, AVX a AVX-512; čím širší registry, tím víc čísel najednou – AVX-512 zpracuje 16 čísel s jednoduchou přesností v jedné instrukci.'],
    p: [
      ['Šířka vektoru', '256 bitů (AVX2)', '512 bitů (AVX-512)'],
      ['Formáty čísel', '32 a 64bitová desetinná', 'i 8 a 16bitová pro AI'],
      ['Výkon', 'stovky GFLOPS na procesor', 'jednotky TFLOPS']],
    o: [
      ['1980', 'Koprocesor 8087', 'Desetinná čísla počítá samostatný čip, který lze přidat do patice na desce IBM PC.'],
      ['1989', 'FPU v procesoru', 'Procesor 486DX má matematický koprocesor přímo na čipu.'],
      ['1997', 'MMX', 'První instrukce SIMD pro multimédia.'],
      ['1999', 'SSE', 'Vektory desetinných čísel (128 bitů).'],
      ['2011', 'AVX', 'Vektory 256 bitů.'],
      ['2017', 'AVX-512', 'Vektory 512 bitů v serverových procesorech.'],
      ['2024', 'Plná šířka 512 bitů', 'AMD Zen 5 počítá AVX-512 v plné šířce; procesory dostávají i samostatnou jednotku pro AI (NPU).']],
    rel: ['registry'] },
  dekoder: { n: 'Dekodér instrukcí', en: 'instruction decoder',
    k: [
      'Dekodér instrukcí čte instrukce programu a rozkládá je na jednoduché vnitřní kroky (mikrooperace), které umí provést výpočetní jednotky. U procesorů x86 je to náročné, protože instrukce mají různou délku (1 až 15 bajtů).',
      'Hotové mikrooperace si jádro ukládá do zvláštní cache, aby opakující se smyčky nemusely dekódovat znovu.'],
    p: [
      ['Šířka dekódování', '4–8 instrukcí za takt', '—'],
      ['Cache mikrooperací', 'tisíce mikrooperací', '—']],
    o: [
      ['1981', 'Mikrokód', 'Procesor 8088 provádí složité instrukce postupně podle mikrokódu uloženého v čipu.'],
      ['1995', 'Mikrooperace', 'Pentium Pro překládá instrukce x86 na jednoduché mikrooperace.'],
      ['2000', 'Trace cache', 'Pentium 4 ukládá už dekódované instrukce.'],
      ['2011', 'Cache mikrooperací', 'Intel Sandy Bridge zavádí cache dekódovaných mikrooperací.'],
      ['2024', 'Široké dekodéry', 'Výkonná jádra dekódují 8 instrukcí za takt.']],
    rel: ['prediktor', 'alu', 'l1'] },
  prediktor: { n: 'Prediktor skoků', en: 'branch predictor',
    k: [
      'Prediktor skoků odhaduje, kterou větví se program vydá (například zda se podmínka splní), ještě než je výsledek známý. Jádro pak spekulativně počítá dál podle odhadu. Když se splete, rozpracovanou práci zahodí a začne znovu – to stojí desítky taktů.',
      'Moderní prediktory se učí z historie skoků a trefí se ve velké většině případů; jejich přesnost výrazně ovlivňuje výkon procesoru.'],
    p: [
      ['Úspěšnost', 'přes 95 %', '—'],
      ['Cena chybného odhadu', '15–20 taktů', '—']],
    o: [
      ['1981', 'Bez předpovědi', 'Procesor 8088 skoky nepředpovídá; prostě počká.'],
      ['1993', 'První prediktor x86', 'Pentium si pamatuje cíle skoků (BTB).'],
      ['2000s', 'Učící se prediktory', 'Prediktory sledují historii mnoha skoků.'],
      ['2018', 'Spectre a Meltdown', 'Objevené zranitelnosti zneužívají spekulativní provádění; procesory i systémy dostávají ochrany.'],
      ['2026', 'Prediktory TAGE', 'Sofistikované prediktory kombinují několik historických tabulek.']],
    omyl: ['Spekulativní provádění je chyba návrhu procesorů.', 'Je klíčem k výkonu. Problémem bylo jen to, že stopy spekulace šlo ve výjimečných případech vyčíst (útok Spectre).'],
    rel: ['dekoder'] },
  registry: { n: 'Registry', en: 'registers',
    k: [
      'Registry jsou nejrychlejší paměť přímo uvnitř jádra. Drží čísla, adresy a mezivýsledky, se kterými jádro právě počítá; přístup k nim trvá méně než jeden takt. Programátor (překladač) vidí jen několik desítek registrů, jádro jich ale fyzicky má stovky a přejmenováním je přiděluje instrukcím, aby mohly běžet souběžně.'],
    p: [
      ['Viditelné registry x86-64', '16 celočíselných (64 bitů), 16–32 vektorových', '32 celočíselných (APX)'],
      ['Fyzické registry', 'stovky', '—'],
      ['Přístup', 'pod 1 takt', '—']],
    o: [
      ['1981', '14 registrů', 'Procesor 8088 má 14 šestnáctibitových registrů (AX, BX, CX, DX, ukazatele, segmenty, IP a příznaky).'],
      ['1985', '32 bitů', 'Procesor 386 rozšiřuje registry na 32 bitů (EAX…).'],
      ['1999', 'Registry XMM', 'SSE přidává 128bitové registry pro vektory.'],
      ['2003', '64 bitů', 'AMD64: 16 celočíselných registrů po 64 bitech (RAX…).'],
      ['2017', 'Registry ZMM', 'AVX-512: 32 vektorových registrů po 512 bitech.'],
      ['2026', 'APX', 'Rozšíření APX zdvojnásobí počet celočíselných registrů na 32. Intel ho potvrdil pro příští generaci procesorů (Nova Lake, očekává se v roce 2027).']],
    rel: ['alu', 'fpu', 'l1'] },
  ihs: { n: 'Tepelný rozvaděč (víčko)', en: 'integrated heat spreader',
    k: [
      'Tepelný rozvaděč (IHS, integrated heat spreader) je kovové víčko procesoru. Chrání křehký křemíkový čip před prasknutím při montáži chladiče a rozvádí teplo z malého čipu na větší plochu, kterou se dotýká chladič. Bývá z poniklované mědi.'],
    p: [
      ['Materiál', 'poniklovaná měď', 'zlacené víčko (některé modely)'],
      ['Rozměr', 'kolem 40 × 33 mm', '—'],
      ['Tloušťka', '2–3 mm', '—']],
    o: [
      ['1981', 'Keramické pouzdro', 'Procesor 8088 je v pouzdře DIP; teplo není problém.'],
      ['1999–2001', 'Holý čip', 'Pentium III a Athlon mají holý čip, na který doléhá chladič; při montáži se snadno odštípne roh.'],
      ['2002–2003', 'Víčka', 'Pentium 4 a Athlon 64 dostávají kovový rozvaděč.'],
      ['2010s', 'Delidding', 'Nadšenci sundávají víčko a mění teplovodivou vrstvu za tekutý kov.'],
      ['2022', 'Tlusté víčko AM5', 'AMD volí silnější víčko s výřezy kvůli kompatibilitě chladičů.']],
    rel: ['tim', 'chladic'] },
  tim: { n: 'Teplovodivá vrstva pod víčkem', en: 'thermal interface',
    k: [
      'Teplovodivá vrstva pod víčkem (TIM, thermal interface material) vyplňuje mezeru mezi čipem a tepelným rozvaděčem. Nejlépe vede teplo pájka (indium), levnější je teplovodivá pasta, u některých notebooků a konzolí se používá tekutý kov.'],
    p: [
      ['Materiál', 'pájka (indium)', 'tekutý kov'],
      ['Tepelná vodivost', 'desítky W/(m·K) u pájky', '—'],
      ['Tloušťka', 'desetiny milimetru', '—']],
    o: [
      ['2000s', 'Pájka', 'Procesory s víčkem mají čip k víčku připájený.'],
      ['2012', 'Pasta pod víčkem', 'Intel Ivy Bridge přechází na pastu; procesory hřejí víc a nadšenci je „odvíčkovávají“.'],
      ['2018', 'Návrat pájky', 'Intel se u výkonných modelů vrací k pájce.'],
      ['2020s', 'Tekutý kov', 'Herní konzole a notebooky používají tekutý kov mezi čipem a chladičem.']],
    rel: ['ihs', 'cip'] },
  substrat: { n: 'Substrát', en: 'substrate',
    k: [
      'Substrát je malý vícevrstvý plošný spoj, na kterém sedí čipy procesoru. Čip je k němu připojený tisíci mikroskopických kuliček pájky (flip-chip) a substrát rozvádí tyto spoje na větší kontaktní plošky ve spodní straně, které už pasují do patice.'],
    p: [
      ['Vrstev', '10–20', '—'],
      ['Spojů čip–substrát', 'tisíce až desetitisíce', '—'],
      ['Materiál', 'organický laminát', 'sklo (vývoj)']],
    o: [
      ['1981', 'Keramika a drátky', 'Čip 8088 je v pouzdře připojený tenkými drátky.'],
      ['1999', 'Flip-chip', 'Čipy se otáčejí „hlavou dolů“ a připojují kuličkami pájky.'],
      ['2019', 'Více čipů na substrátu', 'Čiplety sdílejí jeden substrát.'],
      ['2023', 'Skleněné substráty', 'Výrobci vyvíjejí skleněné substráty pro větší a přesnější pouzdra.']],
    rel: ['cip', 'kontakty', 'smd'] },
  kontakty: { n: 'Kontaktní plošky', en: 'LGA pads',
    k: [
      'Kontaktní plošky jsou na spodní straně procesoru a propojují ho s paticí. Procesory AMD i Intel pro stolní počítače mají dnes provedení LGA: procesor má jen ploché pozlacené plošky a pružné kolíky jsou v patici. Starší provedení PGA mělo kolíky na procesoru. V noteboocích bývá procesor připájený (BGA).'],
    p: [
      ['Provedení', 'LGA (1 718 / 1 851 plošek)', 'servery přes 6 000 plošek'],
      ['Notebooky', 'BGA (připájené kuličky)', '—']],
    o: [
      ['1981', '40 vývodů', 'Procesor 8088 má 40 nožiček ve dvou řadách (DIP).'],
      ['1989', 'Stovky kolíků (PGA)', 'Procesory 486 mají pole kolíků.'],
      ['2004', 'LGA 775', 'Intel přesouvá kolíky do patice.'],
      ['2022', 'AMD přechází na LGA', 'Patice AM5 končí éru ohnutých kolíků u AMD.']],
    omyl: ['Na kontakty procesoru a patice se dá bez obav sáhnout prsty.', 'Mastnota z prstů a ohnutý kolík patice jsou nejčastější příčinou nefunkčního procesoru po montáži.'],
    rel: ['substrat', 'socket'] },
  smd: { n: 'Kondenzátory na substrátu', en: 'SMD capacitors',
    k: [
      'Drobné keramické kondenzátory na substrátu (SMD, surface-mounted device) stabilizují napájecí napětí přímo u čipu. Procesor mění odběr proudu během nanosekund a kondenzátory pokryjí krátké špičky, než zareaguje napájení na desce.'],
    p: [
      ['Typ', 'vícevrstvé keramické (MLCC)', '—'],
      ['Rozměr', 'zlomky milimetru', '—']],
    o: [
      ['1981', 'Na desce', 'Blokovací kondenzátory jsou rozmístěné po desce IBM PC.'],
      ['2000s', 'Na pouzdře', 'Kondenzátory se stěhují na substrát procesoru, co nejblíž k čipu.'],
      ['2020s', 'Pod čipem', 'Kondenzátory jsou i uvnitř substrátu nebo pod čipem.']],
    rel: ['substrat'] },
  gpu: { n: 'Grafická karta (GPU)', en: 'graphics card', zak: true,
    syn: ['GPU', 'grafika', 'videokarta', 'VGA karta'],
    k: [
      'Grafická karta je přídavná deska, která vytváří obraz pro monitor. Většina počítačů ji nemá a ani nepotřebuje: notebooky, kancelářské a školní počítače používají grafické jádro v procesoru (integrovanou grafiku), které zvládne kancelářskou práci, internet i video ve 4K. Samostatnou kartu potřebují náročné 3D hry, střih videa, 3D modelování a umělá inteligence. Její procesor (GPU) má tisíce jednodušších jader, která počítají souběžně barvu milionů pixelů; proto se hodí i pro jiné hromadné výpočty.',
      'Karta má vlastní rychlou paměť (VRAM), napájení a chlazení; do základní desky se zasouvá do slotu PCI Express. Oproti integrované grafice stojí peníze navíc a při zátěži odebírá stovky wattů.',
      'Grafické karty vyrábějí NVIDIA (řada GeForce RTX), AMD (Radeon RX) a od roku 2022 i Intel (Arc). Ve hrách pomáhá upscaling (DLSS, FSR, XeSS): karta vykreslí obraz v nižším rozlišení a umělá inteligence ho dopočítá do vyššího – víc snímků za sekundu při téměř stejné kvalitě.'],
    zp: [
      ['Potřebují ji', 'hry, 3D grafika, střih videa, umělá inteligence'],
      ['Ostatním stačí', 'grafika v procesoru'],
      ['Grafická paměť', '8–16 GB'],
      ['Příkon', '150–300 W'],
      ['Výrobci', 'Nvidia, AMD, Intel']],
    p: [
      ['Grafická paměť', '8–16 GB GDDR6/GDDR7', '32 GB GDDR7'],
      ['Výpočetní jednotky', 'tisíce jader', 'přes 20 000 jader (RTX 5090)'],
      ['Příkon', '150–300 W', 'kolem 575 W'],
      ['Rozhraní', 'PCIe 4.0/5.0 x16', '—'],
      ['Napájení', '8pinový konektor', '16pinový 12V-2x6 (až 600 W)'],
      ['Funkce', 'sledování paprsků, upscaling AI', 'generování snímků umělou inteligencí'],
      ['Výrobci', 'NVIDIA GeForce RTX, AMD Radeon RX', 'Intel Arc (nižší a střední třída)'],
      ['VRAM pro hry ve 4K', '12–16 GB', '32 GB']],
    o: [
      ['1981', 'MDA a CGA', 'IBM PC má grafickou kartu MDA (jen text) nebo CGA (320 × 200, 4 barvy). Karta jen zobrazuje obsah paměti, nic nepočítá.'],
      ['1982–1987', 'Hercules, EGA, VGA', 'Karty přidávají rozlišení a barvy; VGA (1987) má 256 barev.'],
      ['1991', 'Grafické akcelerátory', 'Karty začnou samy kreslit čáry a posouvat okna Windows (2D akcelerace).'],
      ['1996', '3D akcelerátor', '3dfx Voodoo počítá 3D grafiku pro hry; spustí éru 3D karet.'],
      ['1997', 'AGP', 'Samostatný slot AGP pro grafiku.'],
      ['1999', 'První „GPU“', 'GeForce 256 sama počítá geometrii scény; Nvidia zavádí pojem GPU.'],
      ['2004', 'PCI Express', 'Grafické karty přecházejí na slot PCIe x16.'],
      ['2006–2007', 'Výpočty na GPU', 'Sjednocené shadery a platforma CUDA umožní používat GPU pro vědecké výpočty.'],
      ['2017–2022', 'Těžba kryptoměn', 'Karty se masově používají k těžbě kryptoměn (např. Etherea); nedostatek karet výrazně zvedá ceny.'],
      ['2018', 'Sledování paprsků', 'Karty RTX mají jednotky pro sledování paprsků a pro výpočty umělé inteligence.'],
      ['2025', 'GDDR7', 'Řada GeForce RTX 50 s pamětmi GDDR7 a generováním snímků pomocí AI; AMD odpovídá Radeony RX 9070 (RDNA 4).'],
      ['2026', 'Nedostatek pamětí', 'Kvůli poptávce po pamětech pro AI rostou ceny karet a Nvidia odkládá refresh RTX 50 Super.']],
    rel: ['igpu', 'zakladni-deska', 'zdroj', 'procesor'] },
  'gpu-cip': { n: 'Grafický čip', en: 'GPU die',
    k: [
      'Grafický čip (GPU) je procesor grafické karty. Obsahuje tisíce jednodušších výpočetních jader, která souběžně počítají barvy pixelů, geometrii scény a také výpočty pro umělou inteligenci. Má i speciální jednotky pro sledování paprsků (ray tracing) a pro maticové výpočty AI.'],
    p: [
      ['Výpočetní jádra', 'tisíce', 'přes 20 000 (RTX 5090)'],
      ['Tranzistory', 'desítky miliard', 'kolem 92 miliard'],
      ['Plocha', '200–400 mm²', 'kolem 750 mm²'],
      ['Frekvence', '2–3 GHz', '—']],
    o: [
      ['1981', 'Bez procesoru', 'Grafické karty IBM PC jen převádějí paměť na obraz.'],
      ['1996', '3D akcelerátor', 'Čipy 3dfx Voodoo počítají 3D grafiku.'],
      ['1999', 'GPU', 'GeForce 256 sám počítá geometrii scény.'],
      ['2006', 'Sjednocené shadery', 'Grafický čip se stává univerzálním paralelním procesorem.'],
      ['2018', 'Ray tracing a AI', 'Jednotky pro sledování paprsků a tensorová jádra.'],
      ['2025', 'Blackwell a RDNA 4', 'Grafické čipy řady RTX 50 a Radeon RX 9000.']],
    rel: ['vram', 'gpu-vrm', 'gpu-chladic'] },
  ram: { n: 'Operační paměť (RAM)', en: 'random-access memory', zak: true,
    syn: ['RAM', 'operační paměť', 'DDR5', 'DDR4'],
    k: [
      'Operační paměť (RAM) je rychlá pracovní paměť. Drží spuštěné programy a data, se kterými procesor právě pracuje. Je mnohem rychlejší než disk, ale po vypnutí počítače zapomene vše, co v ní bylo.',
      'Moduly obsahují čipy DRAM; každý bit je uložený jako náboj malého kondenzátoru, který se musí neustále obnovovat.',
      'Operační paměť si lze představit jako pracovní stůl: čím je větší, tím víc programů a dokumentů můžeš mít otevřených najednou, aniž by se musely odkládat do „šuplíku“ – na disk. Paměť je volatilní, po vypnutí se smaže.',
      'Servery používají paměti ECC (Error Correction Code), které samy odhalí a opraví drobné chyby v datech, například způsobené kosmickým zářením. U počítače, který běží roky bez restartu, je to nutnost.'],
    zp: [
      ['Typ', 'DDR5'],
      ['Kapacita', '16–32 GB'],
      ['Po vypnutí', 'obsah se smaže']],
    p: [
      ['Typ', 'DDR5', '—'],
      ['Rychlost', '5 600–6 400 MT/s', '8 000–10 000 MT/s (rekordy přes 13 000)'],
      ['Kapacita', '16–32 GB', '256 GB ve dvou modulech'],
      ['Moduly', 'DIMM (2 nebo 4 kusy)', 'CUDIMM s vlastním generátorem hodin, CAMM2'],
      ['Napětí', '1,1 V', '1,35–1,45 V (přetaktované)'],
      ['Oprava chyb', 'bez ECC (jen opravy uvnitř čipů DDR5)', 'ECC moduly v serverech a stanicích']],
    o: [
      ['1981', '16 KB', 'Základní IBM PC má 16 KB paměti v čipech DIP zasazených do desky, na desce jde rozšířit na 64 KB. Hranice 640 KB pro programy v DOSu vydrží desítky let.'],
      ['80. léta', 'Moduly SIMM', 'Paměť se prodává na malých destičkách SIMM (30 kontaktů), které se zasouvají do desky.'],
      ['90. léta', '72pinové SIMM, EDO', 'Širší moduly a rychlejší paměti EDO; běžně 4–32 MB.'],
      ['1997', 'SDRAM DIMM', 'Paměť pracuje synchronně s procesorovou sběrnicí; moduly DIMM se 168 kontakty.'],
      ['2000', 'DDR', 'Data se přenášejí na obou hranách hodinového signálu (double data rate).'],
      ['2004–2007', 'DDR2 a DDR3', 'Každá generace zdvojnásobí rychlost a sníží napětí.'],
      ['2014', 'DDR4', 'Moduly s 288 kontakty, napětí 1,2 V, běžně 8–16 GB.'],
      ['2021', 'DDR5', 'Každý modul má dva nezávislé kanály a vlastní napájecí obvod (PMIC).'],
      ['2024', 'CUDIMM', 'Moduly s vlastním generátorem hodin zvládnou vyšší rychlosti.'],
      ['2026', 'Drahá paměť', 'Výroba DRAM se přesouvá k serverům pro umělou inteligenci a ceny pamětí prudce rostou. Moduly 128 GB jsou dostupné, DDR6 se čeká po roce 2027.']],
    omyl: ['V operační paměti (RAM) jsou uložené soubory.', 'Soubory jsou natrvalo na disku (SSD, HDD). Do RAM se načtou, jen když s nimi program pracuje, a po vypnutí se z ní smažou.'],
    rel: ['procesor', 'zakladni-deska', 'ssd-m2'] },
  dimm: { n: 'Sloty pro paměti (DIMM)', en: 'DIMM slots', zak: true,
    syn: ['slot pro paměť'],
    k: [
      'Sloty DIMM jsou konektory na základní desce, do kterých se zasouvají moduly operační paměti. Modul se zasune svisle a zajistí západkou. Zářez v modulu je pro každou generaci DDR jinde, takže nejde zasunout nesprávný typ.',
      'Běžné desky mají 2 nebo 4 sloty. Při osazení čtyř modulů často klesá maximální rychlost, proto se pro výkon doporučují dva moduly ve slotech označených v manuálu.'],
    zp: [
      ['Počet slotů', '2–4'],
      ['Typ', 'DDR5 (zářez brání záměně)'],
      ['Pravidlo', 'dva moduly do slotů podle manuálu desky']],
    p: [
      ['Počet slotů', '2–4', '8 (pracovní stanice)'],
      ['Typ', 'DDR5 DIMM (288 kontaktů)', 'CAMM2 (ploché moduly)'],
      ['Kapacita na slot', '16–32 GB', '128 GB']],
    o: [
      ['1981', 'Čipy v paticích', 'Paměť IBM PC se rozšiřuje vkládáním čipů do patic na desce.'],
      ['80. léta', 'SIMM', 'Paměťové moduly s 30 kontakty.'],
      ['1997', 'DIMM', 'Moduly se 168 kontakty pro SDRAM.'],
      ['2014', 'DDR4', 'Sloty s 288 kontakty.'],
      ['2021', 'DDR5', 'Stejný počet kontaktů, jiný zářez.'],
      ['2024–2026', 'CAMM2', 'Ploché moduly přišroubované k desce se objevují v noteboocích a prototypech desek.']],
    rel: ['socket', 'ram'] },
  'dram-cip': { n: 'Paměťové čipy DRAM', en: 'DRAM chips',
    k: [
      'Paměťový čip DRAM obsahuje miliardy paměťových buněk uspořádaných do bank. Modul DDR5 jich má 8 až 16 (u modulů s ECC víc). Kapacita čipu se udává v gigabitech: 16 Gb čip pojme 2 GB.'],
    p: [
      ['Kapacita čipu', '16–24 Gb', '32 Gb'],
      ['Výrobní proces', 'třída 10–12 nm', '—'],
      ['Čipů na modulu', '8–16', '—']],
    o: [
      ['1981', '16 kilobitů', 'IBM PC používá čipy 4116 s kapacitou 16 Kb.'],
      ['1990s', 'Megabity', 'Čipy 4–64 Mb.'],
      ['2000s', 'Gigabit', 'První čipy 1 Gb.'],
      ['2020s', '16–32 Gb', 'Čipy DDR5 mají 16–32 Gb; pro AI se čipy vrství do pouzder HBM.']],
    rel: ['pmic', 'ram-kontakty'] },
  spd: { n: 'Čip SPD', en: 'serial presence detect',
    k: [
      'Čip SPD (serial presence detect) je malá paměť na modulu RAM. Obsahuje údaje o kapacitě, rychlosti a časování; deska je přečte při startu a podle nich paměť nastaví. Jsou v něm i profily pro vyšší rychlosti (XMP u Intelu, EXPO u AMD), které se zapínají v nastavení UEFI. U DDR5 obsahuje i teplotní čidlo.'],
    p: [
      ['Kapacita', '1 KB (DDR5)', '—'],
      ['Profily', 'XMP, EXPO', '—']],
    o: [
      ['1981', 'Ruční nastavení', 'Velikost paměti se nastavuje přepínači na desce.'],
      ['1997', 'SPD', 'Moduly SDRAM nesou údaje o sobě v čipu SPD.'],
      ['2007', 'XMP', 'Intel zavádí profily pro rychlejší paměti.'],
      ['2022', 'EXPO', 'AMD zavádí vlastní profily pro DDR5.']],
    omyl: ['Paměť koupená jako „6000 MT/s“ poběží po vložení touto rychlostí.', 'Po vložení běží na základní rychlosti. Vyšší rychlost se zapne až profilem XMP nebo EXPO v nastavení UEFI.'],
    rel: ['ram-kontakty', 'uefi'] },
  pmic: { n: 'Řídicí obvod napájení (PMIC)', en: 'power management IC',
    k: [
      'Řídicí obvod napájení (PMIC, power management integrated circuit) je regulátor napětí přímo na modulu DDR5. Ze vstupního napětí desky vyrábí přesná napětí pro paměťové čipy (kolem 1,1 V). U starších generací byl regulátor na základní desce.'],
    p: [
      ['Vstupní napětí', '5 V', '—'],
      ['Výstupní napětí', '1,1 V', '1,35–1,45 V (přetaktované)']],
    o: [
      ['1981–2020', 'Napájení z desky', 'Napětí pro paměti vyrábí základní deska.'],
      ['2021', 'PMIC na modulu', 'DDR5 přenáší regulátor na každý modul – čistší napájení a vyšší rychlosti.']],
    rel: ['dram-cip'] },
  'ram-pcb': { n: 'Plošný spoj modulu', en: 'module PCB',
    k: [
      'Plošný spoj modulu je vícevrstvá destička, která propojuje paměťové čipy s kontakty. Délky spojů jsou pečlivě vyrovnané, aby signály dorazily ke všem čipům ve stejný okamžik.'],
    p: [
      ['Rozměr', '133,35 × 31,25 mm', 'nízké moduly pro malé skříně'],
      ['Vrstvy', '8–10', '—']],
    o: [
      ['80. léta', 'SIMM', 'První paměťové destičky.'],
      ['2021', 'DDR5', 'Víc vrstev kvůli vyšším rychlostem.']],
    rel: ['dram-cip', 'ram-kontakty'] },
  'ram-kontakty': { n: 'Kontakty', en: 'edge connector',
    k: [
      'Kontakty modulu (edge connector) jsou zlacené plošky na spodní hraně modulu, které zapadnou do slotu. Modul DDR5 jich má 288 a zářez mimo střed, který brání zasunutí obráceně nebo do slotu jiné generace.'],
    p: [
      ['Počet kontaktů', '288 (DDR4, DDR5)', '—'],
      ['Povrch', 'zlacení', '—']],
    o: [
      ['80. léta', '30 kontaktů', 'SIMM.'],
      ['90. léta', '72 kontaktů', 'Širší SIMM.'],
      ['1997', '168 kontaktů', 'SDRAM DIMM.'],
      ['2000', '184 kontaktů', 'DDR.'],
      ['2004–2007', '240 kontaktů', 'DDR2 a DDR3.'],
      ['2014', '288 kontaktů', 'DDR4 a později DDR5.']],
    rel: ['dimm', 'ram-pcb'] },
  'ram-chladic': { n: 'Pasivní chladič', en: 'heat spreader',
    k: [
      'Pasivní chladič (heat spreader) je hliníkový plech na modulu. Rozvádí teplo z čipů a obvodu PMIC; u běžných modulů je spíš ochranou a ozdobou, u rychlých přetaktovaných pamětí má smysl. Někdy nese i osvětlení RGB.'],
    p: [
      ['Materiál', 'hliník', '—'],
      ['Výška modulu', 'standardní', 'vysoké moduly (pozor na chladič procesoru)']],
    o: [
      ['2000s', 'Chladiče na paměti', 'Výkonné moduly DDR2 dostávají chladiče.'],
      ['2010s', 'RGB', 'Moduly s osvětlením.'],
      ['2021', 'DDR5', 'Obvod PMIC přidává teplo, chladiče jsou běžnější.']],
    rel: ['dram-cip'] },
  banky: { n: 'Paměťové banky', en: 'banks',
    k: [
      'Paměťová banka je samostatné pole buněk uvnitř čipu DRAM, uspořádané do řádků a sloupců. Banky mohou pracovat souběžně: zatímco jedna otevírá řádek, jiná už posílá data. Čip DDR5 má 32 bank v 8 skupinách.'],
    p: [
      ['Banky v čipu DDR5', '32 (8 skupin po 4)', '—'],
      ['Velikost řádku', 'kilobajty', '—']],
    o: [
      ['1981', 'Jedno pole', 'Čipy 4116 mají jedno pole buněk.'],
      ['1990s', 'Více bank', 'SDRAM zavádí banky pro souběžný provoz.'],
      ['2014', 'Skupiny bank', 'DDR4 seskupuje banky.'],
      ['2021', '32 bank', 'DDR5 zdvojnásobuje počet bank.']],
    rel: ['dekodery', 'zesilovace'] },
  zesilovace: { n: 'Snímací zesilovače', en: 'sense amplifiers',
    k: [
      'Snímací zesilovače (sense amplifiers) čtou data z buněk DRAM. Náboj kondenzátoru buňky je nepatrný, takže na bitové lince vyvolá jen malou změnu napětí; zesilovač ji porovná s referencí a zesílí na jasnou nulu nebo jedničku. Zároveň tím obsah buňky obnoví – čtení DRAM je destruktivní.'],
    p: [
      ['Rozdíl napětí', 'desítky milivoltů', '—'],
      ['Umístění', 'mezi poli buněk', '—']],
    o: [
      ['1970', 'První DRAM', 'Čip Intel 1103 už potřebuje snímací zesilovače.'],
      ['2020s', 'Miliardy buněk', 'Zesilovače zabírají významnou část plochy čipu.']],
    rel: ['banky'] },
  dekodery: { n: 'Dekodéry adres', en: 'address decoders',
    k: [
      'Dekodéry adres převedou adresu z řadiče paměti na výběr konkrétního řádku (aktivace řádku) a sloupce v bance. Časování těchto kroků udávají parametry paměti: například CL (CAS latency) je počet taktů od výběru sloupce po data.'],
    p: [
      ['Časování DDR5', 'CL 30–40', 'CL 26–28'],
      ['Latence', 'kolem 13–15 ns', '—']],
    o: [
      ['1981', 'Multiplexované adresy', 'DRAM přijímá adresu po dvou polovinách: řádek (RAS) a sloupec (CAS).'],
      ['2026', 'Stejný princip', 'Řádky a sloupce se vybírají stále stejně, jen mnohem rychleji.']],
    omyl: ['Paměť s vyšším číslem CL je vždy pomalejší.', 'Rozhoduje čas v nanosekundách: DDR5-6000 CL30 má podobnou latenci jako DDR4-3200 CL16.'],
    rel: ['banky'] },
  'bunka-dram': { n: 'Paměťová buňka DRAM', en: 'DRAM cell',
    syn: ['DRAM'],
    k: [
      'Paměťová buňka DRAM uchovává jeden bit. Skládá se z jednoho tranzistoru a jednoho kondenzátoru (1T1C): nabitý kondenzátor znamená 1, vybitý 0. Náboj pomalu uniká, proto se každá buňka musí zhruba každých 64 ms obnovit (refresh) – odtud „dynamická“ paměť.',
      'Jednoduchost buňky umožňuje vyrobit miliardy buněk na čip, a proto je DRAM levná a hustá.'],
    p: [
      ['Složení', '1 tranzistor + 1 kondenzátor', '—'],
      ['Obnovování', 'každých 64 ms (32 ms při vyšší teplotě)', '—'],
      ['Kapacita kondenzátoru', 'kolem 10 fF', '—']],
    o: [
      ['1967–1968', 'Vynález', 'Robert Dennard z IBM vynalezne buňku s jedním tranzistorem.'],
      ['1970', 'Intel 1103', 'První komerční DRAM (1 Kb).'],
      ['1981', '16 Kb', 'IBM PC používá čipy s 16 384 buňkami.'],
      ['2020s', 'Miliardy buněk', 'Čip DDR5 má desítky miliard buněk.'],
      ['2026', '3D DRAM', 'Výrobci vyvíjejí vrstvenou DRAM podobně jako u NAND.']],
    rel: ['banky'] },
  'bd-tranzistor': { n: 'Přístupový tranzistor', en: 'access transistor',
    k: [
      'Přístupový tranzistor buňky DRAM funguje jako vypínač: když slovní linka přivede napětí na jeho hradlo, propojí kondenzátor s bitovou linkou a bit lze přečíst nebo zapsat. V dnešních čipech je hradlo zapuštěné do křemíku (buried word line), aby tranzistor zabral co nejméně místa a co nejméně propouštěl.'],
    p: [
      ['Typ', 'zapuštěné hradlo (BCAT)', 'svislý kanál (vývoj)']],
    o: [
      ['1970s', 'Planární tranzistory', 'Ploché tranzistory vedle kondenzátoru.'],
      ['2010s', 'Zapuštěné hradlo', 'Hradlo se zanořuje do křemíku.'],
      ['2026', 'Svislé tranzistory', 'Vývoj buněk se svislým kanálem pro ještě hustší paměti.']],
    rel: ['bd-kondenzator', 'slovni'] },
  'bd-kondenzator': { n: 'Kondenzátor', en: 'capacitor',
    k: [
      'Kondenzátor buňky DRAM uchovává bit jako elektrický náboj. Aby měl dost kapacity na malé ploše, je to vysoký úzký válec – mnohonásobně vyšší než široký, jako mrakodrap. Izolant je z materiálu s vysokou permitivitou.'],
    p: [
      ['Kapacita', 'kolem 10 fF', '—'],
      ['Poměr výška : šířka', 'desítky : 1', '—']],
    o: [
      ['1970s', 'Plochý kondenzátor', 'Kondenzátor leží vedle tranzistoru.'],
      ['1980s–1990s', 'Příkopy a stohy', 'Kondenzátory se zanořují do příkopů nebo stohují nad tranzistor.'],
      ['2020s', 'Vysoké válce', 'Extrémně vysoké válcové kondenzátory.']],
    rel: ['bd-tranzistor'] },
  bitova: { n: 'Bitová linka', en: 'bit line',
    k: [
      'Bitová linka je vodič, který vede sloupcem buněk ke snímacímu zesilovači. Po otevření řádku se na ni připojí kondenzátor vybrané buňky; zesilovač pak vyhodnotí malou změnu napětí jako bit.'],
    p: [
      ['Délka', 'stovky buněk na linku', '—']],
    o: [
      ['1970', 'Od počátku', 'Bitové a slovní linky tvoří mřížku od prvních DRAM.']],
    rel: ['bd-tranzistor'] },
  slovni: { n: 'Slovní linka', en: 'word line',
    k: [
      'Slovní linka je vodič, který vede řádkem buněk a otevírá jejich přístupové tranzistory. Aktivací slovní linky se celý řádek (tisíce bitů) připojí k bitovým linkám najednou – proto paměť čte data po řádcích.'],
    p: [
      ['Bitů v řádku', 'tisíce', '—']],
    o: [
      ['1970', 'Od počátku', 'Slovní linky vybírají řádky od prvních DRAM.'],
      ['2010s', 'Zapuštěné', 'Slovní linka tvoří zapuštěné hradlo přístupových tranzistorů.']],
    rel: ['bd-tranzistor'] },
  l1: { n: 'Cache L1', en: 'L1 cache',
    syn: ['cache'],
    k: [
      'Cache L1 je nejmenší a nejrychlejší vyrovnávací paměť jádra, oddělená na část pro instrukce a část pro data. Je postavená z rychlé statické paměti SRAM (šest tranzistorů na bit) a jádro z ní čte během několika taktů.'],
    p: [
      ['Velikost', '32 KB instrukce + 48 KB data', '—'],
      ['Latence', '4–5 taktů (kolem 1 ns)', '—']],
    o: [
      ['1981', 'Bez cache', 'Procesor 8088 čte vše přímo z RAM.'],
      ['1989', 'Cache v procesoru', 'Procesor 486 má 8 KB cache na čipu.'],
      ['1993', 'Oddělené L1', 'Pentium dělí L1 na instrukce a data.'],
      ['2026', '48 KB dat', 'Jádra mají L1 pro data kolem 48 KB.']],
    rel: ['registry', 'l2', 'dekoder'] },
  l2: { n: 'Cache L2', en: 'L2 cache',
    syn: ['cache'],
    k: [
      'Cache L2 je větší a o něco pomalejší vyrovnávací paměť každého jádra. Drží data, která se nevešla do L1, a odfiltruje většinu požadavků, než dojdou do sdílené L3 nebo do RAM.'],
    p: [
      ['Velikost', '1–3 MB na jádro', '—'],
      ['Latence', 'kolem 14–17 taktů', '—']],
    o: [
      ['1980s', 'Na desce', 'Cache L2 je na základní desce.'],
      ['1995', 'V pouzdře', 'Pentium Pro má L2 v pouzdře procesoru.'],
      ['1999', 'Na čipu', 'L2 se stěhuje přímo na čip.'],
      ['2026', 'Megabajty na jádro', 'Každé jádro má 1–3 MB vlastní L2.']],
    rel: ['l1', 'l3'] },
  l3: { n: 'Sdílená cache L3', en: 'L3 cache',
    syn: ['cache'],
    k: [
      'Sdílená cache L3 je největší vyrovnávací paměť procesoru, společná pro všechna jádra (nebo pro jádra jednoho čipletu). Výrazně zrychluje hry a práci s daty, které se nevejdou do menších cache. Technologie 3D V-Cache od AMD vrství další cache nad nebo pod jádra.'],
    p: [
      ['Velikost', '16–36 MB', '128 MB (3D V-Cache)'],
      ['Latence', 'kolem 40–50 taktů (10 ns)', '—']],
    o: [
      ['2008', 'Sdílená L3', 'Intel Nehalem a AMD Phenom zavádějí sdílenou L3.'],
      ['2019', 'Velká L3', 'Ryzen 3000 má až 64 MB L3.'],
      ['2022', '3D V-Cache', 'AMD Ryzen 7 5800X3D vrství cache nad čip.'],
      ['2026', 'Velké cache i u Intelu', 'Podle dostupných zpráv chystá Intel varianty příští generace (Nova Lake) s velkou cache; očekávají se v roce 2027.']],
    rel: ['jadro', 'radic-pameti'] },
  vram: { n: 'Grafická paměť (VRAM)', en: 'video memory',
    syn: ['GDDR', 'grafická paměť'],
    k: [
      'Grafická paměť (VRAM) je rychlá paměť přímo na grafické kartě, kolem grafického čipu. Drží textury, modely a vypočtené snímky. Má mnohem větší propustnost než operační paměť, protože grafický čip potřebuje obrovské množství dat najednou.',
      'Používají se paměti GDDR (GDDR6, GDDR7); karty pro AI a datová centra mají vrstvené paměti HBM.'],
    p: [
      ['Kapacita', '8–16 GB', '32 GB (RTX 5090)'],
      ['Typ', 'GDDR6, GDDR7', 'HBM (karty pro AI)'],
      ['Propustnost', '400–900 GB/s', 'přes 1,7 TB/s']],
    o: [
      ['1981', '4 KB a 16 KB', 'Karta MDA má 4 KB, CGA 16 KB paměti.'],
      ['1987', '256 KB', 'Grafika VGA.'],
      ['90. léta', 'Megabajty', '1–16 MB pro 3D grafiku.'],
      ['2008', 'GDDR5', 'Paměti GDDR5.'],
      ['2018', 'GDDR6', 'Paměti GDDR6.'],
      ['2025', 'GDDR7', 'RTX 50 přináší GDDR7.']],
    omyl: ['Víc grafické paměti (VRAM) vždy zrychlí hru.', 'Pomůže jen tehdy, když se textury a data do menší paměti nevejdou – pak ovšem výrazně.'],
    rel: ['gpu-cip'] },
  hdd: { n: 'Pevný disk (HDD)', en: 'hard disk drive', zak: true,
    syn: ['HDD', 'harddisk', 'disk'],
    k: [
      'Pevný disk (HDD) zapisuje data magneticky na rychle rotující plotny. Nad plotnami se pohybují čtecí a zápisové hlavy na raménku; vznášejí se jen pár nanometrů nad povrchem. Pevný disk je pomalejší než SSD, ale levně uchová velké množství dat, proto se používá pro zálohy, archivy a datová centra.',
      'Data jsou na plotnách uspořádána do soustředných stop, ty se dělí na sektory; stopy pod sebou na všech plotnách tvoří cylindr. Hlava se přesouvá mezi stopami, plotna pod ní rotuje – proto má pevný disk přístupovou dobu v milisekundách.',
      'Pevné disky se vyrábějí ve formátech 3,5″ (stolní počítače, servery) a 2,5″ (notebooky, externí disky). Servery používají robustnější rozhraní SAS; do řadiče SAS jde zapojit i disk SATA, ale ne naopak.'],
    zp: [
      ['Kapacita', '2–8 TB'],
      ['Rychlost', '150–280 MB/s'],
      ['Použití dnes', 'levné úložiště velkých dat, zálohy']],
    p: [
      ['Kapacita', '2–8 TB (stolní)', '44 TB (datová centra)'],
      ['Otáčky', '5 400 nebo 7 200 ot./min', '7 200 ot./min'],
      ['Rychlost', '150–280 MB/s', 'přes 500 MB/s (dvojitý aktuátor)'],
      ['Rozhraní', 'SATA 6 Gb/s', 'SAS'],
      ['Záznam', 'kolmý (CMR, SMR)', 'HAMR – zápis s laserovým ohřevem'],
      ['Formát', '3,5″ a 2,5″', '—'],
      ['Přístupová doba', '5–15 ms', '—']],
    o: [
      ['1981', 'Disk se nevejde', 'IBM PC nemá pevný disk, data jsou na disketách. Existují 5,25″ disky s kapacitou 5 MB.'],
      ['1983', '10 MB v PC/XT', 'IBM PC/XT jako první PC od IBM obsahuje pevný disk 10 MB.'],
      ['1986', 'IDE', 'Řadič se stěhuje přímo na disk; vzniká rozhraní IDE (ATA).'],
      ['koncem 80. let', '3,5″ disky', 'Menší formát 3,5″ se stává standardem.'],
      ['1997', 'Magnetorezistivní hlavy', 'Citlivější čtecí hlavy (GMR) prudce zvýší hustotu záznamu.'],
      ['2003', 'SATA', 'Tenký sériový kabel SATA nahrazuje široký plochý kabel.'],
      ['2005–2007', 'Kolmý záznam a 1 TB', 'Magnetické domény stojí kolmo k plotně; v roce 2007 první disk s 1 TB.'],
      ['2013', 'Helium', 'Disky plněné heliem mají menší tření a pojmou víc ploten.'],
      ['2024', 'HAMR', 'Laser na okamžik ohřeje místo zápisu, aby šly zapsat menší magnetické domény.'],
      ['2026', '44 TB', 'Disky HAMR s kapacitou 44 TB se dodávají do datových center; v běžných počítačích disky nahradilo SSD.']],
    rel: ['zakladni-deska', 'zdroj', 'skrin', 'raid'] },
  plotny: { n: 'Plotny', en: 'platters',
    k: [
      'Plotny jsou kruhové disky s tenkou magnetickou vrstvou, na které se zapisují data. Jsou z hliníkové slitiny nebo ze skla, dokonale hladké a obě strany nesou data. Data leží v soustředných stopách; nové technologie zapisují stopy částečně přes sebe (SMR) nebo s laserovým ohřevem (HAMR).'],
    p: [
      ['Průměr', '95 mm (3,5″ disk)', '—'],
      ['Počet ploten', '1–5 (stolní)', '10–11 (datová centra)'],
      ['Kapacita plotny', '1–2 TB', 'kolem 4 TB'],
      ['Otáčky', '5 400 / 7 200 ot./min', '—']],
    o: [
      ['1981', '5,25″ plotny', 'Disky 5 MB mají 5,25″ plotny.'],
      ['1980s', 'Tenké vrstvy', 'Magnetický nátěr nahrazuje naprašovaná kovová vrstva.'],
      ['2005', 'Kolmý záznam', 'Magnetické domény stojí kolmo k plotně.'],
      ['2013', 'Helium a SMR', 'Víc ploten v heliu a překrývající se stopy.'],
      ['2024–2026', 'HAMR', 'Plotny pro záznam s laserovým ohřevem, kolem 4 TB na plotnu.']],
    rel: ['hlava', 'vreteno'] },
  hlava: { n: 'Čtecí a zápisová hlava', en: 'read/write head',
    k: [
      'Čtecí a zápisová hlava zapisuje magnetické domény a čte je zpět. Vznáší se nad rotující plotnou na tenkém polštáři vzduchu (nebo helia) jen několik nanometrů nad povrchem. Každá strana plotny má vlastní hlavu. Hlavy HAMR mají navíc malý laser, který místo zápisu na okamžik ohřeje.'],
    p: [
      ['Výška letu', 'jednotky nanometrů', '—'],
      ['Čtecí senzor', 'TMR (tunelová magnetorezistence)', '—'],
      ['Zápis', 'kolmý záznam', 'HAMR s laserem']],
    o: [
      ['1981', 'Indukční hlavy', 'Hlavy čtou i zapisují indukcí.'],
      ['1991', 'MR hlavy', 'Magnetorezistivní čtecí hlavy.'],
      ['1997', 'GMR', 'Obří magnetorezistence (Nobelova cena za fyziku 2007) zvyšuje hustotu záznamu.'],
      ['2005', 'TMR', 'Tunelová magnetorezistence.'],
      ['2024', 'HAMR', 'Hlavy s laserem v sériových discích.']],
    omyl: ['Čtecí hlava jezdí po plotně jako jehla gramofonu.', 'Hlava se plotny nedotýká, vznáší se nad ní na vzduchovém polštáři. Kdyby se dotkla za chodu (náraz, prach), poškodí povrch – tomu se říká „havárie hlav“.'],
    rel: ['plotny', 'ramenko'] },
  ramenko: { n: 'Raménko s aktuátorem', en: 'actuator arm',
    k: [
      'Raménko s aktuátorem nese hlavy a přesouvá je mezi stopami. Pohání ho cívka v poli silného permanentního magnetu (voice coil, podobně jako v reproduktoru), která raménkem natáčí kolem osy za několik milisekund. Některé velké disky mají dvě nezávislá raménka pro dvojnásobnou rychlost.'],
    p: [
      ['Vyhledání stopy', '8–12 ms', 'kolem 4 ms (servery)'],
      ['Počet aktuátorů', '1', '2 (dvojitý aktuátor)']],
    o: [
      ['1981', 'Krokový motor', 'Disky 5 MB posouvají hlavy krokovým motorem.'],
      ['1980s', 'Cívka a magnet', 'Rychlejší a přesnější aktuátory s kmitací cívkou.'],
      ['2021', 'Dvojitý aktuátor', 'Seagate Mach.2: dvě raménka v jednom disku.']],
    rel: ['hlava', 'hdd-elektronika'] },
  vreteno: { n: 'Motor vřetena', en: 'spindle motor',
    k: [
      'Motor vřetena roztáčí plotny na stálé otáčky. Dnes má ložisko s kapalinou (FDB), které je tiché a odolné. Otáčky určují, jak rychle se data dostanou pod hlavu: stolní disky mají 5 400 nebo 7 200 ot./min.'],
    p: [
      ['Otáčky', '5 400 / 7 200 ot./min', '10 000–15 000 (historické serverové disky)'],
      ['Ložisko', 'kapalinové (FDB)', '—']],
    o: [
      ['1981', '3 600 ot./min', 'Disky ST-506 se točí 3 600 ot./min.'],
      ['1990s', '7 200 ot./min', 'Rychlejší stolní disky.'],
      ['2000s', 'Kapalinová ložiska', 'Kuličková ložiska nahrazují tišší FDB.'],
      ['2000s–2010s', '15 000 ot./min', 'Nejrychlejší serverové disky; dnes je nahradila SSD.']],
    rel: ['plotny', 'hdd-elektronika'] },
  'hdd-elektronika': { n: 'Řídicí elektronika', en: 'controller board',
    k: [
      'Řídicí elektronika na spodní straně disku obsahuje řadič (procesor disku), mezipaměť DRAM, řízení motorů a rozhraní SATA nebo SAS. Řadič převádí požadavky počítače na pohyby hlav, opravuje chyby čtení a skrytě nahrazuje vadné sektory rezervními.'],
    p: [
      ['Mezipaměť', '256–512 MB', '—'],
      ['Rozhraní', 'SATA 6 Gb/s', 'SAS 12 Gb/s'],
      ['Diagnostika', 'S.M.A.R.T.', '—']],
    o: [
      ['1981', 'Řadič na kartě', 'Disky ST-506 potřebují řadič na kartě v počítači.'],
      ['1986', 'IDE', 'Řadič se stěhuje přímo do disku.'],
      ['1990s', 'S.M.A.R.T.', 'Disky samy sledují svůj stav a varují před poruchou.'],
      ['2021', 'OptiNAND', 'Některé disky mají vedle řadiče i flash paměť pro metadata.']],
    rel: ['ramenko', 'vreteno', 'sata'] },
  'hdd-pouzdro': { n: 'Pouzdro', en: 'enclosure',
    k: [
      'Pouzdro pevného disku je uzavřená hliníková skříňka, která chrání plotny a hlavy před prachem – i smítko by hlavu poškodilo. Klasické disky mají malý filtrovaný otvor pro vyrovnání tlaku, velké disky jsou hermeticky uzavřené a plněné heliem, které klade menší odpor.'],
    p: [
      ['Formát', '3,5″ (101,6 × 147 × 26,1 mm)', '2,5″ (7–15 mm vysoké)'],
      ['Náplň', 'vzduch', 'helium']],
    o: [
      ['1981', '5,25″', 'Velké disky ve formátu disketové mechaniky.'],
      ['1980s', '3,5″', 'Menší formát.'],
      ['2013', 'Helium', 'Hermeticky uzavřené disky plněné heliem.']],
    rel: ['plotny'] },
  'ssd-m2': { n: 'SSD disk M.2', en: 'M.2 solid-state drive', zak: true,
    syn: ['SSD', 'NVMe', 'M.2 disk'],
    k: [
      'SSD (solid state drive) ukládá data do paměťových čipů NAND flash, které si je pamatují i bez napájení. Nemá pohyblivé části, takže je mnohonásobně rychlejší, tišší a odolnější než pevný disk. Řadič na disku rozkládá zápisy rovnoměrně po buňkách, protože každá buňka snese jen omezený počet přepisů.',
      'Disk ve formátu M.2 se zasouvá přímo do základní desky a komunikuje protokolem NVMe přes linky PCI Express.',
      'SSD se vyrábí v několika provedeních: v krabičce 2,5″ s rozhraním SATA (náhrada disku v notebooku), jako destička M.2 do slotu na desce nebo jako rozšiřující karta PCIe. Disk M.2 může mít rozhraní SATA (pomalejší, konektor se dvěma zářezy) nebo NVMe po PCIe (rychlejší, jeden zářez).'],
    zp: [
      ['Kapacita', '1–2 TB'],
      ['Rychlost čtení', '5–7 GB/s (až 15 GB/s)'],
      ['Výhoda', 'desetkrát až stokrát rychlejší než HDD, bez pohyblivých částí']],
    p: [
      ['Rozhraní', 'PCIe 4.0 x4, NVMe', 'PCIe 5.0 x4 (servery PCIe 6.0)'],
      ['Sekvenční čtení', '5–7 GB/s', 'kolem 14,9 GB/s'],
      ['Kapacita', '1–2 TB', '8 TB (servery přes 100 TB)'],
      ['Paměť', '3D NAND TLC nebo QLC', 'přes 300 vrstev buněk'],
      ['Formát', 'M.2 2280 (22 × 80 mm)', '—'],
      ['Provedení', 'M.2 NVMe, 2,5″ SATA', 'karta PCIe']],
    o: [
      ['1981', 'Diskety', 'IBM PC ukládá data na 5,25″ diskety (160 KB). Paměti flash ještě neexistují.'],
      ['1984–1987', 'Vynález flash', 'Fudžio Masuoka z Toshiby vynalezne paměť flash; v roce 1987 představí NAND flash.'],
      ['1991', 'První SSD', 'Polovodičový disk o kapacitě 20 MB stojí kolem 1 000 dolarů.'],
      ['2008', 'SSD pro každého', 'Intel X25-M a další disky SATA s flash pamětí zrychlí start počítače i programů.'],
      ['2011–2013', 'NVMe, M.2 a 3D NAND', 'Protokol NVMe pro rychlé SSD, formát M.2 a vrstvené buňky 3D NAND.'],
      ['2015', 'M.2 NVMe v počítačích', 'Disky M.2 s NVMe přinášejí rychlosti přes 2 GB/s.'],
      ['2019', 'PCIe 4.0', 'Rychlosti kolem 5–7 GB/s.'],
      ['2023', 'PCIe 5.0', 'První disky přes 10 GB/s, často s chladičem.'],
      ['2026', 'Téměř 15 GB/s', 'Nejrychlejší spotřebitelské disky čtou kolem 14,9 GB/s, servery mají první disky PCIe 6.0. Ceny SSD rostou kvůli poptávce po flash pamětech.']],
    rel: ['zakladni-deska', 'procesor', 'ram', 'raid'] },
  radic: { n: 'Řadič', en: 'controller',
    k: [
      'Řadič SSD je malý vícejádrový procesor disku. Překládá adresy počítače na fyzická místa v paměti NAND, rozkládá zápisy rovnoměrně mezi buňky (wear leveling), opravuje chyby čtení (kódy LDPC), uklízí neplatná data (garbage collection) a komunikuje s počítačem protokolem NVMe.'],
    p: [
      ['Rozhraní', 'PCIe 4.0 x4', 'PCIe 5.0 x4'],
      ['Kanály k NAND', '4–8', '—'],
      ['Výrobní proces', '6–12 nm', '—']],
    o: [
      ['2008', 'První řadiče SSD', 'Řadiče pro disky SATA.'],
      ['2009', 'TRIM', 'Systém sděluje disku smazané bloky (Windows 7).'],
      ['2011–2015', 'NVMe', 'Protokol navržený přímo pro flash.'],
      ['2023–2026', 'PCIe 5.0', 'Řadiče pro rychlosti kolem 14–15 GB/s.']],
    rel: ['nand', 'dram-cache', 'm2-konektor'] },
  nand: { n: 'Paměťové čipy NAND flash', en: 'NAND flash',
    syn: ['flash', 'NAND'],
    k: [
      'Paměťové čipy NAND flash uchovávají data i bez napájení. Uvnitř jsou buňky naskládané ve stovkách vrstev; jedna buňka uchová 3 bity (TLC) nebo 4 bity (QLC). Čip obsahuje několik samostatných polí (planes), aby mohl zapisovat souběžně.'],
    p: [
      ['Typ buněk', 'TLC (3 bity)', 'QLC (4 bity) pro velké kapacity'],
      ['Vrstvy', '200–300', 'přes 300'],
      ['Kapacita čipu', '1 Tb', '2 Tb']],
    o: [
      ['1987', 'NAND flash', 'Toshiba představuje NAND flash.'],
      ['2000s', 'Flash disky a MP3', 'NAND v USB flash discích a přehrávačích.'],
      ['2013', '3D NAND', 'Samsung vrství buňky nad sebe.'],
      ['2020s', 'QLC', 'Čtyři bity na buňku pro levné velké disky.']],
    rel: ['radic'] },
  'dram-cache': { n: 'Mezipaměť DRAM', en: 'DRAM cache',
    k: [
      'Mezipaměť DRAM na SSD drží mapovací tabulku – kde v NAND leží která data. Řadič se do ní podívá rychleji než do flash paměti. Obvykle připadá 1 GB DRAM na 1 TB kapacity. Levnější disky ji nemají a používají část operační paměti počítače (Host Memory Buffer).'],
    p: [
      ['Velikost', '1 GB na 1 TB', '—'],
      ['Alternativa', 'HMB (část RAM počítače)', '—']],
    o: [
      ['2008', 'DRAM na SSD', 'První SSD mají mezipaměť DRAM.'],
      ['2014', 'HMB', 'NVMe 1.2 umožní disku půjčit si operační paměť.']],
    rel: ['radic'] },
  'm2-konektor': { n: 'Konektor M.2', en: 'M.2 edge connector',
    k: [
      'Konektor M.2 na SSD tvoří pozlacené kontakty na hraně destičky s jedním nebo dvěma výřezy (klíči). Klíč M znamená rozhraní PCIe x4 (NVMe), kombinace klíčů B+M bývá u disků SATA. Klíč E mají karty Wi-Fi.'],
    p: [
      ['Kontakty', '67 (75 pozic)', '—'],
      ['Klíče', 'M (NVMe), B+M (SATA)', 'E (Wi-Fi)']],
    o: [
      ['2012–2013', 'Specifikace M.2', 'Nový formát nahrazuje mSATA.']],
    rel: ['m2', 'radic'] },
  'ssd-pcb': { n: 'Plošný spoj 2280', en: 'PCB',
    k: [
      'Plošný spoj SSD nese řadič, čipy NAND a případně DRAM. Rozměr udává čtyřmístné číslo: 2280 = 22 mm × 80 mm. Disky mohou být jednostranné (do notebooků) nebo oboustranné.'],
    p: [
      ['Rozměr', '2280', '2230, 2242 (malá zařízení), 22110 (servery)']],
    o: [
      ['2013', 'M.2', 'Formát destiček M.2.'],
      ['2020s', '2230', 'Krátké disky do kapesních herních počítačů a tabletů.']],
    rel: ['radic', 'nand'] },
  vrstvy: { n: 'Vrstvy buněk', en: 'layers',
    k: [
      'Vrstvy buněk 3D NAND jsou střídající se vrstvy vodiče a izolantu, naskládané nad sebou jako patra mrakodrapu. Každé patro tvoří slovní linku; svislé otvory (sloupky) provrtané všemi vrstvami tvoří kanály buněk. Víc vrstev znamená víc dat na stejné ploše.'],
    p: [
      ['Počet vrstev', '200–300', 'přes 300'],
      ['Výška stohu', 'jednotky mikrometrů', '—']],
    o: [
      ['2013', '24 vrstev', 'První 3D NAND (Samsung V-NAND).'],
      ['2016–2018', '64–96 vrstev', 'Vrstvenou NAND vyrábějí všichni velcí výrobci.'],
      ['2020', '176 vrstev', 'Micron a SK hynix vyrábějí čipy se 176 vrstvami.'],
      ['2022', 'přes 200 vrstev', 'Hranici 200 vrstev překonávají Micron a SK hynix.'],
      ['2025', 'přes 300 vrstev', 'Čipy s více než 300 vrstvami v sériové výrobě.']],
    rel: ['bloky'] },
  bloky: { n: 'Bloky a stránky', en: 'blocks and pages',
    k: [
      'Flash paměť se zapisuje po stránkách (desítky kilobajtů), ale maže jen po celých blocích (megabajty). Přepsat jednu stránku proto nejde – řadič zapíše nová data jinam a starou stránku označí za neplatnou. Později bloky uklidí (garbage collection). Příkaz TRIM mu říká, která data už systém nepotřebuje.'],
    p: [
      ['Stránka', '16 KB', '—'],
      ['Blok', 'jednotky až desítky MB', '—']],
    o: [
      ['1987', 'NAND', 'Princip stránek a bloků od počátku.'],
      ['2009', 'TRIM', 'Systém hlásí smazané bloky.']],
    rel: ['vrstvy', 'radic'] },
  'bunka-nand': { n: 'Paměťová buňka NAND', en: 'NAND cell',
    syn: ['NAND', 'flash'],
    k: [
      'Paměťová buňka NAND je tranzistor, který si pamatuje zachycený náboj i bez napájení. Množství zachycených elektronů posouvá napětí, při kterém tranzistor sepne; podle toho buňka nese jednu z úrovní. SLC rozlišuje 2 úrovně (1 bit), TLC 8 úrovní (3 bity), QLC 16 úrovní (4 bity).',
      'Každý zápis a mazání izolant trochu opotřebí, proto má buňka omezený počet přepisů a řadič je rozkládá rovnoměrně.'],
    p: [
      ['Bitů na buňku', '3 (TLC)', '4 (QLC), 5 (PLC ve vývoji)'],
      ['Počet přepisů', 'kolem 3 000 (TLC)', '100 000 (SLC)']],
    o: [
      ['1984', 'Flash', 'Fudžio Masuoka (Toshiba) vynalezne flash paměť.'],
      ['2000s', 'MLC', 'Dva bity na buňku.'],
      ['2010s', 'TLC', 'Tři bity na buňku.'],
      ['2018', 'QLC', 'Čtyři bity na buňku.']],
    omyl: ['SSD se běžným používáním za pár let opotřebí.', 'Výrobci uvádějí stovky až tisíce TB zápisu (TBW), což při běžné práci vydrží mnoho let.'],
    rel: ['vrstvy'] },
  'bn-hradlo': { n: 'Řídicí hradlo', en: 'control gate',
    k: [
      'Řídicí hradlo buňky 3D NAND je vodivá vrstva (wolfram), která obepíná svislý kanál. Napětím na hradle se buňka čte, programuje (zapisuje) a maže. Každá vodivá vrstva stohu je hradlem pro všechny buňky v jednom patře.'],
    p: [
      ['Materiál', 'wolfram', '—'],
      ['Napětí při zápisu', 'kolem 20 V', '—']],
    o: [
      ['1984', 'Polykrystalický křemík', 'Hradla planárních buněk.'],
      ['2013', 'Obepínající hradlo', 'Ve 3D NAND hradlo obklopuje kanál ze všech stran.']],
    rel: ['bn-past'] },
  'bn-past': { n: 'Vrstva pro záchyt náboje', en: 'charge trap',
    k: [
      'Vrstva pro záchyt náboje (charge trap) z nitridu křemíku zachytává elektrony, které do ní protunelují při zápisu. Zachycený náboj tam zůstane i bez napájení po roky. Starší buňky používaly plovoucí hradlo z vodivého křemíku.'],
    p: [
      ['Materiál', 'nitrid křemíku (SiN)', '—'],
      ['Uchování dat', 'roky bez napájení', '—']],
    o: [
      ['1984', 'Plovoucí hradlo', 'Náboj drží izolovaný kousek vodivého křemíku.'],
      ['2013', 'Charge trap', '3D NAND přechází na nevodivou záchytnou vrstvu.']],
    rel: ['bn-hradlo', 'bn-tunel'] },
  'bn-tunel': { n: 'Tunelový oxid', en: 'tunnel oxide',
    k: [
      'Tunelový oxid je velmi tenká izolační vrstva mezi kanálem a záchytnou vrstvou. Při zápisu a mazání jí elektrony projdou kvantovým tunelováním díky silnému elektrickému poli. Každý takový průchod vrstvu trochu poškodí – proto má flash omezený počet přepisů.'],
    p: [
      ['Tloušťka', 'jednotky nanometrů', '—'],
      ['Materiál', 'oxid křemičitý', '—']],
    o: [
      ['1984', 'Tunelování', 'Zápis do flash paměti využívá kvantové tunelování.']],
    rel: ['bn-past', 'bn-kanal'] },
  'bn-kanal': { n: 'Kanál', en: 'channel',
    k: [
      'Kanál buňky 3D NAND je tenká trubička polykrystalického křemíku ve svislém otvoru, který prochází všemi vrstvami. Všechny buňky nad sebou sdílejí jeden kanál a tvoří řetězec (string). Vyleptat otvory hluboké přes deset mikrometrů je jedna z nejtěžších operací výroby; stoh se proto vyrábí po částech.'],
    p: [
      ['Průměr otvoru', 'desítky nanometrů', '—'],
      ['Buněk na kanál', 'stovky', '—']],
    o: [
      ['2013', 'Svislé kanály', 'První 3D NAND.'],
      ['2020s', 'Skládání stohů', 'Stoh se vyrábí ve dvou nebo třech částech nad sebou.']],
    rel: ['bn-tunel'] },
  opticke: { n: 'Diskety a optické disky', en: 'floppy disk, CD, DVD, Blu-ray',
    syn: ['CD', 'DVD', 'Blu-ray', 'disketa'],
    k: [
      'Před pevnými disky a flash pamětmi se data nosila na disketách – ohebném magnetickém kotouči v obalu. Disketové mechaniky dostaly v počítači písmena A: a B:, proto má první pevný disk dodnes písmeno C:.',
      'Optické disky (CD, DVD, Blu-ray) se čtou laserem: data jsou zapsaná jako drobné prohlubně ve spirálové stopě a laser rozlišuje, jak se od povrchu odráží světlo. Čím kratší vlnová délka laseru, tím menší prohlubně a vyšší kapacita.'],
    p: [
      ['Disketa', '3,5″, 1,44 MB', '—'],
      ['CD', '700 MB', 'CD-R (jednorázový zápis), CD-RW (přepisovatelné)'],
      ['DVD', '4,7 GB', '8,5 GB (dvouvrstvé)'],
      ['Blu-ray', '25 GB, 50 GB (2 vrstvy)', '100–128 GB (BDXL), M-DISC pro archivaci']],
    o: [
      ['1981', '5,25″ disketa', 'IBM PC ukládá data na 5,25″ diskety (160 KB, později 360 KB a 1,2 MB) nebo na magnetofonovou kazetu.'],
      ['1982', 'CD', 'Firmy Sony a Philips uvádějí na trh hudební CD; v polovině 80. let vzniká CD-ROM pro data.'],
      ['1987', '3,5″ disketa 1,44 MB', 'Menší disketa v pevném plastovém obalu se stává standardem na 15 let.'],
      ['90. léta', 'CD-ROM v každém PC', 'Mechanika CD je běžnou výbavou; programy a hry se prodávají na CD. Koncem desetiletí vypalovačky CD-R a CD-RW.'],
      ['1996', 'DVD', 'DVD pojme 4,7 GB – celý film; následují zapisovatelné varianty DVD±R a DVD±RW.'],
      ['2006', 'Blu-ray', 'Modrofialový laser umožní 25 GB na vrstvu, filmy ve Full HD a později 4K.'],
      ['2010s', 'Konec mechanik', 'Notebooky i skříně přestávají mít optické mechaniky; data se přenášejí přes internet a flash disky.'],
      ['2026', 'Archivy a filmy', 'Blu-ray se používá pro filmy ve 4K a pro dlouhodobou archivaci (M-DISC), mechaniky se prodávají jako externí přes USB.']],
    rel: ['hdd', 'ssd-m2', 'sata'],
    b: [
      BX([0, 0, 0], [146, 170, 42], 'dark', [rc('py', 10, 14, 120, 6, 'lt'), rc('py', 120, 26, 16, 6, 'lt'), ci('py', 112, 29, 1.6, 'gold')]),
      CY(73, 250, 8, 60, 1.2, 'metal', [ci('top', 60, 60, 52, 'thin'), ci('top', 60, 60, 20, 'thin'), ci('top', 60, 60, 7.5, 'lt')], [0, 0, 0])] },
  raid: { n: 'RAID a síťová úložiště (NAS)', en: 'Redundant Array of Independent Disks, Network Attached Storage',
    syn: ['NAS', 'diskové pole'],
    k: [
      'RAID spojí několik disků tak, že se navenek tváří jako jeden. Podle zapojení (úrovně RAID) přinese vyšší rychlost, ochranu dat při poruše disku, nebo obojí. V serverech je RAID prakticky nutností, v domácích počítačích je volitelný.',
      'NAS (Network Attached Storage) je malý počítač s několika disky připojený do sítě. Slouží jako společné úložiště pro zálohy, fotky nebo filmy; chytrá televize z něj může přehrávat jako z mediálního serveru.'],
    p: [
      ['Disků v domácím NAS', '2–4', '8 a víc'],
      ['Typická úroveň', 'RAID 1 (zrcadlení)', 'RAID 5, 6, 10'],
      ['Připojení', 'Ethernet 1–2,5 Gb/s', '10 Gb/s']],
    o: [
      ['1981', 'Jeden disk nebo žádný', 'Osobní počítače mají nanejvýš jeden disk; spojování disků se týká sálových počítačů.'],
      ['1987', 'Vznik pojmu RAID', 'Výzkumníci z Berkeley popíšou, jak z několika levných disků postavit úložiště rychlejší a spolehlivější než jeden drahý disk.'],
      ['90. léta', 'RAID v serverech', 'Řadiče RAID se stávají standardem serverů.'],
      ['2000s', 'RAID na deskách', 'Běžné čipové sady umějí RAID 0 a 1; vznikají první domácí NAS.'],
      ['2026', 'Velká domácí úložiště', 'Domácí NAS s disky po 20 TB a víc slouží jako zálohovací a mediální centrum.']],
    s: [
      { h: 'Úrovně RAID', t: [['Úroveň', 'Princip', 'Disků', 'Při poruše disku'], [['RAID 0 (prokládání)', 'data se zapisují střídavě na disky – rychlé', '2+', 'přijdeš o všechna data'], ['RAID 1 (zrcadlení)', 'stejná data na dvou discích', '2', 'data jsou na druhém disku'], ['RAID 5', 'data a samoopravné kódy (parita) se střídají na všech discích', '3+', 'vydrží výpadek jednoho disku'], ['RAID 6', 'jako RAID 5, ale dvojí parita', '4+', 'vydrží výpadek dvou disků'], ['RAID 10', 'zrcadlené dvojice, které se prokládají', '4+', 'vydrží výpadek jednoho disku v každé dvojici']]] }],
    omyl: ['Disky v RAID jsou záloha.', 'RAID chrání jen před poruchou disku, ne před smazáním souboru, virem, požárem nebo krádeží – smazaný soubor zmizí ze všech disků najednou.'],
    rel: ['hdd', 'ssd-m2', 'server'],
    b: [
      BX([0, 0, 0], [147, 102, 26], 'metal', [rc('top', 16, 14, 76, 70, 'lt'), ci('top', 116, 51, 10, 'thin')]),
      BX([0, 0, 34], [147, 102, 26], 'metal', [rc('top', 16, 14, 76, 70, 'lt'), ci('top', 116, 51, 10, 'thin')]),
      BX([0, 0, 68], [147, 102, 26], 'metal', [rc('top', 16, 14, 76, 70, 'lt'), ci('top', 116, 51, 10, 'thin')])] },
  'zakladni-deska': { n: 'Základní deska', en: 'motherboard', zak: true,
    syn: ['motherboard', 'mainboard', 'MB'],
    k: [
      'Základní deska propojuje všechny součásti počítače. Je to vícevrstvý plošný spoj, na kterém je patice procesoru, sloty pro paměti a rozšiřující karty, konektory pro disky, napájecí obvody, čipová sada a porty. Typ desky určuje, jaký procesor a paměti lze použít.',
      'Na desce jsou i zařízení, pro která se dřív kupovaly samostatné karty. Integrovaná síťová karta (LAN) má konektor RJ-45 na zadním panelu a připojí počítač kabelem k síti. Integrovaná zvuková karta (zvukový kodek) obsluhuje zvukové výstupy a vstupy – jacky pro reproduktory, sluchátka a mikrofon, u lepších desek i optický výstup. Mnohé desky (často s „WiFi“ v názvu) mají navíc modul Wi-Fi a Bluetooth zasunutý v malém slotu M.2; antény se šroubují na zadní panel.',
      'Základní desky vyrábí hlavně „velká čtyřka“ tchajwanských firem: ASUS, Gigabyte, MSI a ASRock. Lepší desky mají kovem vyztužené sloty pro těžké grafické karty a diagnostické LED nebo displej, který při startu ukazuje, kterou součástku deska právě testuje a kde je případně chyba.'],
    zp: [
      ['Formát', 'ATX, micro-ATX, mini-ITX'],
      ['Patice', 'určuje, jaký procesor lze použít'],
      ['Na desce je', 'síťová a zvuková karta, často Wi-Fi a Bluetooth']],
    p: [
      ['Formát', 'ATX (305 × 244 mm), micro-ATX', 'E-ATX, Mini-ITX (170 × 170 mm)'],
      ['Patice', 'AMD AM5, Intel LGA 1851', '—'],
      ['Paměti', '2–4 sloty DDR5', 'až 256 GB ve dvou modulech'],
      ['Rozšíření', '1× PCIe 5.0 x16, 2–4 sloty M.2', 'až 5 slotů M.2 PCIe 5.0'],
      ['Síťová karta (LAN)', 'Ethernet 1–2,5 Gb/s', 'Ethernet 5–10 Gb/s, někdy dva porty'],
      ['Zvuková karta', 'kodek HD Audio, 3–6 jacků', 'kvalitní kodek, optický výstup S/PDIF, zesilovač sluchátek'],
      ['Wi-Fi a Bluetooth', 'jen u modelů „WiFi“: Wi-Fi 6E, Bluetooth 5', 'Wi-Fi 7, Bluetooth 5.4'],
      ['Plošný spoj', '6–8 vrstev', '10–12 vrstev']],
    o: [
      ['1981', 'Systémová deska IBM PC', 'Deska nese procesor 8088, patici pro matematický koprocesor 8087, až 64 KB paměti v čipech DIP a 5 slotů. Porty jsou na rozšiřujících kartách.'],
      ['1984', 'Formát AT', 'Deska IBM PC/AT s 16bitovými sloty ISA se stává vzorem pro klony.'],
      ['1985', 'Čipové sady', 'Desítky logických obvodů nahradí několik čipů čipové sady – desky jsou menší a levnější.'],
      ['90. léta', 'Severní a jižní můstek', 'Severní můstek obsluhuje procesor, paměť a grafiku, jižní pomalá zařízení (disky, USB, zvuk).'],
      ['1995', 'ATX', 'Intel zavádí formát ATX: porty přímo na desce, zdroj zapínaný deskou. Platí dodnes.'],
      ['1997–2003', 'Zvuk a síť na desce', 'Zvukový kodek (AC’97, od roku 2004 HD Audio) a síťová karta se stěhují ze samostatných karet přímo na desku. Samostatnou zvukovou a síťovou kartu už běžný počítač nepotřebuje.'],
      ['2003–2011', 'Můstky mizí', 'Řadič paměti a později i grafika se stěhují do procesoru; na desce zůstane jediný čip (PCH).'],
      ['2011', 'UEFI', 'Grafické nastavení desky ovládané myší nahrazuje textový BIOS.'],
      ['2010s', 'M.2, Wi-Fi a Bluetooth', 'Desky dostávají sloty M.2 pro disky; dražší modely mají i modul Wi-Fi a Bluetooth. Gigabitový Ethernet je samozřejmost.'],
      ['2022', 'PCIe 5.0 a DDR5', 'Platformy AM5 a LGA 1700 přinášejí PCIe 5.0 a paměti DDR5.'],
      ['2026', 'Desky pro tři roky upgradů', 'AM5 slibuje podporu i další generace procesorů; Intel zakončuje patici LGA 1851 generací Core Ultra 200S Plus.']],
    rel: ['procesor', 'ram', 'gpu', 'ssd-m2', 'hdd', 'zdroj', 'ventilatory', 'skrin'] },
  socket: { n: 'Patice procesoru (socket)', en: 'CPU socket', zak: true,
    syn: ['patice', 'LGA', 'PGA', 'AM5'],
    k: [
      'Patice (socket) drží procesor na základní desce a propojuje jeho kontakty s deskou. Dnešní patice LGA mají v sobě pružné kolíky, na které se procesor položí plochými ploškami a přitlačí rámečkem s pákou.',
      'Typ patice určuje, které procesory lze na desku osadit. Nová generace procesorů často znamená i novou patici – a tedy novou desku.'],
    zp: [
      ['AMD', 'AM5'],
      ['Intel', 'LGA 1851'],
      ['Pravidlo', 'procesor a deska musí mít stejnou patici']],
    p: [
      ['AMD', 'AM5 (LGA, 1 718 kontaktů)', '—'],
      ['Intel', 'LGA 1851', 'LGA 1954 (od roku 2027)'],
      ['Přítlak', 'páka a rámeček (ILM)', 'přídavné rámečky pro rovnoměrný přítlak'],
      ['Životnost platformy', '2–3 generace procesorů', 'AM5 od roku 2022 dodnes']],
    o: [
      ['1981', 'Patice DIP', 'Procesor 8088 v pouzdře se 40 vývody (dvě řady nožiček) je zasazený do obyčejné patice na desce.'],
      ['1989', 'Patice ZIF', 'Procesory 486 mají stovky nožiček (PGA); patice ZIF s pákou umožní procesor vložit bez síly.'],
      ['1995', 'Socket 7', 'Patice, do které šly procesory Intel, AMD i Cyrix – éra vzájemné zaměnitelnosti.'],
      ['1997–1999', 'Sloty', 'Pentium II a Athlon se krátce zasouvají jako karta do slotu (Slot 1, Slot A), aby měly cache vedle sebe.'],
      ['2004', 'LGA 775', 'Intel přesouvá kolíky z procesoru do patice; ohnutý kolík už neznamená zničený procesor.'],
      ['2017', 'AM4', 'Patice AMD vydrží pět let a čtyři generace procesorů Ryzen.'],
      ['2022', 'AM5', 'I AMD přechází na LGA; patice AM5 podporuje DDR5 a PCIe 5.0 a všechny procesory Ryzen 7000 mají základní integrovanou grafiku.'],
      ['2026', 'Konec LGA 1851', 'Core Ultra 200S Plus jsou poslední procesory pro LGA 1851; Intel chystá LGA 1954.']],
    rel: ['vrm', 'dimm', 'chipset', 'procesor'] },
  chipset: { n: 'Čipová sada (chipset)', en: 'chipset, PCH',
    syn: ['PCH', 'severní můstek', 'jižní můstek', 'northbridge', 'southbridge'],
    k: [
      'Čipová sada (chipset) je pomocný čip na základní desce. Rozšiřuje možnosti procesoru o další porty USB a SATA, linky PCI Express, síť nebo zvuk. S procesorem je propojená rychlou linkou.',
      'Dřív byla čipová sada srdcem desky; dnes už řadiče pamětí i grafiky sídlí v procesoru a čipová sada obsluhuje hlavně pomalejší zařízení.'],
    p: [
      ['Intel', 'B860, Z890 (PCH)', '—'],
      ['AMD', 'B850, X870/X870E', 'X870E (dva čipy za sebou)'],
      ['Propojení s CPU', 'DMI 4.0 x8 (Intel), PCIe 4.0 x4 (AMD)', '—'],
      ['Přidává', 'USB 3.2, SATA, linky PCIe 4.0', 'USB4 (přídavným řadičem)']],
    o: [
      ['1981', 'Desítky čipů', 'Deska IBM PC obsahuje desítky samostatných logických obvodů a pomocné čipy Intelu: řadič přerušení, řadič DMA, časovač.'],
      ['1985', 'První čipové sady', 'Firma Chips and Technologies nahradí desítky obvodů několika čipy; výroba klonů PC zlevní.'],
      ['1995', 'Severní a jižní můstek', 'Čipové sady Intel (např. 430FX) mají severní můstek pro procesor, paměť a grafiku a jižní pro disky, USB a ostatní.'],
      ['2003', 'Paměť do procesoru', 'AMD Athlon 64 přebírá řadič paměti; severní můstek slábne.'],
      ['2009', 'Jediný čip', 'Intel přechází na jediný čip PCH, severní můstek mizí v procesoru.'],
      ['2026', 'Rozbočovač pro periferie', 'Čipová sada je hlavně rozbočovač pro USB, SATA a další M.2. U AMD X870E jde o dva shodné čipy zapojené za sebou.']],
    rel: ['socket', 'sata', 'pcie', 'io'] },
  m2: { n: 'Slot M.2', en: 'M.2 slot', zak: true,
    k: [
      'Slot M.2 je malý konektor přímo na základní desce pro SSD disk ve tvaru destičky. Disk se zasune šikmo a přišroubuje, nepotřebuje žádný kabel. Slot vede linky PCI Express (protokol NVMe), u starších disků i SATA.',
      'Velikost disku udává číslo: 2280 znamená šířku 22 mm a délku 80 mm. Výřez v konektoru (klíč M) zabraňuje vložení nesprávné karty.',
      'Pozor na klíčování: disky M.2 NVMe mají jeden zářez (klíč M), disky M.2 SATA dva zářezy (klíče B a M). Ne každý slot M.2 umí oba typy – a starší desky slot M.2 vůbec nemají.'],
    zp: [
      ['K čemu', 'připojení SSD disku M.2'],
      ['Počet', '2–4 sloty na desce']],
    p: [
      ['Rozhraní', 'PCIe 4.0 x4', 'PCIe 5.0 x4'],
      ['Počet slotů', '2–3', '5 a víc'],
      ['Rozměry disků', '2280', '2230 (malá zařízení), 22110 (servery)'],
      ['Chlazení', 'plechový chladič na desce', 'chladič s ventilátorem']],
    o: [
      ['1981–2008', 'Disky na kabelu', 'Disky se po celou dobu připojují kabelem k řadiči; nic jako M.2 neexistuje.'],
      ['2009', 'mSATA', 'Malé SSD ve formátu karty pro notebooky.'],
      ['2012–2013', 'M.2 (NGFF)', 'Nový formát pro SSD i bezdrátové karty v tenkých noteboocích.'],
      ['2015', 'NVMe na stolních deskách', 'Desky dostávají slot M.2 s PCIe; disky Samsung 950 Pro ukazují rychlost přes 2 GB/s.'],
      ['2019–2023', 'Víc slotů, víc tepla', 'S PCIe 4.0 a 5.0 přibývají slotů a disky potřebují chladiče.'],
      ['2026', 'Hlavní úložiště', 'Typická deska má 3–5 slotů M.2, z toho 1–2 s PCIe 5.0, často s rychloupínáním bez šroubku.']],
    rel: ['ssd-m2', 'socket', 'chipset'] },
  sata: { n: 'Porty SATA', en: 'SATA ports',
    k: [
      'SATA (Serial ATA) je rozhraní pro pevné disky, 2,5″ SSD a optické mechaniky. Datový kabel je tenký se sedmi vodiči, napájení přichází samostatným konektorem ze zdroje. Rychlost SATA III (6 Gb/s, tedy asi 600 MB/s) stačí pro pevné disky, ale ne pro moderní SSD.',
      'Předchůdcem SATA bylo rozhraní IDE (paralelní ATA) se širokým plochým kabelem („kšandou“), který bránil proudění vzduchu a zvládl nejvýš 133 MB/s. V serverech se místo SATA používá robustnější SAS (Serial Attached SCSI).'],
    p: [
      ['Verze', 'SATA III, 6 Gb/s', '—'],
      ['Prakticky', 'asi 550 MB/s', '—'],
      ['Portů na desce', '2–4', '6–8'],
      ['Použití', 'pevné disky, starší 2,5″ SSD', 'domácí servery a úložiště']],
    o: [
      ['1981', 'Disketová mechanika', 'IBM PC má jen řadič disketových mechanik na samostatné kartě.'],
      ['1983–1984', 'ST-506', 'První pevné disky v PC se připojují rozhraním ST-506 s řadičem na kartě.'],
      ['1986', 'IDE / ATA', 'Řadič je přímo v disku, k desce vede široký 40žilový plochý kabel (paralelní ATA).'],
      ['1994–2001', 'EIDE a Ultra ATA', 'Dva disky na kabel, připojení CD-ROM (ATAPI), rychlost až 133 MB/s.'],
      ['2003', 'SATA', 'Sériový přenos po tenkém kabelu, 1,5 Gb/s, každý disk má vlastní kabel.'],
      ['2004–2009', 'SATA II a III', 'Rychlost stoupá na 3 a 6 Gb/s.'],
      ['2026', 'Dosluhující standard', 'Nová verze SATA nevznikne; rychlá úložiště přešla na NVMe a desky mají SATA portů stále méně.']],
    rel: ['hdd', 'chipset'] },
  headery: { n: 'Konektory pro skříň (headery)', en: 'headers',
    k: [
      'Konektory pro skříň (headery) jsou skupiny kolíků na základní desce, do kterých se zapojují kabely z předního panelu a další příslušenství: tlačítko zapnutí a reset, kontrolky, porty USB a zvukové konektory na předním panelu, ventilátory a osvětlení.'],
    p: [
      ['Ventilátorů', '4–8 konektorů', '—'],
      ['USB-C vpředu', '1 konektor', '—']],
    o: [
      ['1981', 'Bez předního panelu', 'IBM PC má jen vypínač na zdroji.'],
      ['1984–1995', 'Kontrolky a reset', 'Skříně AT mají tlačítko reset a kontrolky.'],
      ['2000s', 'USB a zvuk vpředu', 'Konektory pro přední USB a zvuk.'],
      ['2017', 'USB-C vpředu', 'Konektor pro port USB-C na předním panelu.']],
    s: [
      { h: 'Druhy konektorů', t: [['Konektor', 'Kolíky', 'Připojuje se'], [['Přední panel (F_PANEL)', '9–10', 'tlačítka a kontrolky skříně'], ['USB 2.0', '9', 'dva porty USB 2.0'], ['USB 3.x', '19', 'dva porty USB 5 Gb/s'], ['USB-C (Key-A)', '20', 'port USB-C na předním panelu'], ['Zvuk (HD Audio)', '10', 'sluchátka a mikrofon vpředu'], ['Ventilátor (FAN)', '4', 'ventilátor s řízením PWM'], ['ARGB / RGB', '3 / 4', 'osvětlení 5 V / 12 V']]] }],
    rel: ['ventilatory'] },
  io: { n: 'Zadní panel konektorů', en: 'rear I/O panel', zak: true,
    k: [
      'Zadní panel konektorů (I/O panel) jsou porty, které vedou přímo ze základní desky na zadní stranu skříně: USB, síť, zvuk a video výstupy grafiky zabudované v procesoru. Porty grafické karty jsou zvlášť, na její vlastní záslepce.'],
    zp: [
      ['Porty', 'USB-A, USB-C, síť RJ-45, zvuk, HDMI a DisplayPort']],
    p: [
      ['USB', '6–10 portů, USB 3.2 (5–20 Gb/s), USB-C', 'USB4 (40–80 Gb/s)'],
      ['Síť', 'Ethernet 2,5 Gb/s, Wi-Fi 6E/7', '5–10 Gb/s'],
      ['Video', 'HDMI, DisplayPort (z procesoru)', 'USB-C s obrazem'],
      ['Zvuk', '2–5 jacků, optický výstup', '—'],
      ['Servis', 'tlačítko aktualizace firmwaru (Flashback)', 'tlačítko Clear CMOS']],
    o: [
      ['1981', 'Porty na kartách', 'IBM PC má na zadní straně desky jen konektor klávesnice a magnetofonu. Sériový a paralelní port i video jsou na rozšiřujících kartách.'],
      ['1987', 'Porty na desce', 'Počítače IBM PS/2 mají porty pro klávesnici, myš, tiskárnu i VGA přímo na desce.'],
      ['1995', 'Záslepka ATX', 'Formát ATX zavádí jednotný obdélníkový panel s porty desky a vyměnitelnou záslepkou.'],
      ['1998–2005', 'USB, zvuk, síť', 'Přibývají porty USB, zvukové jacky a síťový konektor RJ-45.'],
      ['2010s', 'Staré porty mizí', 'Sériový a paralelní port i PS/2 ustupují USB 3.0; přichází HDMI a DisplayPort grafiky v procesoru.'],
      ['2020s', 'Rychlá síť a USB-C', 'Ethernet 2,5 Gb/s, antény Wi-Fi a záslepka už nasazená přímo na desce.'],
      ['2026', 'USB4 a Wi-Fi 7', 'Lepší desky mají USB4, Wi-Fi 7 a síť 5–10 Gb/s.']],
    rel: ['chipset', 'socket'] },
  cmos: { n: 'Baterie CMOS', en: 'CMOS battery',
    syn: ['CR2032', 'baterie', 'hodiny'],
    k: [
      'Baterie CMOS je knoflíkový článek na základní desce. Napájí hodiny reálného času, když je počítač odpojený od sítě, takže po zapnutí zná datum a čas. U starších desek udržovala i nastavení BIOSu v malé paměti CMOS; dnes je nastavení uložené ve flash paměti.',
      'Když baterie dojde, počítač po odpojení ztratí čas a může hlásit chybu při startu.'],
    p: [
      ['Typ článku', 'CR2032, 3 V', '—'],
      ['Výdrž', '3–10 let', '—'],
      ['Co napájí', 'hodiny reálného času', '—'],
      ['Obnovení nastavení', 'propojka nebo tlačítko Clear CMOS', '—']],
    o: [
      ['1981', 'Čas se zadává ručně', 'IBM PC nemá hodiny s baterií. Po každém zapnutí se datum a čas zadávají ručně, nebo se kupuje přídavná karta s hodinami.'],
      ['1984', 'Hodiny v PC/AT', 'PC/AT má hodiny reálného času a 64 bajtů paměti CMOS pro nastavení, napájené z baterie.'],
      ['koncem 80. let', 'Moduly s vestavěnou baterií', 'Čipy hodin s vestavěnou lithiovou baterií; po jejím vybití se musí vyměnit celý čip.'],
      ['90. léta', 'Knoflíková baterie', 'Ustálí se vyměnitelný článek CR2032; hodiny se stěhují do čipové sady.'],
      ['2010s', 'Nastavení ve flash', 'Nastavení UEFI se ukládá do flash paměti; baterie hlídá hlavně čas.'],
      ['2026', 'Malá, ale důležitá', 'Baterie CR2032 je stále na každé desce. Vybitá baterie umí zmást šifrování a certifikáty, které se řídí přesným časem.']],
    rel: ['uefi'] },
  uefi: { n: 'Čip firmwaru (UEFI)', en: 'firmware chip', zak: true,
    syn: ['BIOS', 'firmware', 'Secure Boot'],
    k: [
      'Firmware základní desky je program uložený v čipu flash na desce. Po zapnutí jako první otestuje hardware (POST), nastaví procesor, paměti a sběrnice a předá řízení zavaděči operačního systému. V nastavení firmwaru se volí pořadí zavádění, profily pamětí nebo zabezpečení.',
      'Dnešní firmware UEFI nahradil starší BIOS: zvládá velké disky, grafické ovládání myší a bezpečné spouštění (Secure Boot), které ověřuje, že zavaděč nebyl podvržen.',
      'Když firmware při startu najde chybu hardwaru (chybí paměť, nefunguje grafika), ohlásí ji pípáním v různých sekvencích, protože obraz ještě nemusí fungovat.',
      'S firmwarem souvisejí dva pojmy: ovladač (driver) je software, díky kterému se operační systém domluví s konkrétním hardwarem, a Plug and Play je technologie, díky které systém nové zařízení sám rozpozná a nainstaluje mu ovladač.'],
    zp: [
      ['K čemu', 'spustí počítač a nastaví hardware'],
      ['Bezpečnost', 'Secure Boot, TPM 2.0']],
    p: [
      ['Typ', 'UEFI s grafickým rozhraním', '—'],
      ['Velikost čipu', '32 MB (256 Mbit) flash', '64 MB'],
      ['Zabezpečení', 'Secure Boot, TPM 2.0 (v procesoru)', '—'],
      ['Aktualizace', 'z flash disku přímo v nastavení', 'aktualizace bez procesoru tlačítkem (Flashback)']],
    o: [
      ['1981', 'BIOS v ROM', 'IBM PC má BIOS v paměti ROM (8 KB) a k tomu jazyk BASIC v ROM. BIOS obsluhuje klávesnici, obrazovku i diskety.'],
      ['1984', 'Klonování', 'Firma Phoenix napíše vlastní kompatibilní BIOS bez kopírování kódu IBM – otevře cestu levným klonům PC.'],
      ['90. léta', 'Flash a Plug and Play', 'BIOS v paměti flash jde aktualizovat; Plug and Play a ACPI samy nastaví karty a řízení spotřeby.'],
      ['1998–2005', 'EFI a UEFI', 'Intel vyvíjí nástupce BIOSu (EFI); v roce 2005 vzniká společné fórum UEFI.'],
      ['2011', 'UEFI na deskách', 'Desky přecházejí na UEFI s grafickým rozhraním a podporou disků nad 2 TB.'],
      ['2012', 'Secure Boot', 'S Windows 8 přichází bezpečné spouštění.'],
      ['2021', 'Windows 11', 'Windows 11 vyžaduje UEFI, Secure Boot a TPM 2.0.'],
      ['2026', 'Výměna certifikátů', 'Microsoftu vyprší původní certifikáty Secure Boot z roku 2011, počítače proto dostávají aktualizace firmwaru a databáze klíčů.']],
    rel: ['cmos', 'chipset'] },
  karty: { n: 'Přídavné karty', en: 'expansion cards', zak: true,
    syn: ['zvuková karta', 'síťová karta', 'řadič'],
    k: [
      'Přídavné (rozšiřující) karty doplňují nebo vylepšují vlastnosti počítače. Zasouvají se do slotů na základní desce, dnes prakticky jen PCI Express, odkud dostávají data i napájení. Výkonné karty potřebují i přídavné napájení přímo ze zdroje.',
      'Před koupí karty je třeba ověřit, že je na desce volný slot, že se karta vejde (nekoliduje s chladičem nebo jinou kartou) a že je dost místa ve skříni. Malé skříně (SFF, USFF) sloty často nemají vůbec. Druh karty se dá často poznat podle konektorů na její záslepce.'],
    zp: [
      ['Nejčastější', 'grafická karta'],
      ['Další', 'síťová, zvuková, rozšiřující karta pro disky']],
    o: [
      ['1981', 'Vše na kartách', 'IBM PC má grafiku, porty i řadič disket na kartách v 5 slotech ISA.'],
      ['90. léta', 'Zlatá doba karet', 'Zvuková, síťová, grafická karta a modem – typický počítač má obsazené skoro všechny sloty PCI.'],
      ['2000s', 'Integrace na desku', 'Zvuk, síť a USB se stěhují na desku; samostatná zůstává hlavně grafická karta.'],
      ['2026', 'Specializace', 'Přídavné karty se kupují pro konkrétní potřebu: výkonnou grafiku, síť 10 Gb/s, další SSD nebo profesionální zvuk.']],
    s: [
      { h: 'Druhy karet', t: [['Karta', 'K čemu', 'Poznámka'], [['Grafická', 'obraz a výpočty', 'viz heslo Grafická karta'], ['Zvuková', 'kvalitnější zvuk, víc vstupů a výstupů', 'často externí přes USB s kvalitním převodníkem (DAC)'], ['Síťová', 'rychlejší síť (10 Gb/s), Wi-Fi, více portů', ''], ['Řadič USB a dalších portů', 'víc portů USB nebo rychlejší USB', 'karty se sériovým portem pro měřicí přístroje'], ['Řadič RAID', 'diskové pole', 'viz heslo RAID'], ['Adaptér M.2', 'jeden nebo více SSD M.2 do slotu PCIe', 'pro desky s malým počtem slotů M.2']]] }],
    rel: ['gpu', 'pcie', 'zakladni-deska'],
    b: [
      BX([0, 0, 0], [170, 2, 100], 'pcb', [chip('py', 60, 40, 24, 24, 5, 'all'), tr('py', 10, 10, 150, 80, 10, 4), rc('py', 20, 0, 80, 6, 'gold'), caps('py', [[110, 70], [120, 70], [130, 70]], 4)]),
      BX([-4, -2, 0], [4, 20, 120], 'metal', [rc('py', 0.5, 30, 3, 14, 'dk'), rc('py', 0.5, 60, 3, 14, 'dk')])] },
  zdroj: { n: 'Zdroj (PSU)', en: 'power supply unit', zak: true,
    syn: ['PSU', 'napájecí zdroj'],
    k: [
      'Zdroj mění střídavé napětí ze zásuvky (230 V) na stejnosměrná napětí 12 V, 5 V a 3,3 V, která potřebují součástky. Je to spínaný zdroj: napětí se usměrní a pak spíná vysokou frekvencí, takže stačí malý a lehký transformátor. Zdroj zároveň galvanicky odděluje počítač od sítě.',
      'Výkon zdroje se volí podle spotřeby grafické karty a procesoru; účinnost udávají certifikace jako 80 PLUS.',
      'Kvalitní zdroj je základem stability počítače. Nekvalitní zdroj může při poruše zničit i ostatní součástky, proto se na něm nevyplácí šetřit.'],
    zp: [
      ['Výkon', '650–850 W'],
      ['Účinnost', '80 PLUS Gold (kolem 90 %)'],
      ['Mění', '230 V střídavých na 12, 5 a 3,3 V stejnosměrných']],
    p: [
      ['Výkon', '650–850 W', '1 600 W a víc'],
      ['Standard', 'ATX 3.1', '—'],
      ['Účinnost', '80 PLUS Gold (kolem 90 %)', '80 PLUS Titanium (přes 94 %)'],
      ['Konektory', '24pinový ATX, 8pinový EPS, 12V-2x6 pro grafiku', '—'],
      ['Kabely', 'modulární', 'plně modulární']],
    o: [
      ['1981', '63,5 W', 'Zdroj IBM PC má výkon 63,5 W a vypínač se síťovým napětím přímo v těle zdroje.'],
      ['1984', 'Zdroj AT', 'PC/AT má zdroj 192 W; dva konektory P8 a P9 na desku jde snadno prohodit a desku zničit.'],
      ['1995', 'ATX', 'Zdroj ATX přidává napětí 3,3 V, jeden konektor a pohotovostní napětí – počítač zapíná a vypíná deska.'],
      ['2000', 'ATX12V', 'Procesory napájené z 12 V dostávají samostatný 4pinový konektor.'],
      ['2003–2004', '24 pinů a PCIe', 'Hlavní konektor má 24 pinů, grafické karty dostávají vlastní 6pinové napájení. Program 80 PLUS začne hodnotit účinnost.'],
      ['2010s', 'Účinnost a modularita', 'Zdroje dosahují účinnosti přes 90 %, kabely jsou odpojitelné.'],
      ['2022–2023', 'ATX 3.0 a 12V-2x6', 'Standard počítá s prudkými výkyvy odběru grafických karet; jediný 16pinový konektor dodá až 600 W.'],
      ['2026', 'Kilowattové zdroje', 'Počítač s nejvýkonnější grafikou potřebuje zdroj kolem 1 000 W. Běžné jsou zdroje ATX 3.1 s certifikací Gold.']],
    omyl: ['Do součástek počítače jde napětí 230 V ze zásuvky.', 'Zdroj síťové napětí oddělí a změní na nízká stejnosměrná napětí (12, 5 a 3,3 V); procesor nakonec pracuje zhruba s 1 V.'],
    rel: ['zakladni-deska', 'gpu', 'hdd', 'skrin'] },
  filtr: { n: 'Vstupní filtr', en: 'EMI filter',
    k: [
      'Vstupní filtr je první obvod za síťovým konektorem zdroje. Cívky a kondenzátory brání tomu, aby rušení ze spínaného zdroje pronikalo zpět do elektrické sítě, a zároveň zachycuje rušení přicházející ze sítě. Bývá tu i pojistka a termistor, který omezí proudový náraz při zapnutí.'],
    p: [
      ['Součásti', 'tlumivka, kondenzátory X a Y, pojistka', '—']],
    o: [
      ['1981', 'Jednoduchý filtr', 'Zdroje mají základní odrušení.'],
      ['1990s', 'Normy EMC', 'Evropské normy elektromagnetické kompatibility vyžadují účinné filtry.']],
    rel: ['usmernovac'] },
  usmernovac: { n: 'Usměrňovač', en: 'rectifier',
    k: [
      'Usměrňovač mění střídavé napětí sítě na stejnosměrné. Je to můstek ze čtyř diod; za ním kondenzátory vyhladí napětí na zhruba 325 V (vrcholová hodnota 230 V), v obvodu PFC až kolem 400 V.'],
    p: [
      ['Typ', 'diodový můstek', 'aktivní můstek (tranzistory)']],
    o: [
      ['1981', 'Diodový můstek', 'Princip se nemění od prvních spínaných zdrojů.'],
      ['2020s', 'Aktivní usměrnění', 'Nejúčinnější zdroje nahrazují diody tranzistory.']],
    rel: ['filtr', 'pfc'] },
  pfc: { n: 'Obvod PFC', en: 'power factor correction',
    k: [
      'Obvod PFC (power factor correction, korekce účiníku) zajistí, aby zdroj odebíral ze sítě proud plynule v souladu s napětím, a ne v krátkých špičkách. Aktivní PFC je zvyšující měnič, který vyrobí stálých asi 400 V a zároveň zdroji umožní pracovat v rozsahu napětí 100–240 V.'],
    p: [
      ['Účiník', 'přes 0,95', '0,99'],
      ['Výstupní napětí', 'kolem 400 V', '—']],
    o: [
      ['1981', 'Bez PFC', 'Zdroje odebírají proud ve špičkách.'],
      ['2001', 'Povinnost v EU', 'Norma vyžaduje omezení harmonických proudů u spotřebičů nad 75 W.'],
      ['2000s', 'Aktivní PFC', 'Stává se standardem kvalitních zdrojů.']],
    rel: ['usmernovac', 'spinac'] },
  spinac: { n: 'Spínací tranzistory', en: 'switching transistors',
    k: [
      'Spínací tranzistory zapínají a vypínají vysoké napětí desítky až stovky tisíckrát za sekundu a posílají ho do transformátoru. Díky vysoké frekvenci stačí malý transformátor. Moderní zdroje používají rezonanční zapojení (LLC), které spíná ve chvíli nulového napětí a ztrácí málo energie.'],
    p: [
      ['Frekvence', '50–150 kHz', 'stovky kHz (GaN)'],
      ['Tranzistory', 'křemíkové MOSFET', 'nitrid galia (GaN), karbid křemíku (SiC)']],
    o: [
      ['1981', 'Spínaný zdroj', 'Už IBM PC má spínaný zdroj místo těžkého lineárního.'],
      ['2010s', 'Rezonanční měniče', 'Zapojení LLC zvyšuje účinnost přes 90 %.'],
      ['2020s', 'GaN', 'Tranzistory z nitridu galia umožní menší a účinnější zdroje i nabíječky.']],
    rel: ['pfc', 'transformator'] },
  transformator: { n: 'Transformátor', en: 'transformer',
    k: [
      'Transformátor ve zdroji sníží vysoké napětí na nízké a galvanicky oddělí výstup od sítě – mezi síťovou a počítačovou stranou není vodivé spojení. Protože pracuje s vysokou frekvencí, má malé feritové jádro a váží jen desítky gramů.'],
    p: [
      ['Jádro', 'ferit', '—'],
      ['Frekvence', 'desítky až stovky kHz', '—']],
    o: [
      ['1981', 'Feritový transformátor', 'Spínaný zdroj IBM PC už má malý transformátor.']],
    rel: ['spinac', 'kondenzatory'] },
  kondenzatory: { n: 'Kondenzátory', en: 'capacitors',
    k: [
      'Kondenzátory ve zdroji uchovávají energii a vyhlazují napětí. Velký vstupní kondenzátor podrží napětí při krátkém výpadku sítě (desítky milisekund), výstupní kondenzátory vyhlazují napětí 12 V, 5 V a 3,3 V. Kvalitní zdroje používají japonské kondenzátory pro 105 °C nebo polymerové.'],
    p: [
      ['Typ', 'elektrolytické (105 °C)', 'polymerové'],
      ['Podržení napětí', 'kolem 16 ms', '—']],
    o: [
      ['1981', 'Elektrolytické', 'Hliníkové elektrolytické kondenzátory.'],
      ['1999–2007', 'Nafouklé kondenzátory', 'Vadný elektrolyt způsobil vlnu poruch desek a zdrojů („capacitor plague“).'],
      ['2010s', 'Polymerové', 'Polymerové kondenzátory s dlouhou životností.']],
    rel: ['transformator'] },
  'ventilator-zdroje': { n: 'Ventilátor zdroje', en: 'PSU fan',
    k: [
      'Ventilátor zdroje chladí jeho výkonové součástky. Bývá 120–140 mm velký a pomalý; kvalitní zdroje ho při malé zátěži úplně zastaví (polopasivní režim). V IBM PC byl tento ventilátor jediným chlazením celého počítače.'],
    p: [
      ['Velikost', '120–140 mm', '—'],
      ['Režim', 'polopasivní (zastaví se)', 'plně pasivní zdroje bez ventilátoru']],
    o: [
      ['1981', 'Jediný ventilátor', 'Ventilátor zdroje větrá celou skříň IBM PC.'],
      ['2010s', 'Polopasivní režim', 'Ventilátor se roztočí až při vyšší zátěži.']],
    rel: ['spinac', 'transformator'] },
  atx24: { n: 'Napájecí konektor ATX', en: '24-pin ATX connector',
    k: [
      'Hlavní napájecí konektor ATX (24 pinů) přivádí ze zdroje do základní desky napětí 3,3 V, 5 V, 12 V a pohotovostní 5 V, ze kterého deska spíná zdroj tlačítkem. Procesor má vlastní 8pinový konektor EPS 12 V, protože potřebuje mnohem víc proudu, než unese hlavní konektor.'],
    p: [
      ['Hlavní konektor', '24 pinů ATX', '—'],
      ['Procesor', '1× 8 pinů EPS', '2× 8 pinů EPS'],
      ['Grafická karta', '8pinové PCIe', '16pinový 12V-2x6'],
      ['Alternativa', '—', 'ATX12VO (jen 12 V, 10 pinů)']],
    o: [
      ['1981', 'P8 a P9', 'Zdroj IBM PC napájí desku dvěma šestipinovými konektory; prohozením se deska zničí.'],
      ['1995', '20 pinů ATX', 'Jediný klíčovaný konektor s napětím 3,3 V a pohotovostním napájením.'],
      ['2000', 'ATX12V', 'Pentium 4 přináší samostatný 4pinový konektor 12 V pro procesor.'],
      ['2003', '24 pinů', 'Hlavní konektor dostává 4 piny navíc kvůli slotům PCI Express.'],
      ['2005', 'EPS 8 pinů', 'Osmipinový konektor pro procesor se přenáší ze serverů do běžných desek.'],
      ['2019', 'ATX12VO', 'Intel navrhuje desky napájené jen 12 V; v běžných počítačích se příliš neujme.'],
      ['2026', 'Ověřené konektory', 'Deska má stále 24pinový konektor a jeden až dva 8pinové konektory pro procesor.']],
    rel: ['zdroj', 'eps'] },
  eps: { n: 'Napájení procesoru (EPS)', en: '8-pin EPS connector',
    k: [
      'Konektor EPS 12 V (4+4 nebo 8 pinů) přivádí napájení přímo k napájecím obvodům procesoru. Procesor odebírá i přes 200 W, a ty nejdou přenést hlavním konektorem ATX. Výkonné desky mají dva konektory EPS.'],
    p: [
      ['Konektor', '8 pinů (4+4)', '2 × 8 pinů'],
      ['Výkon', 'asi 300 W na konektor', '—']],
    o: [
      ['2000', 'ATX12V 4 piny', 'Pentium 4 dostává samostatné napájení 12 V.'],
      ['2005', '8 pinů', 'Konektor EPS ze serverů přechází do běžných desek.']],
    rel: ['vrm', 'zdroj', 'atx24'] },
  vrm: { n: 'Napájecí obvody procesoru (VRM)', en: 'voltage regulator module',
    k: [
      'Napájecí obvody procesoru (VRM, voltage regulator module) mění 12 V ze zdroje na napětí kolem 1 V, které potřebují jádra procesoru. Protože procesor odebírá i stovky ampér a jeho odběr se mění během mikrosekund, je obvod rozdělený do mnoha fází, které se střídají.',
      'Každá fáze má spínací tranzistory, cívku a kondenzátory. Kvalita VRM rozhoduje o stabilitě a přetaktování.'],
    p: [
      ['Výstupní napětí', '0,7–1,4 V', '—'],
      ['Proud', '100–200 A', 'přes 300 A'],
      ['Počet fází', '8–12', '20–24'],
      ['Výkonové stupně', '50–60 A na fázi', '110 A na fázi'],
      ['Chlazení', 'hliníkový chladič', 'chladič s tepelnou trubicí']],
    o: [
      ['1981', '5 V přímo ze zdroje', 'Procesor 8088 je napájený přímo napětím 5 V ze zdroje, žádný regulátor na desce nepotřebuje.'],
      ['1993–1995', 'Nižší napětí', 'Pentium přechází na 3,3 V a nižší; desky dostávají regulátor napětí, Pentium Pro dokonce samostatný modul VRM.'],
      ['1997', 'Nastavení napětí procesorem', 'Procesor sám sděluje desce, jaké napětí potřebuje (VID).'],
      ['2000s', 'Vícefázové obvody', 'S příkonem kolem 100 W přecházejí desky na vícefázové VRM napájené z 12 V.'],
      ['2010s', 'Integrované výkonové stupně', 'Tranzistory a budiče se spojují do jednoho pouzdra (smart power stage); digitální řídicí obvody.'],
      ['2026', 'Stovky ampér', 'Výkonné desky mají 20 a více fází, které dodají procesoru přes 300 A při napětí kolem 1 V.']],
    rel: ['socket', 'eps', 'zdroj'] },
  'gpu-napajeni': { n: 'Přídavné napájení', en: 'power connectors',
    k: [
      'Přídavné napájení grafické karty přivádí ze zdroje energii, kterou slot PCIe (75 W) nestačí dodat. Používají se 8pinové konektory PCIe (150 W) nebo nový 16pinový konektor 12V-2x6 až pro 600 W.'],
    p: [
      ['Konektor', '1–2 × 8 pinů (150 W)', '12V-2x6 (600 W)'],
      ['Ze slotu PCIe', '75 W', '—']],
    o: [
      ['2004', '6 pinů', 'První přídavné napájení PCIe (75 W).'],
      ['2007', '8 pinů', 'Konektor 150 W.'],
      ['2022', '12VHPWR', 'Jeden 16pinový konektor až 600 W; přehřáté konektory při špatném zasunutí.'],
      ['2023', '12V-2x6', 'Upravený konektor s kratšími signálními piny – karta neběží naplno, pokud není konektor zasunutý celý.']],
    omyl: ['Napájecí konektor grafické karty stačí zasunout, dokud drží.', 'Konektor 12V-2x6 musí být zasunutý úplně a kabel se nemá ostře ohýbat hned u konektoru. Částečně zasunutý konektor se může přehřát.'],
    rel: ['gpu-vrm', 'zdroj'] },
  'gpu-vrm': { n: 'Napájecí obvody karty', en: 'VRM',
    k: [
      'Napájecí obvody grafické karty mění 12 V ze zdroje na nízké napětí pro grafický čip (kolem 1 V) a paměti. Výkonné karty mají přes 20 fází, protože grafický čip odebírá stovky ampér.'],
    p: [
      ['Fáze', '8–12', 'přes 20'],
      ['Napětí čipu', 'kolem 0,9–1,1 V', '—']],
    o: [
      ['1990s', 'Jednoduché regulátory', 'Grafické karty mají malou spotřebu.'],
      ['2010s', 'Vícefázové obvody', 'S příkonem přes 200 W.'],
      ['2025', 'Stovky ampér', 'Karty s příkonem kolem 575 W.']],
    rel: ['gpu-cip', 'gpu-napajeni'] },
  ups: { n: 'Záložní zdroj (UPS)', en: 'uninterruptible power supply', zak: true,
    syn: ['UPS', 'záložní zdroj'],
    k: [
      'Záložní zdroj (UPS, uninterruptible power supply) stojí mezi zásuvkou a počítačem. Při výpadku proudu okamžitě přepne na svůj akumulátor a střídač z něj vyrobí střídavé napětí. Typicky vydrží několik minut – dost na uložení práce a bezpečné vypnutí.',
      'Podle konstrukce rozlišujeme UPS záložní (offline), line-interactive (umí i vyrovnávat kolísání napětí) a online s dvojí konverzí (počítač běží stále z měniče).'],
    zp: [
      ['K čemu', 'při výpadku proudu napájí počítač z akumulátoru'],
      ['Jak dlouho', 'obvykle jen několik minut – na uložení práce a vypnutí'],
      ['U běžného počítače', 'obvykle se nepoužívá'],
      ['Kde ano', 'servery, síťové prvky, počítače, které nesmějí vypadnout']],
    p: [
      ['Výkon', '600–1 500 VA', '3 000 VA a víc'],
      ['Typ', 'line-interactive', 'online s dvojí konverzí'],
      ['Tvar výstupního napětí', 'aproximovaná sinusovka', 'čistá sinusovka (vhodná pro zdroje s aktivním PFC)'],
      ['Akumulátor', 'olověný (VRLA)', 'lithiový (LiFePO4)'],
      ['Komunikace', 'USB – automatické vypnutí počítače', 'síťová karta, správa na dálku']],
    o: [
      ['1981', 'Bez ochrany', 'Výpadek proudu znamená ztrátu neuložené práce. Záložní zdroje existují pro sálové počítače, pro osobní ne.'],
      ['80. léta', 'Malé UPS', 'S rozšířením PC do firem vznikají malé záložní zdroje vedle počítače.'],
      ['90. léta', 'Komunikace s počítačem', 'UPS se propojují se sériovým portem a software při dlouhém výpadku sám vypne počítač.'],
      ['2000s', 'USB a line-interactive', 'UPS se připojují přes USB a samy vyrovnávají podpětí i přepětí.'],
      ['2010s', 'Čistá sinusovka', 'Moderní zdroje počítačů s aktivním PFC potřebují kvalitní výstupní napětí; rozšiřují se UPS s čistou sinusovkou.'],
      ['2026', 'Lithiové akumulátory', 'Akumulátory LiFePO4 vydrží v UPS výrazně déle než olověné; UPS jsou součástí domácích sítí i chytrých domácností.']],
    s: [
      { h: 'Kdy se UPS používá', zak: true, ul: [
        ['U běžného počítače ne.', 'Doma ani ve škole se k počítači UPS obvykle nepřipojuje: výpadky proudu jsou vzácné, dokumenty se ukládají automaticky (často do cloudu) a notebook má vlastní baterii, takže výpadek ani nepozná. UPS navíc stojí peníze a její akumulátor je potřeba po 3–5 letech vyměnit.'],
        ['Servery a datová centra:', 'musí běžet nepřetržitě; náhlé vypnutí by přerušilo služby pro mnoho uživatelů a mohlo poškodit data. UPS překlene výpadek, než naskočí dieselový generátor, nebo server bezpečně vypne.'],
        ['Síťové prvky:', 'router, přepínače a Wi-Fi ve škole nebo firmě – aby při krátkém výpadku nespadla celá síť.'],
        ['Počítače, které nesmějí vypadnout:', 'pokladny, lékařské a laboratorní přístroje, řízení výroby, ale i domácí úložiště (NAS), kde by náhlé vypnutí mohlo poškodit disky.'],
        ['Místa s nestabilní sítí:', 'kde proud často vypadává nebo kolísá napětí; mnohé UPS kolísání napětí zároveň vyrovnávají.']] }],
    omyl: ['UPS je prodlužovačka s přepěťovou ochranou.', 'UPS má v sobě akumulátor a měnič, který z něj při výpadku vyrábí střídavé napětí – počítač běží dál.'],
    rel: ['skrin', 'monitor', 'kabely'],
    e: [300, 0, 40],
    b: [
      BX([1470, 140, 0], [300, 100, 170], 'dark', [rc('px', 20, 110, 60, 28, 'screen'), ci('px', 50, 60, 11, 'lt'), lines('top', 30, 15, 240, 70, 10, 'v', 'thin'), rc('px', 20, 20, 60, 20, 'thin'), ci('px', 30, 145, 3, 'gold'), ci('px', 40, 145, 3, 'gold'), lines('px', 15, 70, 70, 25, 5, 'v', 'thin')])] },
  chladic: { n: 'Chladič procesoru', en: 'CPU cooler', zak: true,
    syn: ['chlazení', 'teplovodivá pasta', 'AIO'],
    k: [
      'Chladič odvádí teplo z procesoru. Kovová základna přiléhá přes tenkou vrstvu teplovodivé pasty k víčku procesoru, tepelné trubice vedou teplo do žeber a ventilátor žebra ofukuje. Vodní chlazení (AIO) místo žeber u procesoru přenáší teplo kapalinou do radiátoru u stěny skříně.',
      'Bez chladiče by se dnešní procesor přehřál během několika sekund a sám by se podtaktoval nebo vypnul.',
      'Chlazení může být pasivní (jen kovový žebrovaný blok) nebo aktivní (chladič s ventilátorem). Pasivně chlazené jsou úsporné procesory v malých počítačích a noteboocích.'],
    zp: [
      ['Typ', 'vzduchový věžový nebo kapalinový (AIO)'],
      ['Uchladí', '120–250 W']],
    p: [
      ['Typ', 'věžový vzduchový chladič se 120mm ventilátorem', 'dvouvěžový chladič, vodní chlazení AIO 360–420 mm'],
      ['Uchladí', '120–180 W', '250–300 W'],
      ['Tepelné trubice', '4–6 měděných', '7–8'],
      ['Hlučnost', '20–30 dB', 'pasivní nebo téměř neslyšné']],
    o: [
      ['1981', 'Bez chladiče', 'Procesor 8088 má příkon kolem 2 W a chladič nepotřebuje. Jediný ventilátor v počítači je ve zdroji.'],
      ['1992', 'Malé hliníkové chladiče', 'Procesory 486 na vyšších frekvencích dostávají pasivní chladiče, rychlé verze i malý ventilátor.'],
      ['1993–1999', 'Chladič s ventilátorem', 'Pentium a jeho nástupci už se bez chladiče s ventilátorem neobejdou.'],
      ['2000s', 'Měď a tepelné trubice', 'Příkon procesorů roste ke 100 W; chladiče dostávají měděné základny a tepelné trubice, vznikají věžové chladiče.'],
      ['2009', 'Vodní chlazení pro každého', 'Uzavřené vodní okruhy (AIO) se prodávají hotové, bez nutnosti stavět vlastní okruh.'],
      ['2010s', 'Tichý výkon', 'Velké věže se 120 a 140mm ventilátory chladí potichu; nadšenci staví vlastní vodní okruhy.'],
      ['2026', 'Chlazení stovek wattů', 'Výkonné procesory odebírají až 250 W; běžné jsou dvouvěžové chladiče a AIO 360 mm, některé s displejem na čerpadle.']],
    omyl: ['Čím víc teplovodivé pasty, tím lepší chlazení.', 'Pasta vede teplo hůř než kov, jen vyplňuje drobné nerovnosti mezi procesorem a chladičem. Stačí tenká vrstva.'],
    rel: ['procesor', 'ventilatory'] },
  ventilatory: { n: 'Ventilátory skříně', en: 'case fans', zak: true,
    k: [
      'Ventilátory skříně vytvářejí proud vzduchu: přední nasávají studený vzduch, zadní a horní vyfukují teplý. Dobře nastavené proudění sníží teplotu všech součástek i hlučnost, protože ventilátory chladičů pak nemusí běžet naplno.',
      'Otáčky řídí základní deska signálem PWM podle teploty.'],
    zp: [
      ['Velikost', '120 a 140 mm'],
      ['Proudění', 'vpředu sání, vzadu a nahoře výfuk']],
    p: [
      ['Velikost', '120 a 140 mm', '180–200 mm'],
      ['Otáčky', '500–1 800 ot./min', 'přes 3 000 ot./min'],
      ['Řízení', '4pinové PWM', 'řetězení, bezdrátové ovládání'],
      ['Ložisko', 'kapalinové (FDB)', 'magnetické']],
    o: [
      ['1981', 'Jeden ventilátor', 'V IBM PC je jediný ventilátor – ve zdroji. Ten větrá i celou skříň.'],
      ['90. léta', 'Ventilátory skříně', 'Výkonnější procesory a grafiky vyžadují přídavné 80mm ventilátory.'],
      ['2004', 'PWM', 'Čtyřpinový konektor umožní desce plynule řídit otáčky.'],
      ['2000s', '120 mm', 'Větší ventilátory dodají stejně vzduchu při nižších otáčkách, tedy tišeji.'],
      ['2010s', 'Tichá skříň', 'Kvalitní ložiska, ventilátory, které se při nízké zátěži zastaví, a RGB osvětlení.'],
      ['2026', 'Ventilátory bez kabelového chaosu', 'Ventilátory se propojují za sebou nebo zasouvají bez kabelů; existují verze s obrácenými lopatkami pro akvária.']],
    rel: ['chladic', 'zakladni-deska'] },
  'gpu-chladic': { n: 'Chladič a ventilátory', en: 'cooler',
    k: [
      'Chladič grafické karty odvádí teplo z grafického čipu, pamětí a napájecích obvodů. Má měděnou odpařovací komoru (vapor chamber) nebo tepelné trubice, velký blok žeber a dva až tři ventilátory. Výkonné karty zabírají 3–4 pozice slotů.'],
    p: [
      ['Šířka', '2–2,5 slotu', '3–4 sloty'],
      ['Ventilátory', '2–3', '—'],
      ['Odvod tepla', '150–300 W', 'kolem 600 W']],
    o: [
      ['1981', 'Bez chladiče', 'Grafické karty IBM PC chladič nepotřebují.'],
      ['1990s', 'Malý ventilátor', '3D akcelerátory dostávají chladič s ventilátorem.'],
      ['2006', 'Dvouslotové chladiče', 'Výkonné karty zabírají dva sloty.'],
      ['2020s', 'Obří chladiče', 'Karty se třemi ventilátory a odpařovací komorou, někdy i s podpěrou proti prohnutí.']],
    rel: ['gpu-cip'] },
  'usb-c': { n: 'USB-C', en: 'USB Type-C, Thunderbolt', zak: true, port: true,
    syn: ['Thunderbolt', 'USB4', 'Power Delivery', 'USB PD'],
    k: [
      'USB-C je oboustranný konektor (jde zasunout oběma směry), který dnes slouží pro data, obraz i napájení. Je to ale jen tvar konektoru. Co port skutečně umí – jakou rychlostí přenáší data, jestli posílá obraz do monitoru a kolik wattů dodá – určuje elektronika za ním a použitý kabel. Dva na pohled stejné porty USB-C se proto mohou chovat úplně jinak.'],
    zp: [
      ['Konektor', 'oboustranný, stejný pro data, obraz i nabíjení'],
      ['Rychlost', '0,48–80 Gb/s podle verze'],
      ['Nabíjení', 'do 100 W (až 240 W)']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu desky (1–3 porty), na předním panelu skříně, na noteboocích, telefonech, tabletech, monitorech a dokovacích stanicích. Od 28. dubna 2026 musí mít v EU nabíjení přes USB-C i nově prodávané notebooky.'] },
      { h: 'Jak ho poznáš', p: ['Malý oválný otvor asi 8,4 × 2,6 mm s jazýčkem uprostřed. Co port umí, napoví značka vedle něj (viz níže) – pokud ji výrobce uvede.'] },
      { h: 'Co všechno může port USB-C umět', t: [['Režim', 'Označení', 'Rychlost dat', 'Poznámka'], [['USB 2.0', '@usb2', '480 Mb/s', 'nejjednodušší porty, levné telefony a příslušenství'], ['USB 5Gbps (dříve USB 3.0, 3.1 Gen 1, 3.2 Gen 1)', '@g5', '5 Gb/s', 'běžné externí disky'], ['USB 10Gbps (USB 3.2 Gen 2)', '@g10', '10 Gb/s', 'rychlé SSD v rámečku'], ['USB 20Gbps (USB 3.2 Gen 2x2)', '@g20', '20 Gb/s', 'jen u USB-C, používá obě řady vodičů'], ['USB4 (20 nebo 40 Gb/s)', '@g40', '20–40 Gb/s', 'tuneluje data, PCI Express i obraz DisplayPort'], ['USB4 v2 (USB 80Gbps)', '@g80', '80 Gb/s, nesouměrně 120/40 Gb/s', 'nejnovější generace'], ['Thunderbolt 3', '@tb3', '40 Gb/s', 'Intel a Apple, 2015; základ pro USB4'], ['Thunderbolt 4', '@tb4', '40 Gb/s', 'zaručuje dva 4K monitory, PCIe 32 Gb/s a nabíjení'], ['Thunderbolt 5', '@tb5', '80 Gb/s, až 120 Gb/s pro monitory', 'od roku 2024; postavený na USB4 v2']]], po: ['Označení jsou zjednodušené schematické značky. Na skutečných zařízeních jsou u portů loga USB, Thunderbolt a DisplayPort, která jsou chráněnými ochrannými známkami; jejich podobu najdeš na webu výrobce zařízení.'] },
      { h: 'Obraz přes USB-C (alternativní režimy)', p: ['V režimu DisplayPort Alt Mode posílá port po vodičích USB-C přímo signál DisplayPort – až DisplayPort 2.1. Proto stačí jeden kabel USB-C k monitoru nebo redukce na HDMI a DisplayPort. Režim HDMI Alt Mode existoval, ale prakticky se neujal; redukce na HDMI uvnitř převádí DisplayPort.', 'USB4 a Thunderbolt obraz „tunelují“ spolu s daty, takže přes dokovací stanici jde připojit i dva nebo tři monitory.'] },
      { h: 'Napájení a nabíjení (USB Power Delivery)', t: [['Úroveň', 'Napětí a proud', 'Výkon'], [['Základní USB-C', '5 V, 1,5 nebo 3 A', '7,5–15 W'], ['USB PD (standardní rozsah)', '5, 9, 15, 20 V, až 3 A (5 A s čipem v kabelu)', 'až 60 W, s kabelem 5 A až 100 W'], ['USB PD 3.1 – rozšířený rozsah (EPR)', '28, 36, 48 V, až 5 A', 'až 240 W'], ['PPS (programovatelný zdroj)', 'napětí jemně nastavitelné po 20 mV', 'rychlé nabíjení telefonů']]], p: ['Nabíječka a zařízení se nejdřív dohodnou, jaké napětí a proud použijí; dokud se nedohodnou, teče jen 5 V. Proto jde jednou nabíječkou USB-C bezpečně nabít telefon i notebook.'] },
      { h: 'Kabely USB-C nejsou stejné', t: [['Kabel', 'Data', 'Napájení'], [['Nabíjecí (USB 2.0)', '480 Mb/s', '60 W (3 A) nebo 240 W'], ['USB 10Gbps / 20Gbps', '10–20 Gb/s', '60 nebo 240 W'], ['USB4 / USB 40Gbps', '40 Gb/s', '60–240 W'], ['USB 80Gbps, Thunderbolt 5', '80–120 Gb/s', 'až 240 W'], ['Aktivní kabel', 'plná rychlost i na delší vzdálenost', 'obsahuje čipy pro zesílení signálu']]], p: ['Kabely pro proud nad 3 A a pro vysoké rychlosti mají v konektoru čip e-marker, který zařízení sdělí, co kabel zvládne. Pasivní kabely pro 40 Gb/s bývají krátké (do 0,8–1 m), delší musí být aktivní.'] },
      { h: 'Jak poznat, co port umí', t: [['Značka', 'Schematicky', 'Význam'], [['USB 5Gbps / 10Gbps / 20Gbps / 40Gbps / 80Gbps', '@g10', 'nové označení USB-IF (od roku 2022) přímo s rychlostí'], ['Blesk (Thunderbolt)', '@tb', 'port Thunderbolt 3, 4 nebo 5 – umí vše, co USB4'], ['Symbol D s „P“ (DisplayPort)', '@dp', 'port posílá obraz'], ['Baterie nebo zástrčka', '@nab', 'port slouží k nabíjení zařízení nebo počítače'], ['60W / 240W na kabelu', '@w240', 'maximální výkon, který kabel přenese'], ['Bez značky', '@nic', 'nutno dohledat v manuálu – často jen USB 2.0 nebo 5 Gb/s']]] },
      { h: 'Další režimy', ul: ['Zvukový režim: pasivní redukce USB-C na 3,5mm jack přenáší analogový zvuk ze zvukového čipu zařízení (Audio Adapter Accessory Mode); jiné redukce mají vlastní malý převodník (DAC).', 'Obousměrné napájení: notebook může telefon nabíjet i se z něj (v nouzi) napájet; směr určí dohoda USB PD.', 'Zpětná kompatibilita: zařízení USB-C funguje v každém portu USB-C, jen nejvyšší společnou rychlostí a výkonem.'] },
      { h: 'Vývoj', t: [['Rok', 'Co se stalo'], [['2014', 'specifikace konektoru USB Type-C'], ['2015', 'první notebooky a telefony s USB-C; Thunderbolt 3 přechází na USB-C'], ['2017', 'USB 3.2 (20 Gb/s)'], ['2019', 'USB4 na základě Thunderboltu 3'], ['2020', 'Thunderbolt 4'], ['2021', 'USB PD 3.1 – až 240 W'], ['2022', 'USB4 v2 (80 Gb/s) a nové logo s rychlostí'], ['2023–2024', 'Thunderbolt 5'], ['2024', 'povinné USB-C pro nabíjení telefonů a malé elektroniky v EU'], ['2026', 'povinné USB-C i pro notebooky v EU']]] }],
    omyl: ['Port USB-C je vždy rychlé USB.', 'USB-C je jen tvar konektoru. Port i kabel USB-C mohou umět jen 480 Mb/s (USB 2.0) a nemusí přenášet obraz ani nabíjet notebook.'],
    tip: 'Pro připojení monitoru nebo rychlého disku hledej u portu blesk (Thunderbolt), značku DisplayPort nebo označení „40Gbps“ a použij kabel se stejným označením.',
    rel: ['usb-a', 'hdmi', 'displayport', 'napajeni'] },
  'usb-a': { n: 'USB-A', en: 'USB Type-A', zak: true, port: true,
    k: [
      'Klasický obdélníkový konektor USB, nejrozšířenější port počítačů od konce 90. let. Připojují se do něj klávesnice, myši, flash disky, tiskárny, externí disky a další periferie; dodává i napájení 5 V.'],
    zp: [
      ['Rychlost', '5–10 Gb/s (USB 2.0: 0,48 Gb/s)'],
      ['Barva', 'modrá a červená bývá USB 3, černá USB 2.0']],
    o: [
      ['1998', 'USB 1.1', '12 Mb/s – první masové rozšíření'],
      ['2000', 'USB 2.0', '480 Mb/s – flash disky, webkamery; černý nebo bílý jazýček'],
      ['2008', 'USB 3.0 / 3.2 Gen 1 („USB 5Gbps“)', '5 Gb/s – modrý jazýček, víc proudu (900 mA)'],
      ['2013', 'USB 3.1 / 3.2 Gen 2 („USB 10Gbps“)', '10 Gb/s – často tyrkysový nebo červený jazýček']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu desky (obvykle 4–10 portů), na předním panelu skříně, v noteboocích, monitorech a rozbočovačích.'] },
      { h: 'Jak ho poznáš', p: ['Plochý obdélník asi 12 × 4,5 mm s plastovým jazýčkem v horní polovině; zasouvá se jen jedním směrem. Porty USB 3.x mají v jazýčku 5 kontaktů navíc.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['USB 1.1', '1998', '12 Mb/s', 'první masové rozšíření'], ['USB 2.0', '2000', '480 Mb/s', 'flash disky, webkamery; černý nebo bílý jazýček'], ['USB 3.0 / 3.2 Gen 1 („USB 5Gbps“)', '2008', '5 Gb/s', 'modrý jazýček, víc proudu (900 mA)'], ['USB 3.1 / 3.2 Gen 2 („USB 10Gbps“)', '2013', '10 Gb/s', 'často tyrkysový nebo červený jazýček']]] }],
    omyl: ['Barva jazýčku v portu USB-A přesně říká, co port umí.', 'Barva není závazná. Modrá obvykle znamená 5 Gb/s, červená nebo žlutá může značit i port, který napájí i vypnutý počítač. Jistotu dá jen manuál desky.'],
    tip: 'Rychlost 20 Gb/s (USB 3.2 Gen 2x2) a vyšší už USB-A nemá – ta je jen u USB-C.',
    rel: ['usb-c', 'usb-b', 'usb-mikro'] },
  'usb-b': { n: 'USB-B', en: 'USB Type-B', port: true,
    k: [
      'Čtvercový konektor USB na straně periferie. Kabel USB-A ↔ USB-B tak nejde omylem zapojit obráceně (počítač do počítače). Typicky se s ním setkáš u tiskáren, skenerů, hudebních nástrojů a starších dokovacích stanic.'],
    o: [
      ['1996–2000', 'USB 1.1/2.0 Type-B', '12–480 Mb/s – tiskárny a skenery'],
      ['2008', 'USB 3.0 Type-B', '5 Gb/s – vyšší konektor s pěti kontakty navíc']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na tiskárnách, skenerech, MIDI klávesách, zvukových rozhraních, UPS a průmyslových zařízeních.'] },
      { h: 'Jak ho poznáš', p: ['Téměř čtvercový konektor se zkosenými horními rohy. Verze USB 3.0 má navíc „čepičku“ s dalšími kontakty.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['USB 1.1/2.0 Type-B', '1996–2000', '12–480 Mb/s', 'tiskárny a skenery'], ['USB 3.0 Type-B', '2008', '5 Gb/s', 'vyšší konektor s pěti kontakty navíc'], ['Mini-B, Micro-B', 'viz samostatné heslo', '', 'menší varianty pro mobilní zařízení']]] }],
    tip: 'Nová zařízení přecházejí na USB-C, ale tiskárny s USB-B se budou ve školách používat ještě dlouho.',
    rel: ['usb-a', 'usb-c'] },
  'usb-mikro': { n: 'Micro-USB a Mini-USB', en: 'Micro-B, Mini-B', port: true,
    k: [
      'Malé konektory USB pro mobilní zařízení. Mini-USB se používal v polovině 2000. let u fotoaparátů a MP3 přehrávačů, Micro-USB (Micro-B) se stal standardem pro nabíjení telefonů zhruba v letech 2010–2018. Dnes je vytlačuje USB-C.'],
    o: [
      ['2000', 'Mini-USB', 'do 480 Mb/s – fotoaparáty, GPS, MP3'],
      ['2007', 'Micro-USB', 'do 480 Mb/s – společná nabíječka telefonů v EU (dobrovolně od 2009)'],
      ['2008', 'Micro-B USB 3.0', '5 Gb/s – přenosné pevné disky']],
    s: [
      { h: 'Kde ho najdeš', p: ['Starší telefony, powerbanky, ovladače, Bluetooth reproduktory, fotoaparáty; Micro-B USB 3.0 u starších externích disků.'] },
      { h: 'Jak ho poznáš', p: ['Micro-B je plochý lichoběžník asi 7 × 2 mm, zasouvá se jen jedním směrem. Mini-B je vyšší a má zkosené boky. Micro-B USB 3.0 je dvojitý (široký) konektor.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['Mini-USB', '2000', 'do 480 Mb/s', 'fotoaparáty, GPS, MP3'], ['Micro-USB', '2007', 'do 480 Mb/s', 'společná nabíječka telefonů v EU (dobrovolně od 2009)'], ['Micro-B USB 3.0', '2008', '5 Gb/s', 'přenosné pevné disky']]] }],
    omyl: ['Micro-USB a USB-C jsou zaměnitelné.', 'Pasivní redukce funguje, ale jen rychlostí a výkonem staršího Micro-USB.'],
    rel: ['usb-c', 'usb-a'] },
  kabely: { n: 'Kabely', en: 'cables', zak: true,
    k: [
      'Kabely a rozhraní propojují počítač s okolím. Napájecí kabel přivádí síťové napětí do zdroje, video kabely nesou obraz do monitoru a datové kabely (USB, síť) přenášejí data. Rozhraní určuje rychlost, tvar konektoru i to, co se jím dá přenést.',
      'Dnes se rozhraní slévají: jeden kabel USB-C může nést data, obraz i napájení.'],
    zp: [
      ['Data', 'USB-C'],
      ['Obraz', 'HDMI, DisplayPort'],
      ['Síť', 'Ethernet']],
    p: [
      ['USB', 'USB 3.2 (5–20 Gb/s), konektor USB-C', 'USB4 / Thunderbolt 5 (80 Gb/s)'],
      ['Video', 'HDMI 2.1, DisplayPort 1.4', 'DisplayPort 2.1 (80 Gb/s), HDMI 2.2 (96 Gb/s)'],
      ['Síť', 'Ethernet 1–2,5 Gb/s, Wi-Fi 6/6E', '10 Gb/s, Wi-Fi 7'],
      ['Napájení přes USB', 'USB PD do 100 W', 'USB PD až 240 W']],
    o: [
      ['1981', 'Každé zařízení svůj konektor', 'IBM PC má konektor DIN pro klávesnici, sériový port (RS-232) pro modem, paralelní port pro tiskárnu a 9pinový digitální video konektor.'],
      ['1987', 'VGA a PS/2', 'Analogový 15pinový konektor VGA a malé konektory PS/2 pro myš a klávesnici.'],
      ['1996', 'USB', 'Univerzální sériová sběrnice (12 Mb/s) má nahradit všechny staré porty jedním – a za deset let se to podaří.'],
      ['1999–2006', 'Digitální obraz', 'DVI (1999), HDMI (2003) a DisplayPort (2006) přenášejí obraz digitálně.'],
      ['2000', 'USB 2.0', '480 Mb/s stačí i na externí disky a webkamery.'],
      ['2008–2011', 'USB 3.0 a Thunderbolt', 'USB 3.0 (5 Gb/s, modré konektory) a Thunderbolt od Intelu a Applu.'],
      ['2014', 'USB-C', 'Oboustranný konektor USB-C; později nese i obraz a napájení notebooků (USB Power Delivery).'],
      ['2019–2023', 'USB4 a Thunderbolt 5', 'USB4 sjednocuje USB a Thunderbolt; specifikace USB4 v2 a Thunderbolt 5 dosahují 80 Gb/s.'],
      ['2026', 'Jeden kabel pro vše', 'Monitor připojený jedním kabelem USB-C nabíjí notebook, zobrazuje obraz a slouží jako rozbočovač USB. Nové specifikace HDMI 2.2 a DisplayPort 2.1 počítají s 8K obrazem.']],
    rel: ['skrin', 'monitor', 'ups', 'klavesnice', 'mys', 'reproduktory'],
    e: [0, 0, 12],
    cab: [[[955, 120, 40], [900, 100, 2], [600, 100, 2], [330, 125, 12]], [[955, 200, 30], [870, 330, 2], [520, 430, 10]], [[955, 240, 30], [880, 420, 2], [672, 500, 10]], [[1400, 140, 50], [1440, 170, 2], [1470, 180, 40]], [[-90, 170, 40], [-40, 90, 2], [960, 90, 30]]] },
  hdmi: { n: 'HDMI', en: 'High-Definition Multimedia Interface', zak: true, port: true,
    k: [
      'Digitální rozhraní pro obraz i zvuk z jednoho kabelu. Pochází ze světa televizí, proto je na televizorech, projektorech, herních konzolích i grafických kartách. Kromě obrazu nese vícekanálový zvuk a umí ovládání (CEC) – například zapnutí televize.'],
    zp: [
      ['Použití', 'televize, projektory, monitory'],
      ['Verze', 'HDMI 2.1 (4K 120 Hz)']],
    o: [
      ['2002', 'HDMI 1.0', '4,95 Gb/s – Full HD, zvuk v jednom kabelu'],
      ['2009', 'HDMI 1.4', '10,2 Gb/s – 4K při 30 Hz, zpětný zvukový kanál (ARC)'],
      ['2013', 'HDMI 2.0', '18 Gb/s – 4K při 60 Hz, HDR'],
      ['2017', 'HDMI 2.1', '48 Gb/s – 4K 120 Hz, 8K, proměnná obnovovací frekvence (VRR), eARC'],
      ['2025', 'HDMI 2.2', '96 Gb/s – vyšší rozlišení a frekvence, kabely Ultra96']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na grafické kartě (obvykle 1 port), na zadním panelu desky (výstup integrované grafiky), na noteboocích, monitorech, televizích a projektorech.'] },
      { h: 'Jak ho poznáš', p: ['Plochý lichoběžník asi 14 × 4,5 mm se zkosenými spodními rohy, 19 kontaktů. Menší varianty: mini-HDMI (typ C) a micro-HDMI (typ D).'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['HDMI 1.0', '2002', '4,95 Gb/s', 'Full HD, zvuk v jednom kabelu'], ['HDMI 1.4', '2009', '10,2 Gb/s', '4K při 30 Hz, zpětný zvukový kanál (ARC)'], ['HDMI 2.0', '2013', '18 Gb/s', '4K při 60 Hz, HDR'], ['HDMI 2.1', '2017', '48 Gb/s', '4K 120 Hz, 8K, proměnná obnovovací frekvence (VRR), eARC'], ['HDMI 2.2', '2025', '96 Gb/s', 'vyšší rozlišení a frekvence, kabely Ultra96']]] }],
    omyl: ['Port označený HDMI 2.1 umí všechno, co HDMI 2.1 nabízí.', 'Výrobci smějí označit 2.1 i port s rychlostí starší verze; rozhodují uvedené funkce (např. 4K 120 Hz).'],
    tip: 'Pro 4K při 120 Hz je potřeba certifikovaný kabel Ultra High Speed (48 Gb/s).',
    rel: ['displayport', 'dvi', 'usb-c'] },
  displayport: { n: 'DisplayPort', en: 'DP, Mini DisplayPort', zak: true, port: true,
    k: [
      'Digitální rozhraní pro monitory počítačů od sdružení VESA. Nabízí vysoké rozlišení a obnovovací frekvence, umí řetězit více monitorů za sebou (MST) a přenáší i zvuk. Stejný signál se dnes posílá i přes USB-C.'],
    zp: [
      ['Použití', 'monitory k počítači, hlavně herní'],
      ['Verze', 'DisplayPort 1.4 a 2.1']],
    o: [
      ['2006', 'DP 1.0', '10,8 Gb/s – náhrada VGA a DVI'],
      ['2009', 'DP 1.2', '21,6 Gb/s – řetězení monitorů (MST), 4K 60 Hz'],
      ['2016', 'DP 1.4', '32,4 Gb/s – komprese DSC, HDR, 8K'],
      ['2019 / 2022', 'DP 2.0 / 2.1', 'až 80 Gb/s (UHBR20) – 4K při 240 Hz a víc, 8K; kabely DP80']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na grafických kartách (obvykle 3 porty), na zadním panelu desky, na monitorech a dokovacích stanicích; Mini DisplayPort na starších noteboocích a profesionálních kartách.'] },
      { h: 'Jak ho poznáš', p: ['Obdélník asi 16 × 5 mm s jedním zkoseným rohem; kabel má obvykle západku, kterou je třeba při vytahování stisknout.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['DP 1.0', '2006', '10,8 Gb/s', 'náhrada VGA a DVI'], ['DP 1.2', '2009', '21,6 Gb/s', 'řetězení monitorů (MST), 4K 60 Hz'], ['DP 1.4', '2016', '32,4 Gb/s', 'komprese DSC, HDR, 8K'], ['DP 2.0 / 2.1', '2019 / 2022', 'až 80 Gb/s (UHBR20)', '4K při 240 Hz a víc, 8K; kabely DP80']]] }],
    tip: 'Herní monitory s vysokou frekvencí se nejlépe připojují přes DisplayPort; přes redukci DP → HDMI jde jen jedním směrem.',
    rel: ['hdmi', 'usb-c', 'dvi'] },
  dvi: { n: 'DVI', en: 'Digital Visual Interface', port: true,
    k: [
      'První rozšířené digitální rozhraní pro monitory (1999), přechod mezi analogovým VGA a dnešním HDMI/DisplayPort. Elektricky je obrazová část shodná s HDMI, proto stačí pasivní redukce. Zvuk nepřenáší.'],
    o: [
      ['1999', 'DVI-D single link', '3,96 Gb/s – do 1920 × 1200 při 60 Hz'],
      ['1999', 'DVI-D dual link', '7,92 Gb/s – do 2560 × 1600 při 60 Hz'],
      ['1999', 'DVI-I', 'digitální i analogový – pasivní redukce na VGA']],
    s: [
      { h: 'Kde ho najdeš', p: ['Starší grafické karty a monitory (zhruba 2000–2015), dnes už jen výjimečně.'] },
      { h: 'Jak ho poznáš', p: ['Široký bílý konektor (asi 37 × 9 mm) s až 24 piny v mřížce a plochým kolíkem; verze DVI-I má kolem kolíku 4 piny pro analogový signál. Šroubuje se dvěma šroubky.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['DVI-D single link', '1999', '3,96 Gb/s', 'do 1920 × 1200 při 60 Hz'], ['DVI-D dual link', '1999', '7,92 Gb/s', 'do 2560 × 1600 při 60 Hz'], ['DVI-I', '1999', 'digitální i analogový', 'pasivní redukce na VGA']]] }],
    tip: 'Pasivní redukce DVI → HDMI přenese obraz, ale ne zvuk ani vyšší rozlišení než single link.',
    rel: ['vga', 'hdmi', 'displayport'] },
  vga: { n: 'VGA', en: 'D-Sub 15 (DE-15)', port: true,
    k: [
      'Analogový obrazový konektor zavedený s IBM PS/2 v roce 1987. Barvy se přenášejí jako napětí na třech vodičích (červená, zelená, modrá) a monitor je převádí zpět na obraz. Čím delší kabel a vyšší rozlišení, tím víc obraz rozmazává.'],
    o: [
      ['1987', 'VGA', 'analogový – 640 × 480 bodů'],
      ['1989–1990s', 'SVGA / XGA', 'analogový – rozlišení do 2048 × 1536 na kvalitních CRT']],
    s: [
      { h: 'Kde ho najdeš', p: ['Starší monitory a projektory, servery, některé levné desky; ve školách u starších projektorů.'] },
      { h: 'Jak ho poznáš', p: ['Modrý lichoběžníkový konektor (D-Sub) s 15 piny ve třech řadách po pěti, dva šroubky.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['VGA', '1987', 'analogový', '640 × 480 bodů'], ['SVGA / XGA', '1989–1990s', 'analogový', 'rozlišení do 2048 × 1536 na kvalitních CRT']]] }],
    omyl: ['Redukce HDMI → VGA je jen kabel s jinými konci.', 'Uvnitř je převodník z digitálního signálu na analogový.'],
    rel: ['dvi', 'hdmi'] },
  vystupy: { n: 'Video výstupy', en: 'display outputs', zak: true,
    k: [
      'Video výstupy grafické karty jsou porty na její záslepce: obvykle tři DisplayPorty a jeden HDMI. Lze připojit až čtyři monitory najednou. Monitor se má připojit do výstupu grafické karty, ne do výstupu na základní desce.'],
    zp: [
      ['Porty', '3× DisplayPort, 1× HDMI']],
    p: [
      ['Porty', '3 × DisplayPort, 1 × HDMI', '—'],
      ['Verze', 'DisplayPort 2.1, HDMI 2.1', '—']],
    o: [
      ['1981', 'Jeden výstup', 'Karta MDA nebo CGA má jeden 9pinový konektor.'],
      ['1987', 'VGA', 'Analogový 15pinový konektor.'],
      ['2000s', 'DVI', 'Digitální výstup DVI.'],
      ['2010s', 'DisplayPort a HDMI', 'Karty s více výstupy pro několik monitorů.'],
      ['2025', 'DisplayPort 2.1', 'Výstupy až 80 Gb/s.']],
    omyl: ['Monitor se zapojuje do výstupu na základní desce.', 'Když je v počítači grafická karta, monitor patří do jejího výstupu. Kabel v portu na základní desce často nedá žádný obraz nebo využije jen slabou integrovanou grafiku.'],
    rel: ['gpu-cip', 'monitor'] },
  rj45: { n: 'Ethernet RJ-45', en: 'síťový konektor, LAN, 8P8C', zak: true, port: true,
    syn: ['Ethernet', 'LAN', 'síťová karta'],
    k: [
      'Konektor pro kabelové připojení k počítačové síti. Kabel s osmi vodiči v kroucených párech vede k přepínači (switchi) nebo routeru. Kabelové připojení je stabilnější a má menší zpoždění než Wi-Fi.'],
    zp: [
      ['Rychlost', '1–2,5 Gb/s'],
      ['Kabel', 'kroucená dvoulinka, kategorie 5e–6']],
    o: [
      ['1990', '10BASE-T', '10 Mb/s – první Ethernet po kroucené dvoulince'],
      ['1995', 'Fast Ethernet', '100 Mb/s – kabel kategorie 5'],
      ['1999', 'Gigabit Ethernet', '1 Gb/s – všechny 4 páry, kabel Cat 5e'],
      ['2006', '10GBASE-T', '10 Gb/s – kabel Cat 6a'],
      ['2016', '2,5 a 5 Gb/s', '2,5 / 5 Gb/s – po stávajících kabelech Cat 5e/6']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu desky (integrovaná síťová karta), na noteboocích (stále méně), na routerech, switchích, tiskárnách a v zásuvkách ve zdi.'] },
      { h: 'Jak ho poznáš', p: ['Hranatý otvor asi 12 × 11 mm s osmi zlatými kontakty a zářezem pro západku kabelu. Dvě LED diody ukazují spojení a provoz.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['10BASE-T', '1990', '10 Mb/s', 'první Ethernet po kroucené dvoulince'], ['Fast Ethernet', '1995', '100 Mb/s', 'kabel kategorie 5'], ['Gigabit Ethernet', '1999', '1 Gb/s', 'všechny 4 páry, kabel Cat 5e'], ['10GBASE-T', '2006', '10 Gb/s', 'kabel Cat 6a'], ['2,5 a 5 Gb/s', '2016', '2,5 / 5 Gb/s', 'po stávajících kabelech Cat 5e/6']]] }],
    tip: 'Rychlost spojení určuje nejpomalejší článek: síťová karta, kabel i switch.',
    rel: ['antena', 'usb-c'] },
  antena: { n: 'Konektory antén Wi-Fi', en: 'RP-SMA', port: true,
    k: [
      'Závitové konektory, na které se šroubují antény pro Wi-Fi a Bluetooth. Má je deska s bezdrátovým modulem nebo přídavná síťová karta. Bez antén bezdrátové připojení funguje jen na malou vzdálenost.'],
    o: [
      ['2009', 'Wi-Fi 4 (802.11n)', 'do 600 Mb/s – 2,4 a 5 GHz'],
      ['2013', 'Wi-Fi 5 (802.11ac)', 'jednotky Gb/s – 5 GHz'],
      ['2019 / 2020', 'Wi-Fi 6 / 6E', 'až 9,6 Gb/s – 6E přidává pásmo 6 GHz'],
      ['2024', 'Wi-Fi 7 (802.11be)', 'teoreticky přes 40 Gb/s – kanály 320 MHz, souběh více pásem']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu desek s Wi-Fi (dva konektory nebo jeden rychlokonektor), na PCIe síťových kartách a routerech.'] },
      { h: 'Jak ho poznáš', p: ['Zlatý konektor se závitem a šestihranem, uprostřed malý kolík (provedení RP-SMA s obrácenou polaritou).'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['Wi-Fi 4 (802.11n)', '2009', 'do 600 Mb/s', '2,4 a 5 GHz'], ['Wi-Fi 5 (802.11ac)', '2013', 'jednotky Gb/s', '5 GHz'], ['Wi-Fi 6 / 6E', '2019 / 2020', 'až 9,6 Gb/s', '6E přidává pásmo 6 GHz'], ['Wi-Fi 7 (802.11be)', '2024', 'teoreticky přes 40 Gb/s', 'kanály 320 MHz, souběh více pásem']]] }],
    tip: 'Antény na zadní straně skříně u zdi mají horší signál; pomůže prodlužovací kabel s magnetickým podstavcem.',
    rel: ['rj45'] },
  'audio-jack': { n: 'Zvukové jacky 3,5 mm', en: 'analogový zvuk, TRS', zak: true, port: true,
    syn: ['jack', 'zvuková karta', 'sluchátka'],
    k: [
      'Kulaté konektory pro analogový zvuk z integrované zvukové karty: výstup na reproduktory a sluchátka, vstup z mikrofonu nebo jiného zařízení. Barvy podle doporučení PC 99 pomáhají zapojit správně.'],
    zp: [
      ['Zelený', 'výstup (sluchátka, reproduktory)'],
      ['Růžový', 'mikrofon'],
      ['Modrý', 'linkový vstup']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu desky (3–6 jacků), na předním panelu skříně (sluchátka a mikrofon), na noteboocích (často jeden kombinovaný jack).'] },
      { h: 'Jak ho poznáš', p: ['Kulatý otvor o průměru 3,5 mm. Zástrčka má 3 kontakty (stereo: hrot, kroužek, tělo), kombinovaná sluchátka s mikrofonem 4 kontakty.'] },
      { h: 'Barvy a zapojení', t: [['Barva', '', 'Směr', 'Připojuje se'], [['Zelený', '', 'výstup', 'přední reproduktory nebo sluchátka'], ['Růžový', '', 'vstup', 'mikrofon'], ['Světle modrý', '', 'vstup', 'linkový vstup (např. z přehrávače)'], ['Oranžový', '', 'výstup', 'středový reproduktor a subwoofer (5.1)'], ['Černý', '', 'výstup', 'zadní reproduktory (5.1)'], ['Šedý', '', 'výstup', 'boční reproduktory (7.1)']]] }],
    tip: 'Moderní kodeky umí funkci jacků přepnout v ovladači, takže zelený jack může sloužit i jako vstup.',
    rel: ['spdif', 'usb-c'] },
  spdif: { n: 'Optický zvukový výstup S/PDIF', en: 'TOSLINK', port: true,
    k: [
      'Digitální zvukový výstup, který posílá zvuk světlem po optickém kabelu. Nepřenáší elektrické rušení a vede stereo nebo komprimovaný prostorový zvuk (Dolby Digital, DTS) do zesilovače nebo soundbaru.'],
    o: [
      ['1983', 'TOSLINK', 'do 125 Mb/s – stereo PCM, komprimovaný 5.1'],
      ['1980s', 'S/PDIF koaxiální', 'stejný signál po metalickém kabelu – konektor cinch']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu lepších desek, na televizích, soundbarech a AV receiverech.'] },
      { h: 'Jak ho poznáš', p: ['Malý hranatý otvor s krytkou, při provozu v něm svítí červené světlo.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['TOSLINK', '1983', 'do 125 Mb/s', 'stereo PCM, komprimovaný 5.1'], ['S/PDIF koaxiální', '1980s', 'stejný signál po metalickém kabelu', 'konektor cinch']]] }],
    omyl: ['Optický výstup přenese jakýkoli zvuk v plné kvalitě.', 'Nepřenese nekomprimovaný zvuk 7.1 ani formáty jako Dolby Atmos v plné kvalitě – na to je HDMI.'],
    rel: ['audio-jack', 'hdmi'] },
  napajeni: { n: 'Síťový přívod zdroje', en: 'IEC C14 / C13', zak: true, port: true,
    k: [
      'Konektor na zdroji počítače, do kterého se zapojuje napájecí kabel ze zásuvky (230 V). Vedle bývá vypínač zdroje (I/O). Stejný kabel se používá u monitorů, tiskáren a dalších zařízení.'],
    zp: [
      ['Napětí', '230 V ze zásuvky – nebezpečné'],
      ['Stejný kabel', 'monitory, tiskárny, UPS'],
      ['Bezpečnost', 'před otevřením skříně vypnout zdroj a vytáhnout kabel ze zásuvky']],
    o: [
      ['1970s', 'IEC C13/C14', 'do 10 A – počítače, monitory, tiskárny'],
      ['2021', 'USB-C PD', 'až 240 W – notebooky a monitory']],
    s: [
      { h: 'Kde ho najdeš', zak: true, p: ['Na zadní straně zdroje počítače, na monitorech a UPS (výstupy UPS jsou zásuvky C13).'] },
      { h: 'Jak ho poznáš', zak: true, p: ['Obdélníkový konektor se zkosenými horními rohy a třemi kolíky (fáze, nulový vodič, ochranný vodič). Na kabelu je protikus C13.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['IEC C13/C14', '1970s', 'do 10 A', 'počítače, monitory, tiskárny'], ['C5/C6 („mickey mouse“)', '', 'do 2,5 A', 'napájecí adaptéry notebooků'], ['C7/C8 („osmička“)', '', 'do 2,5 A', 'malá zařízení bez ochranného vodiče'], ['USB-C PD', '2021', 'až 240 W', 'notebooky a monitory']]] }],
    tip: 'Než otevřeš skříň, přepni vypínač zdroje na 0 a vytáhni kabel ze zásuvky.',
    rel: ['zdroj', 'skrin', 'ups', 'usb-c'] },
  'pcie-konektor': { n: 'Konektor PCI Express', en: 'PCIe edge connector',
    k: [
      'Konektor PCI Express grafické karty jsou zlacené kontakty na spodní hraně karty. Karta x16 má 164 kontaktů, které vedou 16 linek dat a napájení až 75 W. Západka slotu kartu jistí; těžké karty potřebují i podpěru.'],
    p: [
      ['Kontakty x16', '164', '—'],
      ['Napájení ze slotu', '75 W', '—'],
      ['Rozhraní', 'PCIe 4.0 / 5.0 x16', '—']],
    o: [
      ['1981', '62 kontaktů', 'Karty IBM PC mají 8bitový konektor se 62 kontakty.'],
      ['1984', 'ISA', '16bitový konektor ISA.'],
      ['1992–1997', 'PCI a AGP', 'Nové sloty pro karty a grafiku.'],
      ['2004', 'PCI Express', 'Konektor PCIe x16 pro grafiku.']],
    rel: ['pcie', 'gpu-cip'] },
  ps2: { n: 'PS/2', en: 'mini-DIN 6', port: true,
    k: [
      'Kulatý konektor pro klávesnici a myš, zavedený s počítači IBM PS/2 v roce 1987. Port pracuje s přerušeními, takže stisk klávesy procesor zaznamená okamžitě. Některé herní a servisní desky ho mají dodnes.'],
    o: [
      ['1987', 'PS/2', 'pomalý sériový přenos – klávesnice a myš']],
    s: [
      { h: 'Kde ho najdeš', p: ['Na zadním panelu některých desek (jeden kombinovaný port), u starších počítačů dva porty.'] },
      { h: 'Jak ho poznáš', p: ['Kulatý konektor se 6 piny a plastovým klíčem. Fialový pro klávesnici, zelený pro myš (barvy od roku 1999), poloviční barvy u kombinovaného portu.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['PS/2', '1987', 'pomalý sériový přenos', 'klávesnice a myš']]] }],
    omyl: ['Klávesnici PS/2 lze zapojit za chodu jako USB.', 'Port PS/2 se nemá zapojovat za chodu počítače – na rozdíl od USB s tím jeho návrh nepočítal.'],
    rel: ['usb-a', 'seriovy'] },
  seriovy: { n: 'Sériový port (COM)', en: 'RS-232, DE-9', port: true,
    k: [
      'Sériový port posílá data bit po bitu jedním vodičem. U prvních PC sloužil pro modemy, myši a terminály. Dnes ho najdeš hlavně v průmyslu, u měřicích přístrojů a síťových zařízení (konzole pro správu).'],
    o: [
      ['1960 (norma), 1981 v PC', 'RS-232', 'do 115 kb/s – modemy, myši, terminály']],
    s: [
      { h: 'Kde ho najdeš', p: ['Starší počítače, průmyslové a serverové desky (často jen jako konektor na desce), redukce USB → RS-232.'] },
      { h: 'Jak ho poznáš', p: ['Lichoběžníkový konektor D-Sub s 9 kolíky ve dvou řadách (5 + 4); na počítači samčí (s kolíky).'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['RS-232', '1960 (norma), 1981 v PC', 'do 115 kb/s', 'modemy, myši, terminály']]] }],
    rel: ['paralelni', 'usb-a'] },
  paralelni: { n: 'Paralelní port (LPT)', en: 'IEEE 1284, DB-25', port: true,
    k: [
      'Paralelní port posílá 8 bitů najednou po osmi vodičích. Od IBM PC až do nástupu USB sloužil hlavně pro tiskárny, později i pro skenery a mechaniky ZIP.'],
    o: [
      ['1981', 'Centronics / SPP', 'asi 150 kB/s – tiskárny'],
      ['1994', 'IEEE 1284 (EPP/ECP)', 'až 2 MB/s – obousměrný přenos, skenery']],
    s: [
      { h: 'Kde ho najdeš', p: ['Počítače zhruba z let 1981–2005, dnes jen speciální průmyslová zařízení.'] },
      { h: 'Jak ho poznáš', p: ['Dlouhý lichoběžníkový konektor D-Sub s 25 otvory ve dvou řadách (13 + 12), často růžový.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['Centronics / SPP', '1981', 'asi 150 kB/s', 'tiskárny'], ['IEEE 1284 (EPP/ECP)', '1994', 'až 2 MB/s', 'obousměrný přenos, skenery']]] }],
    rel: ['seriovy', 'usb-b'] },
  firewire: { n: 'FireWire', en: 'IEEE 1394, i.LINK', port: true,
    k: [
      'Rychlé sériové rozhraní Applu a Sony z 90. let. Bylo oblíbené pro digitální videokamery a externí disky, protože přenášelo souvislý datový tok. Nahradilo ho USB 3.0 a Thunderbolt.'],
    o: [
      ['1995', 'FireWire 400', '400 Mb/s – DV kamery'],
      ['2002', 'FireWire 800', '800 Mb/s – externí disky']],
    s: [
      { h: 'Kde ho najdeš', p: ['Starší počítače Apple, zvukové karty pro studia, DV kamery (do roku 2012 zhruba).'] },
      { h: 'Jak ho poznáš', p: ['Šestipinový konektor s jedním zaobleným koncem, čtyřpinová verze bez napájení u kamer.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['FireWire 400', '1995', '400 Mb/s', 'DV kamery'], ['FireWire 800', '2002', '800 Mb/s', 'externí disky']]] }],
    rel: ['usb-a', 'usb-c'] },
  esata: { n: 'eSATA', en: 'external SATA', port: true,
    k: [
      'Venkovní verze rozhraní SATA pro externí pevné disky. Kolem roku 2008 byla rychlejší než USB 2.0, ale neuměla napájení. USB 3.0 ji rychle nahradilo.'],
    o: [
      ['2004', 'eSATA', '1,5–6 Gb/s – externí disky bez napájení']],
    s: [
      { h: 'Kde ho najdeš', p: ['Desky a notebooky zhruba z let 2006–2012, někdy kombinovaná s USB (eSATAp).'] },
      { h: 'Jak ho poznáš', p: ['Plochý konektor podobný SATA, ale bez lomeného tvaru „L“.'] },
      { h: 'Verze a rychlosti', t: [['Verze', 'Rok', 'Rychlost', 'Co přinesla'], [['eSATA', '2004', '1,5–6 Gb/s', 'externí disky bez napájení']]] }],
    rel: ['usb-a', 'usb-c'] },
  klavesnice: { n: 'Klávesnice', en: 'keyboard', zak: true,
    k: [
      'Klávesnice je základní vstupní zařízení. Pod klávesami je mřížka kontaktů; malý řadič v klávesnici stále prochází řádky a sloupce, a když najde stisknutou klávesu, pošle počítači její kód (scancode). Jaký znak se napíše, určí až operační systém podle zvoleného rozložení – v Česku QWERTZ.',
      'Anglické rozložení se podle prvních písmen nazývá QWERTY, české QWERTZ (prohozené Y a Z, nahoře čísla nahrazená písmeny s diakritikou). Kromě běžných existují ergonomické klávesnice s rozděleným tvarem a herní klávesnice.'],
    zp: [
      ['Počet kláves', '104–105 (plná), 87 bez numerické části'],
      ['Připojení', 'USB, bezdrátově, Bluetooth']],
    p: [
      ['Připojení', 'USB, bezdrátově 2,4 GHz nebo Bluetooth', 'USB s frekvencí hlášení až 8 000 Hz'],
      ['Spínače', 'membránové (gumové kopulky)', 'mechanické, magnetické (Hallův jev) s nastavitelným bodem sepnutí'],
      ['Počet kláves', '104–105 (plná), 87 (bez numerické části)', 'kompaktní 60–75 %'],
      ['Další funkce', 'multimediální klávesy', 'vyměnitelné spínače, podsvícení, programovatelné vrstvy']],
    o: [
      ['1981', 'Model F', 'IBM PC má těžkou klávesnici Model F s 83 klávesami a pružinovými spínači; připojuje se 5pinovým konektorem DIN.'],
      ['1984', 'Klávesnice AT', 'Počítač IBM PC/AT přináší vylepšenou klávesnici s 84 klávesami a obousměrnou komunikací (např. rozsvícení Caps Lock).'],
      ['1986', 'Model M a 101 kláves', 'Rozložení se 101 klávesami (oddělené šipky, F1–F12 nahoře) se stává standardem dodnes. Klávesnice Model M je legendou pro odolnost.'],
      ['1987', 'Konektor PS/2', 'Menší 6pinový konektor PS/2 pro klávesnici i myš (barevné rozlišení přišlo až koncem 90. let).'],
      ['1995', 'Klávesa Windows', 'S Windows 95 přibývají klávesy Windows a kontextové menu – vzniká klávesnice se 104 klávesami.'],
      ['1998+', 'USB a membrány', 'Klávesnice přecházejí na USB. Levné membránové klávesnice s gumovými kopulkami vytlačí mechanické.'],
      ['2000s', 'Bezdrátové klávesnice', 'Přijímač 2,4 GHz nebo Bluetooth ruší kabel.'],
      ['2010s', 'Návrat mechaniky', 'Hráči a programátoři znovu objevují mechanické spínače; přibývá podsvícení a kompaktní formáty.'],
      ['2026', 'Magnetické spínače', 'Spínače s Hallovou sondou měří polohu klávesy plynule, takže bod sepnutí jde nastavit. Klávesnice hlásí stav až 8 000× za sekundu.']],
    rel: ['skrin', 'kabely'] },
  mys: { n: 'Myš', en: 'mouse', zak: true,
    k: [
      'Myš převádí pohyb ruky na pohyb kurzoru. Dnešní optická myš má na spodní straně světelný zdroj a malý snímač, který fotografuje povrch podložky tisíckrát za sekundu. Procesor v myši porovnává po sobě jdoucí snímky a počítá, o kolik a kam se posunula.',
      'Citlivost se udává v DPI (body na palec): kolik kroků myš ohlásí při posunu o 2,54 cm.',
      'Kromě klasických myší existují myši pro notebooky, vertikální (ergonomické, proti syndromu karpálního tunelu), pro leváky, přesné myši pro projektanty a herní myši. Alternativou myši je trackball (kulička se otáčí prstem), grafický tablet s perem nebo 3D myš pro práci v 3D programech.'],
    zp: [
      ['Snímač', 'optický'],
      ['Připojení', 'USB, bezdrátově, Bluetooth']],
    p: [
      ['Snímač', 'optický, 800–4 000 DPI', 'přes 30 000 DPI'],
      ['Frekvence hlášení', '125–1 000 Hz', 'až 8 000 Hz'],
      ['Připojení', 'USB, bezdrátově 2,4 GHz, Bluetooth', 'bezdrátově s latencí srovnatelnou s kabelem'],
      ['Hmotnost', 'kolem 100 g', 'pod 50 g (herní myši)']],
    o: [
      ['1964', 'Dřevěná krabička', 'Douglas Engelbart a Bill English sestrojí první počítačovou myš – dřevěnou krabičku se dvěma kolečky; veřejně ji předvedou v roce 1968.'],
      ['1981', 'Myš zatím chybí', 'IBM PC se ovládá jen klávesnicí. Myš už existuje u pracovních stanic Xerox, ale k PC se nedodává.'],
      ['1983', 'První myši pro PC', 'Microsoft prodává myš pro PC; Apple Lisa (1983) a Macintosh (1984) ukazují grafické prostředí ovládané myší.'],
      ['80. léta', 'Kulička', 'Mechanická myš má pogumovanou kuličku, která otáčí dvěma válečky s děrovanými kotouči. Musí se čistit.'],
      ['1987', 'Port PS/2', 'Myš dostává vlastní port PS/2, do té doby se připojovala sériovým portem.'],
      ['1996', 'Kolečko', 'Kolečko pro posouvání se rychle stává standardem.'],
      ['1999', 'Optická myš', 'Místo kuličky snímá povrch malá kamera s LED; myš se už nemusí čistit.'],
      ['2004', 'Laserová myš', 'Laserové světlo umožní snímat i lesklé povrchy a zvýší přesnost.'],
      ['2010s', 'Bezdrát', 'Bezdrátové myši s přijímačem 2,4 GHz a výdrží baterie na měsíce.'],
      ['2026', 'Herní extrém', 'Herní myši mají snímače přes 30 000 DPI, hlásí polohu až 8 000× za sekundu a váží méně než 50 g.']],
    s: [
      { h: 'Jak funguje optická a laserová myš', zak: true, html: MYS_SVG, ul: [
        ['1 Světlo:', 'dioda LED (u laserové myši laserová dioda) svítí šikmo na podložku, aby vynikla i drobná struktura povrchu – vlákna látky nebo nerovnosti stolu.'],
        ['2 Čočka:', 'promítne kousek povrchu, asi milimetr velký, na snímač.'],
        ['3 Snímač:', 'malá kamera s rozlišením jen asi 30 × 30 bodů, která fotí povrch tisíckrát až desettisíckrát za sekundu.'],
        ['4 Procesor v myši:', 'porovnává každý snímek s předchozím a hledá, o kolik se vzor posunul vodorovně a svisle. Posun převede na počet kroků podle citlivosti (DPI).'],
        ['5 Počítač:', 'dostane po USB nebo rádiem zprávu „posun o tolik a tolik kroků“ a podle ní posune kurzor.'],
        ['Optická, nebo laserová?', 'princip je stejný, liší se zdroj světla. Laser zvýrazní i velmi jemnou strukturu, takže laserová myš funguje i na lesklých površích. Na čistém skle nebo zrcadle běžné myši nefungují, protože snímač nevidí žádný vzor.']] }],
    rel: ['skrin', 'kabely'] },
  '3d-tiskarna': { n: '3D tiskárny', en: '3D printers, additive manufacturing', zak: true,
    syn: ['3D tisk', 'FDM', 'filament', 'PLA', 'SLA', 'resin', 'slicer'],
    k: [
      '3D tiskárna vyrábí předmět z digitálního modelu tak, že nanáší materiál po tenkých vrstvách jednu na druhou. Ve školách jsou nejčastější tiskárny FDM, které tisknou roztaveným plastovým vláknem (filamentem).',
      'Postup: 3D model (soubor STL nebo 3MF) se v programu zvaném slicer „nakrájí“ na vrstvy a převede na příkazy pro tiskárnu (G-code). Tiskárna pak vrstvu po vrstvě vytlačuje plast tryskou o průměru asi 0,4 mm.',
      'Pryskyřičné tiskárny (SLA, MSLA) vytvrzují tekutou pryskyřici ultrafialovým světlem po vrstvách tenkých setiny milimetru – jsou přesnější, ale práce s pryskyřicí vyžaduje rukavice a větrání. Průmyslové tiskárny spékají práškový plast nebo kov laserem (SLS, SLM).'],
    zp: [
      ['Princip', 'nanášení materiálu po vrstvách'],
      ['Materiál (FDM)', 'plastové vlákno PLA nebo PETG'],
      ['Doba tisku', 'desítky minut až desítky hodin']],
    p: [
      ['Typ', 'FDM (tavené vlákno)', 'pryskyřičné MSLA, průmyslové SLS a kovové SLM'],
      ['Tisková plocha', 'asi 250 × 250 × 250 mm', 'přes 500 mm, průmyslové metry'],
      ['Výška vrstvy', '0,1–0,3 mm', '0,025–0,05 mm (pryskyřice)'],
      ['Teplota trysky', '190–250 °C (PLA, PETG)', 'přes 300 °C (technické plasty)'],
      ['Rychlost', '100–300 mm/s', '500 mm/s a víc'],
      ['Barvy', 'jedna barva', 'až 16 barev se zásobníkem filamentů']],
    o: [
      ['1984', 'Stereolitografie', 'Chuck Hull vynalezne tisk vytvrzováním pryskyřice světlem (patent 1986, firma 3D Systems).'],
      ['1989', 'FDM', 'Scott Crump patentuje tisk taveným vláknem (firma Stratasys).'],
      ['2005', 'RepRap', 'Otevřený projekt tiskárny, která umí vytisknout část svých dílů; základ levných domácích tiskáren.'],
      ['2009', 'Konec patentu', 'Vyprší patent na FDM a ceny tiskáren rychle klesají.'],
      ['2012', 'Pryskyřice na stole', 'Formlabs Form 1 přináší levnější stolní pryskyřičný tisk.'],
      ['2020s', 'Rychlé a vícebarevné', 'Tiskárny s potlačením vibrací (input shaping) tisknou několikanásobně rychleji; zásobníky filamentů umožní barevný tisk.']],
    s: [
      { h: 'Formát STL', zak: true, html: STL_SVG, ul: [
        'STL je nejrozšířenější formát souboru pro 3D tisk. Ukládá jen povrch tělesa, složený z malých trojúhelníků (síť, anglicky mesh).',
        'Každý trojúhelník je zapsaný souřadnicemi svých tří vrcholů a šipkou (normálou), která ukazuje ven z tělesa – slicer tak pozná, kde je materiál a kde vzduch.',
        'Zaoblené plochy se jen přibližují: čím víc trojúhelníků, tím hladší povrch, ale větší soubor. Při exportu z modelovacího programu se volí jemnost sítě.',
        'STL neukládá barvy, materiál ani skutečné jednotky – čísla se obvykle berou jako milimetry. Když model po načtení vyjde 25× menší, byl uložený v palcích.',
        'Postup: model z programu (Tinkercad, Fusion, Blender) nebo stažený z internetu (například Printables, Thingiverse) se uloží jako STL, v programu slicer se rozřeže na vrstvy a vznikne soubor G-code s pokyny pro tiskárnu.',
        'Síť musí být uzavřená (vodotěsná) a bez děr, jinak slicer nepozná, co je uvnitř tělesa. Novější formát 3MF ukládá do jednoho souboru i barvy, materiály a nastavení tisku.'] },
      { h: 'Druhy 3D tisku', t: [['Technologie', 'Princip', 'Použití'], [['FDM / FFF', 'tryska vytlačuje roztavený plast', 'školy, prototypy, náhradní díly'], ['SLA / MSLA', 'UV světlo vytvrzuje pryskyřici', 'figurky, šperky, zubní technika'], ['SLS', 'laser spéká plastový prášek', 'pevné funkční díly'], ['SLM / DMLS', 'laser taví kovový prášek', 'letectví, implantáty']]] },
      { h: 'Materiály pro tisk z vlákna (filamenty)', t: [['Materiál', 'Tisk (tryska / podložka)', 'Vlastnosti', 'Vhodné použití'], [
        ['PLA', '190–220 °C / 50–60 °C', 'snadný tisk, tuhý, ale křehký; měkne už kolem 55 °C; vyrábí se z kukuřičného nebo cukrového škrobu', 'výuka, modely, prototypy, dekorace, předměty na stůl'],
        ['PETG', '230–250 °C / 70–85 °C', 'houževnatější než PLA, odolný vodě a mnoha chemikáliím, snese asi 70 °C; mírně se táhne do vláken', 'držáky, krabičky, díly do vlhka, nádoby'],
        ['ABS', '240–260 °C / 95–110 °C', 'houževnatý, snese kolem 90 °C, dá se brousit a lepit acetonem; kroutí se, potřebuje uzavřenou tiskárnu; při tisku zapáchá', 'technické díly, kryty, díly do auta (uvnitř)'],
        ['ASA', '240–260 °C / 95–110 °C', 'podobný ABS, ale odolný UV záření a povětrnosti', 'díly pro venkovní použití'],
        ['TPU', '210–240 °C / 40–60 °C', 'pružný a ohebný jako guma, velmi odolný otěru a nárazu; tiskne se pomalu', 'obaly telefonů, těsnění, nárazníky, podrážky, pneumatiky modelů'],
        ['PA (nylon)', '250–280 °C / 70–90 °C', 'velmi houževnatý, odolný otěru, kluzký; saje vlhkost, před tiskem se suší', 'ozubená kola, panty, kluzná pouzdra, namáhané díly'],
        ['PC (polykarbonát)', '260–300 °C / 100–120 °C', 'velmi pevný a odolný nárazu i teplu (přes 110 °C); náročný tisk v uzavřené tiskárně', 'průmyslové díly, kryty světel, odolné součástky'],
        ['Kompozity CF / GF (např. PLA-CF, PA-CF)', 'podle základního plastu', 'plast s krátkými uhlíkovými nebo skelnými vlákny: výrazně tužší a rozměrově stálejší, ale křehčí; obrušuje trysku, potřebuje kalenou', 'rámy dronů, přípravky, tuhé konstrukční díly']]],
        po: ['Teploty jsou běžná doporučení výrobců; konkrétní hodnoty jsou na cívce filamentu.'] }],
    omyl: ['3D tiskárna vytiskne cokoli za pár minut.', 'Tisk běžného předmětu trvá hodiny. Navíc je potřeba nejdřív 3D model, a ne každý tvar jde vytisknout bez podpěr.'],
    tip: 'Při tisku z PLA stačí větrat místnost; u ABS a pryskyřic je potřeba odsávání nebo uzavřený box.',
    rel: ['3d-skener', 'laser-gravirka', 'rezaci-plotr', 'tiskarny'],
    b: [
      BX([0, 0, 0], [260, 260, 20], 'dark'),
      BX([0, 0, 20], [16, 260, 300], 'metal'),
      BX([244, 0, 20], [16, 260, 300], 'metal'),
      BX([16, 0, 300], [228, 260, 20], 'metal'),
      BX([30, 40, 40], [200, 190, 6], 'dark', [grid('top', 10, 10, 180, 170, 6, 6, 'thin')]),
      BX([100, 110, 46], [60, 50, 40], 'gold'),
      BX([110, 120, 200], [40, 40, 50], 'dark', [rc('px', 10, 10, 20, 20, 'lt')])] },
  'laser-gravirka': { n: 'Laserové gravírky', en: 'laser engravers and cutters', 
    syn: ['laser', 'gravírování', 'CO2 laser', 'diodový laser', 'laserová řezačka'],
    k: [
      'Laserová gravírka soustředí paprsek laseru do malého bodu, který materiál na povrchu spálí nebo odpaří (gravírování), nebo ho při větším výkonu prořízne. Hlava s laserem jezdí nad materiálem podle obrázku nebo vektorového výkresu z počítače.',
      'Diodové lasery (modré světlo 450 nm) jsou levné a gravírují dřevo, kůži, papír a eloxovaný hliník. CO2 lasery (neviditelné infračervené světlo 10,6 µm) jsou výkonnější a řežou i dřevo a akrylát (plexisklo). Na kovy se používají vláknové lasery.'],
    p: [
      ['Typ', 'diodový laser 5–20 W', 'CO2 laser 40–150 W, vláknový pro kovy'],
      ['Pracovní plocha', 'asi 400 × 400 mm', 'přes 1 000 × 600 mm'],
      ['Řezání', 'dřevo a překližka do 5–10 mm', 'akrylát a dřevo přes 20 mm (CO2)'],
      ['Bezpečnost', 'uzavřený box, odsávání', 'třída laseru 1 díky krytu s blokací']],
    o: [
      ['1964', 'CO2 laser', 'Kumar Patel v Bellových laboratořích sestrojí CO2 laser, dodnes hlavní laser pro řezání.'],
      ['1970s', 'Průmyslové řezání', 'Lasery řežou kov a dřevo ve výrobě.'],
      ['2010s', 'Levné CO2 lasery', 'Malé CO2 gravírky (známé jako K40) se dostanou do dílen a škol.'],
      ['2017–2020', 'Diodové gravírky', 'Levné diodové gravírky a uzavřené stroje pro školy a domácnosti.']],
    omyl: ['Laserovou gravírkou se dá bezpečně řezat cokoli.', 'Některé materiály jsou nebezpečné: PVC (koženka, některé plasty) při pálení uvolňuje jedovatý a žíravý chlór. Laser také může zapálit materiál – stroj se nesmí nechat běžet bez dozoru.'],
    tip: 'Pracuj jen s uzavřeným krytem nebo s brýlemi určenými přesně pro vlnovou délku laseru. Obyčejné sluneční brýle nechrání.',
    rel: ['3d-tiskarna', 'rezaci-plotr'],
    b: [
      BX([0, 0, 0], [320, 240, 110], 'dark', [rc('px', 20, 20, 200, 70, 'screen')]),
      BX([0, 0, 110], [320, 240, 12], 'glass'),
      BX([40, 120, 60], [240, 14, 14], 'metal'),
      BX([140, 112, 46], [26, 30, 30], 'gold')] },
  'rezaci-plotr': { n: 'Vyřezávací plotry', en: 'cutting plotters, vinyl cutters', 
    syn: ['plotr', 'řezací plotr', 'Cricut', 'Silhouette', 'samolepicí fólie'],
    k: [
      'Vyřezávací plotr místo tisku řeže: malý nožík v držáku sjíždí po materiálu podle vektorového obrázku a prořízne jen vrchní vrstvu nebo celý materiál. Vyřezává samolepicí fólie (nápisy, polepy), papír a karton, nažehlovací fólie na trička nebo šablony.',
      'Plotr umí i „tisk a řez“: na tiskárně se vytiskne obrázek se značkami, plotr je senzorem najde a obrázek přesně obřízne – tak vznikají samolepky.'],
    p: [
      ['Šířka řezu', 'asi 30 cm', '60–130 cm (z role, reklamní výroba)'],
      ['Materiály', 'fólie, papír, karton', 'textil, tenká kůže, balza'],
      ['Přítlak nože', 'stovky gramů', 'přes 1 kg'],
      ['Data', 'vektorový obrázek (SVG, DXF)', '—']],
    o: [
      ['1950s–1980s', 'Plotry s perem', 'Kreslicí plotry kreslí technické výkresy perem (např. HP 7470A z roku 1982).'],
      ['1980s', 'Řezací plotry', 'Místo pera nůž: plotry vyřezávají nápisy ze samolepicí fólie pro reklamu.'],
      ['2000s', 'Hobby plotry', 'Malé plotry pro domácnosti a školy (Cricut, Silhouette).']],
    omyl: ['Plotr tiskne obrázky jako tiskárna.', 'Dnešní vyřezávací plotr netiskne, ale řeže nožem podle obrysů. Barvu dává materiál (barevná fólie), ne inkoust.'],
    rel: ['laser-gravirka', 'tiskarny', '3d-tiskarna'],
    b: [
      { ...BX([0, 0, 0], [560, 130, 90], 'paper', [rc('py', 40, 30, 480, 30, 'dk'), ci('top', 520, 40, 8, 'lt')]), r: 8 },
      BX([60, 130, 0], [440, 60, 2], 'lt'),
      BX([200, 40, 90], [40, 50, 20], 'dark')] },
  '3d-skener': { n: '3D skenery', en: '3D scanners', 
    syn: ['3D skenování', 'fotogrammetrie', 'LiDAR', 'strukturované světlo'],
    k: [
      '3D skener změří tvar předmětu a vytvoří jeho digitální 3D model. Skener promítá na předmět světelný vzor nebo laserové čáry a kamery z deformace vzoru spočítají vzdálenost miliónů bodů. Z mračna bodů pak program složí povrch (síť trojúhelníků).',
      'Stacionární skener stojí na místě a předmět se otáčí na otočném stolku; je velmi přesný a hodí se na malé předměty. Ruční skener se drží v ruce a obchází se s ním kolem předmětu; skenuje i velké věci (auto, socha, člověk). Telefony umí skenovat fotogrammetrií (z mnoha fotografií) nebo senzorem LiDAR.'],
    p: [
      ['Přesnost', '0,05–0,1 mm (ruční)', '0,01 mm (stacionární, průmyslový)'],
      ['Princip', 'strukturované světlo, laserové čáry', 'LiDAR, fotogrammetrie'],
      ['Výstup', 'mračno bodů → síť (STL, OBJ)', 'model s barevnou texturou'],
      ['Velikost předmětu', 'centimetry až metry', 'budovy (pozemní laserové skenery)']],
    o: [
      ['1960s', 'První pokusy', 'Měření tvaru pomocí světla a kamer v laboratořích.'],
      ['1980s', 'Laserové skenery', 'Skenery s laserovou čárou snímají hlavy a sochy pro film a průmysl.'],
      ['2010', 'Kinect', 'Herní senzor Microsoft Kinect se používá jako levný 3D skener.'],
      ['2020', 'LiDAR v telefonu', 'Telefony a tablety dostávají senzor LiDAR pro měření hloubky.'],
      ['2020s', 'Ruční skenery do škol', 'Ruční skenery zlevní na desítky tisíc korun; skenování z fotografií zvládne i telefon.']],
    s: [
      { h: 'Stacionární a ruční skener', t: [['', 'Stacionární', 'Ruční'], [['Jak se skenuje', 'skener stojí, předmět se otáčí na stolku', 'skener v ruce obchází kolem předmětu'], ['Velikost předmětu', 'malé (do desítek cm)', 'od hrnku po auto'], ['Přesnost', 'velmi vysoká', 'vysoká, záleží na pohybu'], ['Typické použití', 'šperky, zuby, malé díly', 'sochy, lidé, interiéry']]] }],
    omyl: ['3D skener nasnímá předmět i zevnitř.', 'Skener vidí jen povrch, na který dopadne světlo. Dutiny a zakrytá místa chybějí a lesklé nebo průhledné povrchy se skenují špatně – často se matují sprejem.'],
    rel: ['3d-tiskarna', 'skenery'],
    b: [
      CY(150, 150, 0, 90, 20, 'dark', [ci('top', 90, 90, 70, 'thin')]),
      CY(150, 150, 20, 40, 60, 'paper'),
      BX([330, 130, 0], [40, 40, 200], 'metal'),
      BX([310, 120, 200], [80, 60, 40], 'dark', [ci('px', 15, 20, 8, 'screen'), ci('px', 45, 20, 8, 'screen'), rc('px', 25, 8, 10, 24, 'lt')])] },
  skenery: { n: 'Skenery', en: 'scanners', zak: true,
    k: [
      'Skener převádí papírovou předlohu, fotografii nebo film na digitální obraz. Řádek senzorů přejíždí pod předlohou a po částech ji osvětluje a snímá. Rozlišení se udává v DPI (bodech na palec).'],
    zp: [
      ['Rozlišení', '600–1 200 DPI'],
      ['Výstup', 'obrázek nebo PDF, rozpoznání textu (OCR)']],
    p: [
      ['Rozlišení', '600–1 200 DPI', '4 800–6 400 DPI (filmové)'],
      ['Připojení', 'USB, Wi-Fi', 'skenování přímo do cloudu nebo e-mailu']],
    o: [
      ['1981', 'Drahé bubnové skenery', 'Skenery používají jen tiskárny a reprodukční studia.'],
      ['90. léta', 'Ploché skenery', 'Ploché skenery zlevní a připojují se k PC (paralelní port, SCSI, později USB).'],
      ['2000s', 'Multifunkce', 'Skener je součástí multifunkčních tiskáren.'],
      ['2026', 'Telefon jako skener', 'Mnoho dokumentů se „skenuje“ fotoaparátem telefonu; samostatné skenery zůstávají pro kvalitu, filmy a hromadné skenování.']],
    s: [
      { h: 'Druhy skenerů', t: [['Druh', 'Použití'], [['Plochý', 'dokumenty, fotografie po jednom listu'], ['S podavačem (dokumentový)', 'stohy dokumentů, často oboustranně'], ['Na průhledné předlohy / filmový', 'negativy a diapozitivy; lepší umí hardwarově odstranit škrábance'], ['Přenosný a ruční', 'cestování, čárové kódy v obchodech'], ['3D skener', 'snímání předmětů a celých místností']]] }],
    rel: ['tiskarny', '3d-skener'],
    b: [
      BX([0, 0, 0], [300, 430, 50], 'paper', [rc('top', 15, 15, 270, 380, 'screen'), rc('py', 20, 10, 60, 8, 'dk')]),
      BX([0, -10, 50], [300, 20, 30], 'dark')] },
  webkamera: { n: 'Webkamera', en: 'webcam', zak: true,
    k: [
      'Webkamera snímá obraz (a obvykle i zvuk) pro videohovory, výuku na dálku nebo přihlášení obličejem. Obraz zachytí malý obrazový snímač CMOS za objektivem, elektronika ho zkomprimuje a pošle přes USB do počítače.'],
    zp: [
      ['Rozlišení', 'Full HD (1920 × 1080)'],
      ['Připojení', 'USB nebo vestavěná']],
    p: [
      ['Rozlišení', '1920 × 1080 (Full HD)', '3840 × 2160 (4K)'],
      ['Snímky za sekundu', '30', '60'],
      ['Připojení', 'USB 2.0 / vestavěná v notebooku', 'USB-C (USB 3)'],
      ['Funkce', 'mikrofon, krytka objektivu', 'automatické zaostření, HDR, sledování obličeje, infračervená kamera pro přihlášení']],
    o: [
      ['1981', 'Bez kamery', 'Osobní počítače kameru nemají; přenášet video by nezvládly ani výpočetně, ani sítí.'],
      ['1991', 'Kávovar v Cambridge', 'Na univerzitě v Cambridge kamera snímá konvici kávy, aby nikdo nechodil zbytečně. Od roku 1993 je obraz dostupný na webu – zrod myšlenky webkamery.'],
      ['1994', 'QuickCam', 'První prodávaná webkamera pro osobní počítače: šedotónový obraz 320 × 240 bodů.'],
      ['2000s', 'USB a barevný obraz', 'Webkamery se připojují přes USB, umí 640 × 480 bodů v barvě. Skype (2003) z nich dělá běžné zařízení.'],
      ['2006', 'Vestavěné kamery', 'Kamera nad displejem se stává standardem notebooků.'],
      ['2010s', 'HD obraz', 'Běžné je 720p a 1080p, objevují se infračervené kamery pro přihlášení obličejem (Windows Hello).'],
      ['2020', 'Pandemie', 'Výuka i práce na dálku způsobí nedostatek webkamer; výrobci začnou dbát na kvalitu obrazu i mikrofonů.'],
      ['2026', 'Chytré kamery', 'Běžné je Full HD, lepší modely 4K. Software s umělou inteligencí ořezává záběr, rozmazává pozadí a vyrovnává světlo; fyzická krytka chrání soukromí.']],
    rel: ['monitor', 'skrin', 'kabely'],
    e: [0, -40, 400],
    b: [
      BX([290, 150, 500], [60, 25, 28], 'dark', [ci('py', 30, 14, 8, 'screen'), ci('py', 30, 14, 4, 'dk'), ci('py', 30, 14, 11, 'thin'), ci('py', 50, 14, 1.6, 'lt'), rc('top', 5, 5, 50, 15, 'thin')])] },
  monitor: { n: 'Monitor', en: 'monitor, display', zak: true,
    syn: ['displej', 'obrazovka', 'LCD', 'OLED', 'CRT'],
    k: [
      'Monitor převádí obraz, který spočítá grafická karta, na světlo. Obrazovka je mřížka milionů bodů (pixelů); každý má tři subpixely – červený, zelený a modrý – a jejich jas se mění mnohokrát za sekundu.',
      'U monitoru rozhoduje rozlišení (kolik bodů), obnovovací frekvence (kolikrát za sekundu se obraz překreslí), typ panelu (LCD, nebo OLED, kde každý bod svítí sám) a rozhraní, kterým obraz přichází.',
      'Starší monitory CRT kreslily obraz proudem elektronů, který po řádcích rozsvěcoval světélkující stínítko; barevné měly vše třikrát (pro červenou, zelenou a modrou).',
      'Panely LCD se dělí podle uspořádání krystalů: TN (levný, rychlý, horší pozorovací úhly), VA (vysoký kontrast) a IPS (věrné barvy, dobré pozorovací úhly). U OLED existují varianty WOLED (bílé diody s barevnými filtry) a QD-OLED (modré diody s kvantovými tečkami).',
      'Úhlopříčka se udává v palcích: 1″ = 25,4 mm. Full HD je 1920 × 1080 bodů, 4K (UHD) 3840 × 2160 bodů.'],
    zp: [
      ['Úhlopříčka', '24–27″'],
      ['Rozlišení', '1920 × 1080 až 2560 × 1440'],
      ['Obnovovací frekvence', '60–165 Hz'],
      ['Typ', 'LCD (IPS, VA), OLED']],
    p: [
      ['Úhlopříčka', '24–27″', '32–49″ (zakřivené ultraširoké)'],
      ['Rozlišení', '1920 × 1080 až 2560 × 1440', '3840 × 2160 (4K) a víc'],
      ['Obnovovací frekvence', '60–165 Hz', 'přes 500 Hz u OLED, kolem 1 000 Hz u herních IPS'],
      ['Typ panelu', 'LCD (IPS, VA)', 'OLED (QD-OLED, WOLED)'],
      ['Odezva', 'jednotky ms (LCD)', 'setiny ms (OLED)'],
      ['Rozhraní', 'HDMI 2.1, DisplayPort 1.4', 'DisplayPort 2.1, USB-C s DisplayPort'],
      ['Vstupy', 'HDMI, DisplayPort', 'USB-C s DisplayPortem'],
      ['Sestava', 'jeden monitor', 'dva monitory vedle sebe']],
    o: [
      ['1981', 'Zelená písmena', 'Ke IBM PC se prodává monochromatický monitor IBM 5151 s jednobarevnou (zelenou) obrazovkou. Zobrazuje 80 × 25 znaků; kartu MDA lze doplnit barevnou kartou CGA (320 × 200 bodů, 4 barvy).'],
      ['1984', 'EGA', 'Grafika EGA přináší 640 × 350 bodů a 16 barev.'],
      ['1987', 'VGA', 'Standard VGA (640 × 480, analogový signál, 15pinový konektor) se stává společným základem na desítky let.'],
      ['90. léta', 'Velké CRT', 'Obrazovky s katodovou trubicí rostou na 17–21″, rozlišení SVGA 800 × 600 a 1024 × 768. Monitor váží i přes 20 kg.'],
      ['1999', 'Digitální signál', 'Konektor DVI posílá obraz digitálně; první ploché LCD monitory jsou drahé a pomalé.'],
      ['2003–2008', 'LCD vytlačují CRT', 'Ploché monitory zlevní a během několika let CRT prakticky zmizí. Přichází HDMI (2003) a DisplayPort (2006).'],
      ['2010', 'LED podsvícení', 'Zářivky v podsvícení LCD nahrazují LED: tenčí monitory s nižší spotřebou. Herní monitory dosahují 120 Hz.'],
      ['2013–2015', '4K a adaptivní synchronizace', 'Rozlišení 3840 × 2160 vstupuje do běžných monitorů. G-Sync a FreeSync přizpůsobí obnovovací frekvenci grafické kartě, takže obraz se netrhá.'],
      ['2022', 'OLED na stole', 'První rozšířené OLED monitory (QD-OLED): dokonalá černá a odezva v setinách milisekundy.'],
      ['2026', 'Hranice 1 000 Hz', 'Na trh přicházejí první monitory s 1 000 Hz v rozlišení Full HD. OLED panely dosahují 240 Hz ve 4K a přes 500 Hz v rozlišení QHD.']],
    s: [
      { h: 'Jak vzniká barevný obraz', zak: true, html: RGB_SVG, ul: ['Obrazovka je mřížka bodů – pixelů.', 'Každý pixel má tři subpixely: červený (R), zelený (G) a modrý (B).', 'Z běžné vzdálenosti oko subpixely nerozliší a vidí jen jejich součet.', 'Barvy vznikají sčítáním světla (aditivní míchání, RGB): červená + zelená = žlutá, zelená + modrá = azurová, červená + modrá = purpurová.', 'Všechny tři naplno = bílá, všechny zhasnuté = černá.', 'Každý subpixel má obvykle 256 úrovní jasu → 256 × 256 × 256 = asi 16,7 milionu barev.', 'Princip odpovídá oku: má tři druhy čípků, citlivé na červenou, zelenou a modrou.'] },
      { h: 'LCD (LED) a OLED', zak: true, ul: ['LCD panel sám nesvítí. Vzadu je podsvícení z LED diod, které svítí pořád.', 'Tekuté krystaly v každém subpixelu fungují jako clonky: podle napětí světlo propustí, nebo zastíní.', 'Barevný filtr nad krystaly určí, jestli je subpixel červený, zelený, nebo modrý.', 'Monitory prodávané jako „LED“ jsou ve skutečnosti LCD s LED podsvícením.', 'OLED podsvícení nepotřebuje: každý subpixel je malá organická dioda, která svítí sama.', 'Černá u OLED = dioda vůbec nesvítí → dokonalá černá, velký kontrast a velmi rychlá odezva.'] },
      { h: 'Vrstvy panelu LCD a OLED', html: LCDOLED_SVG, t: [['Vlastnost', 'LCD (LED)', 'OLED'], [['Zdroj světla', 'podsvícení za panelem', 'každý subpixel svítí sám'], ['Černá', 'trochu prosvítá (šedá)', 'dokonalá'], ['Odezva', 'jednotky milisekund', 'setiny milisekundy'], ['Cena', 'nižší', 'vyšší'], ['Slabina', 'horší kontrast', 'může se „vypálit“ dlouho zobrazený statický obraz']]] }],
    omyl: ['Počítač je to, co stojí na stole – monitor.', 'Monitor jen zobrazuje obraz. Počítač je ve skříni (nebo v notebooku); když monitor vypneš, počítač běží dál.'],
    rel: ['skrin', 'kabely', 'webkamera', 'gpu', 'projektor'] },
  projektor: { n: 'Projektory', en: 'projectors', zak: true,
    k: [
      'Projektor promítá obraz z počítače na plátno nebo stěnu. Uvnitř je zdroj světla (výbojka, LED nebo laser) a zobrazovací čip (LCD nebo DLP se stovkami tisíc mikrozrcátek), který světlo moduluje; objektiv obraz zaostří. Ve třídách ho dnes často nahrazují velké interaktivní panely.'],
    zp: [
      ['Jas', '3 000–5 000 lumenů'],
      ['Vstupy', 'HDMI, bezdrátové promítání']],
    p: [
      ['Jas', '3 000–5 000 lumenů', '10 000+ (sály)'],
      ['Rozlišení', 'Full HD', '4K'],
      ['Zdroj světla', 'LED, laser', '—'],
      ['Vstupy', 'HDMI, bezdrátové promítání', 'HDBaseT (obraz po síťovém kabelu)']],
    o: [
      ['1981', 'Zpětné projektory', 'Ve třídách se promítají fólie zpětným projektorem.'],
      ['90. léta', 'Datové projektory', 'První LCD projektory pro počítače jsou drahé a slabé.'],
      ['2000s', 'Projektor v každé třídě', 'Projektory s výbojkou a vstupem VGA se rozšiřují do škol.'],
      ['2010s', 'Laser a krátká projekce', 'Laserové projektory vydrží desítky tisíc hodin; ultrakrátká projekce svítí z kousku od tabule.'],
      ['2026', 'Panely místo projektorů', 'Interaktivní panely 75–86″ nahrazují projektory v učebnách; projektory zůstávají ve velkých sálech.']],
    rel: ['monitor', 'interaktivni-panel', 'kabely'],
    b: [
      BX([0, 0, 0], [300, 240, 100], 'paper', [ci('py', 80, 50, 34, 'dk'), ci('py', 80, 50, 24, 'screen'), slots('py', 160, 20, 120, 60, 7, 'v'), ci('top', 250, 40, 6, 'lt')])] },
  'interaktivni-panel': { n: 'Interaktivní panely', en: 'interactive flat panels', zak: true,
    k: [
      'Interaktivní panel je velká dotyková obrazovka (65–98″), která v učebnách nahrazuje tabuli i projektor. Na obraz se dá psát prstem nebo perem, posouvat a zvětšovat ho gesty.',
      'Panel má vlastní vestavěný počítač (obvykle s Androidem) s aplikací tabule, prohlížečem a bezdrátovým promítáním. Lze k němu připojit i notebook nebo počítač ve třídě; panel pak slouží jako jeho monitor a dotyková plocha.',
      'Dotyk většinou snímá rámeček s infračervenými diodami a čidly po obvodu obrazovky: prst přeruší neviditelné paprsky a panel spočítá polohu. Dražší panely mají kapacitní dotyk jako telefon.'],
    zp: [
      ['Úhlopříčka', '65–86″'],
      ['Rozlišení', '4K (3840 × 2160)'],
      ['Připojení', 'HDMI + USB pro dotyk, nebo jeden kabel USB-C']],
    p: [
      ['Úhlopříčka', '65–86″', '98–110″'],
      ['Rozlišení', '4K', '4K'],
      ['Jas', '350–450 cd/m²', '500 cd/m² a víc'],
      ['Dotyk', 'infračervený rámeček, 20–40 dotykových bodů', 'kapacitní (PCAP), 50 bodů a víc'],
      ['Vestavěný počítač', 'Android, 4–8 GB RAM', 'slot OPS s modulem Windows'],
      ['Vstupy', 'HDMI, USB-B (dotyk), USB-C', 'USB-C s napájením notebooku 65–100 W, síť, Wi-Fi 6']],
    o: [
      ['1981', 'Křída a zpětný projektor', 'Ve třídách se píše na tabuli a promítají fólie.'],
      ['1991', 'Interaktivní tabule', 'Firma SMART Technologies uvádí SMART Board: dotyková plocha, na kterou svítí projektor.'],
      ['2000s', 'Tabule s projektorem ve školách', 'Interaktivní tabule (SMART, Promethean) se rozšiřují i do českých škol; obraz kazí stín ruky a dopadající světlo.'],
      ['2010', 'Slot OPS', 'Intel navrhuje standard OPS – zásuvný počítač přímo do obrazovky.'],
      ['2010s', 'Dotykové panely LCD', 'Velké dotykové LCD panely bez projektoru: ostřejší obraz, žádný stín ani výměna výbojek.'],
      ['2026', 'Panel v každé učebně', 'Panely 4K s Androidem, bezdrátovým promítáním a přihlášením kartou (NFC) jsou ve školách standardem.']],
    s: [
      { h: 'Jak panel funguje', zak: true, ul: [
        'Obrazovka: velký panel LCD s podsvícením LED, odolné tvrzené sklo s matnou úpravou proti odleskům.',
        'Dotyk: infračervený rámeček nebo kapacitní vrstva zjistí polohu prstu či pera; panel rozliší i více dotyků najednou (psaní několika žáků, gesto dvěma prsty).',
        'Vestavěný počítač: Android s tabulí, prohlížečem a přehráváním souborů z USB; nemusí být zapnutý žádný jiný počítač.',
        'Připojený počítač: obraz jde kabelem HDMI, dotyk zvlášť kabelem USB. Kabel USB-C (s režimem DisplayPort) zvládne obraz, dotyk i nabíjení notebooku najednou.',
        'Bezdrátové promítání: obraz z notebooku, tabletu nebo telefonu se pošle přes síť (Miracast, AirPlay, Google Cast nebo aplikace výrobce).'] },
      { h: 'Panel, nebo projektor?', zak: true, t: [['Vlastnost', 'Interaktivní panel', 'Projektor (s interaktivní tabulí)'], [
        ['Obraz', 'ostrý a jasný i za denního světla', 'při světle bledne, je potřeba zatemnit'],
        ['Stín', 'žádný', 'ruka u tabule vrhá stín (méně u ultrakrátké projekce)'],
        ['Údržba', 'téměř žádná', 'výměna výbojky, čištění filtrů'],
        ['Velikost obrazu', 'pevná, obvykle do 86″', 'může být mnohem větší'],
        ['Cena', 'vyšší', 'nižší']]] },
      { h: 'Příklad: ViewSonic IFP8651 (v našich učebnách)', konec: true,
        p: ['Panel ViewBoard IFP8651 firmy ViewSonic má úhlopříčku 86″ (asi 218 cm) a rozlišení 4K. Je to typický školní panel současné generace s vlastním počítačem s Androidem.'],
        ul: [
          ['Velký a ostrý obraz:', '86″ ve 4K (3840 × 2160) – text je čitelný i ze zadních lavic, s jasem 500 cd/m² bez zatemňování třídy.'],
          ['Odolný povrch:', 'matné sklo s tvrdostí 9H odolá poškrábání, neodráží okna ani světla a nedrží otisky prstů.'],
          ['Přesné psaní:', 'infračervený dotyk rozliší až 50 dotyků najednou, takže u panelu může psát víc žáků současně; panel pozná položenou dlaň a nepíše s ní (palm rejection). Pasivní pera jsou v balení.'],
          ['Psaní hned:', 'funkce Write Away dovolí začít psát poznámky přes jakýkoli obraz bez otevírání aplikace.'],
          ['Výkonný vestavěný počítač:', 'osmijádrový procesor, 16 GB RAM, 128 GB úložiště a Android 14 s certifikací Google (EDLA), takže funguje Obchod Google Play a aplikace Google.'],
          ['Přihlášení čipem:', 'čtečka NFC u panelu načte čip nebo kartu učitele a otevře jeho vlastní prostředí a soubory.'],
          ['Jeden kabel pro notebook:', 'přední USB-C přenese obraz, dotyk, síť i nabíjení notebooku až 65 W.'],
          ['Kvalitní zvuk:', 'reproduktory 2 × 25 W a subwoofer 20 W (celkem 70 W) a pole 8 mikrofonů pro videohovory.'],
          ['Bohaté připojení:', '4 × HDMI (2 zepředu), DisplayPort, 3 × USB-C, slot OPS pro zasunutí počítače s Windows, 2 × síť.']] ,
        t: [['Parametr', 'IFP8651'], [
          ['Úhlopříčka a rozlišení', '86″, 3840 × 2160 (4K)'],
          ['Panel', 'LCD s přímým podsvícením LED, životnost podsvícení 50 000 h'],
          ['Jas a kontrast', '500 cd/m², 1200 : 1'],
          ['Dotyk', 'infračervený, 50 bodů, rozpoznání dlaně'],
          ['Vestavěný počítač', '8 jader, 16 GB RAM, 128 GB, Android 14 (EDLA)'],
          ['Zvuk', '70 W, 8 mikrofonů'],
          ['Příkon', 'asi 111 W v provozu, pod 0,5 W ve vypnutém stavu'],
          ['Rozměry a hmotnost', '196 × 118 × 8,6 cm, 58 kg']]],
        po: ['Údaje podle technického listu výrobce.'] },
      { h: 'Technologie dotyku', t: [['Technologie', 'Princip', 'Vlastnosti'], [
        ['Infračervená (IR)', 'po obvodu svítí neviditelné paprsky, prst nebo pero je přeruší', 'levná a spolehlivá, funguje i v rukavicích; rámeček mírně vystupuje nad sklo, dotyk se ozve těsně před dotknutím'],
        ['Kapacitní (PCAP)', 'vodivá síť pod sklem zachytí změnu elektrického pole prstu', 'přesná, hladký povrch bez rámečku, jako u telefonu; dražší'],
        ['Elektromagnetická', 'speciální pero vysílá signál, který zachytí síť cívek', 'velmi přesné psaní, rozliší tlak; potřebuje vlastní pero'],
        ['Optická (kamery v rozích)', 'kamery v rozích obrazovky sledují prst', 'starší řešení, méně dotyků najednou']]] },
      { h: 'Optické spojení a paralaxa', p: ['Mezi krycím sklem a panelem LCD bývá mezera. Pero pak píše o pár milimetrů vedle čáry, zvlášť když se díváte šikmo (paralaxa). Dražší panely mají sklo s panelem slepené průhledným lepidlem (optical bonding), takže čára vzniká přímo pod hrotem.'] }],
    omyl: ['Když připojím notebook k panelu kabelem HDMI, budu ho ovládat dotykem.', 'HDMI přenáší jen obraz a zvuk. Pro dotyk je potřeba ještě kabel USB, nebo jeden kabel USB-C, který přenese obraz i dotyk.'],
    tip: 'Na panel nepište fixami na bílou tabuli. Pište prstem nebo dodaným perem a čistěte ho suchým nebo lehce navlhčeným hadříkem z mikrovlákna, ne saponátem.',
    rel: ['projektor', 'monitor', 'kabely', 'usb-c'],
    b: [
      BX([0, 0, 40], [320, 14, 190], 'dark', [rc('py', 8, 8, 304, 174, 'screen'), ci('py', 160, 4, 1.6, 'ledg')]),
      BX([60, -40, 0], [14, 80, 40], 'metal'),
      BX([246, -40, 0], [14, 80, 40], 'metal')] },
  'vr-bryle': { n: 'Brýle pro virtuální realitu', en: 'VR headset', zak: true,
    syn: ['VR', 'virtuální realita', 'VR headset', 'smíšená realita', 'MR'],
    k: [
      'Brýle pro virtuální realitu (VR) jsou zařízení nasazené na hlavě, které před každým okem zobrazuje vlastní obraz, takže uživatel vidí prostorový svět kolem sebe. Když otočí hlavou, obraz se okamžitě otočí s ním.',
      'Dnes jsou to často samostatné počítače: brýle jako Meta Quest mají vlastní procesor ARM, paměť, úložiště, baterii a operační systém, takže fungují bez počítače i bez kabelu. Připojit je k počítači lze jen volitelně, když je potřeba víc výkonu. Starší a některé profesionální brýle (například PlayStation VR2 nebo Valve Index) jsou naopak jen zobrazovač a potřebují výkonný počítač nebo herní konzoli.',
      'Kamery na přední straně sledují okolí, ruce a ovladače (inside-out tracking), takže nejsou potřeba čidla rozmístěná po místnosti. Novější brýle obraz z kamer ukazují i barevně a do skutečného okolí vkládají virtuální předměty – tomu se říká smíšená realita (MR).'],
    zp: [
      ['Jak fungují', 'dva displeje (pro každé oko jeden) a čočky, sledování pohybu hlavy'],
      ['Bez počítače', 'ano – mnohé brýle jsou samostatné počítače s baterií (Meta Quest, Apple Vision Pro)'],
      ['S počítačem', 'volitelně kabelem nebo přes Wi-Fi pro náročné hry a aplikace'],
      ['Ovládání', 'ovladače v rukou nebo samotné ruce a oči']],
    p: [
      ['Displej', '2× LCD, asi 2000 × 2000 bodů na oko', '2× micro-OLED, asi 3600 × 3200 bodů na oko'],
      ['Obnovovací frekvence', '90–120 Hz', '120 Hz'],
      ['Zorné pole', 'asi 100–110°', 'asi 110–120°'],
      ['Procesor', 'Qualcomm Snapdragon XR (ARM)', 'Apple M (ARM)'],
      ['Výdrž baterie', '2–3 hodiny', '2–3 hodiny (externí baterie)'],
      ['Hmotnost', 'asi 500 g', 'asi 600–800 g'],
      ['Cena', '7–15 tisíc Kč', 'přes 90 tisíc Kč']],
    o: [
      ['1968', 'Damoklův meč', 'Ivan Sutherland sestrojí první brýle s počítačovou grafikou; jsou tak těžké, že visí ze stropu.'],
      ['1995', 'Virtual Boy', 'Nintendo prodává herní „VR“ konzoli s červeným obrazem; neuspěje.'],
      ['2012', 'Oculus Rift', 'Sbírka na Kickstarteru vybere 2,4 milionu dolarů a oživí zájem o VR; v roce 2014 firmu Oculus koupí Facebook asi za 2 miliardy dolarů.'],
      ['2016', 'VR pro domácnosti', 'Oculus Rift a HTC Vive připojené k výkonnému počítači, sledování pomocí čidel v místnosti.'],
      ['2019', 'Samostatné brýle', 'Oculus Quest funguje bez počítače i bez kabelu.'],
      ['2023', 'Smíšená realita', 'Meta Quest 3 ukazuje okolí barevně a vkládá do něj virtuální předměty.'],
      ['2024', 'Apple Vision Pro', 'Brýle ovládané pohledem a gesty rukou, s displeji micro-OLED.'],
      ['2026', 'Brýle bez počítače', 'Většina prodávaných brýlí jsou samostatná zařízení; k počítači se připojují jen pro náročné hry a simulace.']],
    s: [
      { h: 'Druhy brýlí', t: [['Druh', 'Jak pracuje', 'Příklady'], [
        ['Samostatné', 'vlastní procesor, baterie a systém; volitelně připojení k PC', 'Meta Quest 3 a 3S, Apple Vision Pro, Samsung Galaxy XR'],
        ['Připojené k PC', 'brýle jen zobrazují, výpočty dělá grafická karta počítače', 'Valve Index, HTC Vive Pro'],
        ['Připojené ke konzoli', 'výpočty dělá herní konzole', 'PlayStation VR2 (s PlayStation 5)'],
        ['Chytré brýle pro rozšířenou realitu (AR)', 'průhledná skla, do kterých se promítají informace', 'brýle s displejem pro navigaci, překlad, upozornění']]] },
      { h: 'VR, AR a MR', ul: [
        ['Virtuální realita (VR):', 'uživatel vidí jen počítačem vytvořený svět, okolí je zakryté.'],
        ['Rozšířená realita (AR):', 'do pohledu na skutečný svět se přidávají informace a předměty, například v telefonu nebo průhledných brýlích.'],
        ['Smíšená realita (MR):', 'brýle snímají okolí kamerami a virtuální předměty se v něm chovají jako skutečné – stojí na stole, schovají se za nábytek.']] }],
    omyl: ['Brýle pro virtuální realitu jsou jen displej, který potřebuje výkonný počítač.', 'Dnes jsou to často samostatné počítače s vlastním procesorem a baterií. Počítač nebo konzoli potřebují jen některé brýle.'],
    tip: 'Při používání si uvolněte prostor kolem sebe a dělejte přestávky – nesoulad mezi tím, co vidíte, a tím, co cítí tělo, může vyvolat nevolnost. Výrobci uvádějí doporučený minimální věk (obvykle 10–13 let).',
    rel: ['monitor', 'typy', 'gpu', 'procesor'],
    b: [
      BX([0, 0, 30], [180, 110, 90], 'dark', [rc('py', 20, 16, 140, 58, 'dk'), ci('py', 50, 66, 6, 'sc'), ci('py', 130, 66, 6, 'sc'), ci('py', 50, 20, 6, 'sc'), ci('py', 130, 20, 6, 'sc')]),
      BX([-10, -60, 55], [10, 120, 30], 'dark'),
      BX([180, -60, 55], [10, 120, 30], 'dark'),
      BX([0, -70, 55], [180, 10, 30], 'dark')] },
  tiskarny: { n: 'Tiskárny', en: 'printers', zak: true,
    syn: ['tiskárna', 'CMYK', 'laserová', 'inkoustová'],
    k: [
      'Tiskárna převádí dokument z počítače na papír. Nejrozšířenější jsou inkoustové a laserové tiskárny; barvy skládají z azurové, purpurové, žluté a černé (CMYK) – subtraktivně, opačně než monitor se světlem RGB.'],
    zp: [
      ['Typy', 'laserová, inkoustová'],
      ['Rozlišení', '600–1 200 DPI'],
      ['Připojení', 'USB, Wi-Fi, síť']],
    p: [
      ['Rozlišení', '600–1 200 DPI', '4 800 DPI a víc (fotografie)'],
      ['Rychlost', '20–40 stran za minutu', '60+ stran za minutu'],
      ['Formát', 'A4', 'A3, velkoformátové až A0'],
      ['Připojení', 'USB, Wi-Fi, síť LAN', 'tisk z mobilu a z cloudu'],
      ['Funkce', 'oboustranný tisk, kopírování, skenování', 'uživatelské účty, tisk na vyžádání']],
    o: [
      ['1981', 'Jehličkové tiskárny', 'K IBM PC se připojují jehličkové tiskárny (Epson) paralelním portem; dřív sloužily i dálnopisy.'],
      ['1984', 'Laser a inkoust pro kancelář', 'HP LaserJet a ThinkJet přinášejí laserový a inkoustový tisk k osobním počítačům.'],
      ['90. léta', 'Barevný inkoust', 'Barevné inkoustové tiskárny se stávají běžnými i v domácnostech.'],
      ['2000s', 'Multifunkce a síť', 'Tiskárny přidávají skener a kopírku, připojují se přes USB a síť.'],
      ['2010s', 'Nádržky a 3D tisk', 'Inkoustové tiskárny s doplňovacími nádržkami zlevňují tisk; 3D tiskárny pronikají do škol.'],
      ['2026', 'Tisk na vyžádání', 'Školní tiskárny tisknou až po přihlášení u zařízení; tiskne se z mobilu i cloudu.']],
    s: [
      { h: 'Barvy CMYK', zak: true, html: CMYK_SVG, ul: ['Tiskárna míchá barvy ze čtyř inkoustů nebo tonerů: C azurová (cyan), M purpurová (magenta), Y žlutá (yellow) a K černá (key).', 'Barvy na papíře se odečítají (subtraktivní míchání): každá barva pohltí část světla, které na papír dopadá. Čím víc barvy, tím tmavší výsledek.', 'Azurová + purpurová = modrá, purpurová + žlutá = červená, azurová + žlutá = zelená.', 'Všechny tři dohromady dají jen tmavě hnědou, proto má tiskárna i černou (K): je levnější a text je ostřejší.', 'Monitor míchá světlo (RGB, barvy se sčítají), tiskárna barvivo (CMYK, barvy se odečítají). Proto vytištěná fotka vypadá trochu jinak než na obrazovce.'] },
      { h: 'Jak tiskne laserová tiskárna', zak: true, html: LASER_SVG, ul: ['1. Nabití: válec citlivý na světlo (fotoválec) se celý nabije elektrickým nábojem.', '2. Osvit: laser přes otočné zrcadlo „kreslí“ na válec obraz stránky; osvícená místa ztratí náboj.', '3. Vyvolání: jemný prášek – toner – přilne jen na místa, kde má být tisk.', '4. Přenos: válec se otáčí a toner se přenese na papír.', '5. Fixace: papír projde mezi horkými válci (kolem 200 °C), toner se roztaví a zapeče do papíru – proto jsou vytištěné stránky teplé.', 'Barevná laserová tiskárna má čtyři válce a čtyři tonery CMYK.'] },
      { h: 'Jak tiskne inkoustová tiskárna', zak: true, html: INKOUST_SVG, ul: ['Tisková hlava má stovky až tisíce drobných trysek a nad nimi zásobníky inkoustu CMYK (cartridge nebo nádržky).', 'Hlava jezdí po vodicí tyči napříč papírem a trysky na správných místech vystřelují kapičky inkoustu (pikolitry).', 'Kapku vystřelí buď ohřátí inkoustu (vznikne bublina – tepelný tisk), nebo prohnutí piezoelektrického krystalu.', 'Po každém řádku válečky posunou papír o kousek dál.', 'Když se tiskárna dlouho nepoužívá, inkoust v tryskách zaschne – pomůže čištění hlavy.'] },
      { h: 'Inkoustová, nebo laserová?', zak: true, t: [['', 'Inkoustová', 'Laserová'], [['Pořízení', 'levná', 'dražší'], ['Provoz', 's cartridgemi drahý; s doplňovacími nádržkami levný (i levnější než laser), ale tiskárna je dražší', 'levný hlavně černobílý tisk'], ['Rychlost a zásobník', 'pomalejší, menší zásobník', 'rychlejší, větší zásobník papíru'], ['Kvalita', 'kvalitní fotografie', 'ostrý text, kancelářské dokumenty'], ['Nevýhody', 'inkoust v tryskách zasychá', 'musí se nejdřív zahřát']]] },
      { h: 'Druhy tiskáren', t: [['Druh', 'Princip', 'Použití'], [['Jehličková', 'jehličky tlačí přes barvicí pásku', 'historie; dnes pokladní a průpisy'], ['Termální', 'teplo zčerná termopapír', 'účtenky, štítky'], ['Inkoustová', 'kapičky inkoustu (tepelný bubble jet nebo piezoelektrický tisk)', 'domácnosti, fotografie'], ['Laserová', 'laser nabije válec, toner se zapeče do papíru', 'kanceláře, školy'], ['Velkoformátová (plotr)', 'inkoustová hlava jako u běžné inkoustové tiskárny, jen tiskne na papír široký až přes 1 m, který se odvíjí z role', 'plakáty, technické výkresy, mapy (dříve plotry, které kreslily perem)'], ['3D tiskárna', 'nanáší materiál po vrstvách', 'plast, kov, beton, biomateriály']]] }],
    rel: ['skenery', 'kabely'],
    b: [
      BX([0, 0, 0], [420, 360, 150], 'paper', [rc('top', 20, 20, 380, 40, 'dk'), rc('py', 30, 20, 360, 30, 'dk'), lab('top', 300, 280, 100, 60), ci('top', 380, 250, 8, 'lt')]),
      BX([60, 330, 60], [300, 120, 2], 'paper', [lines('top', 20, 20, 260, 80, 6, 'u', 'thin')])] },
  reproduktory: { n: 'Reproduktory', en: 'speakers', zak: true,
    k: [
      'Reproduktory převádějí elektrický signál ze zvukového výstupu počítače zpět na kmitání membrány, tedy na zvuk. Digitální zvuk nejdřív převede zvukový čip (kodek) na analogové napětí, zesilovač ho posílí a reproduktor rozkmitá vzduch.',
      'Větší soustavy přidávají basový reproduktor (subwoofer): sestava 2.1 znamená dva reproduktory a jeden subwoofer.'],
    zp: [
      ['Připojení', '3,5mm jack, USB, Bluetooth'],
      ['Sestava', 'stereo 2.0 nebo 2.1'],
      ['U počítače', 'aktivní reproduktory – s vlastním zesilovačem a napájením']],
    p: [
      ['Zvukový výstup', 'integrovaný kodek na desce, 3,5mm jack', 'externí převodník (DAC) přes USB'],
      ['Kvalita převodu', '24 bitů / 192 kHz', '32 bitů / 384 kHz'],
      ['Sestava', 'stereo 2.0 nebo 2.1', '5.1 a 7.1, prostorový zvuk'],
      ['Bezdrát', 'Bluetooth 5', 'Bluetooth LE Audio']],
    o: [
      ['1981', 'Pípák', 'IBM PC má jen malý vnitřní reproduktor, který umí pípat obdélníkovým signálem. Hudbu hraje jen jednohlasě.'],
      ['1987', 'AdLib', 'První rozšířená zvuková karta pro PC hraje hudbu syntézou FM.'],
      ['1989', 'Sound Blaster', 'Zvuková karta Sound Blaster přidává i nahrávání a přehrávání skutečného (vzorkovaného) zvuku; vzniká standard pro hry.'],
      ['90. léta', 'Multimédia', 'Zvuková karta, CD-ROM a malé aktivní reproduktory tvoří „multimediální počítač“.'],
      ['1997', 'Zvuk na desce', 'Specifikace AC’97 umožní dát zvukový kodek přímo na základní desku; samostatné karty ustupují.'],
      ['2004', 'HD Audio', 'Intel High Definition Audio přináší vícekanálový zvuk ve vyšší kvalitě; dodnes je základem zvuku na deskách.'],
      ['2010s', 'Sluchátka a USB', 'Sluchátka a USB headsety s vlastním převodníkem jsou častější než reproduktory; Bluetooth ruší kabel.'],
      ['2026', 'Kvalitní zvuk všude', 'Integrované kodeky mají odstup signálu od šumu přes 110 dB, běžný je prostorový zvuk pro hry a Bluetooth LE Audio.']],
    s: [
      { h: 'Aktivní a pasivní reproduktory', zak: true, ul: [
        ['Reproduktor potřebuje zesilovač.', 'Signál ze zvukového výstupu počítače je slabý – stačí na sluchátka, ale ne na rozhýbání membrány většího reproduktoru. Zesilovač signál zesílí a dodá potřebný výkon.'],
        ['Pasivní reproduktor', 'je jen ozvučnice s reproduktorem, bez elektroniky a bez napájení. Potřebuje samostatný zesilovač (například receiver), ke kterému se připojí reproduktorovými kabely. Tak se zapojují domácí kina a hi-fi sestavy.'],
        ['Aktivní reproduktor', 'má zesilovač zabudovaný uvnitř a vlastní napájení ze zásuvky, z USB nebo z baterie. Stačí ho připojit přímo k počítači, telefonu nebo televizi.'],
        ['Proč jsou u počítače většinou aktivní:', 'počítač zesilovač pro reproduktory nemá, jeho zvukový výstup je určený pro sluchátka a pro „linkovou“ úroveň signálu. Aktivní reproduktory jsou levné, malé, nepotřebují další krabici ani kabely a zesilovač je přesně sladěný s reproduktory. Bluetooth a USB reproduktory jsou aktivní vždy, protože v sobě mají i přijímač nebo převodník zvuku.'],
        ['Jak je poznáte:', 'aktivní reproduktor má napájecí kabel nebo baterii a obvykle knoflík hlasitosti; pasivní má jen svorky pro reproduktorový kabel.']] },
      { h: 'Srovnání', zak: true, t: [['Vlastnost', 'Aktivní', 'Pasivní'], [
        ['Zesilovač', 'uvnitř reproduktoru', 'samostatný přístroj'],
        ['Napájení', 'ano (zásuvka, USB, baterie)', 'ne'],
        ['Připojení', 'přímo k počítači, telefonu, TV (jack, USB, Bluetooth, optický kabel)', 'reproduktorovými kabely k zesilovači'],
        ['Typické použití', 'počítač, přenosné reproduktory, soundbary, studiové monitory', 'domácí kino, hi-fi, ozvučení sálů'],
        ['Výhoda', 'jednoduché zapojení, vše sladěné', 'reproduktory i zesilovač lze vyměnit a kombinovat']]] }],
    rel: ['skrin', 'kabely'],
    b: [
      BX([-200, 150, 0], [110, 110, 200], 'dark', [ci('py', 55, 75, 38, 'lt'), ci('py', 55, 75, 12, 'dk'), ci('py', 55, 158, 16, 'lt'), ci('py', 55, 75, 28, 'thin'), ci('py', 55, 75, 20, 'thin'), ci('py', 55, 158, 10, 'thin'), ci('py', 90, 15, 2.5, 'lt')], [-160, 0, 110]),
      BX([690, 150, 0], [110, 110, 200], 'dark', [ci('py', 55, 75, 38, 'lt'), ci('py', 55, 75, 12, 'dk'), ci('py', 55, 158, 16, 'lt'), ci('py', 55, 75, 28, 'thin'), ci('py', 55, 75, 20, 'thin'), ci('py', 55, 158, 10, 'thin')], [170, 0, 110])] },
  ergonomie: { n: 'Ergonomie pracoviště', en: 'workstation ergonomics', zak: true,
    k: [
      'Ergonomie se zabývá tím, jak uspořádat pracoviště, aby práce u počítače nepoškozovala zdraví: záda, krk, zápěstí ani oči. Při dlouhé práci se drobné chyby v sezení sčítají.',
      'Platí jednoduché zásady: horní okraj monitoru ve výšce očí nebo mírně pod nimi, monitor ve vzdálenosti natažené paže, lokty v pravém úhlu, zápěstí rovně, chodidla celou plochou na zemi a záda opřená. Světlo by nemělo dopadat na obrazovku ani svítit do očí, okno má být ideálně z boku.'],
    zp: [
      ['Vzdálenost od monitoru', '50–70 cm'],
      ['Horní okraj monitoru', 've výšce očí'],
      ['Přestávky', 'krátká pauza každou hodinu']],
    p: [
      ['Vzdálenost očí od monitoru', '50–70 cm', '—'],
      ['Horní okraj monitoru', 've výšce očí nebo mírně níž', '—'],
      ['Úhel v loktech a kolenou', 'asi 90°', '—'],
      ['Přestávky', 'krátká pauza každou hodinu', 'pravidlo 20-20-20: každých 20 min pohled na 20 s do dálky (asi 6 m)'],
      ['Osvětlení', '300–500 luxů, bez odlesků', '—']],
    o: [
      ['1981', 'Blikající obrazovky', 'Monitory CRT blikají na 50–60 Hz a odrážejí světlo; ergonomie se teprve začíná řešit.'],
      ['1990', 'Pravidla pro práci s obrazovkou', 'Evropská směrnice stanoví minimální požadavky na pracoviště se zobrazovacími jednotkami; přejímají ji i české předpisy.'],
      ['2000s', 'Ploché monitory', 'LCD neblikají jako CRT a jdou snadno nastavit do správné výšky.'],
      ['2010s', 'Stojací stoly a noční režim', 'Výškově nastavitelné stoly a noční režim obrazovek s méně modrým světlem.'],
      ['2020', 'Práce z domova', 'Pandemie přesune práci a výuku domů – často k nevhodným pracovním místům.'],
      ['2026', 'Chytrá upozornění', 'Operační systémy a hodinky připomínají přestávky a pohyb.']],
    rel: ['monitor', 'klavesnice', 'mys'],
    b: [
      BX([0, 0, 0], [500, 260, 20], 'wood'),
      BX([120, 40, 20], [260, 20, 160], 'dark', [rc('py', 8, 8, 244, 144, 'screen')]),
      BX([140, 140, 20], [220, 70, 8], 'paper', [grid('top', 8, 6, 204, 58, 12, 4, 'lt')]),
      BX([150, 320, -260], [200, 180, 30], 'dark'),
      BX([150, 480, -230], [200, 30, 220], 'dark')] },
  skrin: { n: 'Počítačová skříň', en: 'PC case', zak: true,
    k: [
      'Počítačová skříň drží všechny díly pohromadě, chrání je, stíní elektromagnetické rušení a usměrňuje proudění vzduchu. Formát skříně (ATX, micro-ATX, Mini-ITX) určuje, jak velkou základní desku, grafickou kartu a chladič do ní lze vložit.',
      'Skříně se dělí podle polohy na ležící (desktop) a stojící (tower, věž) – dnes je to většinou jedno – a podle velikosti na velké (big tower), střední (midi tower), malé SFF (small form factor) a velmi malé USFF. Díly pro SFF a USFF bývají speciální a těžko se shánějí; z běžných dílů se staví hlavně do větších skříní.',
      'Zvláštní kategorií jsou barebone počítače: částečně sestavená sada (skříň, deska, zdroj), kterou si uživatel doplní o procesor, paměť a disk. Známým příkladem jsou malé počítače NUC (Next Unit of Computing). Často jsou chlazené pasivně, bez ventilátoru, a slouží jako mediální centrum nebo malý domácí server.'],
    zp: [
      ['Formát', 'midi tower pro desky ATX'],
      ['Materiál', 'ocel, bočnice ze skla']],
    p: [
      ['Formát', 'midi tower pro ATX', 'full tower (E-ATX), malé Mini-ITX'],
      ['Materiál', 'ocel, bočnice z tvrzeného skla', 'hliník, dvoukomorové „akvárium“'],
      ['Délka grafické karty', 'do 350–400 mm', 'přes 450 mm'],
      ['Chlazení', '3–6 ventilátorů 120/140 mm', 'radiátory až 420 mm'],
      ['Novinky', 'USB-C na předním panelu', 'konektory desky na zadní straně (skryté kabely)'],
      ['Velikostní kategorie', 'midi tower', 'big tower; malé SFF a USFF'],
      ['Odhlučnění', 'protihlukové rohože, tiché ventilátory', 'pasivně chlazené mini počítače']],
    o: [
      ['1981', 'Plechová krabice', 'IBM PC je vodorovná ocelová skříň, na které stojí monitor. Uvnitř je 5 slotů, zdroj a místo pro dvě disketové mechaniky.'],
      ['1984', 'Formát AT', 'Skříň a deska IBM PC/AT definují formát, který kopírují výrobci klonů. Brzy přichází menší Baby AT.'],
      ['koncem 80. let', 'Věž', 'Skříně se staví nastojato (tower) – víc místa pro disky a mechaniky.'],
      ['1995', 'ATX', 'Formát ATX přináší jednotnou zadní záslepku s porty desky, lepší proudění vzduchu a zdroj zapínaný deskou.'],
      ['2000s', 'Ventilátory a okna', 'S rostoucím výkonem přibývají ventilátory; nadšenci vyřezávají do bočnic okna.'],
      ['2010s', 'Moderní uspořádání', 'Zdroj se stěhuje dolů, kabely se schovávají za desku, mizí pozice pro 5,25″ mechaniky. Od roku 2017 se rozšiřují skleněné bočnice.'],
      ['2020s', 'Akvária a skryté kabely', 'Dvoukomorové skříně se sklem ze dvou stran; desky s konektory na zadní straně schovávají kabely úplně.'],
      ['2026', 'Prostor pro velké karty', 'Skříně počítají s grafickými kartami dlouhými přes 35 cm a s radiátory vodního chlazení; formát ATX platí už 30 let.']],
    s: [
      { h: 'Smí do skříně i amatér?', zak: true, ul: [
        ['Ano – výměna dílů je běžná uživatelská práce.', 'Přidat paměť, vyměnit disk nebo grafickou kartu, vyčistit prach nebo vyměnit ventilátor zvládne i laik. Uvnitř skříně (mimo zdroj) je jen bezpečné malé napětí 12 V a méně.'],
        ['Zdroj nikdy neotvírej.', 'Uvnitř je 230 V a kondenzátory, které drží nebezpečný náboj i dlouho po vytažení ze zásuvky. Vadný zdroj se vyměňuje celý. Opravy síťových částí patří odborníkovi s elektrotechnickou kvalifikací.'],
        ['Před otevřením:', 'vypni počítač, přepni vypínač zdroje na 0, vytáhni kabel ze zásuvky a stiskni tlačítko zapnutí, aby se vybila zbytková energie.'],
        ['Statická elektřina:', 'výboj z ruky, který ani necítíš, může zničit čip. Dotkni se kovové části skříně, nepracuj na koberci a díly drž za okraje, ne za kontakty. Nejlepší je antistatický náramek připnutý ke skříni.'],
        ['Záruka:', 'otevřením skříně se záruka obvykle neztrácí, pokud nic nepoškodíš. Některé značkové počítače a notebooky ale mají plombu nebo podmínky výrobce – zkontroluj je předem.'],
        ['Cizí počítač:', 'školní nebo firemní počítač otvírej jen se svolením správce – patří organizaci a může být součástí sítě nebo pod servisní smlouvou.'],
        ['Kdy raději k odborníkovi:', 'když počítač čpí spáleninou, jiskří, byl politý nebo spadl, a u notebooků s napuchlou baterií.']] }],
    omyl: ['Na skříni nezáleží, je to jen obal.', 'Ve skříni se špatným prouděním vzduchu se součástky přehřívají. Procesor a grafická karta pak samy sníží frekvenci a počítač je pomalejší.'],
    rel: ['monitor', 'klavesnice', 'mys', 'reproduktory', 'ups', 'kabely', 'zakladni-deska', 'zdroj', 'hdd', 'ventilatory'] },
  tranzistor: { n: 'Tranzistor', en: 'transistor',
    syn: ['MOSFET', 'GAA', 'FinFET'],
    k: [
      'Tranzistor je elektricky ovládaný spínač – základní stavební kámen všech čipů. V procesorech se používají tranzistory MOSFET: napětí na hradle (gate) otevře nebo zavře vodivý kanál mezi oblastmi source a drain. Zapnuto znamená 1, vypnuto 0. Z několika tranzistorů vznikne logické hradlo, z hradel sčítačky, registry a celé procesory.',
      'Nejnovější tranzistory GAA (gate-all-around) mají kanál z několika tenkých křemíkových pásků, které hradlo obepíná ze všech stran, takže je ovládá lépe a tranzistor méně propouští, když je vypnutý.'],
    p: [
      ['Typ', 'FinFET', 'GAA (nanopásky)'],
      ['Počet v procesoru', 'jednotky až desítky miliard', 'přes 90 miliard (grafické čipy)'],
      ['Napětí', '0,7–1,4 V', '—'],
      ['Rozteč hradel', 'kolem 45–50 nm', '—']],
    o: [
      ['1947', 'První tranzistor', 'Bardeen, Brattain a Shockley v Bellových laboratořích sestrojí hrotový tranzistor.'],
      ['1959–1960', 'MOSFET a integrovaný obvod', 'Vznikne tranzistor MOSFET a první integrované obvody.'],
      ['1971', '4004', 'První mikroprocesor má 2 300 tranzistorů.'],
      ['1981', '29 000', 'Procesor 8088 v IBM PC.'],
      ['2007', 'Kovové hradlo', 'Hradla z kovu a izolant s vysokou permitivitou (45 nm).'],
      ['2012', 'FinFET', 'Prostorový tranzistor s kanálem ve tvaru ploutve (Intel, 22 nm).'],
      ['2022–2026', 'GAA', 'Tranzistory s hradlem kolem dokola (Samsung 2022, Intel a TSMC 2025–2026).']],
    omyl: ['Tranzistor v procesoru „3 nm“ měří 3 nanometry.', 'Číslo je jen obchodní název generace výroby; skutečné rozměry jsou desítky nanometrů.'],
    rel: ['alu', 'registry'] },
  source: { n: 'Source (S)', en: 'source',
    k: [
      'Source (S) je oblast tranzistoru, ze které přicházejí nosiče náboje (u tranzistoru NMOS elektrony) do kanálu. Je to silně dopovaný křemík; u tranzistorů PMOS se používá křemík s germaniem, který kanál mechanicky napíná a zrychluje pohyb nosičů.'],
    p: [
      ['Materiál', 'dopovaný křemík, SiGe (PMOS)', '—']],
    o: [
      ['1960', 'MOSFET', 'Source a drain jsou dopované oblasti od počátku.'],
      ['2003', 'Napnutý křemík', 'Intel (90 nm) napíná kanál pomocí SiGe v oblasti source a drain.'],
      ['2025', 'Napájení zezadu', 'Nejnovější výroba vede napájení ke tranzistorům ze spodní strany čipu.']],
    rel: ['kanal', 'drain'] },
  drain: { n: 'Drain (D)', en: 'drain',
    k: [
      'Drain (D) je oblast tranzistoru, do které nosiče náboje z kanálu odtékají. Konstrukčně je podobná oblasti source; rozdíl je dán zapojením. Na oblasti source a drain se napojují kontakty a kovové spoje čipu.'],
    p: [
      ['Materiál', 'dopovaný křemík', '—']],
    o: [
      ['1960', 'MOSFET', 'Základní stavba tranzistoru.']],
    rel: ['kanal', 'source'] },
  gate: { n: 'Hradlo (gate)', en: 'gate',
    k: [
      'Hradlo (gate) ovládá tranzistor: napětí na hradle vytvoří v kanálu pod ním vodivou cestu (tranzistor sepne) nebo ji zruší. Hradlo je od kanálu oddělené tenkým izolantem, takže jím (téměř) neteče proud – tranzistor se řídí napětím. Dnes je hradlo z kovů, dříve z polykrystalického křemíku.'],
    p: [
      ['Materiál', 'kovy (např. sloučeniny titanu a wolframu)', '—'],
      ['Délka hradla', 'kolem 10–20 nm', '—']],
    o: [
      ['1960s', 'Kovové hradlo', 'První MOSFET mají hliníkové hradlo.'],
      ['1970s–2000s', 'Polykrystalický křemík', 'Hradla z křemíku.'],
      ['2007', 'Návrat kovu', 'Kovové hradlo s izolantem high-k snižuje únik proudu.'],
      ['2022–2026', 'Hradlo kolem dokola', 'Hradlo GAA obepíná kanál ze všech stran.']],
    rel: ['dielektrikum', 'kanal'] },
  kanal: { n: 'Kanál', en: 'channel',
    k: [
      'Kanál je oblast křemíku mezi source a drain, kterou teče proud, když je tranzistor sepnutý. Historicky byl plochý (planární), od roku 2011 má tvar svislé ploutve (FinFET) a u tranzistorů GAA ho tvoří tři až čtyři vodorovné pásky na sobě, každý tlustý jen několik nanometrů.'],
    p: [
      ['Tvar', 'ploutev (FinFET)', '3–4 nanopásky (GAA)'],
      ['Tloušťka pásku', '—', 'kolem 5 nm']],
    o: [
      ['1960–2012', 'Planární', 'Plochý kanál pod hradlem.'],
      ['2012', 'FinFET', 'Kanál jako svislá ploutev.'],
      ['2022–2026', 'Nanopásky', 'Kanál z pásků obklopených hradlem.'],
      ['2030s', 'CFET', 'Ve vývoji: tranzistory NMOS a PMOS naskládané nad sebou.']],
    rel: ['gate', 'source', 'drain'] },
  dielektrikum: { n: 'Izolant hradla', en: 'gate dielectric',
    k: [
      'Izolant hradla odděluje hradlo od kanálu. Musí být co nejtenčí, aby hradlo kanál dobře ovládalo, ale při tloušťce jen několika atomů jím začnou elektrony tunelovat a tranzistor ztrácí energii. Proto se oxid křemičitý v roce 2007 nahradil oxidem hafnia s vyšší permitivitou (high-k), který stejně dobře funguje i v silnější vrstvě.'],
    p: [
      ['Materiál', 'oxid hafnia (high-k)', '—'],
      ['Tloušťka', 'kolem 1–2 nm', '—']],
    o: [
      ['1960', 'Oxid křemičitý', 'Izolantem je přírodní oxid křemíku.'],
      ['2000s', 'Hranice tunelování', 'Oxid má tloušťku jen několik atomů a únik proudu roste.'],
      ['2007', 'High-k', 'Intel (45 nm) přechází na oxid hafnia.']],
    rel: ['gate', 'kanal'] },
  server: { n: 'Serverový hardware', en: 'server hardware',
    syn: ['Xeon', 'EPYC', 'rack', 'cloud', 'virtualizace'],
    k: [
      'Servery musí běžet nepřetržitě – 24 hodin denně, 7 dní v týdnu. Proto mají zdvojené klíčové díly (dva zdroje, disky v RAID), paměti ECC, disky a ventilátory vyměnitelné za chodu (hot-swap) a vzdálenou správu: malý pomocný počítač na desce (IPMI, iDRAC, iLO), přes který jde server restartovat nebo přeinstalovat i na dálku.',
      'V datových centrech mají servery tvar plochých „zásuvek“ (rack), které se montují nad sebe do kovových skříní. Výkonný server se pomocí virtualizace dělí na mnoho virtuálních serverů; jejich výkon lze podle potřeby zvětšovat bez sahání do hardwaru – na tom stojí cloudové služby. Disky mohou být i v samostatném úložišti připojeném rychlou sítí (např. protokolem iSCSI).'],
    p: [
      ['Procesory', 'Intel Xeon, AMD EPYC', 'až 256 jader v jednom procesoru (AMD EPYC Zen 6)'],
      ['Paměť', 'stovky GB ECC', 'terabajty'],
      ['Formát', 'rack 1U–2U (4,45–8,9 cm vysoký)', '—'],
      ['Zdroje', '2 zdroje (redundance)', '—']],
    o: [
      ['1981', 'Sálové počítače', 'Velké firmy používají sálové počítače a minipočítače; PC je osobní stroj.'],
      ['90. léta', 'PC servery', 'Servery postavené na procesorech x86 a operačních systémech Windows NT, Linux a NetWare se šíří do firem a škol.'],
      ['2000s', 'Racky a virtualizace', 'Servery se zmenšují do formátu rack; virtualizace umožní provozovat na jednom fyzickém serveru mnoho systémů.'],
      ['2010s', 'Cloud', 'Výkon se pronajímá v cloudu; aplikace běží v kontejnerech řízených systémy jako Kubernetes.'],
      ['2026', 'Servery pro AI', 'Datová centra se plní servery s grafickými akcelerátory pro umělou inteligenci; jejich poptávka zdražuje paměti i pro běžné počítače.']],
    rel: ['raid', 'ram', 'procesor'],
    b: [
      BX([0, 0, 0], [440, 600, 44], 'metal', [rc('py', 10, 8, 420, 28, 'dk'), rc('py', 16, 11, 46, 22, 'lt'), rc('py', 68, 11, 46, 22, 'lt'), rc('py', 120, 11, 46, 22, 'lt'), rc('py', 172, 11, 46, 22, 'lt'), rc('py', 224, 11, 46, 22, 'lt'), rc('py', 276, 11, 46, 22, 'lt'), rc('py', 328, 11, 46, 22, 'lt'), rc('py', 380, 11, 46, 22, 'lt'), ci('py', 430, 30, 3, 'gold')]),
      BX([0, 0, 52], [440, 600, 44], 'metal', [rc('py', 10, 8, 420, 28, 'dk'), rc('py', 16, 11, 46, 22, 'lt'), rc('py', 68, 11, 46, 22, 'lt'), rc('py', 120, 11, 46, 22, 'lt'), rc('py', 172, 11, 46, 22, 'lt'), rc('py', 224, 11, 46, 22, 'lt'), rc('py', 276, 11, 46, 22, 'lt'), rc('py', 328, 11, 46, 22, 'lt'), rc('py', 380, 11, 46, 22, 'lt')])] }
};

/* ================= SYSTEMATIKA ================= */
const KATEGORIE = [
  { id: 'system', n: 'Počítač jako systém', popis: 'Typy počítačů, jejich vnitřní uspořádání a sběrnice, po kterých tečou data.', ikona: 'schema',
    sub: [['Počítač jako celek', ['typy', 'schema']], ['Sběrnice a propojení', ['pcie', 'propojeni']]] },
  { id: 'pojmy', n: 'Pojmy a jednotky', popis: 'Jednotky a pojmy, ve kterých se udávají parametry: bit a bajt, frekvence, rychlost přenosu, rozlišení, příkon, latence.', ikona: 'bit-bajt',
    sub: [['Jednotky', ['bit-bajt', 'frekvence', 'propustnost', 'rozliseni', 'prikon']], ['Pro pokročilé', ['latence', 'vyrobni-proces']]] },
  { id: 'vypocet', n: 'Procesor a výpočetní jednotky', popis: 'Procesor, jeho čip, jádra a funkční bloky, pouzdro a grafický procesor.', ikona: 'procesor',
    sub: [['Procesor', ['procesor', 'cip', 'jadro', 'igpu', 'radic-pameti', 'io-cast']], ['Uvnitř jádra', ['alu', 'fpu', 'dekoder', 'prediktor', 'registry']], ['Pouzdro procesoru', ['ihs', 'tim', 'substrat', 'kontakty', 'smd']], ['Grafický procesor', ['gpu', 'gpu-cip']]] },
  { id: 'pameti', n: 'Paměti', popis: 'Operační paměť a její moduly, čipy a buňky DRAM, vyrovnávací paměti a grafická paměť.', ikona: 'ram',
    sub: [['Operační paměť', ['ram', 'dimm', 'dram-cip', 'spd', 'pmic', 'ram-pcb', 'ram-kontakty', 'ram-chladic']], ['Uvnitř čipu DRAM', ['banky', 'zesilovace', 'dekodery', 'bunka-dram', 'bd-tranzistor', 'bd-kondenzator', 'bitova', 'slovni']], ['Vyrovnávací a grafické paměti', ['l1', 'l2', 'l3', 'vram']]] },
  { id: 'uloziste', n: 'Úložiště dat', popis: 'Pevné disky, SSD a flash paměti, optické disky a disková pole.', ikona: 'hdd',
    sub: [['Pevný disk', ['hdd', 'plotny', 'hlava', 'ramenko', 'vreteno', 'hdd-elektronika', 'hdd-pouzdro']], ['SSD a flash', ['ssd-m2', 'radic', 'nand', 'dram-cache', 'm2-konektor', 'ssd-pcb', 'vrstvy', 'bloky', 'bunka-nand', 'bn-hradlo', 'bn-past', 'bn-tunel', 'bn-kanal']], ['Další úložiště', ['opticke', 'raid']]] },
  { id: 'deska', n: 'Základní deska a firmware', popis: 'Základní deska, její patice, sloty a konektory, firmware a rozšiřující karty.', ikona: 'zakladni-deska',
    sub: [['Základní deska', ['zakladni-deska', 'socket', 'chipset', 'm2', 'sata', 'headery', 'io', 'cmos']], ['Firmware', ['uefi']], ['Rozšiřující karty', ['karty']]] },
  { id: 'napajeni', n: 'Napájení a chlazení', popis: 'Zdroj a jeho obvody, rozvod napájení k součástkám, záložní zdroj a chlazení.', ikona: 'zdroj',
    sub: [['Zdroj', ['zdroj', 'filtr', 'usmernovac', 'pfc', 'spinac', 'transformator', 'kondenzatory', 'ventilator-zdroje']], ['Rozvod napájení', ['atx24', 'eps', 'vrm', 'gpu-napajeni', 'gpu-vrm', 'ups']], ['Chlazení', ['chladic', 'ventilatory', 'gpu-chladic']]] },
  { id: 'rozhrani', n: 'Rozhraní a konektory', popis: 'Vnější porty počítače, kabely a konektory – včetně všech podob USB-C.', ikona: '@usb-c',
    sub: [['Data a periferie', ['usb-c', 'usb-a', 'usb-b', 'usb-mikro', 'kabely']], ['Obraz', ['hdmi', 'displayport', 'dvi', 'vga', 'vystupy']], ['Síť a bezdrát', ['rj45', 'antena']], ['Zvuk', ['audio-jack', 'spdif']], ['Napájení', ['napajeni']], ['Uvnitř počítače', ['pcie-konektor']], ['Historické porty', ['ps2', 'seriovy', 'paralelni', 'firewire', 'esata']]] },
  { id: 'periferie', n: 'Periferie a pracoviště', popis: 'Vstupní a výstupní zařízení a uspořádání pracoviště.', ikona: 'monitor',
    sub: [['Vstupní zařízení', ['klavesnice', 'mys', 'skenery', 'webkamera']], ['Výstupní zařízení', ['monitor', 'projektor', 'interaktivni-panel', 'tiskarny', 'reproduktory', 'vr-bryle']], ['Výroba a digitalizace předmětů', ['3d-tiskarna', 'laser-gravirka', 'rezaci-plotr', '3d-skener']], ['Pracoviště', ['ergonomie']]] },
  { id: 'konstrukce', n: 'Konstrukce a formáty', popis: 'Počítačové skříně, jejich části a formáty.', ikona: 'skrin',
    sub: [['Skříň', ['skrin']]] },
  { id: 'polovodice', n: 'Polovodiče a mikrosvět', popis: 'Tranzistor a jeho části – základní stavební kámen všech čipů.', ikona: 'tranzistor', plus: true,
    sub: [['Tranzistor', ['tranzistor', 'source', 'drain', 'gate', 'kanal', 'dielektrikum']]] },
  { id: 'servery', n: 'Servery a datová centra', popis: 'Hardware pro nepřetržitý provoz, virtualizaci a cloud.', ikona: 'server',
    sub: [['Servery', ['server']]] }
];

/* ================= PROHLÍDKY =================
   Krokovaný výklad po výkresech. zak: true = základní učivo. Krok: scéna, zvýrazněné díly, rozložení (0–1), text. */
const TOURS = [
  { id: 'zapnuti', n: 'Co se děje po zapnutí počítače', zak: true, steps: [
    { s: 'pracoviste', hi: ['skrin'], t: 0, h: 'Stisk tlačítka', p: 'Tlačítko na skříni nezapíná proud přímo. Pošle jen signál základní desce, která pak „probudí“ zdroj.' },
    { s: 'skrin', hi: ['zdroj', 'zakladni-deska'], t: 0, h: 'Zdroj dodá napětí', p: 'Zdroj přemění 230 V ze zásuvky na nízká napětí (12, 5 a 3,3 V) a pošle je do desky, procesoru a grafické karty.' },
    { s: 'deska', hi: ['uefi', 'socket'], t: .3, h: 'Spustí se firmware', p: 'Procesor začne vykonávat program z čipu firmwaru (UEFI). Ten otestuje a nastaví hardware: paměti, disky, grafiku.' },
    { s: 'skrin', hi: ['ram', 'procesor'], t: .4, h: 'Kontrola paměti', p: 'Firmware najde operační paměť a ověří ji. Bez funkční RAM počítač dál nepokračuje a jen pípá nebo bliká kontrolkou.' },
    { s: 'skrin', hi: ['ssd-m2', 'ram'], t: .4, h: 'Načtení systému', p: 'Firmware najde na SSD zavaděč operačního systému. Systém se postupně načítá z disku do operační paměti.' },
    { s: 'skrin', hi: ['gpu'], t: .4, h: 'Obraz', p: 'Grafická karta (nebo grafické jádro procesoru) vykreslí přihlašovací obrazovku a pošle ji kabelem do monitoru.' },
    { s: 'pracoviste', hi: ['monitor', 'klavesnice', 'mys'], t: 0, h: 'Počítač je připraven', p: 'Systém běží z operační paměti, klávesnice a myš posílají vstupy, monitor zobrazuje výstup. Celé spuštění trvá řádově sekundy.' }] },
  { id: 'data', n: 'Cesta dat při spuštění programu', zak: true, steps: [
    { s: 'skrin', hi: ['ssd-m2'], t: .4, h: 'Program leží na disku', p: 'Soubory programu jsou uložené na SSD. Disk je uchová i bez napájení, ale procesor z něj přímo nepracuje – je na to příliš pomalý.' },
    { s: 'skrin', hi: ['ram', 'ssd-m2'], t: .4, h: 'Načtení do paměti', p: 'Systém zkopíruje program z disku do operační paměti. RAM je mnohem rychlejší, ale po vypnutí se smaže.' },
    { s: 'skrin', hi: ['procesor', 'ram'], t: .4, h: 'Procesor vykonává instrukce', p: 'Procesor si z paměti bere instrukce a data, počítá a výsledky ukládá zpět. Nejčastěji používaná data drží ve své rychlé vyrovnávací paměti (cache).' },
    { s: 'skrin', hi: ['gpu', 'procesor'], t: .4, h: 'Obraz počítá grafika', p: 'Co se má zobrazit, předá procesor grafické kartě. Ta spočítá barvu každého bodu obrazovky, i stokrát za sekundu.' },
    { s: 'pracoviste', hi: ['monitor'], t: 0, h: 'Výsledek na monitoru', p: 'Hotový obraz putuje kabelem HDMI nebo DisplayPort do monitoru. Když program uložíš, data jdou opačnou cestou: z paměti zpět na disk.' }] },
  { id: 'teplo', n: 'Odkud se bere teplo a kam odchází', zak: true, steps: [
    { s: 'skrin', hi: ['procesor', 'gpu'], t: .3, h: 'Zdroje tepla', p: 'Skoro všechna elektrická energie se v počítači změní v teplo. Nejvíc hřejí procesor a grafická karta – dohromady i stovky wattů.' },
    { s: 'skrin', hi: ['chladic', 'procesor'], t: .3, h: 'Chladič procesoru', p: 'Teplo z procesoru převezme kovový chladič s tepelnými trubicemi a ventilátor ho rozfouká mezi žebry.' },
    { s: 'skrin', hi: ['ventilatory'], t: .3, h: 'Proudění ve skříni', p: 'Přední ventilátory nasávají studený vzduch, zadní a horní vyfukují teplý ven. Prach v nasávání zhoršuje chlazení.' },
    { s: 'zdroj', hi: ['ventilator-zdroje'], t: 0, h: 'Vlastní chlazení zdroje', p: 'I zdroj má ztráty a vlastní ventilátor. Kvalitní zdroj s účinností kolem 90 % hřeje méně a bývá tišší.' }] },
  { id: 'mikro', n: 'Od procesoru až k tranzistoru', zak: false, steps: [
    { s: 'procesor', hi: ['ihs', 'cip'], t: .6, h: 'Pod víčkem', p: 'Kovové víčko chrání křemíkový čip a rozvádí z něj teplo. Pod ním je čip (nebo několik čipletů) na substrátu.' },
    { s: 'cip', hi: ['jadra', 'l3'], t: .3, h: 'Čip shora', p: 'Na čipu zabírají nejvíc plochy jádra a sdílená cache L3. Mezi nimi vede vnitřní propojení.' },
    { s: 'jadro', hi: ['alu', 'fpu', 'dekoder'], t: .3, h: 'Uvnitř jádra', p: 'Dekodér rozloží instrukce na kroky, výpočetní jednotky (ALU a vektorová jednotka) je provedou, registry a cache drží data.' },
    { s: 'tranzistor', hi: ['gate', 'kanal'], t: .6, h: 'Tranzistor', p: 'Vše je postavené z miliard tranzistorů. Napětí na hradle otevře nebo zavře kanál mezi oblastmi source a drain – vypínač pro jedničky a nuly.' }] }
];

/* ================= SESTAV SI POČÍTAČ =================
   Obecné typy dílů (bez konkrétních modelů), stav 2026. Kontroly: zak = základní učivo. */
const BUILD_OPT = {
  cpu: { n: 'Procesor', heslo: 'procesor', o: [
    { id: 'a6', n: 'AMD, 6 jader, s grafikou', socket: 'AM5', w: 65, igpu: true, ddr: 'DDR5' },
    { id: 'a8', n: 'AMD, 8 jader, s velkou cache (pro hry)', socket: 'AM5', w: 120, igpu: true, ddr: 'DDR5' },
    { id: 'a16', n: 'AMD, 16 jader', socket: 'AM5', w: 170, igpu: true, ddr: 'DDR5' },
    { id: 'i14', n: 'Intel, 14 jader, s grafikou', socket: 'LGA 1851', w: 125, igpu: true, ddr: 'DDR5' },
    { id: 'i24f', n: 'Intel, 24 jader, bez grafiky (verze F)', socket: 'LGA 1851', w: 250, igpu: false, ddr: 'DDR5' },
    { id: 'a4', n: 'Starší AMD, 8 jader (patice AM4)', socket: 'AM4', w: 105, igpu: false, ddr: 'DDR4' }] },
  mb: { n: 'Základní deska', heslo: 'zakladni-deska', o: [
    { id: 'am5atx', n: 'AM5, ATX, 4 sloty DDR5', socket: 'AM5', ff: 'ATX', ddr: 'DDR5', slots: 4 },
    { id: 'am5m', n: 'AM5, micro-ATX, 2 sloty DDR5', socket: 'AM5', ff: 'mATX', ddr: 'DDR5', slots: 2 },
    { id: 'am5itx', n: 'AM5, mini-ITX, 2 sloty DDR5', socket: 'AM5', ff: 'ITX', ddr: 'DDR5', slots: 2 },
    { id: 'lgaatx', n: 'LGA 1851, ATX, 4 sloty DDR5', socket: 'LGA 1851', ff: 'ATX', ddr: 'DDR5', slots: 4 },
    { id: 'am4atx', n: 'AM4, ATX, 4 sloty DDR4', socket: 'AM4', ff: 'ATX', ddr: 'DDR4', slots: 4 }] },
  ram: { n: 'Operační paměť', heslo: 'ram', o: [
    { id: '2x8', n: '2 × 8 GB DDR5', ddr: 'DDR5', gb: 16, mods: 2 },
    { id: '2x16', n: '2 × 16 GB DDR5', ddr: 'DDR5', gb: 32, mods: 2 },
    { id: '4x16', n: '4 × 16 GB DDR5', ddr: 'DDR5', gb: 64, mods: 4 },
    { id: '1x8', n: '1 × 8 GB DDR5', ddr: 'DDR5', gb: 8, mods: 1 },
    { id: 'd4', n: '2 × 16 GB DDR4', ddr: 'DDR4', gb: 32, mods: 2 }] },
  gpu: { n: 'Grafická karta', heslo: 'gpu', o: [
    { id: 'none', n: 'žádná (stačí grafika procesoru)', w: 0, len: 0 },
    { id: 'mid', n: 'střední třída, 8 GB, 160 W, délka 240 mm', w: 160, len: 240 },
    { id: 'high', n: 'vyšší třída, 16 GB, 300 W, délka 320 mm', w: 300, len: 320 },
    { id: 'top', n: 'nejvýkonnější, 32 GB, 575 W, délka 360 mm', w: 575, len: 360 }] },
  disk: { n: 'Úložiště', heslo: 'ssd-m2', o: [
    { id: 'ssd1', n: 'SSD M.2 NVMe 1 TB', ssd: true },
    { id: 'ssd2', n: 'SSD M.2 NVMe 2 TB', ssd: true },
    { id: 'hdd', n: 'jen pevný disk HDD 4 TB', ssd: false }] },
  psu: { n: 'Zdroj', heslo: 'zdroj', o: [
    { id: '450', n: '450 W', w: 450 }, { id: '650', n: '650 W', w: 650 }, { id: '850', n: '850 W', w: 850 }, { id: '1000', n: '1 000 W', w: 1000 }] },
  cool: { n: 'Chladič procesoru', heslo: 'chladic', o: [
    { id: 'box', n: 'malý chladič z balení (do 65 W)', w: 65, h: 60 },
    { id: 'tower', n: 'věžový vzduchový (do 200 W)', w: 200, h: 158 },
    { id: 'aio', n: 'kapalinový AIO 360 mm (do 280 W)', w: 280, h: 0 }] },
  case: { n: 'Skříň', heslo: 'skrin', o: [
    { id: 'midi', n: 'midi tower pro ATX (karta do 380 mm, chladič do 165 mm, radiátor 360 mm)', ff: ['ATX', 'mATX', 'ITX'], gpu: 380, cool: 165, aio: true },
    { id: 'mini', n: 'malá skříň pro micro-ATX (karta do 300 mm, chladič do 160 mm)', ff: ['mATX', 'ITX'], gpu: 300, cool: 160, aio: false },
    { id: 'itx', n: 'mini skříň pro mini-ITX (karta do 280 mm, chladič do 70 mm)', ff: ['ITX'], gpu: 280, cool: 70, aio: false }] }
};

const BUILD_DEF = { cpu: 'a6', mb: 'am5atx', ram: '2x16', gpu: 'none', disk: 'ssd1', psu: '650', cool: 'box', case: 'midi' };
