// Ejecutar con node --test tests/guardado.test.js. No hay tráfico de red.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const code = fs.readFileSync(path.join(__dirname, '../publicado/offline.js'), 'utf8');
const key = 'bolsillito:off:';
const stateKey = key + 'state:ana';
const stamp = '2026-01-02T03:04:05.000Z';
const expense = amount => ({ id: 'a', amount, note: 'pan' });
const tx = amount => ({ items: [expense(amount)] });
const copy = v => JSON.parse(JSON.stringify(v));

function fixtures() {
  const disk = new Map(), db = new Map(), writes = [];
  let version = 0;
  const f = {
    disk, db, writes, user: 'ana', full: false, online: true,
    remote(id, body) {
      db.set(id, { doc_id: id, updated_at: new Date(Date.parse(stamp) + version++).toISOString(), body: copy(body) });
    },
    snapshot() { return JSON.parse(disk.get(stateKey)); }
  };
  f.remote('settings', { name: 'Ana' });
  f.remote('tx', tx(2));

  // Emular las condiciones de PostgREST en el instante de confirmar el cambio.
  function from(table) {
    let op = 'read', input, filters = {}, range;
    const req = {
      select() { return this; },
      order() { return this; },
      range(lo, hi) { range = [lo, hi]; return this; },
      eq(k, v) { filters[k] = v; return this; },
      single() { return this; },
      maybeSingle() { return this; },
      update(doc) { op = 'update'; input = doc; return this; },
      insert(doc) { op = 'insert'; input = doc; return this; },
      delete() { op = 'delete'; return this; },
      then(resolve, reject) { return Promise.resolve().then(execute).then(resolve, reject); }
    };
    async function execute() {
      if (table !== 'user_docs') return { data: table === 'profiles' ? { role: 'user' } : {} };
      if (!f.online || f.timeout) throw Error('network timeout');
      const id = filters.doc_id || input?.doc_id;
      assert.equal(filters.user_id || input?.user_id, 'ana');
      if (!id) return { data: copy(Array.from(db.values()).slice(range[0], range[1] + 1)) };
      if (op === 'read') return { data: copy(db.get(id) || null) };
      writes.push([op, id]);
      if (f.duringWrite) await f.duringWrite(id);
      const row = db.get(id);
      if (op === 'insert') {
        if (row) return { error: { code: '23505' } };
      } else if (!row || filters.updated_at !== row.updated_at) return { data: [] };
      if (op === 'delete') db.delete(id);
      else db.set(id, { doc_id: id, body: copy(input.body), updated_at: input.updated_at });
      if (f.loseReply) throw Error('network timeout');
      return { data: [{ doc_id: id, updated_at: input?.updated_at || row.updated_at }] };
    }
    return req;
  }

  f.boot = async function (sdk = true) {
    const timers = new Set();
    const sb = { from, auth: {
      async getSession() { return { data: { session: { user: { id: f.user } } } }; },
      onAuthStateChange() {},
      async signOut() { return {}; }
    } };
    const context = {
      supabase: sdk ? { createClient: () => sb } : null, MEFFY_SUPA: {},
      navigator: { get onLine() { return f.online; } },
      document: { addEventListener() {}, querySelector() { return null; } },
      location: { reload() { f.reloaded = true; } },
      addEventListener() {},
      setTimeout(fn, delay) { const t = { fn, delay }; timers.add(t); return t; },
      clearTimeout(t) { timers.delete(t); },
      localStorage: {
        getItem: k => disk.get(k) ?? null,
        setItem(k, v) {
          if (f.full && k === stateKey) throw Error('QuotaExceededError');
          disk.set(k, v);
        },
        removeItem(k) { disk.delete(k); }
      }
    };
    context.window = context;
    vm.runInNewContext(code, context);
    const store = { timersSeen: timers, setStatus(status, msg) { this.status = status; this.msg = msg; } };
    context.__offline(store);
    await store.initSupa();
    return store;
  };
  return f;
}

test('el cierre inmediato conserva el movimiento aun sin SDK y migra al reconectar', async () => {
  const f = fixtures();
  const a = await f.boot();
  f.online = false;
  a.put('tx', tx(7));
  assert.equal(f.snapshot().dirty.tx, 1);
  const b = await f.boot(false);
  assert.deepEqual(copy(b.docs.tx), tx(7));
  assert.equal(b.pendingCount(), 1);
  f.online = true;
  const c = await f.boot();
  await c.syncDirty();
  assert.deepEqual(f.db.get('tx').body, tx(7));
  assert.equal(c.pendingCount(), 0);
});

test('la migración de v127 conserva cambios de dos celulares en movimientos distintos', async () => {
  const f = fixtures();
  const legacy = { docs: { tx: tx(4) }, dirty: { tx: 1 }, base: { tx: { at: Date.parse(stamp), body: tx(2) } } };
  for (const [k, v] of Object.entries(legacy)) f.disk.set(key + k + ':ana', JSON.stringify(v));
  const extra = { id: 'b', amount: 8 };
  f.remote('tx', { items: [expense(2), extra] });
  const s = await f.boot();
  assert.equal(s.hasConflict(), false);
  await s.syncDirty();
  assert.deepEqual(f.db.get('tx').body.items, [expense(4), extra]);
  assert.equal(s.pendingCount(), 0);
});

test('si la migración no cabe, los datos antiguos siguen recuperables', async () => {
  const f = fixtures();
  const legacy = JSON.stringify({ tx: tx(12) });
  f.disk.set(key + 'docs:ana', legacy);
  f.disk.set(key + 'dirty:ana', '{"tx":1}');
  f.full = true;
  const s = await f.boot();
  await s.syncDirty();
  assert.ok(s.localError);
  assert.equal(f.disk.get(key + 'docs:ana'), legacy);
  assert.equal(f.writes.length, 0);
});

test('sin espacio no se confirma, no se envía un borrado y se puede reintentar', async () => {
  const f = fixtures(), s = await f.boot();
  f.full = true;
  const before = f.disk.get(stateKey);
  s.put('tx', tx(9));
  assert.equal(s.status, 'error');
  await s.remove('tx');
  await s.signOut();
  assert.equal(f.reloaded, undefined);
  assert.equal(f.disk.get(stateKey), before);
  assert.equal(f.writes.length, 0);
  f.full = false;
  await s.tryReconnect();
  assert.equal(s.pendingCount(), 0);
  assert.equal(f.db.has('tx'), false);
  assert.equal(s.status, 'saved');
});

test('un conflicto no bloquea otros documentos y se conserva al reabrir', async () => {
  const f = fixtures(), s = await f.boot();
  f.remote('tx', tx(10));
  s.put('tx', tx(12));
  s.put('compras', { leche: 1 });
  await s.syncDirty();
  assert.deepEqual(f.writes, [['insert', 'compras']]);
  assert.equal(s.status, 'error');
  assert.equal(s.pendingCount(), 1);
  const s2 = await f.boot();
  const rev = s2.review();
  assert.equal(rev.differences[0].local, 12);
  assert.equal(rev.differences[0].remote, 10);
  assert.equal(s2.resolveReview(rev, true), true);
  const s3 = await f.boot();
  assert.deepEqual(copy(s3.docs.tx), tx(10));
  assert.equal(s3.pendingCount(), 0);
});

test('al elegir este celular se conservan las altas independientes de la nube', async () => {
  const f = fixtures(), a = await f.boot();
  a.put('tx', tx(6));
  f.remote('tx', { items: [expense(9), { id: 'c', amount: 3 }] });
  const b = await f.boot();
  assert.ok(b.resolveReview(b.review(), false));
  const c = await f.boot();
  await c.syncDirty();
  assert.deepEqual(f.db.get('tx').body.items, [expense(6), { id: 'c', amount: 3 }]);
});

test('una eliminación en la nube no resucita por una edición local', async () => {
  const f = fixtures(), a = await f.boot();
  a.put('tx', tx(7));
  f.db.delete('tx');
  const b = await f.boot();
  await b.syncDirty();
  assert.equal(b.hasConflict(), true);
  assert.equal(f.db.has('tx'), false);
  assert.ok(b.resolveReview(b.review(), true));
  assert.equal(f.snapshot().docs.tx, undefined);
});

test('un borrado sin conexión no elimina una edición posterior de otro celular', async () => {
  const f = fixtures(), a = await f.boot();
  f.online = false;
  await a.remove('tx');
  f.remote('tx', tx(8));
  f.online = true;
  const b = await f.boot();
  await b.syncDirty();
  assert.equal(b.hasConflict(), true);
  assert.deepEqual(f.db.get('tx').body, tx(8));
  assert.ok(b.resolveReview(b.review(), true));
  assert.deepEqual(f.snapshot().docs.tx, tx(8));
});

for (const op of ['insert','update','delete']) {
  test('carrera entre lectura y ' + op + ' mantiene la versión ajena', async () => {
    const f = fixtures();
    if (op === 'insert') f.db.delete('tx');
    const a = await f.boot();
    f.duringWrite = id => f.remote(id, tx(14));
    if (op === 'delete') await a.remove('tx');
    else await a.put('tx', tx(4), 0);
    assert.equal(a.pendingCount(), 1);
    assert.deepEqual(f.db.get('tx').body, tx(14));
    assert.notEqual(a.status, 'saved');
    assert.ok([...a.timersSeen].some(t => t.delay === 20000));
    await a.tryReconnect();
    assert.ok(a.hasConflict());
  });
}

test('la respuesta anterior no descarta una edición hecha durante la subida', async () => {
  const f = fixtures(), a = await f.boot();
  f.duringWrite = () => { f.duringWrite = null; a.put('tx', tx(9)); };
  await a.put('tx', tx(4), 0);
  assert.equal(a.pendingCount(), 1);
  assert.deepEqual(f.snapshot().docs.tx, tx(9));
  await Promise.all([a.syncDirty(), a.flushAll(), a.tryReconnect()]);
  assert.equal(a.pendingCount(), 0);
  assert.deepEqual(f.db.get('tx').body, tx(9));
  assert.equal(f.writes.length, 2);
});

test('borrar durante una subida no crea un documento vacío en pagehide', async () => {
  const f = fixtures(), a = await f.boot();
  f.duringWrite = () => { f.duringWrite = null; void a.remove('tx'); };
  await a.put('tx', tx(4), 0);
  await a.flushAll();
  assert.deepEqual(f.writes, [['update', 'tx'], ['delete', 'tx']]);
  assert.equal(f.db.has('tx'), false);
});

test('respuesta perdida tras insertar no duplica el movimiento', async () => {
  const f = fixtures(), s = await f.boot();
  f.loseReply = true;
  await s.put('new', tx(4), 0);
  assert.equal(s.pendingCount(), 1);
  f.loseReply = false;
  await s.tryReconnect();
  assert.equal(s.pendingCount(), 0);
  assert.deepEqual(f.writes, [['insert', 'new']]);
});

test('pendientes de una cuenta no se envían con otra sesión', async () => {
  const f = fixtures(), s = await f.boot();
  s.put('tx', tx(5));
  f.user = 'bea';
  await s.tryReconnect();
  assert.equal(f.writes.length, 0);
  assert.equal(s.pendingCount(), 1);
  await s.signOut();
  assert.ok(f.reloaded);
  assert.deepEqual(f.snapshot().docs.tx, tx(5));
  assert.equal(f.disk.has(key + 'lastUid'), false);
});

test('una pestaña desactualizada no pisa la copia más nueva', async () => {
  const f = fixtures(), a = await f.boot(), b = await f.boot();
  a.put('tx', tx(8));
  b.put('tx', tx(9));
  await b.syncDirty();
  assert.match(b.localError, /pestaña/);
  assert.deepEqual(f.snapshot().docs.tx, tx(8));
  assert.equal(f.writes.length, 0);
});

test('la comparación con el servidor usa la representación JSON enviada', async () => {
  const f = fixtures(), a = await f.boot();
  await a.put('other', { optional: undefined, count: 1 }, 0);
  assert.equal(a.pendingCount(), 0);
});
test('la copia base se conserva al editar los mismos objetos del diario', async () => {
  const f = fixtures();
  f.remote('jr-semana', { pages: [{ id: 1, title: 'Antes', strokes: [1, 2] }] });
  const a = await f.boot();
  a.docs['jr-semana'].pages[0].title = 'Después';
  a.put('jr-semana', a.docs['jr-semana']);
  f.remote('jr-semana', { pages: [{ id: 1, title: 'Antes', strokes: [1, 2, 3] }] });
  const b = await f.boot();
  await b.syncDirty();
  assert.deepEqual(f.db.get('jr-semana').body.pages, [{ id: 1, title: 'Después', strokes: [1, 2, 3] }]);
});

test('rechaza confirmar un conflicto si el formulario cambió desde la revisión', async () => {
  const f = fixtures(), a = await f.boot();
  f.remote('tx', tx(4));
  await a.put('tx', tx(6), 0);
  const before = a.review();
  a.put('tx', tx(11));
  assert.equal(a.resolveReview(before, true), false);
  assert.deepEqual(f.snapshot().docs.tx, tx(11));
  assert.equal(a.hasConflict(), true);
});

test('si falla el guardado de la decisión, conserva las dos opciones', async () => {
  const f = fixtures(), a = await f.boot();
  f.remote('tx', tx(4));
  await a.put('tx', tx(6), 0);
  f.full = true;
  assert.equal(a.resolveReview(a.review(), true), false);
  assert.deepEqual(copy(a.docs.tx), tx(6));
  assert.deepEqual(f.db.get('tx').body, tx(4));
  assert.equal(a.hasConflict(), true);
  assert.equal(a.pendingCount(), 1);
});

test('si falla la red tras abrir, programa el reintento sin depender del evento online', async () => {
  const f = fixtures(), a = await f.boot();
  f.timeout = true;
  await a.put('tx', tx(11), 0);
  assert.equal(a.status, 'offline');
  const timer = [...a.timersSeen].find(t => t.delay === 20000);
  f.timeout = false;
  await timer.fn();
  assert.equal(a.pendingCount(), 0);
  assert.deepEqual(f.db.get('tx').body, tx(11));
});

test('una edición simultánea a un borrado vuelve a quedar en la cola', async () => {
  const f = fixtures(), a = await f.boot();
  f.duringWrite = () => { f.duringWrite = null; a.put('tx', tx(8)); };
  await a.remove('tx');
  assert.equal(a.pendingCount(), 1);
  await a.flushAll();
  assert.deepEqual(f.db.get('tx').body, tx(8));
  assert.deepEqual(f.writes, [['delete', 'tx'], ['insert', 'tx']]);
});

test('una cuenta con más de una página descarga también el último documento', async () => {
  const f = fixtures();
  for (let i = 0; i < 510; i++) f.remote('jr-' + i, { page: i });
  const a = await f.boot();
  assert.equal(a.docs['jr-509'].page, 509);
  assert.equal(a.pendingCount(), 0);
});
