/* Bolsillito — offline-first layer for the Supabase store.
   Everything is saved on the phone first; changes are uploaded when there is internet. */

window.__offline = function (Store) {
  var K = 'bolsillito:off:';
  function lsGet(k) { try { var v = localStorage.getItem(K + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function isNetErr(err) { var m = String((err && (err.message || err.details)) || err || ''); return !navigator.onLine || /fetch|network|load failed|timeout|offline/i.test(m); }
  function withTimeout(p, ms) {
    let timer;
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(Error('timeout')), ms); });
    return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
  }
  function hideStatusSoon() { setTimeout(function () { var n = document.querySelector('.statusbar'); if (n && Store.status === 'offline') n.style.opacity = 0; }, 2600); }
  // ¿Hay internet de verdad? (el celular puede decir "conectado" aunque no cargue nada)
  function reachable(C) {
    if (!navigator.onLine) return Promise.resolve(false);
    return withTimeout(fetch(C.url + '/auth/v1/health', { headers: { apikey: C.key }, cache: 'no-store' }).then(function (r) { return r.ok; }), 4000).catch(function () { return false; });
  }

  // Copia inmutable de la última versión vista. Los objetos de Store.docs se editan en vivo.
  const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const own = (obj, id) => Object.prototype.hasOwnProperty.call(obj, id);
  const equal = (a, b) => {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => own(b, k) && equal(a[k], b[k]));
  };

  // Combinar campos independientes y movimientos por id. Los valores incompatibles
  // (incluido borrar frente a editar) se dejan para que decida la persona.
  function combine(base, local, remote, preferRemote = false) {
    const differences = [];
    function merge(b, l, r, path) {
      if (equal(l, r) || equal(b, r)) return l;
      if (equal(b, l)) return r;
      const obj = v => v && typeof v === 'object' && !Array.isArray(v);
      if (obj(l) && obj(r) && (obj(b) || b === undefined)) {
        const out = Object.create(null);
        for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
          const value = merge(b && b[k], l[k], r[k], path.concat(k));
          if (value !== undefined) out[k] = value;
        }
        return out;
      }
      // No convertir listas sin identidad (p. ej. trazos del diario) en conjuntos.
      const lists = [b === undefined ? [] : b, l, r];
      if (lists.every(a => Array.isArray(a) && a.every(v => obj(v) && ['string','number'].includes(typeof v.id))
        && new Set(a.map(v => v.id)).size === a.length)) {
        const [B, L, R] = lists.map(a => new Map(a.map(v => [v.id, v])));
        const out = [];
        for (const id of new Set([...L.keys(), ...R.keys()])) {
          const value = merge(B.get(id), L.get(id), R.get(id), path.concat(id));
          if (value !== undefined) out.push(value);
        }
        return out;
      }
      differences.push({ path, local: l, remote: r });
      return preferRemote ? r : l;
    }
    const body = merge(base, local, remote, []);
    return { body, differences };
  }

  const base = Object.create(null);
  const pending = Object.create(null);
  const conflicts = new Map();
  const cacheKey = () => K + 'state:' + Store.uid;
  let previous = null, migrating = false, inFlight = null, requested = false;
  let retryTimer, saveTimer;
  Store.offline = false;
  Store._noSession = false;
  Store.localError = '';
  Store.pendingCount = () => Object.keys(pending).length;
  Store.hasConflict = () => conflicts.size > 0;
  Store.dirty = () => ({ ...pending });

  function restore() {
    // Un fallo al leer no equivale a una cuenta nueva.
    const read = key => {
      const text = localStorage.getItem(K + key + ':' + Store.uid);
      return text === null ? {} : JSON.parse(text);
    };
    previous = localStorage.getItem(cacheKey());
    const data = previous === null
      ? { docs: read('docs'), dirty: read('dirty'), base: read('base') }
      : JSON.parse(previous);
    migrating = previous === null;
    if (![data.docs, data.dirty, data.base].every(o => o && typeof o === 'object' && !Array.isArray(o))) throw Error('Copia local incompleta');
    Store.docs = data.docs;
    Object.assign(pending, data.dirty);
    for (const [id, entry] of Object.entries(data.base)) {
      if (!entry) continue;
      // v127 guardaba la fecha en milisegundos. Comparamos también el contenido.
      base[id] = { stamp: entry.stamp || null, body: own(entry, 'body') ? entry.body : clone(data.docs[id]) };
    }
    for (const id of Object.keys(pending)) {
      if (pending[id] === 'del') delete Store.docs[id];
      else if (!own(Store.docs, id) || pending[id] !== 1) throw Error('Falta un cambio pendiente');
    }
  }

  // Un solo setItem publica documentos, versiones y pendientes de forma indivisible.
  // La base completa solo hace falta para los documentos aún sin confirmar.
  function persist() {
    try {
      if (localStorage.getItem(cacheKey()) !== previous) {
        Store.localError = 'Otra pestaña cambió la copia local. Exporta tus cambios antes de volver a abrir.';
        return false;
      }
      const versions = Object.create(null);
      for (const [id, entry] of Object.entries(base)) {
        versions[id] = pending[id] ? entry : { stamp: entry.stamp };
      }
      const next = JSON.stringify({ docs: Store.docs, dirty: pending, base: versions });
      if (next !== previous) localStorage.setItem(cacheKey(), next);
      previous = next;
      Store.localError = '';
      if (migrating) {
        migrating = false;
        for (const name of ['docs', 'dirty', 'base']) localStorage.removeItem(K + name + ':' + Store.uid);
      }
      return true;
    } catch (err) {
      Store.localError = 'No se pudo guardar en el celular. No cierres la app. Libera espacio y reintenta en Más.';
      return false;
    }
  }

  function status() {
    if (Store.localError) return Store.setStatus('error', Store.localError);
    if (conflicts.size) return Store.setStatus('error', 'Hay cambios en otro dispositivo. Revísalos en Más.');
    if (Store.pendingCount()) {
      if (!navigator.onLine || Store.offline || Store._noSession || !Store.sb) {
        Store.setStatus('offline', 'En tu celular · pendiente de subir');
        hideStatusSoon();
      } else if (Store.syncError) Store.setStatus('error', 'Guardado en el celular. Se reintentará la subida.');
      else Store.setStatus('saving');
    } else Store.setStatus('saved');
  }
  Store.reportSync = status;

  // Normalizar también los campos opcionales que JSON omite (p. ej. feel y to).
  function localBody(id) { return pending[id] === 'del' ? undefined : clone(Store.docs[id]); }
  function markSynced(id, row) {
    if (row) base[id] = { stamp: row.updated_at, body: clone(row.body) };
    else delete base[id];
    conflicts.delete(id);
    if (pending[id] && equal(localBody(id), row ? row.body : undefined)) delete pending[id];
  }
  function setDoc(id, body) {
    if (body === undefined) delete Store.docs[id];
    else Store.docs[id] = clone(body);
  }
  function comparison(id, row, preferRemote) {
    return combine(base[id]?.body, localBody(id), row ? row.body : undefined, preferRemote);
  }

  // Solo al abrir se reemplazan objetos usados por las pantallas. Durante una edición
  // la respuesta de la nube nunca reemplaza el objeto que está usando el formulario.
  function reconcile(rows) {
    const remote = new Map(rows.map(row => [row.doc_id, row]));
    const ids = new Set([...Object.keys(Store.docs), ...Object.keys(pending), ...Object.keys(base), ...remote.keys()]);
    for (const id of ids) {
      const row = remote.get(id);
      const server = row ? row.body : undefined;
      if (!pending[id]) setDoc(id, server);
      else if (pending[id] === 'del' && row && !base[id]) {
        conflicts.set(id, row);
        continue;
      } else {
        const result = comparison(id, row);
        if (result.differences.length) {
          conflicts.set(id, row);
          continue;
        }
        setDoc(id, result.body);
      }
      markSynced(id, row);
    }
  }

  Store.review = function () {
    if (!conflicts.size) return null;
    const [id, row] = conflicts.entries().next().value;
    const result = comparison(id, row);
    if (!base[id] && pending[id] === 'del' && row) result.differences.push({ path: [], local: undefined, remote: row.body });
    return { id, row, local: localBody(id), differences: result.differences };
  };

  Store.resolveReview = function (review, preferRemote) {
    const { id, row } = review;
    if (inFlight || !conflicts.has(id) || conflicts.get(id) !== row || !equal(review.local, localBody(id))) return false;
    const merged = comparison(id, row, preferRemote);
    const value = !base[id] && pending[id] === 'del' && !preferRemote ? undefined : merged.body;
    const old = { doc: Store.docs[id], base: base[id], flag: pending[id] };
    setDoc(id, value);
    pending[id] = value === undefined ? 'del' : 1;
    markSynced(id, row);
    if (!persist()) {
      if (old.doc === undefined) delete Store.docs[id]; else Store.docs[id] = old.doc;
      if (old.base) base[id] = old.base; else delete base[id];
      pending[id] = old.flag;
      conflicts.set(id, row);
      status();
      return false;
    }
    // La pantalla se reinicia con la copia elegida, sin volver a subir objetos viejos.
    Store._reloading = true;
    clearTimeout(saveTimer);
    clearTimeout(retryTimer);
    return true;
  };

  async function send(id) {
    // La lectura completa permite reconocer la respuesta perdida de una escritura
    // que sí llegó a Supabase. Después la condición se comprueba también en SQL.
    const table = () => Store.sb.from('user_docs');
    const filter = query => query.eq('user_id', Store.uid).eq('doc_id', id);
    const read = await withTimeout(filter(table().select('updated_at, body')).maybeSingle(), 8000);
    if (read.error) throw read.error;
    if (Store.localError || Store._noSession || Store._signingOut || !pending[id]) return;
    if (localStorage.getItem(cacheKey()) !== previous) { persist(); return; }
    const row = read.data;
    const expected = base[id];
    const body = localBody(id);
    if (equal(body, row ? row.body : undefined)) {
      markSynced(id, row);
      persist();
      return;
    }
    if (row ? (!expected || (expected.stamp && expected.stamp !== row.updated_at) || !equal(row.body, expected.body)) : !!expected) {
      conflicts.set(id, row);
      return;
    }
    // Una escritura debe cambiar la versión incluso con un reloj atrasado.
    const stamp = new Date(Math.max(Date.now(), row ? Date.parse(row.updated_at) + 1 : 0)).toISOString();
    let query;
    if (!row) query = table().insert({ user_id: Store.uid, doc_id: id, body, updated_at: stamp });
    else {
      query = body === undefined ? table().delete() : table().update({ body, updated_at: stamp });
      query = filter(query).eq('updated_at', row.updated_at);
    }
    const result = await withTimeout(query.select('doc_id, updated_at'), 12000);
    if (result.error) throw result.error;
    if (!result.data || result.data.length !== 1 || result.data[0].doc_id !== id) {
      throw Error('La versión cambió durante el guardado');
    }
    markSynced(id, body === undefined ? null : { updated_at: result.data[0].updated_at, body });
    persist();
  }

  function retry() {
    clearTimeout(retryTimer);
    if (Store._signingOut || Store._reloading || Store.localError || !Store.sb || !navigator.onLine) return;
    if (Object.keys(pending).some(id => !conflicts.has(id))) {
      retryTimer = setTimeout(() => Store.tryReconnect(), 20000);
    }
  }
  Store.syncDirty = function () {
    if (this.mode !== 'supa' || this._signingOut || this._reloading) return;
    if (inFlight) { requested = true; return inFlight; }
    clearTimeout(saveTimer);
    clearTimeout(retryTimer);
    if (this.localError && !persist()) { status(); return; }
    if (!this.sb || !navigator.onLine || this._noSession) { status(); retry(); return; }
    inFlight = (async () => {
      do {
        requested = false;
        this.syncError = false;
        for (const id of Object.keys(pending)) {
          if (this.localError || this._signingOut || this._noSession || !navigator.onLine) break;
          if (conflicts.has(id) || !pending[id]) continue;
          try { await send(id); this.offline = false; }
          catch (err) {
            this.syncError = true;
            if (isNetErr(err)) { this.offline = true; break; }
          }
        }
      } while (requested && !this.localError && !this._signingOut);
    })().finally(() => {
      inFlight = null;
      status();
      retry();
    });
    return inFlight;
  };

  // El retraso agrupa llamadas de red, nunca la escritura en el teléfono.
  function stage(id, flag, delay) {
    pending[id] = flag;
    clearTimeout(saveTimer);
    Store.syncError = false;
    if (!persist()) { status(); return; }
    status();
    if (delay === 0) return Store.syncDirty();
    saveTimer = setTimeout(() => Store.syncDirty(), delay);
  }
  const original = { put: Store.put, remove: Store.remove, flush: Store.flush, flushAll: Store.flushAll };
  Store.put = function (id, doc, delay = 700) {
    if (this.mode !== 'supa') return original.put.apply(this, arguments);
    if (this._reloading || this._signingOut) return;
    if (doc === undefined) throw Error('Para borrar un documento usa Store.remove');
    this.docs[id] = doc;
    return stage(id, 1, delay);
  };
  Store.remove = async function (id) {
    if (this.mode !== 'supa') return original.remove.call(this, id);
    if (this._reloading || this._signingOut) return;
    delete this.docs[id];
    return stage(id, 'del', 0);
  };
  Store.flush = function (id) {
    if (this.mode !== 'supa') return original.flush.call(this, id);
    if (this._reloading || this._signingOut) return;
    if (own(this.docs, id) && !equal(this.docs[id], base[id]?.body)) return stage(id, 1, 0);
    return this.syncDirty();
  };
  Store.flushAll = function () {
    if (this.mode !== 'supa') return original.flushAll.call(this);
    if (this.pendingCount() || this.localError) return this.syncDirty();
  };
  Store.tryReconnect = async function () {
    if (this.localError && !persist()) { status(); return; }
    if (!this.sb || !navigator.onLine || this._signingOut || this._reloading) { status(); return; }
    try {
      const result = await withTimeout(this.sb.auth.getSession(), 6000);
      this._noSession = result.data?.session?.user?.id !== this.uid;
      this.offline = false;
    } catch (err) { this._noSession = true; this.offline = true; }
    return this.syncDirty();
  };
  Store.watchNet = function () {
    if (this._watch) return;
    this._watch = true;
    window.addEventListener('online', () => this.tryReconnect());
    window.addEventListener('offline', () => { this.offline = true; if (this.pendingCount()) status(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && (this.pendingCount() || this._noSession || this.localError)) this.tryReconnect();
    });
    window.addEventListener('beforeunload', e => {
      if (this.localError) { e.preventDefault(); e.returnValue = ''; }
    });
  };

  Store.openOffline = function (uid) {
    this.uid = uid;
    this.profile = lsGet('profile:' + uid);
    this.isOwner = this.profile?.role === 'admin';
    this.mode = 'supa';
    this.offline = true;
    try { restore(); } catch (err) { return this.noNet('No se pudo leer tu copia local. Conserva los datos de la app y vuelve a intentarlo.'); }
    if (!this.docs.settings) return this.noNet();
    this.watchNet();
    setTimeout(() => this.tryReconnect(), 8000);
    return this;
  };

  Store.noNet = function (reason) {
    const boot = document.getElementById('boot');
    if (boot) boot.hidden = true;
    const panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;inset:0;display:grid;place-content:center;padding:24px;text-align:center;z-index:50;background:var(--bg-base)';
    panel.textContent = reason || 'Falta descargar tus datos. Conéctate a internet y vuelve a abrir Bolsillito.';
    const button = document.createElement('button');
    button.className = 'btn pink';
    button.textContent = 'Intentar de nuevo';
    button.onclick = () => location.reload();
    panel.appendChild(button);
    document.body.appendChild(panel);
    // No permitir que start() cree datos de ejemplo sobre una lectura fallida.
    return new Promise(() => {});
  };

  Store.initSupa = async function () {
    const cached = lsGet('lastUid');
    if (!window.supabase) {
      if (!cached || !lsGet('profile:' + cached)) return this.noNet();
      this._noSession = true;
      this.config = lsGet('config');
      return this.openOffline(cached);
    }
    var C = window.MEFFY_SUPA;
    var sb = this.sb = supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true } });
    var self = this;
    var cachedCfg = lsGet('config'); if (cachedCfg) this.config = cachedCfg;
    // la configuración guardada se usa para abrir rápido; cuando llega la nueva (muebles, ropa y comida que agregó la admin) se aplica en vivo
    self.refreshConfig = async function () { try { var rc = await withTimeout(sb.from('app_config').select('body').eq('id', 1).single(), 6000); if (rc.data && rc.data.body && Object.keys(rc.data.body).length) { var changed = JSON.stringify(rc.data.body) !== JSON.stringify(self.config || null); self.config = rc.data.body; lsSet('config', rc.data.body); if (changed && window.App && App.reloadConfig && App._ready) { try { App.reloadConfig(); } catch (e) {} } return true; } } catch (e) {} return false; };
    var cfgP = self.refreshConfig();
    if (!cachedCfg && navigator.onLine) await cfgP;

    var lastUid = lsGet('lastUid');
    var known = !!(lastUid && lsGet('profile:' + lastUid));
    // ya entraste antes en este celular y no hay red: abrir directo con lo guardado
    if (known && !navigator.onLine) { this._noSession = true; return this.openOffline(lastUid); }

    var session = null;
    try { session = (await withTimeout(sb.auth.getSession(), known ? 4000 : 6000)).data.session; } catch (e) {}
    if (!session && known) {
      // sin sesión válida: solo pedimos entrar de nuevo si de verdad hay internet
      if (!(await reachable(C))) { this._noSession = true; return this.openOffline(lastUid); }
      try { session = (await withTimeout(sb.auth.refreshSession(), 6000)).data.session; } catch (e) { this._noSession = true; return this.openOffline(lastUid); }
    }
    if (!session) {
      if (!navigator.onLine && !lastUid) { return this.noNet(); }
      await window.Auth.show(this);
      session = (await sb.auth.getSession()).data.session;
    }
    this.uid = session.user.id; lsSet('lastUid', this.uid);

    var hasProf = !!lsGet('profile:' + this.uid);
    var prof = null, pe = null;
    try { var rp = await withTimeout(sb.from('profiles').select('*').eq('id', this.uid).single(), hasProf ? 5000 : 8000); prof = rp.data; pe = rp.error; } catch (e) { pe = e; }
    if (pe || !prof) {
      // internet lento o caído: abrir con lo guardado (solo cerramos sesión si el perfil de verdad no existe)
      if (hasProf && (isNetErr(pe) || !(pe && pe.code === 'PGRST116'))) return this.openOffline(this.uid);
      if (isNetErr(pe)) { return this.noNet(); }
      await sb.auth.signOut(); location.reload(); return new Promise(function () {});
    }
    if (prof.blocked) { await sb.auth.signOut(); window.Auth.blocked(); return new Promise(function () {}); }
    lsSet('profile:' + this.uid, prof);
    this.profile = prof; this.isOwner = prof.role === 'admin'; this.mode = 'supa';

    // Recuperar la copia y la cola juntas antes de decidir si la cuenta es nueva.
    try { restore(); }
    catch (err) { return this.noNet('No se pudo leer tu copia local. Conserva los datos de la app y vuelve a intentarlo.'); }
    const rows = [];
    try {
      // Evitar interpretar el límite de filas de PostgREST como documentos eliminados.
      for (;;) {
        const page = await withTimeout(sb.from('user_docs').select('doc_id, body, updated_at')
          .eq('user_id', this.uid).order('doc_id').range(rows.length, rows.length + 499), 12000);
        if (page.error || !Array.isArray(page.data)) throw page.error || Error('Datos incompletos');
        rows.push(...page.data);
        if (page.data.length < 500) break;
      }
    } catch (err) {
      if (!this.docs.settings) return this.noNet();
      this.offline = true;
    }
    if (!this.offline) {
      // Una respuesta inesperadamente vacía no debe borrar el último respaldo.
      if (!rows.length && base.settings && this.docs.settings) {
        return this.noNet('La nube respondió sin datos. Tu copia sigue en el celular. Vuelve a intentarlo.');
      }
      reconcile(rows);
      persist();
    }
    sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', this.uid).then(() => {}, () => {});
    sb.auth.onAuthStateChange((event, current) => {
      if (event === 'SIGNED_OUT' || (current?.user && current.user.id !== this.uid)) this._noSession = true;
    });
    this.watchNet();
    if (this.pendingCount()) setTimeout(() => this.tryReconnect(), 1500);
    return this;
  };

  const origSaveConfig = Store.saveConfig;
  Store.saveConfig = async function (cfg) {
    const result = await origSaveConfig.call(this, cfg);
    lsSet('config', cfg);
    return result;
  };
  const origSignOut = Store.signOut;
  Store.signOut = async function () {
    if (this.mode !== 'supa') return origSignOut.call(this);
    if (this.localError && !persist()) { status(); return; }
    if (!this.sb) { this.setStatus('error', 'Vuelve a abrir la app con internet para cerrar sesión.'); return; }
    this._signingOut = true;
    clearTimeout(saveTimer);
    clearTimeout(retryTimer);
    if (inFlight) await inFlight;
    if (this.localError) { this._signingOut = false; status(); return; }
    try {
      const result = await this.sb.auth.signOut();
      if (result?.error) throw result.error;
      if (lsGet('lastUid') === this.uid) localStorage.removeItem(K + 'lastUid');
      localStorage.removeItem(K + 'profile:' + this.uid);
      // Los pendientes solo se recuperan al iniciar sesión con esta misma cuenta.
      if (!this.pendingCount() && localStorage.getItem(cacheKey()) === previous) localStorage.removeItem(cacheKey());
      location.reload();
    } catch (err) {
      this._signingOut = false;
      this.setStatus('error', 'No se pudo cerrar sesión. Inténtalo otra vez.');
    }
  };
};
