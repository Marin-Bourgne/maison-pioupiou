/**
 * Maison Pioupiou — passerelle entre l'app et votre Google Sheet.
 *
 * L'app elle-même (index.html) est hébergée sur GitHub Pages, donc sans le bandeau de Google.
 * Ce script ne sert plus de page : il lit et écrit dans les onglets du Sheet
 * (Opérations, Fixes, Dettes, Réglages), et rien d'autre.
 *
 * Installation : créer ce script DEPUIS le Google Sheet (Extensions → Apps Script), puis
 * Déployer → Application Web, « Exécuter en tant que : Moi », « Qui a accès : Tout le monde ».
 *
 * Sécurité : chaque demande doit porter la clé du foyer, contenue dans votre lien d'installation.
 * Elle est créée à la première connexion et rangée dans
 * Paramètres du projet → Propriétés du script → CLE_FOYER.
 * Supprimer CLE_FOYER désactive tous les liens existants ; la prochaine connexion en crée un nouveau.
 */

// Ce que ce script sait faire, pour que l'app s'y adapte.
// 2 : revenus et charges comptés une fois par an (colonne « frequence » de l'onglet Fixes).
const SCRIPT_VERSION = 2;

// Une nouvelle colonne s'ajoute toujours à la fin : les lignes déjà écrites gardent leur place.
const TABLES = {
  ops:    { sheet: 'Opérations', cols: ['id', 'personne', 'date', 'type', 'categorie', 'libelle', 'montant', 'commun', 'dette', 'exemple', 'cree_le'] },
  fixes:  { sheet: 'Fixes',      cols: ['id', 'personne', 'sens', 'libelle', 'categorie', 'montant', 'commun', 'debut', 'fin', 'exemple', 'frequence'] },
  dettes: { sheet: 'Dettes',     cols: ['id', 'personne', 'sens', 'qui', 'montant', 'note', 'date', 'exemple'] },
};
const SETTINGS_SHEET = 'Réglages';
const TEXT_COLS = ['id', 'personne', 'date', 'type', 'categorie', 'libelle', 'dette', 'cree_le', 'sens', 'debut', 'fin', 'qui', 'note', 'frequence'];
const BOOL_COLS = ['commun', 'exemple'];
const MONTH_COLS = ['debut', 'fin'];
const KEY_PROP = 'CLE_FOYER';

/* ---------- Points d'entrée ---------- */

function doGet() {
  return ContentService.createTextOutput(
    "Maison Pioupiou : cette adresse relie l'app à votre Google Sheet. Pour ouvrir l'app, utilise ton lien d'installation.");
}

/** Toutes les demandes de l'app arrivent ici : { action, cle, args } → { ok, data } ou { ok: false, error, message }. */
function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = { ok: true, data: route_(req) };
  } catch (err) {
    out = { ok: false, error: (err && err.code) || 'erreur', message: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

const ACTIONS_ = {
  getAll: function () { return getAll_(); },
  upsert: function (a) { return upsert_(a[0], a[1]); },
  remove: function (a) { return remove_(a[0], a[1]); },
  saveSettings: function (a) { return saveSettings_(a[0]); },
  importSeed: function (a) { return importSeed_(a[0]); },
  clearExamples: function () { return clearExamples_(); },
};

function route_(req) {
  if (req.action === 'connect') return connect_();
  checkKey_(req.cle);
  if (!Object.prototype.hasOwnProperty.call(ACTIONS_, req.action)) throw fail_('action', 'Action inconnue : ' + req.action);
  return ACTIONS_[req.action](Array.isArray(req.args) ? req.args : []);
}

/* ---------- Clé du foyer ---------- */

/** Première connexion : crée la clé du foyer et la renvoie. Ensuite, répond seulement que l'app est déjà reliée. */
function connect_() {
  return withLock_(function () {
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty(KEY_PROP)) return { created: false };
    const key = Utilities.getUuid().replace(/-/g, '');
    props.setProperty(KEY_PROP, key);
    return { created: true, key: key };
  });
}

function checkKey_(key) {
  const expected = PropertiesService.getScriptProperties().getProperty(KEY_PROP);
  if (!expected || !key || String(key) !== expected) throw fail_('cle', "Ce lien d'installation n'est plus valable.");
}

function fail_(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

/* ---------- Données ---------- */

function getAll_() {
  const settings = readSettings_();
  const ss = ss_();
  return {
    settings: settings,
    ops: readTable_('ops'),
    fixes: readTable_('fixes'),
    dettes: readTable_('dettes'),
    fresh: !settings,
    sheet: { name: ss.getName(), url: ss.getUrl() },
    script: SCRIPT_VERSION,
  };
}

function upsert_(kind, obj) {
  return withLock_(function () {
    const def = def_(kind);
    const sh = table_(kind);
    if (!obj || !obj.id) throw new Error('Élément sans identifiant.');
    const r = findRow_(sh, obj.id) || sh.getLastRow() + 1;
    writeRows_(sh, def, r, [obj]);
    return obj;
  });
}

function remove_(kind, id) {
  return withLock_(function () {
    const sh = table_(kind);
    const r = findRow_(sh, id);
    if (r) sh.deleteRow(r);
    return true;
  });
}

function saveSettings_(settings) {
  return withLock_(function () {
    writeSettings_(settings);
    return true;
  });
}

/** Premier lancement : enregistre les réglages et les exemples préparés par l'app. */
function importSeed_(data) {
  return withLock_(function () {
    if (readSettings_()) return false; // déjà initialisé depuis un autre téléphone
    writeSettings_(data.settings);
    Object.keys(TABLES).forEach(function (kind) {
      const rows = data[kind] || [];
      if (!rows.length) return;
      const sh = table_(kind);
      writeRows_(sh, def_(kind), sh.getLastRow() + 1, rows);
    });
    return true;
  });
}

function clearExamples_() {
  return withLock_(function () {
    Object.keys(TABLES).forEach(function (kind) {
      const def = def_(kind);
      const sh = table_(kind);
      const last = sh.getLastRow();
      if (last < 2) return;
      const col = def.cols.indexOf('exemple') + 1;
      const vals = sh.getRange(2, col, last - 1, 1).getValues();
      for (let i = vals.length - 1; i >= 0; i--) {
        if (toBool_(vals[i][0])) sh.deleteRow(i + 2);
      }
    });
    return true;
  });
}

/* ---------- Outils internes ---------- */

function ss_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Ce script doit être créé depuis le Google Sheet (menu Extensions → Apps Script).');
  return ss;
}

function def_(kind) {
  const def = TABLES[kind];
  if (!def) throw new Error('Table inconnue : ' + kind);
  return def;
}

function withLock_(fn) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(15000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function table_(kind) {
  const def = def_(kind);
  const ss = ss_();
  let sh = ss.getSheetByName(def.sheet);
  if (!sh) {
    sh = ss.insertSheet(def.sheet);
    header_(sh, 1, def.cols);
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < def.cols.length) {
    // Onglet créé par une version précédente du script : on ajoute à droite les titres des nouvelles colonnes.
    const have = sh.getLastColumn();
    const room = sh.getMaxColumns();
    if (room < def.cols.length) sh.insertColumnsAfter(room, def.cols.length - room);
    header_(sh, have + 1, def.cols.slice(have));
  }
  return sh;
}

function header_(sh, firstCol, names) {
  sh.getRange(1, firstCol, 1, names.length)
    .setValues([names])
    .setFontWeight('bold')
    .setBackground('#d5ece3');
}

function findRow_(sh, id) {
  const last = sh.getLastRow();
  if (last < 2) return 0;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return 0;
}

function writeRows_(sh, def, startRow, objs) {
  const formats = def.cols.map(function (c) {
    if (TEXT_COLS.indexOf(c) >= 0) return '@';
    if (c === 'montant') return '#,##0.00 "€"';
    return 'General';
  });
  const values = objs.map(function (o) {
    return def.cols.map(function (c) { return toCell_(c, o[c]); });
  });
  const range = sh.getRange(startRow, 1, values.length, def.cols.length);
  range.setNumberFormats(values.map(function () { return formats; }));
  range.setValues(values);
}

function readTable_(kind) {
  const def = def_(kind);
  const sh = table_(kind);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = ss_().getSpreadsheetTimeZone();
  return sh.getRange(2, 1, last - 1, def.cols.length).getValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      const o = {};
      def.cols.forEach(function (c, i) { o[c] = fromCell_(c, r[i], tz); });
      return o;
    });
}

function toCell_(col, v) {
  if (col === 'montant') return Math.round((Number(v) || 0) * 100) / 100;
  if (BOOL_COLS.indexOf(col) >= 0) return v === true;
  return v === undefined || v === null ? '' : String(v);
}

function fromCell_(col, v, tz) {
  if (v instanceof Date) return Utilities.formatDate(v, tz, MONTH_COLS.indexOf(col) >= 0 ? 'yyyy-MM' : 'yyyy-MM-dd');
  if (col === 'montant') return Number(v) || 0;
  if (BOOL_COLS.indexOf(col) >= 0) return toBool_(v);
  return v === undefined || v === null ? '' : String(v);
}

function toBool_(v) {
  return v === true || String(v).toUpperCase() === 'TRUE' || String(v).toLowerCase() === 'vrai';
}

function settingsSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(SETTINGS_SHEET);
  if (!sh) {
    sh = ss.insertSheet(SETTINGS_SHEET);
    sh.getRange(1, 1, 1, 2).setValues([['cle', 'valeur']]).setFontWeight('bold').setBackground('#d5ece3');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readSettings_() {
  const sh = settingsSheet_();
  const last = sh.getLastRow();
  if (last < 2) return null;
  const out = {};
  sh.getRange(2, 1, last - 1, 2).getValues().forEach(function (r) {
    if (!r[0]) return;
    try { out[r[0]] = JSON.parse(r[1]); } catch (e) { out[r[0]] = r[1]; }
  });
  return Object.keys(out).length ? out : null;
}

function writeSettings_(settings) {
  const sh = settingsSheet_();
  const keys = Object.keys(settings || {});
  const last = sh.getLastRow();
  if (last >= 2) sh.getRange(2, 1, last - 1, 2).clearContent();
  if (!keys.length) return;
  const range = sh.getRange(2, 1, keys.length, 2);
  range.setNumberFormat('@');
  range.setValues(keys.map(function (k) { return [k, JSON.stringify(settings[k])]; }));
}
