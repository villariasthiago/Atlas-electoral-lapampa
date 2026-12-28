const { useState, useMemo, useEffect, useRef, useCallback } = React;
const jd=(i)=>JSON.parse(document.getElementById(i).textContent);
const DATA=jd('atlas-data');
  const YEARS = DATA.Y;
  const PARTY = DATA.P;
  const PEOPLE = DATA.PE;
  const LOCS = DATA.L;
  const PROV = DATA.PR;
  const META = DATA.M;
  const CATS = [
    { k: "g", label: "Gobernador y Vicegobernador", tab: "Gobernador", prov: true },
    { k: "d", label: "Diputados Provinciales", tab: "Diputados", prov: true },
    { k: "i", label: "Intendente / Comisi\xF3n de Fomento", tab: "Intendente", prov: false },
    { k: "c", label: "Concejales / Vocales", tab: "Concejales", prov: false },
    { k: "j", label: "Juez de Paz (Titular y Suplentes)", tab: "Juez de Paz", prov: false }
  ];
  const CAT_BY = Object.fromEntries(CATS.map((c) => [c.k, c]));
  const CODE_LABEL = {
    G: "Gobernador",
    V: "Vicegobernador",
    D: "Diputado provincial",
    I: "Intendente",
    P: "Presidente de Comisi\xF3n de Fomento",
    C: "Concejal",
    O: "Vocal",
    J: "Juez de Paz titular",
    S: "Juez de Paz suplente"
  };
  const CODE_ORDER = { G: 0, V: 1, D: 2, I: 3, P: 3, C: 4, O: 4, J: 5, S: 6 };
  const TIPO_LABEL = { M: "Municipio", CF: "Comisi\xF3n de Fomento", JP: "Circuito (solo Juez de Paz)" };
  const nk = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  const fmt = (n) => n == null || !isFinite(n) ? "\u2014" : Math.round(n).toLocaleString("es-AR");
  const pc = (n, d = 1) => n == null || !isFinite(n) ? "\u2014" : n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }) + "%";
  const sgn = (n, d = 1, unit = " pp") => n == null || !isFinite(n) ? "\u2014" : (n > 0 ? "+" : n < 0 ? "\u2212" : "\xB1") + Math.abs(n).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }) + unit;
  function catLabel(ck, tipo) {
    if (tipo === "CF") {
      if (ck === "i") return "Presidente de Comisi\xF3n de Fomento";
      if (ck === "c") return "Vocales";
    }
    return CAT_BY[ck].label;
  }
  function catTab(ck, tipo) {
    if (tipo === "CF") {
      if (ck === "i") return "Pres. Com. Fomento";
      if (ck === "c") return "Vocales";
    }
    return CAT_BY[ck].tab;
  }
  const AGG = {};
  function aggMunicipal(y, ck) {
    const key = y + ck;
    if (AGG[key] !== void 0) return AGG[key];
    const votes = /* @__PURE__ */ new Map(), seats = /* @__PURE__ */ new Map();
    let bl = 0, nu = 0, em = 0, pos = 0, n = 0, nd = 0;
    LOCS.forEach((l) => {
      const ly = l.y[y];
      const c = ly && ly.k[ck];
      if (!c) return;
      n++;
      bl += c.bl;
      nu += c.nu;
      em += c.em;
      pos += c.pos;
      if (c.nd) nd = 1;
      c.r.forEach((r2) => {
        votes.set(r2[0], (votes.get(r2[0]) || 0) + r2[1]);
        seats.set(r2[0], (seats.get(r2[0]) || 0) + (r2[2] || 0));
      });
    });
    const r = [...votes.entries()].map(([p, v]) => seats.get(p) ? [p, v, seats.get(p)] : [p, v]).sort((a, b) => b[1] - a[1]);
    AGG[key] = n ? { r, bl, nu, em, pos, nd, n } : null;
    return AGG[key];
  }
  function getCat(y, li, ck) {
    if (ck === "g" || ck === "d") return { cat: PROV[y][ck], outOfScope: li >= 0 };
    if (li < 0) return { cat: aggMunicipal(y, ck), agg: true };
    const ly = LOCS[li].y[y];
    return { cat: ly && ly.k[ck] || null };
  }
  function scopeInfo(y, li) {
    if (li < 0) return { pad: PROV[y].pad, vot: PROV[y].vot, name: "Toda la Provincia", tipo: null };
    const ly = LOCS[li].y[y];
    if (!ly) return { pad: null, vot: null, name: LOCS[li].n, tipo: null };
    return { pad: ly.pad, vot: ly.vot, name: ly.n, tipo: ly.t };
  }
  const COMP = DATA.X || {};
  const esEmpate = (cat) => !!cat && cat.r.length > 1 && cat.r[0][1] === cat.r[1][1];
  const compOf = (y, li, ck) => li >= 0 ? COMP[y + "|" + li + "|" + ck] || null : null;
  const NOTA83 = "Lectura dudosa: en el acta manuscrita, el voto del PJ a gobernador en 1983 puede leerse 50.094 o 56.094. El Atlas usa 50.094; con esa cifra la suma supera en 1 voto a los emitidos.";
  function leaders(cat) {
    if (!cat || !cat.r.length) return null;
    const a = cat.r[0], b = cat.r[1] || null;
    const gap = cat.pos ? (a[1] - (b ? b[1] : 0)) / cat.pos * 100 : null;
    return { a, b, gap, share: cat.pos ? a[1] / cat.pos * 100 : null };
  }
  function winnerOf(cat) {
    return cat && cat.r.length ? cat.r[0] : null;
  }
  const APPEAR = (() => {
    const m = /* @__PURE__ */ new Map();
    const push = (pe, o) => {
      if (!m.has(pe)) m.set(pe, []);
      m.get(pe).push(o);
    };
    YEARS.forEach((y) => {
      ["g", "d"].forEach((ck) => (PROV[y][ck].e || []).forEach((e) => push(e[1], { y, code: e[0], loc: -1, p: e[2], o: e[3], ck })));
      LOCS.forEach((l, li) => {
        const ly = l.y[y];
        if (!ly) return;
        Object.keys(ly.k).forEach((ck) => (ly.k[ck].e || []).forEach((e) => push(e[1], { y, code: e[0], loc: li, p: e[2], o: e[3], ck })));
      });
    });
    return m;
  })();
  function dhondt(votes, N) {
    const seats = votes.map(() => 0);
    const q = [];
    votes.forEach((v, i) => {
      if (v > 0) for (let s = 1; s <= N; s++) q.push([v / s, i]);
    });
    q.sort((a, b) => b[0] - a[0]);
    q.slice(0, N).forEach(([, i]) => {
      seats[i]++;
    });
    return seats;
  }
  function dhondtFloor(votes, N, floorVotes) {
    return dhondt(votes.map((v) => v >= floorVotes ? v : 0), N);
  }
  const PAD_LAST = PROV[2023].pad;
  const PAD_PREV = PROV[2015].pad;
  const PAD_TREND = Math.round(PAD_LAST * Math.sqrt(PAD_LAST / PAD_PREV) / 1e3) * 1e3;
  const TURN_LAST = Math.round(PROV[2023].vot / PROV[2023].pad * 1e3) / 10;
  const PARTIES = [
    { id: "pj", short: "PJ", name: "Frente Justicialista", hint: "Frente con los partidos que lo integraron en 2023 (FREJUPA), oficialismo", bloc: 0 },
    { id: "fp", short: "Fuerza Pampa", name: "Fuerza Pampa", hint: "Nuevo peronismo", bloc: 0 },
    { id: "lla", short: "LLA", name: "La Libertad Avanza", hint: "Alianza La Libertad Avanza", bloc: 1 },
    { id: "ucr", short: "UCR", name: "UCR", hint: "Uni\xF3n C\xEDvica Radical", bloc: 1 },
    { id: "pro", short: "PRO", name: "PRO", hint: "Propuesta Republicana", bloc: 1 },
    { id: "mid", short: "MID", name: "MID", hint: "Movimiento de Integraci\xF3n y Desarrollo", bloc: 1 },
    { id: "co", short: "Com. Organizada", name: "Comunidad Organizada", hint: "Tercera en 2023 (Gobernador)", bloc: 4 },
    { id: "izq", short: "FIT-U", name: "Frente de Izquierda (FIT-U)", hint: "Frente de Izquierda y de Trabajadores – Unidad (2023)", bloc: 2 },
    { id: "mst", short: "MST", name: "Mov. Socialista de los Trabajadores", hint: "Particip\xF3 en 2019", bloc: 2 },
    { id: "ps", short: "Socialista", name: "Partido Socialista", hint: "Particip\xF3 en 2019", bloc: 2 },
    { id: "mof", short: "MOFEPA", name: "MOFEPA", hint: "Movimiento Federalista Pampeano", bloc: 2 }
  ];
  const PBY = Object.fromEntries(PARTIES.map((p) => [p.id, p]));
  const pcol = (id) => `var(--p-${id})`;
  const G23 = PROV[2023].g;
  const g23 = (id) => {
    const r = G23.r.find((x) => x[0] === id);
    return r ? Math.round(r[1] / G23.em * 1e3) / 10 : 0;
  };
  const JXC23 = g23(26);
  const UCR_ASSUMED = Math.round(JXC23 * 0.72 * 10) / 10;
  const START_2023 = { pj: g23(24), fp: 0, lla: 0, ucr: UCR_ASSUMED, pro: Math.round((JXC23 - UCR_ASSUMED) * 10) / 10, mid: 0, co: g23(20), izq: g23(27), mst: 0, ps: 0, mof: g23(7) };
  const START_EMPTY = Object.fromEntries(PARTIES.map((p) => [p.id, 0]));
  const mkLists = (vals) => PARTIES.map((p) => ({ id: "L-" + p.id, ids: [p.id], pct: vals[p.id] || 0 }));
  const r1 = (x) => Math.round(x * 10) / 10;
  const listName = (l) => l.ids.length === 1 ? PBY[l.ids[0]].name : l.ids.slice().sort((x, y) => PARTIES.findIndex((p) => p.id === x) - PARTIES.findIndex((p) => p.id === y)).map((id) => PBY[id].short).join(" + ");
  const sumLists = (lists) => r1(lists.reduce((a, l) => a + l.pct, 0));
  function runSim({ lists: raw, padron, turn, floorOn, indMode }) {
    const emitidos = padron * turn / 100;
    const sum = sumLists(raw);
    const indec = Math.max(0, r1(100 - sum));
    const scale = indMode === "prop" && sum > 0 ? 100 / sum : 1;
    const lists = raw.filter((l) => l.pct > 0).map((l) => ({ id: l.id, ids: l.ids, pct: l.pct, lead: l.ids[0], name: listName(l), votes: emitidos * l.pct * scale / 100 })).sort((a, b) => b.pct - a.pct);
    const floorVotes = floorOn ? 0.03 * padron : 0;
    const seats = lists.length ? dhondtFloor(lists.map((l) => l.votes), 30, floorVotes) : [];
    lists.forEach((l, i) => {
      l.seats = seats[i];
      l.pass = l.votes >= floorVotes;
      l.pctPad = l.votes / padron * 100;
    });
    const top = lists[0] || null, sec = lists[1] || null;
    const margin = top ? top.pct - (sec ? sec.pct : 0) : 0;
    const marginPos = sum > 0 ? margin / sum * 100 : 0;
    const waste = lists.filter((l) => !l.pass).reduce((a, l) => a + l.votes, 0);
    const bl = [0, 0, 0, 0, 0];
    lists.forEach((l) => {
      
    });
    return { emitidos, sum, indec, lists, top, sec, margin, marginPos, mvotes: margin * emitidos / 100, floorVotes, waste, bl };
  }
  const PAT = JSON.parse(document.getElementById("patrimonio-data").textContent);
  const PGR = {
    gob: { l: "Gobernaci\xF3n y administraci\xF3n central", p: "ejec" },
    min: { l: "Ministerios", p: "ejec" },
    sec: { l: "Secretar\xEDas de Estado", p: "ejec" },
    seg: { l: "Polic\xEDa de la Provincia", p: "ejec" },
    ent: { l: "Entes aut\xE1rquicos y descentralizados", p: "ejec" },
    emp: { l: "Empresas y banco del Estado", p: "ejec" },
    leg: { l: "C\xE1mara de Diputados", p: "leg" },
    jud: { l: "Poder Judicial", p: "jud" },
    con: { l: "\xD3rganos de control y otros", p: "con" },
    loc: { l: "Comisiones de fomento", p: "mun" }
  };
  const pnorm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const PORG = PAT.O.map((o) => ({ s: o[0], n: o[1], g: o[2], p: PGR[o[2]].p }));
  const PROWS = PAT.R.map((r, i) => {
    const o = PORG[r[2]], c = PAT.C[r[1]];
    return { i, n: r[0], c, ci: r[1], o: r[2], a: r[3], p: r[4], pe: r[5], net: r[3] - r[4], pd: o.p, k: pnorm(r[0] + " " + c + " " + o.s + " " + o.n) };
  });
  const PAT_BY_PE = /* @__PURE__ */ new Map();
  PROWS.forEach((r) => {
    if (r.pe >= 0) PAT_BY_PE.set(r.pe, r);
  });
  const pquant = (a, q) => {
    if (!a.length) return null;
    const s = a.slice().sort((x, y) => x - y);
    const x = (s.length - 1) * q, lo = Math.floor(x), hi = Math.ceil(x);
    return s[lo] + (s[hi] - s[lo]) * (x - lo);
  };
  const pmed = (a) => pquant(a, 0.5);
  const peso = (v) => {
    if (v == null || !isFinite(v)) return "—";
    const a = Math.abs(v), s = v < 0 ? "−" : "";
    if (a >= 1e9) return s + "$ " + Math.round(a / 1e6).toLocaleString("es-AR") + " M";
    if (a >= 1e6) return s + "$ " + (a / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 }) + " M";
    return s + "$ " + Math.round(a).toLocaleString("es-AR");
  };
  const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  const orgName0 = (s) => s.toLowerCase().replace(/(^|[\s(\/-])([a-z\xE1\xE9\xED\xF3\xFA\xF1])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Del|La|Los|Las|Y|El|Para|En)\b/g, (m) => m.toLowerCase()).replace(/^./, (c) => c.toUpperCase()).replace(/\b(S\.a\.p\.e\.m\.|S\.a\.|S\. E\. M\.)/gi, (m) => m.toUpperCase());
  const ACN=[[/cion\b/g,'ción'],[/\bPolicia\b/g,'Policía'],[/\bPublicos\b/g,'Públicos'],[/\bEnergia\b/g,'Energía'],[/\bMineria\b/g,'Minería'],[/\bContaduria\b/g,'Contaduría'],[/\bTesoreria\b/g,'Tesorería'],[/\bRio\b/g,'Río'],[/\bSecretaria\b/g,'Secretaría'],[/\bClimatico\b/g,'Climático'],[/\bHidricos\b/g,'Hídricos'],[/\bAsesoria\b/g,'Asesoría'],[/\bFiscalia\b/g,'Fiscalía'],[/\bCamara\b/g,'Cámara'],[/\bAutarquico\b/g,'Autárquico'],[/\bGeneros\b/g,'Géneros']];
  const orgName=(s)=>ACN.reduce((x,[a,b])=>x.replace(a,b),orgName0(s));
  const nivelCargo = (c) => {
    if (/^(GOBERNADOR|VICE|MINISTRO|FISCAL DE ESTADO|ASESOR\/A LETRADO\/A DE GOBIERNO|PROCURADOR\/A GENERAL|DIPUTADO|SECRETARIO\/A (GENERAL|EJECUTIVO|DE (AMBIENTE|TURISMO|TRABAJO|RECURSOS|CULTURA|ENERGIA|ESTADO)))/.test(c)) return 0;
    if (/^JUEZ/.test(c) && !/PAZ/.test(c)) return 1;
    if (/^(SUBSECRETARIO|FISCAL|DEFENSOR|DIRECTOR\/A (GENERAL|GRAL|TITULAR)|SUBDIRECTOR\/A (GENERAL|GRAL)|ADMINISTRADOR|GERENTE\/A GENERAL|PRESIDENTE|VOCAL|SINDICO|COMISARIO\/A (MAYOR|INSPECTOR)|ASESOR\/A DE MENORES)/.test(c)) return 1;
    if (/^(DIRECTOR|SUBDIRECTOR|GERENTE|SECRETARIO|PROSECRETARIO|COORDINADOR|COMISARIO|SUBCOMISARIO|JEFE|JUEZ|SUBGERENTE|DELEGADO|RESPONSABLE)/.test(c)) return 2;
    return 3;
  };
  const FAMILIAS = [
    ["Diputados/as provinciales", (r) => /^DIPUTADO/.test(r.c)],
    ["Ministros/as y secretarios/as de Estado", (r) => PAT.CAB.slice(2, 19).some((c) => c[1] === r.i)],
    ["Jueces/zas (sin jueces de paz)", (r) => r.pd === "jud" && /^(JUEZ|MINISTRO)/.test(r.c) && !/PAZ/.test(r.c)],
    ["Fiscales, defensores/as y asesores/as de menores", (r) => r.pd === "jud" && /^(FISCAL|DEFENSOR|PROCURADOR|ASESOR)/.test(r.c)],
    ["Jueces/zas de paz", (r) => /JUEZ\/A DE PAZ/.test(r.c)],
    ["Secretarios/as y prosecretarios/as judiciales", (r) => r.pd === "jud" && /^(SECRETARIO|PROSECRETARIO)/.test(r.c)],
    ["Subsecretarios/as y directores/as generales", (r) => r.pd === "ejec" && /^(SUBSECRETARIO|DIRECTOR\/A (GENERAL|GRAL)|SUBDIRECTOR\/A (GENERAL|GRAL))/.test(r.c)],
    ["Personal policial (todos los grados)", (r) => PORG[r.o].s === "POL."],
    ["Asesores/as y secretarios/as de bloque (Diputados)", (r) => PORG[r.o].s === "C.D." && /BLOQUE/.test(r.c)],
    ["Presidentes/as de comisi\xF3n de fomento", (r) => /PRESIDENTE\/A DE COMISION DE FOMENTO/.test(r.c)]
  ];
  const BRACKETS = [
    ["Negativo", (n) => n < 0],
    ["0–10 M", (n) => n >= 0 && n < 1e7],
    ["10–50 M", (n) => n >= 1e7 && n < 5e7],
    ["50–100 M", (n) => n >= 5e7 && n < 1e8],
    ["100–250 M", (n) => n >= 1e8 && n < 2.5e8],
    ["250–500 M", (n) => n >= 2.5e8 && n < 5e8],
    ["500–1.000 M", (n) => n >= 5e8 && n < 1e9],
    ["+1.000 M", (n) => n >= 1e9]
  ];

  function fichaRows(pe) {
    const arr = (APPEAR.get(pe) || []).slice().sort((a, b) => a.y - b.y || CODE_ORDER[a.code] - CODE_ORDER[b.code]);
    return arr.map((a) => {
      const cat = a.loc < 0 ? PROV[a.y][a.ck] : LOCS[a.loc].y[a.y].k[a.ck];
      const found = compOf(a.y, a.loc, a.ck);
      const comp = found && "IP".includes(a.code) ? found : null;
      const row = cat.r.find((r) => r[0] === a.p);
      const v = comp ? comp.v : row ? row[1] : null;
      const party = PARTY[a.p];
      return {
        ...a,
        cat,
        v,
        comp,
        pct: v != null && (comp || cat).pos ? v / (comp || cat).pos * 100 : null,
        party: party ? party[0] : "(agrupaci\xF3n no informada)",
        bloc: party ? party[1] : 2,
        place: a.loc < 0 ? "Provincia de La Pampa" : LOCS[a.loc].y[a.y].n,
        tipo: a.loc < 0 ? null : LOCS[a.loc].y[a.y].t
      };
    });
  }
