// =============================================================
//  Le "faux capteur" de NEXUS 2046 (le jumeau numérique)
//  1 seconde réelle = 1 minute dans le musée
// =============================================================
import { useEffect, useRef, useState } from 'react';

// ---- Les seuils ----
export const SEUILS = {
  co2Alerte: 1000,   // ppm : l'air devient confiné
  co2Critique: 1400, // ppm : air très confiné
  co2Retour: 800,    // ppm : la ventilation renforcée s'arrête en dessous
  pm25Alerte: 15,    // µg/m³ : valeur recommandée par l'OMS
};

// ---- Les réglages de la salle ----
const CO2_EXTERIEUR = 420;   // ppm dans l'air dehors
const VOLUME_SALLE = 240;    // m³
const EMISSION = 300 / VOLUME_SALLE; // CO₂ ajouté par visiteur et par minute
const AIR_NORMAL = 0.05;     // ventilation normale (3 renouvellements d'air par heure)
const AIR_RENFORCE = 0.15;   // ventilation renforcée (9 par heure)
const TAILLE_HISTORIQUE = 60; // minutes affichées sur la courbe
const DUREE_PREVISION = 20;  // minutes de prévision (génération 2046)

// ---- Petits outils ----
// Bruit "naturel" : petites variations autour de 0 (loi normale)
function bruit() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
// Courbe en cloche : sert à faire les pics de fréquentation
function cloche(x, centre, largeur) {
  return Math.exp(-((x - centre) ** 2) / (2 * largeur * largeur));
}
// Le musée est ouvert de 9 h à 18 h (540 minutes)
function heureDecimale(minute) {
  return 9 + (minute % 540) / 60;
}
export function heureDe(minute) {
  const total = 540 + (((minute % 540) + 540) % 540);
  const h = Math.floor(total / 60);
  const m = Math.floor(total % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
// Nombre de visiteurs "normal" selon l'heure : pic vers 11 h, creux le midi, pic vers 15 h
function frequentation(minute) {
  const h = heureDecimale(minute);
  return 3 + 11 * cloche(h, 11, 1) + 13 * cloche(h, 15.2, 1.2);
}

// ---- L'état de la salle ----
function creerEtat() {
  const minute = 30; // 9 h 30
  const visiteurs = Math.round(frequentation(minute));
  const s = {
    minute,
    visiteurs,
    co2: CO2_EXTERIEUR + (EMISSION * visiteurs) / AIR_NORMAL, // valeur d'équilibre
    pm: 7 + (0.0125 * visiteurs) / 0.05,
    groupe: null,        // { taille, restant } quand un groupe est dans la salle
    ventilation: false,  // false = normale, true = renforcée
    niveau: 'normal',    // 'normal' | 'alerte' | 'critique'
    prevision: null,     // prévision de la génération 2046
    anticipe: null,      // dans combien de minutes le seuil aurait été atteint
    historique: [],
    mesure: null,
  };
  mesurer(s);
  // On fait tourner 1 heure "en avance" pour que la courbe soit déjà remplie
  for (let i = 0; i < 60; i++) avancer(s);
  return s;
}

// Ce que le capteur "lit" : la vraie valeur + un petit bruit de mesure
function mesurer(s) {
  s.mesure = {
    co2: Math.round(s.co2 + bruit() * 6),
    pm25: Math.max(0, Math.round((s.pm + bruit() * 0.6) * 10) / 10),
    visiteurs: s.visiteurs,
  };
}

// Une minute passe dans la salle
function avancer(s) {
  s.minute++;

  // 1) Les visiteurs suivent la fréquentation de la journée (+ le groupe s'il y en a un)
  const cible = frequentation(s.minute) + (s.groupe ? s.groupe.taille : 0);
  const vitesse = s.groupe ? 0.35 : 0.2;
  if (s.groupe) {
    s.groupe.restant--;
    if (s.groupe.restant <= 0) s.groupe = null;
  }
  s.visiteurs = Math.max(0, Math.round(s.visiteurs + (cible - s.visiteurs) * vitesse + bruit() * 0.8));

  // 2) Le CO₂ : les visiteurs en ajoutent, la ventilation en retire
  const air = s.ventilation ? AIR_RENFORCE : AIR_NORMAL;
  s.co2 += EMISSION * s.visiteurs - air * (s.co2 - CO2_EXTERIEUR);

  // 3) Les particules fines : soulevées par les visiteurs, filtrées par la ventilation,
  //    avec de rares pics (porte ouverte sur la rue)
  const filtre = s.ventilation ? 0.15 : 0.05;
  s.pm += 0.0125 * s.visiteurs - filtre * (s.pm - 7) + bruit() * 0.15;
  if (Math.random() < 0.01) s.pm += 4 + Math.random() * 6;
  s.pm = Math.max(2, s.pm);

  mesurer(s);
  s.historique.push({ minute: s.minute, co2: s.mesure.co2 });
  if (s.historique.length > TAILLE_HISTORIQUE) s.historique.shift();
}

// Génération 2046 : on "rejoue" les 20 prochaines minutes avec le même modèle
function prevoir(s, renforce) {
  const air = renforce ? AIR_RENFORCE : AIR_NORMAL;
  let co2 = s.co2;
  let visiteurs = s.visiteurs;
  let restant = s.groupe ? s.groupe.restant : 0;
  const taille = s.groupe ? s.groupe.taille : 0;
  const points = [];
  let depassementDans = null;
  for (let i = 1; i <= DUREE_PREVISION; i++) {
    const groupePresent = restant > 0;
    const cible = frequentation(s.minute + i) + (groupePresent ? taille : 0);
    if (groupePresent) restant--;
    visiteurs += (cible - visiteurs) * (groupePresent ? 0.35 : 0.2);
    co2 += EMISSION * visiteurs - air * (co2 - CO2_EXTERIEUR);
    points.push({ minute: s.minute + i, co2: Math.round(co2) });
    if (depassementDans === null && co2 >= SEUILS.co2Alerte) depassementDans = i;
  }
  return { points, depassementDans, max: Math.max(...points.map((p) => p.co2)) };
}

// La réaction de la balise, selon sa génération
function reagir(s, generation, noter) {
  const { co2, pm25 } = s.mesure;

  if (generation === '2006') {
    // 2006 : on mesure, mais rien ne réagit
    s.ventilation = false;
    s.prevision = null;
  } else if (generation === '2026') {
    // 2026 : on réagit QUAND le seuil est franchi
    if (!s.ventilation && (co2 >= SEUILS.co2Alerte || pm25 >= SEUILS.pm25Alerte)) {
      s.ventilation = true;
      noter('alerte', `Seuil franchi : ventilation renforcée activée`);
    } else if (s.ventilation && co2 < SEUILS.co2Retour && pm25 < SEUILS.pm25Alerte - 3) {
      s.ventilation = false;
      noter('ok', `Air redevenu sain (${co2} ppm) : ventilation normale`);
    }
    s.prevision = null;
  } else {
    // 2046 : on réagit AVANT que le seuil soit franchi
    const sansAction = prevoir(s, false);
    const risque =
      (sansAction.depassementDans !== null && sansAction.depassementDans <= 12) ||
      co2 >= 900 ||
      pm25 >= SEUILS.pm25Alerte;
    if (!s.ventilation && risque) {
      s.ventilation = true;
      if (co2 < SEUILS.co2Alerte && sansAction.depassementDans !== null) {
        s.anticipe = sansAction.depassementDans;
        noter('ia', `Prédiction : 1 000 ppm dans ${sansAction.depassementDans} min → ventilation lancée en avance`);
      } else {
        s.anticipe = null;
        noter('ia', `Air dégradé détecté → ventilation et filtration renforcées`);
      }
    } else if (s.ventilation && sansAction.max < 900 && co2 < SEUILS.co2Retour && pm25 < SEUILS.pm25Alerte - 3) {
      s.ventilation = false;
      s.anticipe = null;
      noter('ok', `Plus aucun risque prévu : ventilation normale`);
    }
    s.prevision = prevoir(s, s.ventilation);
  }

  // Le niveau d'alerte
  let niveau = 'normal';
  if (co2 >= SEUILS.co2Critique) niveau = 'critique';
  else if (co2 >= SEUILS.co2Alerte || pm25 >= SEUILS.pm25Alerte) niveau = 'alerte';

  if (niveau !== s.niveau && generation !== '2006') {
    if (niveau === 'normal') noter('ok', 'Retour sous les seuils');
    else noter(niveau, `${niveau === 'critique' ? 'ALERTE CRITIQUE' : 'Seuil dépassé'} : CO₂ ${co2} ppm, PM2.5 ${pm25} µg/m³`);
  }
  s.niveau = niveau;
}

// Une "photo" de l'état, pour l'affichage React
function instantane(s) {
  return {
    heure: heureDe(s.minute),
    mesure: { ...s.mesure },
    ventilation: s.ventilation,
    niveau: s.niveau,
    anticipe: s.anticipe,
    groupe: s.groupe !== null,
    historique: [...s.historique],
    prevision: s.prevision,
  };
}

// =============================================================
//  Le hook React : c'est lui que les composants utilisent
// =============================================================
export function useNexus() {
  const sim = useRef(null);
  if (sim.current === null) sim.current = creerEtat();

  const [generation, setGeneration] = useState('2046');
  const generationRef = useRef('2046');
  const [donnees, setDonnees] = useState(() => instantane(sim.current));
  const [journal, setJournal] = useState([]);

  function noter(type, texte) {
    const entree = { id: Math.random(), heure: heureDe(sim.current.minute), type, texte };
    setJournal((ancien) => [entree, ...ancien].slice(0, 30));
  }

  // Toutes les secondes : une minute passe, la balise mesure et réagit
  useEffect(() => {
    const minuteur = setInterval(() => {
      avancer(sim.current);
      reagir(sim.current, generationRef.current, noter);
      setDonnees(instantane(sim.current));
    }, 1000);
    return () => clearInterval(minuteur);
  }, []);

  function changerGeneration(g) {
    generationRef.current = g;
    setGeneration(g);
    if (g === '2006') sim.current.ventilation = false;
    noter('info', `Génération ${g} activée`);
    reagir(sim.current, g, noter);
    setDonnees(instantane(sim.current));
  }

  // Le bouton demandé par le défi : la réaction est IMMÉDIATE
  function simulerDepassement() {
    const s = sim.current;
    s.co2 = Math.max(s.co2, 1250);
    s.visiteurs += 35;
    s.groupe = { taille: 35, restant: 30 };
    mesurer(s);
    s.historique.push({ minute: s.minute + 0.01, co2: s.mesure.co2 });
    noter('info', 'Simulation : dépassement forcé (salle saturée)');
    reagir(s, generationRef.current, noter);
    setDonnees(instantane(s));
  }

  // Scénario réaliste : un groupe entre, le CO₂ monte progressivement
  function arriveeGroupe() {
    const s = sim.current;
    s.groupe = { taille: 35, restant: 35 };
    noter('info', 'Un groupe scolaire de 35 élèves entre dans la salle');
    reagir(s, generationRef.current, noter);
    setDonnees(instantane(s));
  }

  return { donnees, generation, journal, changerGeneration, simulerDepassement, arriveeGroupe };
}