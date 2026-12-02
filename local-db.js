/*
 * local-db.js — vietinė duomenų saugykla, kai puslapis atidaromas ne Claude aplinkoje
 * (pvz., GitHub Pages ar tiesiog iš failo).
 *
 * Imituoja tą pačią sąsają, kurią puslapis naudoja Claude aplinkoje:
 *   window.claude.use("db")   -> collection(...).onSnapshot / doc(...).set/update/delete
 *   window.claude.use("user") -> can("data.write")
 *
 * Duomenys saugomi naršyklės localStorage (tik šiame kompiuteryje ir šioje naršyklėje).
 * Pirmą kartą užkraunami iš data/duomenys.json.
 * Mygtukais apačioje galima eksportuoti / importuoti JSON failą.
 */
(function () {
  if (window.claude && window.claude.use) return; // Claude aplinkoje nieko nedarome

  var KEY = "betygala-duomenys-v1";
  var store = null;              // { kolekcija: { id: {...} } }
  var listeners = [];            // { path, isDoc, cb }

  function load() {
    try { var s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {}
    return null;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { console.warn("Nepavyko išsaugoti", e); }
  }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function col(name) { if (!store[name]) store[name] = {}; return store[name]; }

  function docSnap(id, data) {
    return { id: id, exists: !!data, data: function () { return data ? JSON.parse(JSON.stringify(data)) : undefined; } };
  }
  function colSnap(name) {
    var c = col(name);
    return {
      metadata: { fromCache: false },
      docs: Object.keys(c).map(function (id) { return docSnap(id, c[id]); })
    };
  }
  function emit() {
    listeners.forEach(function (l) {
      try {
        if (l.isDoc) { var p = l.path.split("/"); var d = col(p[0])[p[1]]; var s = docSnap(p[1], d); s.metadata = { fromCache: false }; l.cb(s); }
        else l.cb(colSnap(l.path));
      } catch (e) { console.error(e); }
    });
  }

  function docRef(name, id) {
    id = id || rid();
    return {
      id: id,
      set: function (v) { col(name)[id] = JSON.parse(JSON.stringify(v)); save(); emit(); return Promise.resolve(); },
      update: function (v) {
        var c = col(name); if (!c[id]) return Promise.reject(new Error("Įrašas nerastas"));
        Object.keys(v).forEach(function (k) { c[id][k] = v[k]; }); save(); emit(); return Promise.resolve();
      },
      delete: function () { delete col(name)[id]; save(); emit(); return Promise.resolve(); },
      onSnapshot: function (cb) { var l = { path: name + "/" + id, isDoc: true, cb: cb }; listeners.push(l); setTimeout(emit, 0); return function () { listeners.splice(listeners.indexOf(l), 1); }; }
    };
  }
  var db = {
    collection: function (name) {
      return {
        doc: function (id) { return docRef(name, id); },
        onSnapshot: function (cb) { var l = { path: name, isDoc: false, cb: cb }; listeners.push(l); setTimeout(emit, 0); return function () { listeners.splice(listeners.indexOf(l), 1); }; }
      };
    },
    doc: function (path) { var p = path.split("/"); return docRef(p[0], p[1]); }
  };

  var ready = (async function () {
    store = load();
    if (!store) {
      try {
        var r = await fetch("data/duomenys.json", { cache: "no-store" });
        var j = await r.json();
        store = j.kolekcijos || {};
      } catch (e) {
        console.warn("Nepavyko užkrauti data/duomenys.json. Jei atidarote failą tiesiai iš disko, naudokite „Importuoti“.", e);
        store = {};
      }
      save();
    }
  })();

  window.claude = {
    use: async function (cap) {
      await ready;
      if (cap === "db") return db;
      if (cap === "user") return { can: async function () { return true; } };
      return null;
    }
  };

  // ---- Eksporto / importo juosta ----
  function bar() {
    var b = document.createElement("div");
    b.className = "localbar";
    b.innerHTML =
      '<span title="Duomenys saugomi šios naršyklės atmintyje">💾 Vietiniai duomenys</span>' +
      '<button type="button" data-a="exp">Eksportuoti JSON</button>' +
      '<button type="button" data-a="imp">Importuoti JSON</button>' +
      '<button type="button" data-a="reset">Atstatyti</button>' +
      '<input type="file" accept="application/json" hidden>';
    var css = document.createElement("style");
    css.textContent = "body{padding-bottom:70px}.localbar{position:fixed;right:14px;bottom:14px;z-index:30;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;max-width:calc(100% - 28px);padding:6px 8px;border-radius:12px;background:var(--surface,#fff);border:1px solid var(--line,#ddd);box-shadow:0 8px 30px rgba(0,0,0,.15);font-size:.8rem}.localbar span{color:var(--muted,#666)}.localbar button{padding:5px 10px;font-size:.8rem}";
    document.head.appendChild(css);
    document.body.appendChild(b);
    var file = b.querySelector("input");
    b.addEventListener("click", async function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "exp") {
        var blob = new Blob([JSON.stringify({ versija: 1, eksportuota: new Date().toISOString().slice(0, 10), kolekcijos: store }, null, 1)], { type: "application/json" });
        var u = URL.createObjectURL(blob), l = document.createElement("a");
        l.href = u; l.download = "duomenys.json"; l.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
      } else if (a === "imp") { file.click(); }
      else if (a === "reset") {
        if (!confirm("Pakeisti šioje naršyklėje esančius duomenis duomenimis iš data/duomenys.json?")) return;
        try { var r = await fetch("data/duomenys.json", { cache: "no-store" }); store = (await r.json()).kolekcijos || {}; save(); emit(); }
        catch (err) { alert("Nepavyko užkrauti data/duomenys.json"); }
      }
    });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0]; if (!f) return;
      f.text().then(function (t) {
        try { var j = JSON.parse(t); store = j.kolekcijos || j; save(); emit(); alert("Duomenys importuoti."); }
        catch (err) { alert("Netinkamas JSON failas."); }
        file.value = "";
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();
})();
