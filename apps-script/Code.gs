/**
 * TP3 CNN (MATI 2) : collecte des réponses dans Google Sheets.
 *
 * Installation : voir README.md (Extensions → Apps Script → coller ce fichier →
 * Déployer → Nouveau déploiement → Application Web, Exécuter en tant que : moi,
 * Accès : Tout le monde).
 *
 * La page envoie un POST dont le corps est du JSON envoyé en text/plain (pas de
 * requête CORS préalable). Une ligne par étudiant : clé = nom + prénom + groupe
 * normalisés. Un nouvel envoi met à jour la même ligne et incrémente « Envois ».
 * Les colonnes « Note /20 » et « Commentaire » ne sont jamais écrasées.
 */

var NOM_FEUILLE = 'Réponses';

var QUESTIONS = ['Question 0', 'Question 1', 'Question 2', 'Question 3', 'Question 4',
                 'Question 5', 'Question 6', 'Calcul à la main', 'Questions du cours', 'Synthèse'];
var NB_EXERCICES = 6;

/** Ligne d'en-tête complète. */
function entetes_() {
  var h = ['Horodatage', 'Nom', 'Prénom', 'Groupe', 'Envois'].concat(QUESTIONS);
  for (var n = 1; n <= NB_EXERCICES; n++) {
    h.push('Exercice ' + n + ' – code', 'Exercice ' + n + ' – statut');
  }
  return h.concat(['Score auto (/6)', 'Note /20', 'Commentaire']);
}
/** Nombre de colonnes écrites automatiquement (tout sauf Note /20 et Commentaire). */
function nbColonnesAuto_() { return entetes_().length - 2; }

/** Clé d'un étudiant : minuscules, sans accents, espaces/tirets normalisés. */
function normaliser_(t) {
  return String(t == null ? '' : t)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[\s\-_'’.]+/g, ' ').trim();
}
function cle_(nom, prenom, groupe) {
  return normaliser_(nom) + '|' + normaliser_(prenom) + '|' + normaliser_(groupe);
}

/** Évite qu'une réponse commençant par = + - @ soit lue comme une formule ; limite la taille d'une cellule. */
function texte_(v) {
  var s = String(v == null ? '' : v);
  if (s.length > 45000) s = s.slice(0, 45000) + '\n[… tronqué]';
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/** Construit les valeurs automatiques d'une ligne (sans Note /20 ni Commentaire). */
function construireLigne_(data, envois, maintenant) {
  var rep = data.reponses || {};
  var exos = {};
  (data.exercices || []).forEach(function (e) { exos[Number(e.n)] = e; });
  var ligne = [maintenant, texte_(String(data.nom).trim()), texte_(String(data.prenom).trim()),
               texte_(String(data.groupe).trim()), envois];
  QUESTIONS.forEach(function (q) { ligne.push(texte_(rep[q])); });
  var score = 0;
  for (var n = 1; n <= NB_EXERCICES; n++) {
    var e = exos[n] || {};
    var ok = e.statut === 'ok';
    if (ok) score++;
    ligne.push(texte_(e.code), ok ? '✅' : '❌');
  }
  ligne.push(score);
  return ligne;
}

/** Cherche la ligne (numéro 1-based) d'un étudiant ; 0 si absent. valeurs = colonnes A..E à partir de la ligne 2. */
function trouverLigne_(valeurs, cle) {
  for (var i = 0; i < valeurs.length; i++) {
    if (cle_(valeurs[i][1], valeurs[i][2], valeurs[i][3]) === cle) return i + 2;
  }
  return 0;
}

function feuille_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(NOM_FEUILLE);
  if (!sh) {
    // Première utilisation : on réutilise la première feuille si elle est vide, sinon on en crée une.
    var premiere = ss.getSheets()[0];
    if (premiere && premiere.getLastRow() === 0) { sh = premiere; sh.setName(NOM_FEUILLE); }
    else sh = ss.insertSheet(NOM_FEUILLE);
  }
  if (sh.getLastRow() === 0) {
    var h = entetes_();
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setFrozenColumns(4);
  }
  return sh;
}

/** Enregistre (ajoute ou met à jour) la ligne de l'étudiant. Renvoie {ligne, envois}. */
function enregistrer_(sh, data, maintenant) {
  var cle = cle_(data.nom, data.prenom, data.groupe);
  var der = sh.getLastRow();
  var valeurs = der >= 2 ? sh.getRange(2, 1, der - 1, 5).getValues() : [];
  var num = trouverLigne_(valeurs, cle);
  var envois = num ? (Number(valeurs[num - 2][4]) || 0) + 1 : 1;
  if (!num) num = der + 1;
  var ligne = construireLigne_(data, envois, maintenant);
  sh.getRange(num, 1, 1, ligne.length).setValues([ligne]);
  return { ligne: num, envois: envois };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e && e.postData && e.postData.contents || '');
  } catch (err) {
    return json_({ ok: false, error: 'JSON invalide' });
  }
  if (!data || !String(data.nom || '').trim() || !String(data.prenom || '').trim() || !String(data.groupe || '').trim()) {
    return json_({ ok: false, error: 'nom, prénom et groupe obligatoires' });
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);            // toute la classe envoie en même temps : une écriture à la fois
  } catch (err) {
    return json_({ ok: false, error: 'serveur occupé, réessayez' });
  }
  try {
    var res = enregistrer_(feuille_(), data, new Date());
    SpreadsheetApp.flush();
    return json_({ ok: true, ligne: res.ligne, envois: res.envois });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, service: 'TP3 CNN – collecte des réponses' });
}
