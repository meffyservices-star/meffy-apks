// Comprobaciones sobre la misma cuadrícula que usa Pix en el navegador.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const defs = new Map();
const Pix = { BANNERS: {}, define(id, def) { defs.set(id, def); } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../fuente/arte.js'), 'utf8'), { Pix });

test('Los iconos son de 20 × 20 y todos los píxeles están en la paleta', () => {
  for (const id of ['alcancia','m_inicio','m_movs','goal','estrellita','m_journal','heart','game','wish_box']) {
    assert.ok(defs.get(id)?.raw, id);
  }
  for (const [id, { raw, pal }] of defs) {
    if (!raw) continue;
    const palette = pal.split(',');
    assert.equal(raw.length, 20, id);
    assert.match(raw.join(''), /[0-9a-z]/, id);
    for (const row of raw) {
      assert.equal(row.length, 20, id);
      for (const c of row) {
        if (c !== '.') assert.match(palette[parseInt(c, 36)] || '', /^#[a-f0-9]{6}$/i, id);
      }
    }
  }
});

test('Las portadas guardadas conservan sus claves y se pueden dibujar', () => {
  const ids = ['manzana','picnic','cielo','pradera','noche','atardecer','jardin','nubes','estrellas','cerezo','menta','tiendita'];
  for (const id of ids) {
    const { draw, w, h } = Pix.BANNERS[id];
    let painted = false;
    const pen = { fillRect(x, y, width, height) {
      assert.ok([x, y, width, height].every(Number.isFinite), id);
      if (x < w && x + width > 0 && y < h && y + height > 0) painted = true;
    } };
    draw(pen, w, h, () => .41);
    assert.ok(painted, id);
  }
});

test('El mostrador y las cortinas caben en sus lienzos', () => {
  for (const id of ['boutique','telon']) {
    const { w, h, fn } = defs.get(id);
    const pen = {
      r(x, y, width, height, color) {
        assert.ok(x >= 0 && x + width <= w && y >= 0 && y + height <= h, id);
        assert.match(color, /^#[a-f0-9]{6}$/i, id);
      },
      px(x, y, color) { this.r(x, y, 1, 1, color); }
    };
    fn(pen);
  }
});
