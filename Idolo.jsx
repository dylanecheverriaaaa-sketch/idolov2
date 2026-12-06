import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Trophy, Zap, Brain, Users, Dumbbell, Target, ChevronRight, RotateCcw,
  Wallet, Shirt, Globe, Award, Newspaper, Handshake, Flag, ShieldAlert,
  Home, BarChart3, User, Briefcase, Menu, Play, FastForward, Heart, Activity, Save,
} from "lucide-react";

/* =========================================================================
   IDOLO v2 — Modo carrera de futbolista basado en decisiones.
   Módulos (en orden): DATOS · UTILIDADES · MUNDO (planteles) · EVENTOS ·
   TORNEOS Y FORMATOS · PARTIDOS · MINIJUEGOS · UI · APP.
   ========================================================================= */

// =========================== DATOS ===========================

const NACIONALIDADES = [
  "Argentina", "Brasil", "Uruguay", "Chile", "Colombia", "Paraguay", "Perú",
  "España", "Portugal", "Inglaterra", "Francia", "Alemania", "Italia",
  "Países Bajos", "Bélgica", "Croacia", "Serbia", "Estados Unidos", "México",
  "Japón", "Corea del Sur", "Marruecos", "Senegal", "Ghana", "Nigeria", "Egipto",
];

// El orden de POSICIONES es el índice que usan los planteles (0..9).
const POSICIONES = [
  "Portero", "Defensa Central", "Lateral Derecho", "Lateral Izquierdo",
  "Mediocentro Defensivo", "Mediocentro", "Mediapunta",
  "Extremo Derecho", "Extremo Izquierdo", "Delantero Centro",
];
const SIGLA_POS = ["POR", "DFC", "LD", "LI", "MCD", "MC", "MP", "ED", "EI", "DC"];
const ONCE_SLOTS = [0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9];          // 11 titulares (4-2-1-3 / 4-3-3 mixto)
const PLANTILLA_BASE = [0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9]; // 24 jugadores

const TORNEOS_SELECCIONES = ["Copa del Mundo", "Eurocopa / Copa América"];

// Nombres de ligas "especiales" con formato propio.
const LPF = "Liga Profesional Argentina";
const PN = "Primera Nacional";
const PB = "Primera B (Tercera División)";
const PC = "Primera C (Cuarta División)";
const RESTO = "Resto del Mundo";

const CUPOS_UEFA = { "UEFA Champions League": [1, 4], "UEFA Europa League": [5, 6], "UEFA Conference League": [7, 7] };
const CUPOS_UEFA_CHICA = { "UEFA Champions League": [1, 1], "UEFA Europa League": [2, 2], "UEFA Conference League": [3, 3] };

// Los clubes están ordenados de mayor a menor fuerza inicial.
// rango = [fuerza del mejor club, fuerza del peor club] (escala de la "media" de jugadores).
const LIGAS = {
  "Premier League": {
    pais: "Inglaterra", nivel: 1, rango: [90, 72], nombres: "en", continental: "UEFA", cupos: CUPOS_UEFA,
    copa: "FA Cup", copaLiga: "Carabao Cup", supercopa: "FA Community Shield",
    clubes: ["Arsenal", "Manchester City", "Liverpool", "Manchester United", "Chelsea", "Tottenham Hotspur", "Newcastle United", "Aston Villa", "West Ham United", "Brighton & Hove Albion", "Everton", "Wolverhampton Wanderers", "Crystal Palace", "Fulham", "Brentford", "Nottingham Forest"],
  },
  LaLiga: {
    pais: "España", nivel: 1, rango: [90, 68], nombres: "es", continental: "UEFA", cupos: CUPOS_UEFA,
    copa: "Copa del Rey", supercopa: "Supercopa de España",
    clubes: ["Real Madrid", "Barcelona", "Atlético de Madrid", "Real Sociedad", "Sevilla", "Real Betis", "Villarreal", "Athletic Club", "Valencia", "Girona", "Celta de Vigo", "Osasuna", "Rayo Vallecano", "Getafe", "Mallorca", "Las Palmas"],
  },
  "Serie A": {
    pais: "Italia", nivel: 1, rango: [88, 66], nombres: "it", continental: "UEFA", cupos: CUPOS_UEFA,
    copa: "Copa Italia", supercopa: "Supercoppa Italiana",
    clubes: ["Inter de Milán", "AC Milan", "Juventus", "Napoli", "Roma", "Lazio", "Atalanta", "Fiorentina", "Bologna", "Torino", "Udinese", "Sassuolo", "Genoa", "Cagliari", "Empoli", "Monza"],
  },
  Bundesliga: {
    pais: "Alemania", nivel: 1, rango: [88, 66], nombres: "de", continental: "UEFA", cupos: CUPOS_UEFA,
    copa: "DFB-Pokal", supercopa: "DFL-Supercup",
    clubes: ["Bayern Múnich", "Borussia Dortmund", "RB Leipzig", "Bayer Leverkusen", "Eintracht Frankfurt", "Wolfsburgo", "Borussia Mönchengladbach", "Union Berlin", "Friburgo", "Hoffenheim", "Mainz 05", "Stuttgart", "Werder Bremen", "Augsburgo"],
  },
  "Ligue 1": {
    pais: "Francia", nivel: 1, rango: [84, 64], nombres: "fr", continental: "UEFA", cupos: CUPOS_UEFA,
    copa: "Copa de Francia", supercopa: "Trophée des Champions",
    clubes: ["Paris Saint-Germain", "Marsella", "Mónaco", "Lyon", "Lille", "Rennes", "Niza", "Lens", "Nantes", "Estrasburgo", "Montpellier", "Toulouse", "Reims", "Brest"],
  },
  Eredivisie: {
    pais: "Países Bajos", nivel: 1, rango: [78, 62], nombres: "nl", continental: "UEFA", cupos: CUPOS_UEFA_CHICA,
    copa: "Copa KNVB", supercopa: "Johan Cruyff Shield",
    clubes: ["Ajax", "PSV Eindhoven", "Feyenoord", "AZ Alkmaar", "FC Utrecht", "FC Twente", "Vitesse", "Heerenveen"],
  },
  "Primeira Liga": {
    pais: "Portugal", nivel: 1, rango: [80, 64], nombres: "pt", continental: "UEFA", cupos: CUPOS_UEFA_CHICA,
    copa: "Taça de Portugal", supercopa: "Supertaça Cândido de Oliveira",
    clubes: ["Benfica", "Porto", "Sporting CP", "Braga", "Vitória de Guimarães", "Boavista"],
  },
  // Argentina: 30 clubes de la Liga Profesional 2026, 36 de la Primera Nacional 2026 y 22 de la Primera B 2026.
  [LPF]: {
    pais: "Argentina", nivel: 1, rango: [80, 56], nombres: "ar", continental: "CONMEBOL", formato: "lpf",
    copa: "Copa Argentina",
    clubes: [
      "River Plate", "Boca Juniors", "Racing Club", "Estudiantes de La Plata", "Vélez Sarsfield",
      "Rosario Central", "Independiente", "San Lorenzo", "Talleres de Córdoba", "Lanús",
      "Huracán", "Argentinos Juniors", "Belgrano", "Newell's Old Boys", "Defensa y Justicia",
      "Gimnasia y Esgrima La Plata", "Platense", "Unión de Santa Fe", "Independiente Rivadavia", "Tigre",
      "Instituto", "Barracas Central", "Banfield", "Central Córdoba (SdE)", "Atlético Tucumán",
      "Sarmiento de Junín", "Deportivo Riestra", "Gimnasia y Esgrima Mendoza", "Estudiantes de Río Cuarto", "Aldosivi",
    ],
  },
  [PN]: {
    pais: "Argentina", nivel: 2, rango: [60, 45], nombres: "ar", continental: null, formato: "pn",
    copa: "Copa Argentina",
    clubes: [
      "Colón", "Godoy Cruz", "Quilmes", "Patronato", "San Martín de San Juan", "Atlético de Rafaela",
      "All Boys", "Ferro Carril Oeste", "Chacarita Juniors", "Nueva Chicago", "Atlanta", "Almagro",
      "Temperley", "Deportivo Madryn", "Deportivo Morón", "Chaco For Ever", "Estudiantes de Buenos Aires",
      "Racing de Córdoba", "Los Andes", "Mitre de Santiago del Estero", "Almirante Brown", "Ciudad de Bolívar",
      "Central Norte", "San Telmo", "San Miguel", "Defensores de Belgrano", "Acassuso",
      "San Martín de Tucumán", "Gimnasia de Jujuy", "Güemes", "Tristán Suárez", "Agropecuario",
      "Gimnasia y Tiro", "Deportivo Maipú", "Colegiales", "Midland",
    ],
  },
  [PB]: {
    pais: "Argentina", nivel: 3, rango: [48, 36], nombres: "ar", continental: null, formato: "pb",
    copa: "Copa Argentina",
    clubes: [
      "Sportivo Italiano", "Argentino de Merlo", "Excursionistas", "Laferrere", "Talleres de Remedios de Escalada", "Villa Dálmine",
      "Real Pilar", "Flandria", "San Martín de Burzaco", "Arsenal de Sarandí", "Brown de Adrogué", "Villa San Carlos",
      "Deportivo Liniers", "Deportivo Merlo", "Deportivo Armenio", "Comunicaciones", "UAI Urquiza", "Defensores Unidos",
      "Argentino de Quilmes", "Dock Sud", "Camioneros", "Ituzaingó",
    ],
  },
  [PC]: {
    pais: "Argentina", nivel: 4, rango: [38, 28], nombres: "ar", continental: null,
    copa: "Copa Argentina",
    clubes: [
      "Fénix", "Sacachispas", "Puerto Nuevo", "Defensores de Cambaceres", "Berazategui", "Deportivo Paraguayo",
      "Muñiz", "Yupanqui", "Centro Español", "Lamadrid", "Claypole", "Deportivo Español",
      "Atlas", "Victoriano Arenas", "Deportivo Metalúrgico", "Luján", "Cañuelas", "Deportivo Camioneros del Sur",
    ],
  },
  "Brasileirão Série A": {
    pais: "Brasil", nivel: 1, rango: [78, 62], nombres: "br", continental: "CONMEBOL",
    cupos: { "Copa Libertadores": [1, 4], "Copa Sudamericana": [5, 8] },
    copa: "Copa do Brasil", supercopa: "Supercopa do Brasil",
    clubes: ["Flamengo", "Palmeiras", "São Paulo", "Corinthians", "Grêmio", "Internacional", "Fluminense", "Santos", "Atlético Mineiro", "Botafogo"],
  },
  "Major League Soccer": {
    pais: "Estados Unidos", nivel: 1, rango: [70, 58], nombres: "us", continental: "CONCACAF",
    cupos: { "Concacaf Champions Cup": [1, 2] },
    copa: "US Open Cup",
    clubes: ["Inter Miami", "LA Galaxy", "LAFC", "Seattle Sounders", "Atlanta United", "New York City FC"],
  },
  // Clubes de otras confederaciones: solo sirven como rivales en el Mundial de Clubes y la Copa Intercontinental.
  [RESTO]: {
    pais: "Mundo", nivel: 1, rango: [70, 60], nombres: "en", continental: null, jugable: false,
    clubes: ["Al Ahly", "Wydad Casablanca", "Al Hilal", "Al Ain", "Urawa Red Diamonds", "Monterrey", "Auckland City", "Espérance de Tunis"],
  },
};

const COMPETICIONES_CONTINENTALES = {
  UEFA: ["UEFA Champions League", "UEFA Europa League", "UEFA Conference League"],
  CONMEBOL: ["Copa Libertadores", "Copa Sudamericana"],
  CONCACAF: ["Concacaf Champions Cup"],
};
const CONFED_DE_COMP = {
  "UEFA Champions League": "UEFA", "UEFA Europa League": "UEFA", "UEFA Conference League": "UEFA",
  "Copa Libertadores": "CONMEBOL", "Copa Sudamericana": "CONMEBOL", "Concacaf Champions Cup": "CONCACAF",
};

// Zonas reales 2026 (Liga Profesional y Primera Nacional) y clásicos interzonales.
const ZONAS_LPF_INI = {
  A: ["Boca Juniors", "Independiente", "San Lorenzo", "Deportivo Riestra", "Talleres de Córdoba", "Instituto", "Platense", "Estudiantes de La Plata", "Gimnasia y Esgrima Mendoza", "Vélez Sarsfield", "Newell's Old Boys", "Unión de Santa Fe", "Lanús", "Central Córdoba (SdE)", "Defensa y Justicia"],
  B: ["River Plate", "Racing Club", "Huracán", "Barracas Central", "Belgrano", "Estudiantes de Río Cuarto", "Independiente Rivadavia", "Gimnasia y Esgrima La Plata", "Tigre", "Argentinos Juniors", "Sarmiento de Junín", "Rosario Central", "Banfield", "Atlético Tucumán", "Aldosivi"],
};
const CLASICOS_LPF = [
  ["Boca Juniors", "River Plate"], ["Independiente", "Racing Club"], ["San Lorenzo", "Huracán"],
  ["Deportivo Riestra", "Barracas Central"], ["Talleres de Córdoba", "Belgrano"], ["Instituto", "Estudiantes de Río Cuarto"],
  ["Platense", "Tigre"], ["Estudiantes de La Plata", "Gimnasia y Esgrima La Plata"], ["Gimnasia y Esgrima Mendoza", "Independiente Rivadavia"],
  ["Vélez Sarsfield", "Argentinos Juniors"], ["Newell's Old Boys", "Rosario Central"], ["Unión de Santa Fe", "Atlético Tucumán"],
  ["Lanús", "Banfield"], ["Central Córdoba (SdE)", "Sarmiento de Junín"], ["Defensa y Justicia", "Aldosivi"],
];
const ZONAS_PN_INI = {
  A: ["All Boys", "Ferro Carril Oeste", "Deportivo Madryn", "Chaco For Ever", "Deportivo Morón", "Estudiantes de Buenos Aires", "Racing de Córdoba", "Los Andes", "Mitre de Santiago del Estero", "Almirante Brown", "Ciudad de Bolívar", "Colón", "Central Norte", "Godoy Cruz", "San Telmo", "San Miguel", "Defensores de Belgrano", "Acassuso"],
  B: ["Nueva Chicago", "Chacarita Juniors", "Atlanta", "San Martín de Tucumán", "Gimnasia de Jujuy", "Almagro", "San Martín de San Juan", "Temperley", "Güemes", "Tristán Suárez", "Agropecuario", "Patronato", "Gimnasia y Tiro", "Deportivo Maipú", "Quilmes", "Colegiales", "Atlético de Rafaela", "Midland"],
};
// Clubes de la Primera C que reemplazan a los que descienden de la Primera B.
const POOL_PRIMERA_C = ["Fénix", "Sacachispas", "Puerto Nuevo", "Deportivo Metalúrgico", "Victoriano Arenas", "Atlas", "Deportivo Paraguayo", "Muñiz", "Yupanqui", "Centro Español", "Lamadrid", "Leones de Rosario"];

// Apellidos por región (los planteles son generados: nombres ficticios).
const NOMBRES = {
  ar: ["Fernández", "González", "Rodríguez", "López", "Martínez", "Pérez", "Gómez", "Sánchez", "Romero", "Díaz", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Aguirre", "Castro", "Giménez", "Cabrera", "Molina", "Ortiz", "Silva", "Núñez", "Luna", "Rojas", "Vega", "Ríos", "Peralta", "Sosa", "Páez", "Domínguez", "Villalba", "Paredes", "Cáceres", "Maidana", "Quiroga"],
  br: ["Silva", "Santos", "Oliveira", "Souza", "Lima", "Pereira", "Costa", "Ferreira", "Rodrigues", "Almeida", "Nascimento", "Araújo", "Ribeiro", "Carvalho", "Gomes", "Martins", "Rocha", "Barbosa", "Moreira", "Cardoso", "Teixeira", "Mendes", "Correia", "Cavalcante", "Dias"],
  es: ["García", "Hernández", "Moreno", "Muñoz", "Jiménez", "Navarro", "Serrano", "Gil", "Blanco", "Iglesias", "Ortega", "Delgado", "Marín", "Prieto", "Santana", "Vidal", "Campos", "Pascual", "Ibáñez", "Lorente"],
  en: ["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Johnson", "Davies", "Robinson", "Wright", "Thompson", "Evans", "Walker", "White", "Roberts", "Green", "Hall", "Wood", "Jackson", "Clarke", "Turner", "Hughes", "Edwards", "Hill", "Moore"],
  it: ["Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco", "Bruno", "Gallo", "Conti", "De Luca", "Giordano", "Mancini", "Rizzo", "Lombardi", "Moretti"],
  de: ["Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", "Koch", "Richter", "Klein", "Wolf", "Neumann", "Schwarz", "Zimmermann", "Braun", "Krüger"],
  fr: ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier"],
  nl: ["de Jong", "Jansen", "de Vries", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "de Boer", "Mulder", "de Groot", "Bos", "Vos", "Peters", "Hendriks", "van Leeuwen", "Dekker", "Brouwer", "de Wit"],
  pt: ["Silva", "Santos", "Ferreira", "Pereira", "Oliveira", "Costa", "Rodrigues", "Martins", "Jesus", "Sousa", "Fernandes", "Gonçalves", "Gomes", "Lopes", "Marques", "Alves", "Almeida", "Ribeiro", "Pinto"],
  us: ["Johnson", "Miller", "Davis", "Garcia", "Rodriguez", "Martinez", "Anderson", "Taylor", "Thomas", "Moore", "Jackson", "Lee", "Harris", "Clark", "Lewis", "Walker", "Young", "Allen", "King", "Scott"],
};
const INICIALES = "ABCDEFGHJKLMNPRSTVW";

const ligasJugables = () => Object.keys(LIGAS).filter((l) => LIGAS[l].jugable !== false);

// =========================== UTILIDADES ===========================

const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const promedio = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
const fmtEuro = (v) => `€${Math.round(v).toLocaleString("es-ES")}`;

function mezclar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
}
function poisson(lambda) {
  const L = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return k - 1;
}
const golesEsperados = (pa, pb) => clamp(1.3 * Math.pow(pa / pb, 1.6), 0.3, 3.4);

function aplicarDelta(p, d = {}) {
  const n = { ...p };
  if (d.tecnica) n.tecnica = clamp(p.tecnica + d.tecnica);
  if (d.fisicoAtributo) n.fisicoAtributo = clamp(p.fisicoAtributo + d.fisicoAtributo);
  if (d.mentalidad) n.mentalidad = clamp(p.mentalidad + d.mentalidad);
  if (d.moral) n.moral = clamp(p.moral + d.moral);
  if (d.estadoFisico) n.estadoFisico = clamp(p.estadoFisico + d.estadoFisico);
  if (d.confianzaDT) n.confianzaDT = clamp(p.confianzaDT + d.confianzaDT);
  if (d.popularidad) n.popularidad = clamp(p.popularidad + d.popularidad);
  if (d.reputacion) n.reputacion = clamp(p.reputacion + d.reputacion, 0, 100);
  if (d.interes) n.interesClubes = clamp((p.interesClubes || 0) + d.interes, 0, 100);
  if (d.dinero) n.dinero = (p.dinero || 0) + d.dinero;
  if (d.valorMercado) n.valorMercado = Math.max(0, p.valorMercado + d.valorMercado);
  const media = Math.round((n.tecnica + n.fisicoAtributo + n.mentalidad) / 3);
  n.media = Math.min(media, n.potencial);
  return n;
}

// ---------- Guardado automático ----------

const CLAVE_GUARDADO = "idolo-save-v8";

async function cargarPartida() {
  try {
    const r = await window.storage.get(CLAVE_GUARDADO);
    return r ? JSON.parse(r.value) : null;
  } catch (e) {
    return null;
  }
}
async function guardarPartida(payload) {
  try {
    await window.storage.set(CLAVE_GUARDADO, JSON.stringify(payload), false);
  } catch (e) {
    /* guardado best-effort */
  }
}
async function borrarPartida() {
  try {
    const r = await window.storage.get(CLAVE_GUARDADO);
    if (r) await window.storage.delete(CLAVE_GUARDADO);
  } catch (e) {}
}

// =========================== MUNDO (planteles) ===========================
// Cada jugador es un arreglo compacto: [nombre, posición(0-9), edad, media, potencial].
// Los planteles se generan (nombres ficticios). Para usar planteles reales alcanza con
// reemplazar MUNDO.planteles[club] por una lista con ese mismo formato.

let MUNDO = null;
function setMundo(m) { MUNDO = m; if (MUNDO) MUNDO.cache = {}; }
const getMundo = () => MUNDO;

function clubesDe(liga) { return (MUNDO && MUNDO.ligas && MUNDO.ligas[liga]) || LIGAS[liga].clubes; }
function ligaDeClub(club) {
  if (MUNDO && MUNDO.cache.liga && MUNDO.cache.liga[club]) return MUNDO.cache.liga[club];
  const hallada = Object.keys(LIGAS).find((l) => clubesDe(l).includes(club)) || null;
  if (MUNDO) { MUNDO.cache.liga = MUNDO.cache.liga || {}; MUNDO.cache.liga[club] = hallada; }
  return hallada;
}

function nombreAleatorio(region) {
  const reg = Math.random() < 0.85 ? region : pick(Object.keys(NOMBRES));
  return `${INICIALES[Math.floor(Math.random() * INICIALES.length)]}. ${pick(NOMBRES[reg])}`;
}

function crearPlantel(base, region) {
  const jug = [];
  const vistos = {};
  PLANTILLA_BASE.forEach((pos) => {
    const k = vistos[pos] || 0;
    vistos[pos] = k + 1;
    const titulares = pos === 1 ? 2 : 1;
    const esTitular = k < titulares;
    const edad = esTitular ? randInt(21, 34) : randInt(17, 33);
    const media = Math.round(clamp(esTitular ? base + rand(-3, 3) : base - rand(5, 13), 25, 95));
    const pot = edad <= 23 ? media + randInt(3, 12) : media + randInt(0, 2);
    jug.push([nombreAleatorio(region), pos, edad, media, Math.min(99, pot)]);
  });
  return jug;
}

function onceDe(plantel) {
  const usados = new Set();
  const once = [];
  ONCE_SLOTS.forEach((pos) => {
    let mejor = -1;
    plantel.forEach((x, i) => { if (!usados.has(i) && x[1] === pos && (mejor < 0 || x[3] > plantel[mejor][3])) mejor = i; });
    if (mejor < 0) plantel.forEach((x, i) => { if (!usados.has(i) && (mejor < 0 || x[3] > plantel[mejor][3])) mejor = i; });
    usados.add(mejor);
    once.push(plantel[mejor]);
  });
  return once;
}

function crearMundo() {
  const m = { ligas: {}, planteles: {}, zonas: {}, palmares: { ligas: {}, continental: {}, inter: null }, prom: {}, cache: {} };
  Object.entries(LIGAS).forEach(([l, d]) => {
    m.ligas[l] = [...d.clubes];
    const n = d.clubes.length;
    d.clubes.forEach((c, i) => {
      const base = d.rango[0] - (n > 1 ? i / (n - 1) : 0) * (d.rango[0] - d.rango[1]);
      m.planteles[c] = crearPlantel(base, d.nombres);
      if (l === LPF) {
        m.prom[c] = [0, 1, 2].map(() => ({ pts: Math.round(30 * (0.9 + ((base - 56) / 24) * 0.9) + rand(-4, 4)), pj: 30 }));
      }
    });
    m.palmares.ligas[l] = { campeon: d.clubes[0], copa: d.clubes[1] || d.clubes[0] };
    if (l === LPF) {
      // Punto de partida realista: Supercopa Internacional entre el campeón de Liga y el del Trofeo de Campeones.
      m.palmares.ligas[l] = { campeon: "Rosario Central", segundo: "Estudiantes de La Plata", trofeo: "Estudiantes de La Plata", copa: "Estudiantes de La Plata", supercopaArg: "Estudiantes de La Plata", supercopaInt: null };
    }
  });
  m.zonas[LPF] = { A: [...ZONAS_LPF_INI.A], B: [...ZONAS_LPF_INI.B] };
  m.zonas[PN] = { A: [...ZONAS_PN_INI.A], B: [...ZONAS_PN_INI.B] };
  return m;
}

function poderClub(liga, equipo) {
  if (MUNDO && MUNDO.planteles[equipo]) {
    const c = MUNDO.cache;
    if (c[equipo] !== undefined) return c[equipo];
    const v = clamp(Math.round(promedio(onceDe(MUNDO.planteles[equipo]).map((x) => x[3])) * 10) / 10, 25, 95);
    c[equipo] = v;
    return v;
  }
  const l = LIGAS[liga];
  if (!l) return 60;
  const lista = clubesDe(liga);
  const idx = Math.max(0, lista.indexOf(equipo));
  return l.rango[0] - (lista.length > 1 ? idx / (lista.length - 1) : 0) * (l.rango[0] - l.rango[1]);
}

// Media del titular más flojo en la posición del jugador (lo que hay que superar).
function umbralTitular(j) {
  const pl = MUNDO && MUNDO.planteles[j.equipo];
  if (!pl) return poderClub(j.liga, j.equipo);
  const pos = POSICIONES.indexOf(j.posicion);
  const ps = pl.filter((x) => x[1] === pos).sort((a, b) => b[3] - a[3]);
  const cuenta = pos === 1 ? 2 : 1;
  return (ps[cuenta - 1] || ps[ps.length - 1] || [0, 0, 0, 50])[3];
}

function probTitular(j) {
  const rel = j.media - (umbralTitular(j) - 4);
  return clamp(0.5 + rel / 40 + ((j.confianzaDT || 50) - 50) / 200 + ((j.estadoFisico || 70) - 70) / 300, 0.05, 0.97);
}

function textoRol(j) {
  const p = probTitular(j);
  return p > 0.8 ? "Figura del equipo" : p > 0.6 ? "Titular habitual" : p > 0.4 ? "En disputa por el puesto" : p > 0.2 ? "Rotación" : "Suplente";
}

// Nombre de un titular del club en la posición dada (para relatar goles).
function nombreDeTitular(club, pos) {
  const pl = MUNDO && MUNDO.planteles[club];
  if (!pl) return club;
  const once = onceDe(pl);
  const cand = once.filter((x) => x[1] === pos);
  return (cand.length ? pick(cand) : pick(once))[0];
}
function goleadorDe(club) {
  const pl = MUNDO && MUNDO.planteles[club];
  if (!pl) return club;
  const once = onceDe(pl);
  const pesos = once.map((x) => ({ x, w: (SHARE_GOL[POSICIONES[x[1]]] || 0.05) * (0.5 + x[3] / 100) }));
  const total = pesos.reduce((a, b) => a + b.w, 0);
  let r = Math.random() * total;
  for (const o of pesos) { r -= o.w; if (r <= 0) return o.x[0]; }
  return once[9][0];
}

function evolucionarMundo() {
  if (!MUNDO) return;
  const nuevo = {};
  Object.keys(MUNDO.planteles).forEach((club) => {
    const liga = ligaDeClub(club) || LPF;
    const base = poderClub(liga, club);
    const region = (LIGAS[liga] && LIGAS[liga].nombres) || "ar";
    nuevo[club] = MUNDO.planteles[club].map((x) => {
      let [n, p, e, m, t] = x;
      e += 1;
      const g = e <= 21 ? rand(2, 5) : e <= 25 ? rand(0.5, 2.5) : e <= 29 ? rand(-1, 1) : e <= 32 ? rand(-2, 0) : rand(-3.5, -1);
      m = Math.round(m + g);
      if (g > 0) m = Math.min(m, Math.max(t, x[3]));
      m = clamp(m, 25, 95);
      t = Math.max(t, m);
      if (e >= 36 || (e >= 33 && Math.random() < 0.25)) {
        const mn = Math.round(clamp(base - rand(8, 16), 25, 90));
        return [nombreAleatorio(region), p, randInt(17, 19), mn, Math.min(99, mn + randInt(8, 22))];
      }
      return [n, p, e, m, t];
    });
  });
  MUNDO.planteles = nuevo;
  MUNDO.cache = {};
}

// ---------- Zonas y clásicos de Argentina ----------

function repartirZonas(liga) {
  const zonas = MUNDO.zonas[liga];
  const lista = clubesDe(liga);
  ["A", "B"].forEach((z) => { zonas[z] = zonas[z].filter((c) => lista.includes(c)); });
  lista.forEach((c) => {
    if (!zonas.A.includes(c) && !zonas.B.includes(c)) (zonas.A.length <= zonas.B.length ? zonas.A : zonas.B).push(c);
  });
  return zonas;
}

function armarClasicos(zonas) {
  const mapa = {};
  CLASICOS_LPF.forEach(([a, b]) => {
    const enA = zonas.A.includes(a) && zonas.B.includes(b), enB = zonas.A.includes(b) && zonas.B.includes(a);
    if (enA || enB) { mapa[a] = b; mapa[b] = a; }
  });
  const libresA = zonas.A.filter((c) => !mapa[c]);
  const libresB = zonas.B.filter((c) => !mapa[c]);
  for (let i = 0; i < Math.min(libresA.length, libresB.length); i++) { mapa[libresA[i]] = libresB[i]; mapa[libresB[i]] = libresA[i]; }
  return mapa;
}

// ---------- Eventos de temporada (10-20 posibles, se sortean 12 por temporada) ----------

const EVENTOS = [
  {
    id: "entrenamiento", categoria: "Entrenamiento", icon: Dumbbell,
    titulo: "Entrenamiento exigente", texto: "El cuerpo técnico plantea una semana de trabajo intenso.",
    condicion: () => true,
    opciones: [
      { label: "Dar el máximo en cada ejercicio", result: "Terminás agotado, pero el cuerpo técnico toma nota.", delta: { fisicoAtributo: 4, estadoFisico: -10, confianzaDT: 3 } },
      { label: "Dosificar el esfuerzo", result: "Cuidás el cuerpo pensando en el resto de la temporada.", delta: { estadoFisico: 6, confianzaDT: -2 } },
      { label: "Pedir una sesión extra individual", result: "Te quedás después del entrenamiento a trabajar solo.", delta: { tecnica: 5, estadoFisico: -8, moral: 2 } },
    ],
  },
  {
    id: "entrevista", categoria: "Entrevista", icon: Newspaper,
    titulo: "Entrevista post-partido", texto: "Un canal te pide unas palabras apenas termina el partido.",
    condicion: () => true,
    opciones: [
      { label: "Elogiar al equipo", result: "Hablás del grupo por encima de lo individual.", delta: { popularidad: 4, moral: 2 } },
      { label: "Hablar de tus metas personales", result: "Dejás en claro hacia dónde querés llegar.", delta: { popularidad: 2, reputacion: 3, moral: -1 } },
      { label: "Criticar el arbitraje", result: "Tu declaración genera repercusión, pero incomoda al club.", delta: { popularidad: 6, confianzaDT: -3 } },
      { label: "No hacer declaraciones", result: "Preferís el silencio esta vez.", delta: { moral: 1 } },
    ],
  },
  {
    id: "prensa", categoria: "Conferencia de prensa", icon: Newspaper,
    titulo: "Pregunta incómoda en conferencia", texto: "Un periodista te presiona sobre tu continuidad en el club.",
    condicion: (p) => p.edad >= 18,
    opciones: [
      { label: "Responder con humor", result: "Bajás la tensión con una broma y la sala se ríe.", delta: { popularidad: 5 } },
      { label: "Responder con seriedad", result: "Das una respuesta madura y directa.", delta: { reputacion: 3 } },
      { label: "Evadir la pregunta", result: "Cambiás de tema sin comprometerte.", delta: { moral: 2, popularidad: -2 } },
      { label: "Confrontar al periodista", result: "Te plantás y el cruce se hace viral.", delta: { popularidad: 8, reputacion: -5 } },
    ],
  },
  {
    id: "lesion_riesgo", categoria: "Lesión", icon: ShieldAlert,
    titulo: "Molestia física antes de un partido clave", texto: "Sentís una molestia muscular a dos días de un partido importante.",
    condicion: () => true,
    opciones: [
      { label: "Jugar igual", result: "Decidís jugar. El cuerpo técnico valora el gesto.", delta: { confianzaDT: 5, estadoFisico: -18 }, riesgoLesion: 0.35 },
      { label: "Avisar al cuerpo médico y parar", result: "Preferís cuidarte. El médico lo agradece.", delta: { estadoFisico: 12, confianzaDT: -4 } },
      { label: "Pedir una infiltración", result: "Te infiltran para llegar al partido sin sentir dolor.", delta: { confianzaDT: 8, estadoFisico: -22 }, riesgoLesion: 0.5 },
    ],
  },
  {
    id: "suspension", categoria: "Suspensión", icon: ShieldAlert,
    titulo: "Sanción del comité disciplinario", texto: "El comité disciplinario revisa tu expulsión del último partido.",
    condicion: (p) => p.rojas > 0,
    opciones: [
      { label: "Apelar la sanción", result: "Presentás una apelación formal.", delta: { dinero: -1000 } },
      { label: "Aceptar la sanción", result: "Cumplís la fecha de suspensión sin reclamar.", delta: { moral: -2 } },
      { label: "Pedir respaldo público del club", result: "El club emite un comunicado a tu favor.", delta: { popularidad: 3, confianzaDT: 2 } },
    ],
  },
  {
    id: "rumor_transferencia", categoria: "Rumor de transferencia", icon: Newspaper,
    titulo: "Rumores de fichaje en la prensa", texto: "Un medio asegura que un club grande pregunta por vos.",
    condicion: (p) => p.edad >= 19,
    opciones: [
      { label: "Alimentar el rumor", result: "No lo desmentís y el ruido mediático crece.", delta: { popularidad: 6, interes: 12, confianzaDT: -3 } },
      { label: "Desmentirlo públicamente", result: "Aclarás que estás enfocado en el club actual.", delta: { confianzaDT: 4, popularidad: -2 } },
      { label: "Pedirle al club una postura clara", result: "Exigís que la dirigencia se pronuncie.", delta: { reputacion: 2 } },
    ],
  },
  {
    id: "discusion_dt", categoria: "Discusión con el entrenador", icon: ShieldAlert,
    titulo: "Diferencias con el entrenador por los minutos", texto: "Sentís que no estás teniendo los minutos que merecés.",
    condicion: (p) => p.edad >= 18,
    opciones: [
      { label: "Reclamar en privado", result: "Hablás cara a cara con el entrenador.", delta: { confianzaDT: -3, moral: 2 } },
      { label: "Explotar en la conferencia", result: "Tu enojo se filtra a la prensa.", delta: { popularidad: 5, confianzaDT: -10 } },
      { label: "Aceptar el rol y trabajar en silencio", result: "Redoblás el esfuerzo en cada entrenamiento.", delta: { confianzaDT: 6, moral: -2 } },
      { label: "Pedir salir a préstamo", result: "Planteás la posibilidad de sumar minutos en otro club.", delta: { interes: 5, confianzaDT: -5 } },
    ],
  },
  {
    id: "vestuario", categoria: "Problemas con compañeros", icon: Users,
    titulo: "Tensión en el vestuario", texto: "Dos compañeros están en conflicto y el ambiente se siente pesado.",
    condicion: () => true,
    opciones: [
      { label: "Mediar en el conflicto", result: "Te ponés en el medio para bajar la tensión.", delta: { popularidad: 5, moral: 2 } },
      { label: "Mantenerte al margen", result: "Preferís no meterte.", delta: { moral: 1 } },
      { label: "Tomar partido por un compañero", result: "Te alineás con uno de los dos bandos.", delta: { popularidad: 3, moral: -3 } },
    ],
  },
  {
    id: "dirigentes", categoria: "Reunión con dirigentes", icon: Handshake,
    titulo: "Reunión con la dirigencia", texto: "Te citan para hablar del proyecto deportivo de cara al futuro.",
    condicion: (p) => p.edad >= 20,
    opciones: [
      { label: "Pedir refuerzos para el plantel", result: "Planteás tu visión sobre lo que necesita el equipo.", delta: { confianzaDT: 3, reputacion: 2 } },
      { label: "Ofrecerte como líder del vestuario", result: "Te postulás como referente del grupo.", delta: { popularidad: 4, moral: 3 } },
      { label: "Cuestionar la gestión deportiva", result: "Expresás tus dudas sobre las decisiones del club.", delta: { reputacion: 4, confianzaDT: -6 } },
    ],
  },
  {
    id: "patrocinador", categoria: "Patrocinador", icon: Wallet,
    titulo: "Propuesta de un patrocinador personal", texto: "Una marca deportiva te ofrece un contrato de imagen.",
    condicion: (p) => p.edad >= 17,
    opciones: [
      { label: "Firmar el contrato exclusivo", result: "Cerrás un acuerdo de imagen a largo plazo.", delta: { dinero: 8000, popularidad: 5 } },
      { label: "Negociar mejores términos", result: "Conseguís mejorar la oferta original.", delta: { dinero: 5000, popularidad: 2, moral: 2 } },
      { label: "Rechazar por conflicto de intereses", result: "Preferís no comprometerte con esa marca.", delta: { moral: 3 } },
    ],
  },
  {
    id: "objetivos_club", categoria: "Objetivos del club", icon: Flag,
    titulo: "El club fija los objetivos de la temporada", texto: "La dirigencia comunica al plantel las metas de este año.",
    condicion: () => true,
    opciones: [
      { label: "Comprometerte públicamente con el objetivo", result: "Asumís la presión frente a la afición.", delta: { confianzaDT: 5, popularidad: 3, moral: -2 } },
      { label: "Mantener un perfil bajo", result: "Preferís no hacer promesas públicas.", delta: { moral: 2 } },
    ],
  },
  {
    id: "capitania", categoria: "Reunión con dirigentes", icon: Award,
    titulo: "El club te ofrece la cinta de capitán", texto: "El entrenador y el vestuario coinciden en que deberías llevar la cinta.",
    condicion: (p) => p.reputacion >= 40 && p.edad >= 23,
    opciones: [
      { label: "Aceptar la capitanía", result: "Te convertís en el líder visible del equipo.", delta: { confianzaDT: 8, popularidad: 5, reputacion: 5 } },
      { label: "Declinar y cederla a un veterano", result: "Preferís que la lleve alguien con más recorrido.", delta: { moral: 2 } },
    ],
  },
  {
    id: "gol_polemico", categoria: "Entrevista", icon: Newspaper,
    titulo: "Gol polémico", texto: "Convertiste un gol que genera dudas por una posible mano.",
    condicion: (p) => p.goles > 0,
    opciones: [
      { label: "Celebrarlo igual", result: "El gol queda validado y lo celebrás sin culpa.", delta: { popularidad: 5, reputacion: -3 } },
      { label: "Pedirle al árbitro que lo anule", result: "Tu gesto de fair play da la vuelta al mundo.", delta: { reputacion: 8, popularidad: -3, confianzaDT: 3 } },
    ],
  },
  {
    id: "clasico", categoria: "Objetivos del club", icon: Flag,
    titulo: "Se acerca el partido más importante del año", texto: "La ciudad entera habla del clásico que se juega este fin de semana.",
    condicion: (p) => p.edad >= 18,
    opciones: [
      { label: "Motivar públicamente al equipo", result: "Salís a hablar frente a los medios antes del partido.", delta: { confianzaDT: 4, popularidad: 4, moral: 2 } },
      { label: "Mantener bajo perfil y enfocarte en lo tuyo", result: "Preferís concentrarte sin exponerte de más.", delta: { moral: 1 } },
    ],
  },
  {
    id: "convocatoria_seleccion", categoria: "Selección nacional", icon: Flag,
    titulo: "Convocatoria a la Selección Nacional", texto: `El cuerpo técnico de la Selección de tu país te cita para la próxima fecha FIFA.`,
    condicion: (p) => p.reputacion >= 30 && p.edad >= 17,
    opciones: [
      { label: "Aceptar la convocatoria", result: "Te sumás a la concentración con la Selección.", delta: { reputacion: 10, moral: 3 }, convocatoria: true },
      { label: "Pedir descanso por carga de partidos", result: "El club respalda tu decisión de no viajar.", delta: { estadoFisico: 10, reputacion: -5 } },
    ],
  },
  {
    id: "lesion_companero", categoria: "Lesión", icon: ShieldAlert,
    titulo: "Se lesiona un compañero de tu posición", texto: "El titular de tu puesto sufre una lesión de varias semanas.",
    condicion: () => true,
    opciones: [
      { label: "Asumir el protagonismo", result: "Te plantás como la primera opción del entrenador.", delta: { confianzaDT: 6, estadoFisico: -5 } },
      { label: "Ser cauteloso y esperar tu momento", result: "Preferís no forzar la situación.", delta: { moral: 1 } },
    ],
  },
  {
    id: "redes", categoria: "Entrevista", icon: Newspaper,
    titulo: "Post viral en redes sociales", texto: "Un video tuyo se volvió tendencia de un día para el otro.",
    condicion: () => true,
    opciones: [
      { label: "Responder con humor", result: "Seguís la corriente del video con una respuesta graciosa.", delta: { popularidad: 6 } },
      { label: "Ignorarlo", result: "Preferís no darle más entidad al tema.", delta: { moral: 1 } },
      { label: "Aclarar la situación con un comunicado", result: "Publicás un mensaje explicando el contexto.", delta: { reputacion: 3, popularidad: -1 } },
    ],
  },
  {
    id: "interes_extranjero", categoria: "Rumor de transferencia", icon: Globe,
    titulo: "Un club extranjero pregunta por vos", texto: "Tu representante te cuenta que un club de otra liga se interesó en tu situación.",
    condicion: (p) => p.edad >= 20,
    opciones: [
      { label: "Mostrarte abierto a la idea", result: "Le decís a tu representante que explore la posibilidad.", delta: { interes: 15, confianzaDT: -2 } },
      { label: "Cerrarte a la idea por ahora", result: "Preferís enfocarte en el presente.", delta: { confianzaDT: 3, interes: -10 } },
    ],
  },
  {
    id: "nacionalizacion", categoria: "Selección nacional", icon: Globe,
    titulo: "Posibilidad de nacionalizarte", texto: "Después de varias temporadas en el país, cumplís los requisitos para nacionalizarte.",
    condicion: (p) => (p.temporadasEnPaisExtranjero || 0) >= 5 && !p.nacionalidadSecundaria,
    opciones: [
      { label: "Iniciar el trámite de nacionalización", result: "Comenzás el proceso para tener una segunda nacionalidad deportiva.", delta: { reputacion: 3 }, nacionalizar: true },
      { label: "No hacerlo por ahora", result: "Preferís esperar antes de tomar la decisión.", delta: { moral: 1 } },
    ],
  },
  {
    id: "meta_personal", categoria: "Objetivos del club", icon: Target,
    titulo: "Te planteás una meta personal", texto: "Antes de que arranque la parte decisiva de la temporada, pensás en tus objetivos.",
    condicion: () => true,
    opciones: [
      { label: "Marcarte una meta ambiciosa", result: "Te exigís al máximo desde el primer día.", delta: { confianzaDT: -2, mentalidad: 3 } },
      { label: "Marcarte una meta moderada", result: "Preferís ir paso a paso.", delta: { moral: 2 } },
    ],
  },
];

// ---------- Eventos adicionales (garantizan 10+ eventos por temporada a cualquier edad) ----------

const EVENTOS_EXTRA = [
  {
    id: "psicologo", categoria: "Entrenamiento", icon: Brain,
    titulo: "Charla con el psicólogo deportivo", texto: "El club te ofrece una sesión para trabajar la presión de los partidos.",
    condicion: () => true,
    opciones: [
      { label: "Abrirte y trabajar a fondo", result: "Salís de la sesión con la cabeza más liviana.", delta: { mentalidad: 4, moral: 3 } },
      { label: "Ir solo por compromiso", result: "Cumplís con la sesión sin involucrarte demasiado.", delta: { moral: 1 } },
      { label: "Rechazar la propuesta", result: "Preferís resolver todo por tu cuenta.", delta: { mentalidad: -1, confianzaDT: -1 } },
    ],
  },
  {
    id: "familia", categoria: "Entrenamiento", icon: Heart,
    titulo: "Tu familia quiere verte más", texto: "Hace semanas que casi no ves a tus seres queridos por la carga de partidos.",
    condicion: () => true,
    opciones: [
      { label: "Tomarte un día libre para ellos", result: "Volvés al club con las pilas recargadas.", delta: { moral: 6, estadoFisico: 8, confianzaDT: -2 } },
      { label: "Invitarlos a un partido", result: "Te ven jugar desde la tribuna y rendís con ganas extra.", delta: { moral: 4, popularidad: 1 } },
      { label: "Priorizar el club esta semana", result: "Te enfocás al máximo, aunque la distancia pesa.", delta: { confianzaDT: 3, moral: -3 } },
    ],
  },
  {
    id: "hinchas", categoria: "Entrevista", icon: Users,
    titulo: "Hinchas esperando a la salida del club", texto: "Un grupo grande de hinchas te espera para sacarse fotos.",
    condicion: () => true,
    opciones: [
      { label: "Firmar autógrafos con todos", result: "Te vas tarde, pero la gente te adora.", delta: { popularidad: 6, estadoFisico: -3 } },
      { label: "Saludar rápido y seguir", result: "Un gesto breve y cercano.", delta: { popularidad: 2 } },
      { label: "Salir por otra puerta", result: "Evitás el tumulto, aunque alguno se queda con bronca.", delta: { popularidad: -3, estadoFisico: 2 } },
    ],
  },
  {
    id: "nutricion", categoria: "Entrenamiento", icon: Activity,
    titulo: "El nutricionista te propone un plan", texto: "El cuerpo médico quiere ajustar tu alimentación para rendir mejor.",
    condicion: () => true,
    opciones: [
      { label: "Seguirlo al pie de la letra", result: "Notás la diferencia en el cuerpo en pocas semanas.", delta: { fisicoAtributo: 3, estadoFisico: 8, moral: -1 } },
      { label: "Seguirlo a medias", result: "Mejorás un poco sin renunciar a tus gustos.", delta: { fisicoAtributo: 1, estadoFisico: 3 } },
      { label: "Ignorarlo", result: "Seguís comiendo como siempre y se nota en los entrenamientos.", delta: { estadoFisico: -6, confianzaDT: -2 } },
    ],
  },
  {
    id: "mentor", categoria: "Problemas con compañeros", icon: Handshake,
    titulo: "Un veterano te ofrece ser tu mentor", texto: "Un jugador experimentado del plantel quiere guiarte dentro y fuera de la cancha.",
    condicion: () => true,
    opciones: [
      { label: "Aceptar sus consejos", result: "Aprendés detalles que no se enseñan en las inferiores.", delta: { tecnica: 3, mentalidad: 3, popularidad: 1 } },
      { label: "Agradecer pero seguir tu camino", result: "Preferís construir tu propio estilo.", delta: { mentalidad: 1 } },
    ],
  },
  {
    id: "representante", categoria: "Reunión con dirigentes", icon: Briefcase,
    titulo: "Tu representante te propone un cambio de rumbo", texto: "Te sugiere que una agencia más grande podría abrirte puertas en el mercado.",
    condicion: (p) => p.edad >= 17,
    opciones: [
      { label: "Cambiar de agencia", result: "Firmás con una agencia con contactos en toda Europa y Sudamérica.", delta: { interes: 12, dinero: -2000, popularidad: 2 } },
      { label: "Seguir con tu representante actual", result: "Mantenés la relación de confianza de siempre.", delta: { moral: 2 } },
      { label: "Negociar mejores condiciones", result: "Conseguís un acuerdo más favorable sin cambiar nada.", delta: { dinero: 1500, interes: 4 } },
    ],
  },
];

const EVENTOS_TODOS = [...EVENTOS, ...EVENTOS_EXTRA];
const eventoPorId = (id) => EVENTOS_TODOS.find((e) => e.id === id);
function programarEventos(j, total) {
  const disp = EVENTOS_TODOS.filter((e) => e.condicion(j));
  const cantidad = Math.min(disp.length, 10 + Math.floor(Math.random() * 6)); // 10 a 15
  return mezclar(disp).slice(0, cantidad).map((e, i) => ({
    id: e.id,
    en: Math.max(1, Math.floor(((i + 1) * total) / (cantidad + 1))),
  }));
}

// Avanza el puntero de eventos saltando los que ya no aplican (condición falsa) y que ya les toca.
function avanzarEventos(temp, j) {
  let k = temp.eventoIdx;
  const fin = temp.idx >= temp.calendario.length;
  while (k < temp.eventos.length) {
    const ev = temp.eventos[k];
    const vencido = ev.en <= temp.idx || fin;
    if (!vencido) break;
    const def = eventoPorId(ev.id);
    if (def && def.condicion(j)) break;
    k++;
  }
  return { ...temp, eventoIdx: k };
}

function eventoPendiente(temp) {
  const ev = temp.eventos[temp.eventoIdx];
  if (!ev) return null;
  const fin = temp.idx >= temp.calendario.length;
  return ev.en <= temp.idx || fin ? eventoPorId(ev.id) : null;
}

function simularCompeticion(poder, rondas) {
  let ronda = 0;
  let final = false;
  let campeon = false;
  let penales = false;
  for (let i = 0; i < rondas; i++) {
    const prob = clamp(poder / 130, 0.35, 0.85);
    if (Math.random() < prob) {
      ronda++;
      if (i === rondas - 1) final = true;
    } else break;
  }
  if (final) {
    penales = Math.random() < 0.3;
    if (!penales) campeon = Math.random() < clamp(poder / 150, 0.35, 0.75);
  }
  return { ronda, final, campeon, penales };
}

// =========================== TORNEOS Y FORMATOS ===========================

const SHARE_GOL = {
  "Delantero Centro": 0.42, "Extremo Derecho": 0.28, "Extremo Izquierdo": 0.28, Mediapunta: 0.25,
  Mediocentro: 0.1, "Mediocentro Defensivo": 0.05, "Lateral Derecho": 0.04, "Lateral Izquierdo": 0.04,
  "Defensa Central": 0.06, Portero: 0,
};
const SHARE_ASIST = {
  "Delantero Centro": 0.14, "Extremo Derecho": 0.26, "Extremo Izquierdo": 0.26, Mediapunta: 0.3,
  Mediocentro: 0.2, "Mediocentro Defensivo": 0.08, "Lateral Derecho": 0.16, "Lateral Izquierdo": 0.16,
  "Defensa Central": 0.03, Portero: 0.01,
};
const POSICIONES_DEFENSIVAS = ["Portero", "Defensa Central", "Lateral Derecho", "Lateral Izquierdo", "Mediocentro Defensivo"];

// ---------- Fixture (método del círculo) y tablas ----------

function generarRondas(clubes) {
  const equipos = [...clubes];
  if (equipos.length % 2 === 1) equipos.push(null);
  const n = equipos.length;
  const rondas = [];
  for (let r = 0; r < n - 1; r++) {
    const partidos = [];
    for (let i = 0; i < n / 2; i++) {
      const a = equipos[i], b = equipos[n - 1 - i];
      if (a && b) partidos.push(r % 2 === 0 ? [a, b] : [b, a]);
    }
    rondas.push(partidos);
    equipos.splice(1, 0, equipos.pop());
  }
  return rondas;
}
const dobleRueda = (rondas) => [...rondas, ...rondas.map((r) => r.map(([a, b]) => [b, a]))];

function tablaVacia(clubes) {
  const t = {};
  clubes.forEach((c) => { t[c] = { pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }; });
  return t;
}

// Registra un resultado. Si los dos clubes están en tablas distintas (clásico interzonal) se pasa tablaVisita.
function registrar(tL, local, visita, gl, gv, tV = tL) {
  const a = tL[local], b = tV[visita];
  if (!a || !b) return;
  a.pj++; b.pj++;
  a.gf += gl; a.gc += gv; b.gf += gv; b.gc += gl;
  if (gl > gv) { a.pg++; b.pp++; a.pts += 3; }
  else if (gl < gv) { b.pg++; a.pp++; b.pts += 3; }
  else { a.pe++; b.pe++; a.pts++; b.pts++; }
}

const copiar = (o) => JSON.parse(JSON.stringify(o));

function simularFecha(tabla, partidos, ligaNombre, clubJugador) {
  const t = copiar(tabla);
  partidos.forEach(([a, b]) => {
    if (a === clubJugador || b === clubJugador) return;
    const pa = poderClub(ligaNombre || ligaDeClub(a) || LPF, a) + 3, pb = poderClub(ligaNombre || ligaDeClub(b) || LPF, b);
    registrar(t, a, b, poisson(golesEsperados(pa, pb)), poisson(golesEsperados(pb, pa)));
  });
  return t;
}

function tablaOrdenada(tabla) {
  return Object.entries(tabla)
    .map(([club, s]) => ({ club, ...s, dg: s.gf - s.gc }))
    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.club.localeCompare(b.club));
}

// ---------- Eliminatorias (KO) ----------

const RONDAS_POR_TAMANO = {
  2: ["Final"], 4: ["Semifinal", "Final"], 8: ["Cuartos", "Semifinal", "Final"],
  16: ["Octavos", "Cuartos", "Semifinal", "Final"], 32: ["16avos", "Octavos", "Cuartos", "Semifinal", "Final"],
  64: ["32avos", "16avos", "Octavos", "Cuartos", "Semifinal", "Final"],
};
const potenciaDos = (n) => { let p = 2; while (p * 2 <= n) p *= 2; return Math.min(p, 64); };
const poderDe = (club) => poderClub(ligaDeClub(club) || LPF, club);
const ganaKO = (a, b) => Math.random() < clamp(0.5 + (poderDe(a) - poderDe(b)) / 60, 0.15, 0.85);

function crearKO(id, nombre, tipo, clubs, opts = {}) {
  return { id, nombre, tipo, vivos: clubs, rondas: RONDAS_POR_TAMANO[clubs.length], rondaIdx: 0, orden: opts.orden ?? 10, gap: opts.gap ?? 10, campeon: null };
}

function simularKOCompleto(t) {
  while (t.vivos.length > 1) {
    const sig = [];
    for (let i = 0; i < t.vivos.length; i += 2) sig.push(ganaKO(t.vivos[i], t.vivos[i + 1]) ? t.vivos[i] : t.vivos[i + 1]);
    t.vivos = sig;
    t.rondaIdx++;
  }
  t.campeon = t.vivos[0];
  return t;
}

function entradaKO(t, club) {
  const i = t.vivos.indexOf(club);
  if (i < 0 || t.vivos.length < 2) return null;
  const rival = t.vivos[i % 2 === 0 ? i + 1 : i - 1];
  const final = t.vivos.length === 2;
  return {
    id: `${t.id}-${t.rondaIdx}`, tipo: t.tipo, comp: t.nombre, ronda: t.rondas[t.rondaIdx], orden: t.orden,
    esFinal: final, eliminatoria: true, torneo: t.id, rival, rivalLiga: ligaDeClub(rival) || LPF,
    local: final ? false : Math.random() < 0.5, neutral: final || t.tipo === "super", jugado: false,
  };
}

function ordenarCalendario(cal, idx) {
  return [...cal.slice(0, idx), ...cal.slice(idx).sort((a, b) => a.orden - b.orden)];
}

// Agrega un torneo KO a la temporada. Si el usuario no juega, se define de inmediato.
function agregarKO(temp, j, t) {
  const torneos = { ...temp.torneos };
  if (!t.vivos.includes(j.equipo)) {
    simularKOCompleto(t);
    torneos[t.id] = t;
    return { temp: { ...temp, torneos }, cerrado: t };
  }
  torneos[t.id] = t;
  const e = entradaKO(t, j.equipo);
  return { temp: { ...temp, torneos, calendario: ordenarCalendario([...temp.calendario, e], temp.idx) }, cerrado: null };
}

// Resuelve la ronda en que jugó el usuario y prepara la siguiente.
function avanzarKO(temp, j, p, gano) {
  const t0 = temp.torneos[p.torneo];
  const t = { ...t0, vivos: [...t0.vivos] };
  const sig = [];
  for (let i = 0; i < t.vivos.length; i += 2) {
    const a = t.vivos[i], b = t.vivos[i + 1];
    if (a === j.equipo || b === j.equipo) sig.push(gano ? j.equipo : a === j.equipo ? b : a);
    else sig.push(ganaKO(a, b) ? a : b);
  }
  t.vivos = sig;
  t.ultimaRonda = p.ronda;
  t.rondaIdx += 1;
  t.orden = t.orden + t.gap;
  const torneos = { ...temp.torneos, [t.id]: t };
  if (sig.length === 1) { t.campeon = sig[0]; return { temp: { ...temp, torneos }, cerrado: t }; }
  if (!gano) { simularKOCompleto(t); return { temp: { ...temp, torneos }, cerrado: t }; }
  const e = entradaKO(t, j.equipo);
  return { temp: { ...temp, torneos, calendario: ordenarCalendario([...temp.calendario, e], temp.idx) }, cerrado: null };
}

// ---------- Selección de rivales de torneos ----------

function clubesDeConfed(confed) {
  const res = [];
  Object.entries(LIGAS).forEach(([l, d]) => {
    if (d.continental === confed && d.nivel === 1 && d.jugable !== false) clubesDe(l).forEach((c) => res.push(c));
  });
  return res.sort((a, b) => poderDe(b) - poderDe(a));
}

function participantesContinental(comp, usuario) {
  const confed = CONFED_DE_COMP[comp];
  const todos = clubesDeConfed(confed);
  const ordenComps = COMPETICIONES_CONTINENTALES[confed];
  const idxComp = ordenComps.indexOf(comp);
  const tam = confed === "CONMEBOL" ? potenciaDos(Math.min(32, todos.length)) : potenciaDos(Math.min(16, todos.length));
  const salto = confed === "CONMEBOL" ? 8 : 16;
  let grupo = todos.slice(idxComp * salto, idxComp * salto + tam).slice(0, tam);
  if (grupo.length < tam) grupo = todos.slice(0, tam);
  if (usuario && !grupo.includes(usuario)) grupo[grupo.length - 1] = usuario;
  return mezclar(grupo);
}

function participantesCopa(j, comp) {
  const pais = LIGAS[j.liga].pais;
  const pool = [];
  Object.keys(LIGAS).forEach((l) => {
    if (LIGAS[l].pais === pais && LIGAS[l].jugable !== false) {
      const lista = clubesDe(l);
      const arg = pais === "Argentina";
      const cuota = arg ? [28, 20, 10, 6][LIGAS[l].nivel - 1] : LIGAS[l].nivel === 1 ? 16 : LIGAS[l].nivel === 2 ? 10 : 6;
      mezclar(lista.filter((c) => c !== j.equipo)).slice(0, cuota).forEach((c) => pool.push(c));
    }
  });
  const tam = potenciaDos(Math.min(64, pool.length + 1));
  const grupo = [j.equipo, ...mezclar(pool).slice(0, tam - 1)];
  return mezclar(grupo);
}


// ---------- Construcción de la temporada ----------

function baseTemp(formato) {
  return {
    formato, calendario: [], idx: 0, torneos: {}, tablas: {}, resultados: {}, continental: null,
    eventos: [], eventoIdx: 0, accionUsada: false, titulosTemporada: [],
    stats: { partidos: 0, jugo: 0, titular: 0, goles: 0, asistencias: 0, amarillas: 0, rojas: 0, lesiones: 0, notas: [], g: 0, e: 0, p: 0 },
  };
}

function entradaLiga(base) {
  return { tipo: "liga", rivalLiga: null, jugado: false, ...base };
}

function armarUnica(temp, j) {
  const clubs = clubesDe(j.liga);
  const rondas = dobleRueda(generarRondas(mezclar(clubs)));
  const R = rondas.length;
  let tabla = tablaVacia(clubs);
  const cal = [];
  rondas.forEach((partidos, r) => {
    const mio = partidos.find(([a, b]) => a === j.equipo || b === j.equipo);
    if (!mio) { tabla = simularFecha(tabla, partidos, j.liga, null); return; }
    const local = mio[0] === j.equipo;
    cal.push(entradaLiga({
      id: `U${r + 1}`, fase: "unica", comp: j.liga, ronda: `Fecha ${r + 1}`, orden: 5 + 88 * (r / R),
      partidos, local, rival: local ? mio[1] : mio[0], rivalLiga: j.liga,
    }));
  });
  if (cal.length) cal[cal.length - 1].ultimo = true;
  return { ...temp, calendario: cal, tablas: { unica: tabla } };
}

function armarZonas(temp, j, liga, fases) {
  const zonas = repartirZonas(liga);
  const mi = zonas.A.includes(j.equipo) ? "A" : "B";
  const otra = mi === "A" ? "B" : "A";
  const cal = [];
  const tablas = {};
  const clasicos = liga === LPF ? armarClasicos(zonas) : null;
  fases.forEach((f, fi) => {
    tablas[f] = { A: tablaVacia(zonas.A), B: tablaVacia(zonas.B) };
    let rMi = generarRondas(mezclar(zonas[mi]));
    let rOtra = generarRondas(mezclar(zonas[otra]));
    if (liga === PN) { rMi = dobleRueda(rMi); rOtra = dobleRueda(rOtra); }
    const [o0, o1] = f === "ap" ? [8, 36] : f === "cl" ? [52, 80] : [8, 80];
    const R = rMi.length;
    const nombre = f === "ap" ? "Torneo Apertura" : f === "cl" ? "Torneo Clausura" : PN;
    rMi.forEach((partidos, r) => {
      const mio = partidos.find(([a, b]) => a === j.equipo || b === j.equipo);
      if (!mio) {
        tablas[f][mi] = simularFecha(tablas[f][mi], partidos, liga, null);
        if (rOtra[r]) tablas[f][otra] = simularFecha(tablas[f][otra], rOtra[r], liga, null);
        return;
      }
      const local = mio[0] === j.equipo;
      cal.push(entradaLiga({
        id: `${f}-${r + 1}`, fase: f, zona: mi, comp: nombre, ronda: `Fecha ${r + 1}`, orden: o0 + (o1 - o0) * (r / R),
        partidos, partidosOtra: rOtra[r] || [], local, rival: local ? mio[1] : mio[0], rivalLiga: liga,
      }));
    });
    if (liga === LPF) {
      const loc = Math.random() < 0.5;
      cal.push(entradaLiga({
        id: `${f}-clasico`, fase: f, zona: mi, clasico: true, comp: nombre, ronda: "Clásico interzonal", orden: o1 + 0.5,
        local: f === "ap" ? loc : !loc, rival: clasicos[j.equipo], rivalLiga: liga, partidos: [], partidosOtra: [],
      }));
    }
    // El último partido de la fase dispara la definición (playoffs, ascensos).
    const deFase = cal.filter((c) => c.fase === f);
    deFase.sort((a, b) => a.orden - b.orden);
    if (deFase.length) deFase[deFase.length - 1].ultimo = true;
  });
  return { ...temp, calendario: cal, tablas, zonaUsuario: mi, clasicos };
}

const armarLPF = (temp, j) => armarZonas(temp, j, LPF, ["ap", "cl"]);
const armarPN = (temp, j) => armarZonas(temp, j, PN, ["pn"]);

function rivalesDistintos(a, b, pool) {
  if (a !== b) return [a, b];
  const otro = pool.filter((c) => c !== a).sort((x, y) => poderDe(y) - poderDe(x))[0];
  return [a, otro];
}

function agregarCompeticiones(temp, j) {
  const L = LIGAS[j.liga];
  const pal = MUNDO.palmares;
  const palL = pal.ligas[j.liga] || {};
  let t = temp;
  const meter = (ko) => {
    const r = agregarKO(t, j, ko);
    t = r.temp;
    if (r.cerrado) t = alCerrarKO(t, j, r.cerrado);
  };

  // Copas nacionales
  const copaKO = crearKO("copa", L.copa, "copa", participantesCopa(j, L.copa), { orden: 6, gap: 15 });
  meter(copaKO);
  if (copaKO.vivos.length >= 32 && copaKO.vivos.includes(j.equipo)) {
    const e = entradaKO(copaKO, j.equipo);
    t.sorteos = [...(t.sorteos || []), { tipo: "llave", comp: L.copa, ronda: copaKO.rondas[0], rival: e ? e.rival : null, n: copaKO.vivos.length }];
  }
  if (L.copaLiga) {
    const top = mezclar([...clubesDe(j.liga)].sort((a, b) => poderDe(b) - poderDe(a)).slice(0, 16));
    if (!top.includes(j.equipo)) top[0] = j.equipo;
    meter(crearKO("copaliga", L.copaLiga, "copa", top, { orden: 9, gap: 12 }));
  }

  // Competición continental
  if (j.proxContinental) {
    t = { ...t, continental: j.proxContinental };
    if (CONFED_DE_COMP[j.proxContinental] === "CONMEBOL") t = { ...t, contPendiente: { comp: j.proxContinental, aPartido: randInt(3, 5) } };
    else meter(crearKO("cont", j.proxContinental, "continental", participantesContinental(j.proxContinental, j.equipo), { orden: 14, gap: 12 }));
  }

  // Supercopas de inicio de temporada (según campeones de la temporada anterior)
  const dosClubes = (id, nombre, a, b, orden) => {
    if (!a || !b) return;
    const [x, y] = rivalesDistintos(a, b, clubesDe(j.liga));
    if (x !== j.equipo && y !== j.equipo) return;
    meter(crearKO(id, nombre, "super", [x, y], { orden, gap: 1 }));
  };
  if (j.liga === LPF) {
    // Supercopa Internacional: Campeón de Liga (tabla anual) vs ganador del Trofeo de Campeones.
    // Si es el mismo club, la plaza pasa al segundo de la tabla anual.
    const trofeo = palL.trofeo || palL.supercopaArg;
    const rivalInt = trofeo === palL.campeon ? (palL.segundo || palL.copa) : trofeo;
    dosClubes("supint", "Supercopa Internacional", palL.campeon, rivalInt, 1);
    // Recopa de Campeones (desde 2027): triangular entre ganadores de Copa Argentina, Supercopa Argentina y Supercopa Internacional.
    if (j.temporada >= 2) {
      const tri = [...new Set([palL.copa, palL.supercopaArg, palL.supercopaInt].filter(Boolean))];
      if (tri.includes(j.equipo) && tri.length >= 2) {
        const rival = tri.filter((c) => c !== j.equipo).sort((a, b) => poderDe(b) - poderDe(a))[0];
        meter(crearKO("recopa", "Recopa de Campeones", "super", [j.equipo, rival], { orden: 2, gap: 1 }));
      }
    }
  } else if (L.supercopa) {
    dosClubes("supercopa", L.supercopa, palL.campeon, palL.copa, 1);
  }
  const cont = pal.continental;
  dosClubes("recopasud", "Recopa Sudamericana", cont["Copa Libertadores"], cont["Copa Sudamericana"], 2);
  dosClubes("supereuropa", "Supercopa de la UEFA", cont["UEFA Champions League"], cont["UEFA Europa League"], 2);

  // Copa Intercontinental y Mundial de Clubes
  const resto = mezclar(clubesDe(RESTO));
  const ucl = cont["UEFA Champions League"], lib = cont["Copa Libertadores"];
  if (ucl && lib && (j.equipo === ucl || j.equipo === lib)) {
    meter(crearKO("interc", "Copa Intercontinental FIFA", "super", [lib, resto[0], ucl, resto[1]], { orden: 88, gap: 4 }));
  }
  if (j.temporada % 4 === 0) {
    const campeones = [ucl, cont["UEFA Europa League"], lib, cont["Copa Sudamericana"]].filter(Boolean);
    const uniq = [...new Set(campeones)];
    if (uniq.includes(j.equipo)) {
      const rel = [...clubesDeConfed("UEFA"), ...clubesDeConfed("CONMEBOL")].filter((c) => !uniq.includes(c));
      while (uniq.length < 4) uniq.push(rel.shift());
      const llave = [];
      uniq.slice(0, 4).forEach((c, i) => llave.push(c, resto[i]));
      meter(crearKO("mundial", "Mundial de Clubes", "super", llave, { orden: 60, gap: 7 }));
    }
  }
  return t;
}

function construirTemporada(j) {
  const L = LIGAS[j.liga];
  let temp = baseTemp(L.formato || "unica");
  if (L.formato === "lpf") temp = armarLPF(temp, j);
  else if (L.formato === "pn") temp = armarPN(temp, j);
  else temp = armarUnica(temp, j);
  temp = agregarCompeticiones(temp, j);
  temp.calendario = ordenarCalendario(temp.calendario, 0);
  temp.eventos = programarEventos(j, temp.calendario.length);
  return avanzarEventos(temp, j);
}

// ---------- Cierre de fases y torneos (dentro de la temporada) ----------

function topClubs(tabla, n) { return tablaOrdenada(tabla).slice(0, n).map((x) => x.club); }

function cerrarFase(temp, j, fase) {
  let t = { ...temp };
  const meter = (ko) => {
    const r = agregarKO(t, j, ko);
    t = r.temp;
    if (r.cerrado) t = alCerrarKO(t, j, r.cerrado);
  };
  if (fase === "ap" || fase === "cl") {
    const tb = t.tablas[fase];
    const A = topClubs(tb.A, 8), B = topClubs(tb.B, 8);
    const vivos = [A[0], B[7], A[3], B[4], A[1], B[6], A[2], B[5], B[0], A[7], B[3], A[4], B[1], A[6], B[2], A[5]];
    const nombre = fase === "ap" ? "Torneo Apertura" : "Torneo Clausura";
    meter(crearKO(`${fase}-po`, nombre, "playoff", vivos, { orden: fase === "ap" ? 38 : 82, gap: 3 }));
  } else if (fase === "pn") {
    const tb = t.tablas.pn;
    const A = topClubs(tb.A, 5), B = topClubs(tb.B, 5);
    meter(crearKO("pn-final", "Final por el ascenso", "ascenso", [A[0], B[0]], { orden: 84, gap: 1 }));
    meter(crearKO("reducido", "Reducido por el ascenso", "ascenso", [A[1], B[4], A[2], B[3], B[1], A[4], B[2], A[3]], { orden: 82, gap: 4 }));
  } else if (fase === "unica" && LIGAS[j.liga].formato === "pb") {
    const o = topClubs(t.tablas.unica, 9);
    meter(crearKO("reducido", "Reducido por el ascenso", "ascenso", [o[1], o[8], o[2], o[7], o[3], o[6], o[4], o[5]], { orden: 92, gap: 2 }));
  }
  return t;
}

// Se ejecuta cuando termina cualquier KO (con o sin el usuario).
function alCerrarKO(temp, j, k) {
  let t = { ...temp, torneos: { ...temp.torneos, [k.id]: k } };
  const r = { ...t.resultados };
  const meter = (ko) => {
    const rr = agregarKO(t, j, ko);
    t = rr.temp;
    if (rr.cerrado) t = alCerrarKO({ ...t, resultados: { ...t.resultados, ...r } }, j, rr.cerrado);
  };
  if (k.id === "ap-po") r.apCampeon = k.campeon;
  if (k.id === "copa") r.copaCampeon = k.campeon;
  if (k.id === "cont") r.contCampeon = k.campeon;
  if (k.id === "pn-final") r.pnAscenso1 = k.campeon;
  if (k.id === "reducido") r.reducido = k.campeon;
  if (k.id === "trofeo") r.trofeoCampeon = k.campeon;
  if (k.id === "supercopa") r.supercopaArg = k.campeon;
  if (k.id === "cl-po") r.clCampeon = k.campeon;
  t.resultados = r;

  if (k.id === "cl-po" && r.apCampeon) {
    if (r.apCampeon === r.clCampeon) { r.trofeoCampeon = r.clCampeon; t.resultados = r; }
    else meter(crearKO("trofeo", "Trofeo de Campeones", "super", [r.apCampeon, r.clCampeon], { orden: 94, gap: 1 }));
  }
  const post = t.resultados;
  if ((k.id === "trofeo" || (k.id === "cl-po" && post.trofeoCampeon)) && post.trofeoCampeon && post.copaCampeon && !t.torneos.supercopa) {
    const [a, b] = rivalesDistintos(post.trofeoCampeon, post.copaCampeon, clubesDe(LPF));
    meter(crearKO("supercopa", "Supercopa Argentina", "super", [a, b], { orden: 96, gap: 1 }));
  }
  return t;
}


// =========================== RESULTADO DE PARTIDOS EN LA TEMPORADA ===========================

function clasificaste(res) {
  return res.gA > res.gB || (res.gA === res.gB && res.ganoPenales === true);
}

function actualizarTablaLiga(t, n, p, res) {
  const tablas = copiar(t.tablas);
  const poner = (tb, local, visita, tV) => {
    if (local) registrar(tb, n.equipo, p.rival, res.gA, res.gB, tV);
    else registrar(tV || tb, p.rival, n.equipo, res.gB, res.gA, tb);
  };
  if (p.fase === "unica") {
    let tb = copiar(simularFecha(tablas.unica, p.partidos, n.liga, n.equipo));
    poner(tb, p.local);
    tablas.unica = tb;
  } else {
    const tb = tablas[p.fase];
    const mi = p.zona;
    const otra = mi === "A" ? "B" : "A";
    if (!p.clasico) {
      tb[mi] = copiar(simularFecha(tb[mi], p.partidos, n.liga, n.equipo));
      if (p.partidosOtra && p.partidosOtra.length) tb[otra] = copiar(simularFecha(tb[otra], p.partidosOtra, n.liga, null));
      poner(tb[mi], p.local);
    } else {
      const hechos = new Set();
      Object.entries(t.clasicos || {}).forEach(([a, b]) => {
        if (hechos.has(a) || hechos.has(b)) return;
        hechos.add(a); hechos.add(b);
        if (a === n.equipo || b === n.equipo) return;
        const za = tb.A[a] ? "A" : "B";
        const zb = za === "A" ? "B" : "A";
        const pa = poderDe(a) + 3, pb = poderDe(b);
        registrar(tb[za], a, b, poisson(golesEsperados(pa, pb)), poisson(golesEsperados(pb, pa)), tb[zb]);
      });
      if (p.local) registrar(tb[mi], n.equipo, p.rival, res.gA, res.gB, tb[otra]);
      else registrar(tb[otra], p.rival, n.equipo, res.gB, res.gA, tb[mi]);
    }
  }
  return { ...t, tablas };
}

// Aplica el resultado de un partido al jugador y a la temporada.
function aplicarPartido(j, temp, p, res) {
  let n = { ...j };
  let t = { ...temp, stats: { ...temp.stats, notas: [...temp.stats.notas] }, titulosTemporada: [...temp.titulosTemporada] };
  const gano = clasificaste(res);
  const empate = res.gA === res.gB && !p.eliminatoria;
  const jugo = !!(res.titular || res.entro);

  n.partidos += jugo ? 1 : 0;
  n.goles += res.golesJ;
  n.asistencias += res.asistJ;
  n.amarillas += res.amarilla;
  n.rojas += res.roja;
  n.lesionesCount += res.lesionFechas > 0 ? 1 : 0;
  if (res.ausente === "lesion") n.lesionFechas = Math.max(0, (n.lesionFechas || 0) - 1);
  if (res.ausente === "suspension") n.suspFechas = Math.max(0, (n.suspFechas || 0) - 1);
  if (res.lesionFechas > 0) n.lesionFechas = res.lesionFechas;
  if (res.roja) n.suspFechas = 1 + (Math.random() < 0.3 ? 1 : 0);

  const st = t.stats;
  st.partidos += 1;
  if (jugo) st.jugo += 1;
  if (res.titular) st.titular += 1;
  st.goles += res.golesJ; st.asistencias += res.asistJ; st.amarillas += res.amarilla; st.rojas += res.roja;
  st.lesiones += res.lesionFechas > 0 ? 1 : 0;
  if (res.nota) st.notas.push(res.nota);
  if (res.gA > res.gB) st.g++; else if (res.gA < res.gB) st.p++; else st.e++;

  const delta = {};
  if (res.titular) {
    delta.estadoFisico = 4 - (5 + Math.floor(Math.random() * 5));
    delta.moral = res.gA > res.gB ? 3 : res.gA < res.gB ? -3 : 0;
    delta.confianzaDT = Math.round(((res.nota || 6) - 6.2) * 1.8);
    if (res.nota >= 8) { delta.reputacion = 1; delta.popularidad = 1; }
    if (res.nota !== null && res.nota <= 5) delta.moral -= 2;
  } else if (res.entro) {
    delta.estadoFisico = 4 - 3;
    delta.moral = res.gA > res.gB ? 1 : 0;
    delta.confianzaDT = Math.round(((res.nota || 6) - 6) * 1.2);
  } else {
    delta.estadoFisico = 6;
    delta.moral = res.ausente === "nc" ? -2 : res.ausente ? 0 : -1;
    delta.confianzaDT = res.ausente ? 0 : -0.5;
  }
  if (res.previa === "relajado") delta.moral = (delta.moral || 0) + 3;
  n = aplicarDelta(n, delta);
  n = actualizarPuesto(n, res);
  if (res.titular || res.entro) n.ultimaNota = res.nota;
  t.socialUsada = false; t.charlasCon = {};
  try {
    const posts = generarPosteos(n, p, res);
    n.feed = [...posts, ...(n.feed || [])].slice(0, 60);
    n.seguidores = Math.round(seguidoresDe(n) + Math.max(0, ((res.nota || 6) - 6)) * 45 * (1 + (n.popularidad || 0) / 30) + (posts.length ? 5 : 0));
  } catch (e) { /* las redes nunca deben romper el partido */ }

  t.calendario = t.calendario.map((x, i) => (i === t.idx ? { ...x, jugado: true, resultado: { gA: res.gA, gB: res.gB, penales: res.ganoPenales, gano, empate } } : x));
  t.idx += 1;
  t.accionUsada = false;

  if (p.grupoCont) {
    t = actualizarTablaGrupo(t, n, p, res);
    if (p.ultimo) t = cerrarGruposCont(t, n);
  } else if (p.tipo === "liga") {
    t = actualizarTablaLiga(t, n, p, res);
    if (p.ultimo) t = cerrarFase(t, n, p.fase);
  } else {
    if (p.esFinal && gano && p.tipo !== "ascenso") {
      const titulo = `${p.comp} (Temporada ${n.temporada})`;
      n.titulos = [...n.titulos, titulo];
      t.titulosTemporada.push(titulo);
      const rep = p.tipo === "continental" ? 8 : p.tipo === "playoff" ? 6 : p.tipo === "copa" ? 4 : 3;
      n = aplicarDelta(n, { reputacion: rep, popularidad: 6, moral: 8, valorMercado: Math.round(n.valorMercado * 0.08) });
    }
    const r = avanzarKO(t, n, p, gano);
    t = r.temp;
    if (r.cerrado) t = alCerrarKO(t, n, r.cerrado);
  }
  if (t.contPendiente && t.idx >= t.contPendiente.aPartido) t = ejecutarSorteoCont(t, n);
  return { jugador: n, temp: avanzarEventos(t, n) };
}

// =========================== CIERRE DE TEMPORADA ===========================

const ordenRapido = (clubs) => clubs.map((c) => ({ c, v: poderDe(c) + rand(-7, 7) })).sort((a, b) => b.v - a.v).map((x) => x.c);

function tablaAnualLPF(temp) {
  const acum = {};
  ["ap", "cl"].forEach((f) => ["A", "B"].forEach((z) => Object.entries(temp.tablas[f][z]).forEach(([club, s]) => {
    const a = acum[club] || (acum[club] = { club, pts: 0, pj: 0, gf: 0, gc: 0 });
    a.pts += s.pts; a.pj += s.pj; a.gf += s.gf; a.gc += s.gc;
  })));
  return Object.values(acum).map((a) => ({ ...a, dg: a.gf - a.gc })).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
}

function anualSintetico() {
  return clubesDe(LPF).map((c) => ({ club: c, pts: Math.round(30 * (0.9 + ((poderDe(c) - 56) / 24) * 0.9) + rand(-7, 7)), pj: 30, dg: 0, gf: 0, gc: 0 }))
    .sort((a, b) => b.pts - a.pts);
}

function crearClubDeLaC(usados) {
  const libres = POOL_PRIMERA_C.filter((c) => !usados.includes(c));
  return libres.length ? pick(libres) : `Club Ascendido ${randInt(10, 99)}`;
}

// Calcula y aplica ascensos y descensos del fútbol argentino. Devuelve mensajes para el usuario.
function ascensosDescensosArgentina(j, temp, anual) {
  const msgs = [];
  const enPN = j.liga === PN, enPB = j.liga === PB, enPC = j.liga === PC;
  const lpf = clubesDe(LPF), pn = clubesDe(PN), pb = clubesDe(PB), pc = clubesDe(PC);

  // Promedios de la Liga Profesional (últimas 3 temporadas)
  anual.forEach((a) => {
    const hist = MUNDO.prom[a.club] || [0, 1, 2].map(() => ({ pts: 30, pj: 30 }));
    MUNDO.prom[a.club] = [...hist.slice(-2), { pts: a.pts, pj: a.pj || 30 }];
  });
  const prom = (c) => { const h = MUNDO.prom[c] || []; return h.reduce((s, x) => s + x.pts, 0) / Math.max(1, h.reduce((s, x) => s + x.pj, 0)); };
  const porPromedio = [...lpf].sort((a, b) => prom(a) - prom(b));
  const d1 = anual[anual.length - 1].club;
  let d2 = porPromedio[0];
  if (d2 === d1) d2 = anual[anual.length - 2].club;
  const desLPF = [d1, d2];

  // Primera Nacional
  let lidA, lidB, asc1, asc2, desPN;
  const zonas = repartirZonas(PN);
  if (enPN) {
    const tb = temp.tablas.pn;
    const oa = tablaOrdenada(tb.A), ob = tablaOrdenada(tb.B);
    asc1 = temp.resultados.pnAscenso1; asc2 = temp.resultados.reducido;
    desPN = [oa[oa.length - 1].club, ob[ob.length - 1].club];
  } else {
    lidA = ordenRapido(zonas.A); lidB = ordenRapido(zonas.B);
    asc1 = poderDe(lidA[0]) + rand(-4, 4) > poderDe(lidB[0]) + rand(-4, 4) ? lidA[0] : lidB[0];
    const cand = [...lidA.slice(1, 5), ...lidB.slice(1, 5)];
    asc2 = pick(cand);
    desPN = [lidA[lidA.length - 1], lidB[lidB.length - 1]];
  }
  if (asc2 === asc1) asc2 = ordenRapido(clubesDe(PN).filter((c) => c !== asc1)).slice(0, 1)[0];
  const ascPN = [asc1, asc2];

  // Primera B
  let ascPB, desPB;
  if (enPB) {
    const o = tablaOrdenada(temp.tablas.unica);
    ascPB = [o[0].club, temp.resultados.reducido];
    desPB = [o[o.length - 1].club, o[o.length - 2].club];
  } else {
    const o = ordenRapido(pb);
    ascPB = [o[0], pick(o.slice(1, 9))];
    desPB = [o[o.length - 1], o[o.length - 2]];
  }
  if (ascPB[1] === ascPB[0] || !ascPB[1]) ascPB[1] = ordenRapido(pb.filter((c) => c !== ascPB[0]))[0];

  // Primera C: sube el campeón y el ganador del reducido (aprox.: segundo de la tabla)
  let ascPC;
  if (enPC) {
    const o = tablaOrdenada(temp.tablas.unica);
    ascPC = [o[0].club, o[1].club];
  } else {
    const o = ordenRapido(pc);
    ascPC = [o[0], o[1]];
  }

  const quitar = (liga, lista) => { MUNDO.ligas[liga] = MUNDO.ligas[liga].filter((c) => !lista.includes(c)); };
  quitar(LPF, desLPF); quitar(PN, [...ascPN, ...desPN]); quitar(PB, [...ascPB, ...desPB, ...[]]); quitar(PC, ascPC);
  MUNDO.ligas[LPF].push(...ascPN);
  MUNDO.ligas[PN].push(...desLPF, ...ascPB);
  MUNDO.ligas[PB].push(...desPN, ...ascPC);
  MUNDO.ligas[PC].push(...desPB);
  ascPN.forEach((c) => { if (!MUNDO.prom[c]) MUNDO.prom[c] = [0, 1, 2].map(() => ({ pts: 28, pj: 30 })); });
  MUNDO.cache = {};
  repartirZonas(LPF); repartirZonas(PN);

  const nueva = ligaDeClub(j.equipo);
  if (desLPF.includes(j.equipo)) msgs.push(`Descenso: ${j.equipo} baja a la Primera Nacional.`);
  if (ascPN.includes(j.equipo)) msgs.push(`¡Ascenso! ${j.equipo} sube a la Liga Profesional.`);
  if (desPN.includes(j.equipo)) msgs.push(`Descenso: ${j.equipo} baja a la Primera B.`);
  if (desPB.includes(j.equipo)) msgs.push(`Descenso: ${j.equipo} baja a la Primera C.`);
  if (ascPB.includes(j.equipo)) msgs.push(`¡Ascenso! ${j.equipo} sube a la Primera Nacional.`);
  if (ascPC.includes(j.equipo)) msgs.push(`¡Ascenso! ${j.equipo} sube a la Primera B.`);
  return { msgs, nueva, resumenMovs: { desLPF, ascPN, desPN, ascPB, desPB, ascPC } };
}

function continentalSiguiente(j, ligaNueva, ctx) {
  const L = LIGAS[ligaNueva];
  if (ligaNueva === LPF) {
    const lib = [ctx.apCampeon, ctx.clCampeon, ctx.copaCampeon].filter(Boolean);
    let extra = 0;
    for (const a of ctx.anual) { if (extra >= 3) break; if (!lib.includes(a.club)) { lib.push(a.club); extra++; } }
    const sud = [];
    for (const a of ctx.anual) { if (sud.length >= 6) break; if (!lib.includes(a.club)) sud.push(a.club); }
    if (lib.includes(j.equipo)) return "Copa Libertadores";
    if (sud.includes(j.equipo)) return "Copa Sudamericana";
    return null;
  }
  if (!L.cupos || !ctx.posicion) return null;
  const hit = Object.entries(L.cupos).find(([, [a, b]]) => ctx.posicion >= a && ctx.posicion <= b);
  return hit ? hit[0] : null;
}

function continentalInicial(j) {
  const idx = clubesDe(j.liga).indexOf(j.equipo) + 1;
  if (j.liga === LPF) return idx <= 6 ? "Copa Libertadores" : idx <= 12 ? "Copa Sudamericana" : null;
  return continentalSiguiente(j, j.liga, { posicion: idx, anual: [] });
}

function actualizarPalmares(j, temp, liderLiga, ctx) {
  const pal = MUNDO.palmares;
  const r = temp.resultados;
  pal.ligas[j.liga] = {
    campeon: liderLiga, copa: r.copaCampeon || liderLiga,
    ...(j.liga === LPF ? {
      segundo: ctx && ctx.anual && ctx.anual[1] ? ctx.anual[1].club : null,
      trofeo: r.trofeoCampeon || r.apCampeon || liderLiga,
      supercopaArg: r.supercopaArg || r.trofeoCampeon || liderLiga,
      supercopaInt: (temp.torneos.supint && temp.torneos.supint.campeon) || null,
    } : {}),
  };
  Object.keys(LIGAS).forEach((l) => {
    if (l === j.liga || LIGAS[l].jugable === false) return;
    const o = ordenRapido(clubesDe(l));
    pal.ligas[l] = { campeon: o[0], copa: pick(o.slice(0, Math.min(6, o.length))) };
    if (l === LPF) {
      const ap = o[0], cl = pick(o.slice(0, 4));
      pal.ligas[l].trofeo = pick([ap, cl]);
      pal.ligas[l].segundo = o[1] === o[0] ? o[2] : o[1];
      pal.ligas[l].supercopaArg = pal.ligas[l].copa; pal.ligas[l].supercopaInt = o[0];
    }
  });
  Object.keys(CONFED_DE_COMP).forEach((comp) => {
    const k = temp.torneos.cont;
    if (k && k.nombre === comp && k.campeon) { pal.continental[comp] = k.campeon; return; }
    const sim = crearKO("x", comp, "continental", participantesContinental(comp, null), {});
    pal.continental[comp] = simularKOCompleto(sim).campeon;
  });
}

function valorDeMercado(j) {
  const edadF = j.edad <= 21 ? 1.3 : j.edad <= 24 ? 1.15 : j.edad <= 28 ? 1 : j.edad <= 31 ? 0.75 : 0.5;
  return Math.round(150000 * Math.exp((j.media - 30) / 9) * edadF * (1 + j.reputacion / 200) / 1000) * 1000;
}

function cerrarTemporada(j, temp) {
  let n = { ...j };
  const st = temp.stats;
  const notaMedia = promedio(st.notas);
  const titulosTemporada = [...temp.titulosTemporada];
  const premios = [];
  const records = [];
  const avisos = [];
  const R = temp.resultados;

  // --- Posición y campeón de liga ---
  let posicionLiga, totalEquipos, liderLiga, anual = [];
  if (temp.formato === "lpf") {
    anual = tablaAnualLPF(temp);
    liderLiga = anual[0].club; totalEquipos = anual.length;
    posicionLiga = anual.findIndex((a) => a.club === n.equipo) + 1;
  } else if (temp.formato === "pn") {
    const tb = tablaOrdenada(temp.tablas.pn[temp.zonaUsuario]);
    posicionLiga = tb.findIndex((a) => a.club === n.equipo) + 1; totalEquipos = tb.length; liderLiga = tb[0].club;
  } else {
    const tb = tablaOrdenada(temp.tablas.unica);
    posicionLiga = tb.findIndex((a) => a.club === n.equipo) + 1; totalEquipos = tb.length; liderLiga = tb[0].club;
  }
  if (temp.formato !== "pn" && liderLiga === n.equipo) {
    const nombre = temp.formato === "lpf" ? "Campeón de Liga" : n.liga;
    const t = `${nombre} (Temporada ${n.temporada})`;
    titulosTemporada.push(t); n.titulos = [...n.titulos, t];
    n = aplicarDelta(n, { reputacion: 8, popularidad: 6, moral: 10 });
  }

  // --- Ascensos y descensos (Argentina) + clasificaciones ---
  let movimientos = [];
  let ligaNueva = n.liga;
  if ([LPF, PN, PB, PC].includes(n.liga)) {
    const anualUso = temp.formato === "lpf" ? anual : anualSintetico();
    const r = ascensosDescensosArgentina(n, temp, anualUso);
    movimientos = r.msgs; ligaNueva = r.nueva || n.liga;
    avisos.push(...r.msgs);
    if (temp.formato !== "lpf") anual = anualUso;
  }
  const proxCont = continentalSiguiente(n, ligaNueva, { posicion: posicionLiga, anual, apCampeon: R.apCampeon, clCampeon: R.clCampeon, copaCampeon: R.copaCampeon });
  actualizarPalmares(n, temp, liderLiga, { anual });
  if (ligaNueva !== n.liga) {
    n.liga = ligaNueva;
    n.historialClubes = [...n.historialClubes, { club: n.equipo, liga: ligaNueva, desde: n.temporada + 1 }];
  }
  n.proxContinental = proxCont;

  // --- Selecciones ---
  let torneoSeleccion = null;
  if (n.convocadoEstaTemporada && n.temporada % 2 === 0) {
    const nombre = TORNEOS_SELECCIONES[(Math.floor(n.temporada / 2) - 1) % TORNEOS_SELECCIONES.length];
    const res = simularCompeticion(clamp(n.reputacion + n.media * 0.5, 40, 95), 5);
    if (res.campeon) {
      const t = `${nombre} con la Selección (Temporada ${n.temporada})`;
      titulosTemporada.push(t); n.titulos = [...n.titulos, t];
      n = aplicarDelta(n, { reputacion: 12, popularidad: 10 });
    }
    torneoSeleccion = { nombre, ronda: res.ronda, final: res.final, campeon: res.campeon };
  }

  // --- Premios y récords ---
  if (st.goles >= 18) premios.push(`Goleador de la temporada — ${temp.formato === "lpf" ? LPF : n.liga}`);
  if (n.edad <= 21 && notaMedia >= 7.2 && st.titular >= 10) premios.push("Mejor jugador joven");
  if (notaMedia >= 7.5 && st.titular >= 15) premios.push(`Jugador del año en ${n.equipo}`);
  const equipoIdeal = notaMedia >= 7.6 && st.titular >= 20;
  if (equipoIdeal) premios.push("Equipo ideal de la temporada");
  if (n.reputacion >= 85 && notaMedia >= 8.2 && st.goles + st.asistencias >= 25) premios.push("Balón de Oro");
  n.premios = [...n.premios, ...premios.map((p) => `${p} (Temp. ${n.temporada})`)];

  n.records = n.records || { goles: 0, asistencias: 0, nota: 0, partidos: 0 };
  const rec = { ...n.records };
  if (st.goles > rec.goles) { rec.goles = st.goles; records.push(`Récord de goles en una temporada: ${st.goles}`); }
  if (st.asistencias > rec.asistencias) { rec.asistencias = st.asistencias; records.push(`Récord de asistencias: ${st.asistencias}`); }
  if (notaMedia > rec.nota) { rec.nota = Math.round(notaMedia * 100) / 100; records.push(`Mejor nota promedio: ${rec.nota.toFixed(2)}`); }
  if (st.titular > rec.partidos) { rec.partidos = st.titular; records.push(`Más partidos como titular: ${st.titular}`); }
  n.records = rec;

  // --- Evolución ---
  const mediaAnterior = n.media;
  const base = n.edad <= 19 ? 2.4 : n.edad <= 22 ? 1.6 : n.edad <= 26 ? 0.9 : n.edad <= 30 ? 0.2 : -1.5;
  const uso = 0.6 + 0.8 * (st.jugo / Math.max(1, st.partidos));
  const crec = () => Math.round(base * uso + rand(-1, 1));
  n = aplicarDelta(n, { tecnica: crec(), fisicoAtributo: crec() - (n.edad > 30 ? 1 : 0), mentalidad: Math.round(base * 0.6 * uso + rand(0, 1.5)) });

  n.valorMercado = Math.max(50000, valorDeMercado(n));
  n.salario = Math.max(n.salario, Math.round(n.valorMercado * 0.012));
  n.dinero = (n.dinero || 0) + n.salario;
  n.convocadoEstaTemporada = false;
  n.ultimaPosicion = posicionLiga;
  n.estadoFisico = clamp(n.estadoFisico + 25);
  n.contratoAnios = Math.max(0, n.contratoAnios - 1);
  if (LIGAS[n.liga] && LIGAS[n.liga].pais !== n.nacionalidad) n.temporadasEnPaisExtranjero = (n.temporadasEnPaisExtranjero || 0) + 1;

  const competiciones = [
    ...Object.values(temp.torneos).filter((k) => k.ultimaRonda)
      .map((k) => ({ nombre: k.nombre, resultado: k.campeon === n.equipo ? "Campeón" : `Eliminado en ${k.ultimaRonda}` })),
    ...(temp.extraComps || []),
  ];

  const resumen = {
    temporada: n.temporada, posicionLiga, totalEquipos, campeon: liderLiga, formato: temp.formato,
    partidos: st.partidos, jugo: st.jugo, titular: st.titular, goles: st.goles, asistencias: st.asistencias,
    amarillas: st.amarillas, rojas: st.rojas, lesiones: st.lesiones, notaMedia,
    balance: `${st.g}G ${st.e}E ${st.p}P`, mediaAnterior, mediaNueva: n.media,
    titulosTemporada, premios, equipoIdeal, records, torneoSeleccion, competiciones, avisos,
    valorMercado: n.valorMercado, proximaContinental: proxCont,
  };

  evolucionarMundo();
  return { jugador: n, resumen };
}

// =========================== MERCADO DE PASES ===========================

function rolOferta(j, club) {
  const pl = MUNDO && MUNDO.planteles[club];
  if (!pl) return "Titular en competencia";
  const pos = POSICIONES.indexOf(j.posicion);
  const ps = pl.filter((x) => x[1] === pos).sort((a, b) => b[3] - a[3]);
  const u = (ps[(pos === 1 ? 2 : 1) - 1] || [0, 0, 0, 50])[3];
  return j.media >= u + 4 ? "Titular indiscutible" : j.media >= u - 3 ? "Titular en competencia" : j.media >= u - 9 ? "Rotación" : "Suplente";
}

function generarOfertas(j, cantidad, descuento = 1) {
  const ofertas = [];
  const ligas = ligasJugables();
  let intentos = 0;
  while (ofertas.length < cantidad && intentos < 120) {
    intentos++;
    const liga = pick(ligas);
    const club = pick(clubesDe(liga));
    if (club === j.equipo || ofertas.some((o) => o.club === club)) continue;
    const poder = poderDe(club);
    if (poder < j.media - 28 || poder > j.media + 32) continue;
    const factor = (0.8 + Math.random() * 0.5) * descuento;
    ofertas.push({
      club, liga,
      salario: Math.round(j.salario * factor * (0.8 + poder / 150)),
      duracion: 1 + Math.floor(Math.random() * 4),
      valorTransferencia: Math.round(j.valorMercado * (0.9 + Math.random() * 0.5) * descuento),
      rol: rolOferta(j, club),
    });
  }
  return ofertas;
}

// ---------- Fase de grupos continental (sorteo + 6 fechas) ----------

// Sorteo con 4 bombos por fuerza: un club de cada bombo por grupo.
function sortearGrupos(clubs) {
  const ord = [...clubs].sort((a, b) => poderDe(b) - poderDe(a));
  const n = ord.length / 4;
  const letras = "ABCDEFGH".slice(0, n).split("");
  const grupos = {};
  letras.forEach((l) => { grupos[l] = []; });
  for (let b = 0; b < 4; b++) {
    const bombo = mezclar(ord.slice(b * n, b * n + n));
    letras.forEach((l, i) => grupos[l].push(bombo[i]));
  }
  return grupos;
}

// Se ejecuta cuando ya se jugaron 3-5 partidos de la temporada: sortea y agrega la fase de grupos.
function ejecutarSorteoCont(temp, j) {
  const pend = temp.contPendiente;
  const sig = temp.calendario[temp.idx];
  const ultimo = temp.calendario[temp.calendario.length - 1];
  const ordenBase = (sig ? sig.orden : ultimo ? ultimo.orden : 20) + 0.5;
  const g = armarGruposCont({ ...temp, contPendiente: null }, j, pend.comp, ordenBase);
  if (!g) {
    const r = agregarKO({ ...temp, contPendiente: null }, j, crearKO("cont", pend.comp, "continental", participantesContinental(pend.comp, j.equipo), { orden: ordenBase, gap: 9 }));
    return r.cerrado ? alCerrarKO(r.temp, j, r.cerrado) : r.temp;
  }
  const t = g.temp;
  t.calendario = ordenarCalendario(t.calendario, t.idx);
  t.sorteos = [...(t.sorteos || []), g.sorteo];
  return t;
}

function armarGruposCont(temp, j, comp, ordenBase = 12) {
  const clubs = participantesContinental(comp, j.equipo);
  if (clubs.length < 8 || clubs.length % 4 !== 0 || clubs.length > 32) return null;
  const grupos = sortearGrupos(clubs);
  const miG = Object.keys(grupos).find((g) => grupos[g].includes(j.equipo));
  const rondas = dobleRueda(generarRondas(mezclar(grupos[miG])));
  const cal = [];
  rondas.forEach((partidos, r) => {
    const mio = partidos.find(([a, b]) => a === j.equipo || b === j.equipo);
    const local = mio[0] === j.equipo;
    cal.push({
      id: `cg-${r + 1}`, tipo: "continental", grupoCont: true, fase: "cgrupo", comp, ronda: `Fase de grupos · Fecha ${r + 1}`, orden: ordenBase + r * 3,
      partidos: partidos.filter((x) => x !== mio), local, rival: local ? mio[1] : mio[0], rivalLiga: ligaDeClub(local ? mio[1] : mio[0]) || LPF,
      jugado: false, ultimo: r === rondas.length - 1,
    });
  });
  const tablas = {};
  Object.entries(grupos).forEach(([g, cl]) => { tablas[g] = tablaVacia(cl); });
  return {
    temp: { ...temp, calendario: [...temp.calendario, ...cal], grupoCont: { comp, grupos, miG, tablas, ordenFin: ordenBase + 6 * 3 } },
    sorteo: { tipo: "grupos", comp, grupos, miG },
  };
}

function actualizarTablaGrupo(t, n, p, res) {
  const gc = copiar(t.grupoCont);
  const tb = gc.tablas[gc.miG];
  p.partidos.forEach(([a, b]) => registrar(tb, a, b, poisson(golesEsperados(poderDe(a) + 3, poderDe(b))), poisson(golesEsperados(poderDe(b), poderDe(a)))));
  if (p.local) registrar(tb, n.equipo, p.rival, res.gA, res.gB); else registrar(tb, p.rival, n.equipo, res.gB, res.gA);
  return { ...t, grupoCont: gc };
}

// Al terminar la fase de grupos: se simulan los otros grupos y arranca la llave de octavos.
function cerrarGruposCont(temp, j) {
  const gc = copiar(temp.grupoCont);
  const clasif = {};
  Object.entries(gc.grupos).forEach(([g, cl]) => {
    if (g !== gc.miG) {
      let tb = gc.tablas[g];
      dobleRueda(generarRondas(cl)).forEach((ronda) => { tb = simularFecha(tb, ronda, null, null); });
      gc.tablas[g] = tb;
    }
    clasif[g] = tablaOrdenada(gc.tablas[g]).map((x) => x.club);
  });
  const L = Object.keys(gc.grupos);
  const vivos = [];
  for (let i = 0; i < L.length; i += 2) {
    vivos.push(clasif[L[i]][0], clasif[L[i + 1]][1]);
    vivos.push(clasif[L[i + 1]][0], clasif[L[i]][1]);
  }
  gc.clasif = clasif;
  const miPuesto = clasif[gc.miG].indexOf(j.equipo) + 1;
  let t = { ...temp, grupoCont: gc };
  if (miPuesto > 2) {
    t.extraComps = [...(t.extraComps || []), { nombre: gc.comp, resultado: `Eliminado en fase de grupos (puesto ${miPuesto})` }];
  }
  const r = agregarKO(t, j, crearKO("cont", gc.comp, "continental", vivos, { orden: gc.ordenFin, gap: 9 }));
  t = r.temp;
  if (r.cerrado) t = alCerrarKO(t, j, r.cerrado);
  return t;
}
// =========================== PUESTO EN EL PLANTEL, REDES Y CHARLAS ===========================

const puestoDe = (j) => (j.puesto !== undefined && j.puesto !== null ? j.puesto : Math.round(probTitular(j) * 100));
const rolDePuesto = (p) => (p >= 60 ? "Titular" : p >= 30 ? "Suplente" : "No convocado");
const colorRol = (p) => (p >= 60 ? "#22C55E" : p >= 30 ? "#E5C158" : "#E06666");
const emojiRol = (p) => (p >= 60 ? "🟢" : p >= 30 ? "🟡" : "🔴");

// Probabilidad real de ser titular hoy: mezcla de tu media vs. el plantel y tu puesto (la barra).
function probTitularReal(j) {
  const p = puestoDe(j);
  const curva = p < 30 ? 0.03 : p < 60 ? 0.1 + ((p - 30) / 30) * 0.3 : 0.6 + ((p - 60) / 40) * 0.37;
  return clamp(0.3 * probTitular(j) + 0.7 * curva, 0.02, 0.97);
}

// Tope: no podés ser titular solo por rendir bien un par de partidos; tu media tiene que acompañar.
const techoPuesto = (j) => clamp(Math.round(probTitular(j) * 100) + 15, 20, 100);

// Actualiza la barra de puesto según tu rendimiento en el partido.
function actualizarPuesto(n, res) {
  const antes = puestoDe(n);
  let d = (probTitular(n) * 100 - antes) * 0.05;
  if (res.titular) d += ((res.nota || 6) - 6.4) * 1.6;
  else if (res.entro) d += ((res.nota || 6) - 6.4) * 1.3 + 0.2;
  else if (!res.ausente || res.ausente === "nc") d -= 0.5;
  d = clamp(d, -5, 2.5);
  let nuevo = clamp(Math.round(antes + d));
  if (nuevo > antes) nuevo = Math.min(nuevo, Math.max(antes, techoPuesto(n)));
  return { ...n, puesto: nuevo, ultimoPuestoDelta: nuevo - antes };
}

// ---------- Análisis simple de texto libre ----------
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const PALABRAS = {
  gracias: ["gracias", "agradezco", "agradecido", "confio", "confianza en vos"],
  queja: ["injusto", "queja", "no es justo", "por que no juego", "porque no juego", "harto", "cansado de", "me tienen", "mal", "verguenza", "pesimo"],
  insulto: ["boludo", "pelotudo", "idiota", "inutil", "mierda", "carajo", "forro", "sos un", "te odio", "estupido", "imbecil"],
  minutos: ["minutos", "jugar mas", "quiero jugar", "titular", "oportunidad", "banco", "suplente", "lugar", "puesto"],
  tactica: ["tactica", "sistema", "esquema", "posicion", "marcar", "defender", "presion", "como juego", "que quiere de mi", "indicaciones"],
  consejo: ["consejo", "ayuda", "como mejoro", "mejorar", "aprender", "que debo", "que tengo que"],
  broma: ["jaja", "jeje", "haha", "chiste", "asado", "fiesta", "joda", "birra", "fernet", "truco", "playstation", "😂", "🤣"],
  dinero: ["plata", "sueldo", "salario", "aumento", "contrato", "renovar", "renovacion", "pagar", "premio"],
  salud: ["lesion", "lesionado", "dolor", "cansado", "fisico", "molestia", "recuperar"],
  motivacion: ["vamos", "ganar", "campeon", "titulo", "gloria", "sueño", "sueno", "esfuerzo", "trabajar", "dar todo", "equipo", "juntos", "copa"],
  humilde: ["humildad", "humilde", "aprender", "paciencia", "trabajo", "respeto", "esforzar"],
  polemica: ["arbitro", "robo", "robado", "corrupto", "hinchas", "prensa", "periodistas", "pesados", "rival es", "son malos", "ellos"],
  saludo: ["hola", "buenas", "que tal", "como andas", "como estas", "todo bien", "buen dia", "hey"],
};
function analizar(texto) {
  const t = norm(texto || "");
  const tags = new Set();
  Object.entries(PALABRAS).forEach(([k, lista]) => { if (lista.some((w) => t.includes(norm(w)))) tags.add(k); });
  if (t.includes("?") || /^(que|como|por que|cuando|donde|puedo|podes|puedes)/.test(t)) tags.add("pregunta");
  const pos = ["gracias", "motivacion", "humilde", "broma"].filter((k) => tags.has(k)).length;
  const neg = ["queja", "insulto", "polemica"].filter((k) => tags.has(k)).length + (tags.has("insulto") ? 1 : 0);
  return { tags, pos, neg, vacio: t.trim().length < 2, largo: t.trim().length };
}

// ---------- Contactos ----------
const NOMBRES_DT = ["Marcelo Gallardo Jr.", "Diego Cabrera", "Ricardo Salinas", "Gustavo Ferreyra", "Néstor Quiroga", "Hernán Bustos", "Walter Maidana", "Claudio Herrera", "Sebastián Villalba", "Ariel Domínguez", "Fabián Luna", "Pablo Ledesma"];
const hashStr = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; };

function contactosDe(j) {
  const pl = (MUNDO && MUNDO.planteles[j.equipo]) || [];
  const once = pl.length ? onceDe(pl) : [];
  const mismoPuesto = pl.filter((x) => POSICIONES[x[1]] === j.posicion).sort((a, b) => b[3] - a[3])[0];
  const h = hashStr(j.equipo);
  const cap = once.length ? once[h % once.length][0] : "El capitán";
  const amigoPool = pl.filter((x) => x[2] <= 22).sort((a, b) => a[0].localeCompare(b[0]));
  const amigo = amigoPool.length ? amigoPool[h % amigoPool.length][0] : "Tu compañero";
  return [
    { id: "dt", nombre: NOMBRES_DT[h % NOMBRES_DT.length], rol: "Director técnico", emoji: "🧑‍🏫" },
    { id: "cap", nombre: cap, rol: "Capitán", emoji: "🎖️" },
    { id: "rival", nombre: mismoPuesto ? mismoPuesto[0] : "Compañero de puesto", rol: `Competencia en ${j.posicion}`, emoji: "🥊" },
    { id: "amigo", nombre: amigo, rol: "Amigo del vestuario", emoji: "🤝" },
  ];
}

// Responde a un mensaje libre. Devuelve texto y efectos.
function responderCharla(contacto, texto, j) {
  const a = analizar(texto);
  const T = a.tags;
  const puesto = puestoDe(j);
  const bien = (j.ultimaNota || 6) >= 6.8 || puesto >= 55;
  const ap = j.apellido;
  const op = (...xs) => pick(xs);
  let r = { texto: "", delta: {}, dPuesto: 0 };
  if (a.vacio) return { texto: "…", delta: {}, dPuesto: 0, sinEfecto: true };

  if (contacto.id === "dt") {
    if (T.has("insulto")) r = { texto: op("Ese tono conmigo no. Hablamos cuando te calmes.", "Así no vas a jugar ni en el predio. Retirate.", "Te pasaste de la raya, " + ap + "."), delta: { confianzaDT: -5, moral: -3 }, dPuesto: -4 };
    else if (T.has("queja") && !bien) r = { texto: op("Entiendo la bronca, pero los lugares se ganan en la cancha y en los entrenamientos.", "Si querés jugar, mostrame más. Hoy no estás para ser titular.", "No me vengas con quejas: trabajá y yo te voy a ver."), delta: { confianzaDT: -2, moral: -2 }, dPuesto: -1 };
    else if (T.has("queja")) r = { texto: op("Tenés razón en parte, venís bien. Vamos a darte más rodaje.", "Te escucho. Seguí así y los minutos van a llegar."), delta: { confianzaDT: 1, moral: 1 }, dPuesto: 2 };
    else if (T.has("minutos")) r = bien
      ? { texto: op("Te lo ganaste. Vas a tener más minutos, seguí así.", "Venís en un gran momento. Tené paciencia que el lugar es tuyo.", "Contá conmigo: sos una opción cada vez más importante."), delta: { confianzaDT: 3, moral: 2 }, dPuesto: 4 }
      : { texto: op("Primero tenés que demostrarlo en los entrenamientos.", "Ahora mismo hay compañeros por delante. Trabajá y charlamos.", "Lo voy a pensar si mejorás tu rendimiento."), delta: { confianzaDT: -1 }, dPuesto: 0 };
    else if (T.has("gracias") || T.has("humilde")) r = { texto: op("Eso me gusta de vos. Seguí con esa actitud.", "Gracias a vos por el compromiso, " + ap + ".", "Así se construyen los grandes jugadores."), delta: { confianzaDT: 3, moral: 2 }, dPuesto: 2 };
    else if (T.has("tactica") || T.has("consejo")) r = { texto: op(`Como ${j.posicion.toLowerCase()}, necesito que estés atento a las coberturas y que juegues simple cuando no tenés espacio.`, "Mirá más el posicionamiento del equipo: cuando la perdamos, todos corren. Eso te hace mejor jugador.", "Tu mayor mejora va por la toma de decisiones. Pensá antes de recibir."), delta: { confianzaDT: 1, mentalidad: 1 }, dPuesto: 1 };
    else if (T.has("dinero")) r = { texto: op("De plata hablá con el presidente y tu representante. Yo me ocupo de la cancha.", "Si rendís, el contrato se arregla solo. Concentrate."), delta: { confianzaDT: bien ? 0 : -1 }, dPuesto: 0 };
    else if (T.has("salud")) r = { texto: op("Cuidate y avisame cualquier molestia. No te quiero arriesgar.", "Hacé el trabajo con los kinesiólogos y descansá bien."), delta: { estadoFisico: 4, moral: 1 }, dPuesto: 0 };
    else if (T.has("motivacion")) r = { texto: op("¡Así se habla! Con esa energía vamos lejos.", "Me gusta el hambre que tenés."), delta: { confianzaDT: 2, moral: 2 }, dPuesto: 1 };
    else if (T.has("broma")) r = { texto: op("Jaja, estás de buen humor. Pero a entrenar, eh.", "Dejá la risa para después del partido."), delta: { moral: 1 }, dPuesto: 0 };
    else if (T.has("saludo")) r = { texto: op("Buenas, " + ap + ". ¿Todo bien con el grupo?", "Hola. Decime, ¿qué necesitás?"), delta: { confianzaDT: 1 }, dPuesto: 0 };
    else r = { texto: op("Te escucho. Seguí trabajando y hablamos con el tiempo.", "Interesante. Lo tengo en cuenta.", "Mmm, ok. Concentrate en lo tuyo."), delta: {}, dPuesto: 0 };
  } else if (contacto.id === "cap") {
    if (T.has("insulto")) r = { texto: "En este vestuario nos respetamos. Pensá lo que dijiste.", delta: { moral: -3, confianzaDT: -1 }, dPuesto: 0 };
    else if (T.has("queja")) r = { texto: op("Todos pasamos por eso. Callate la boca y trabajá, te va a llegar tu momento.", "Contá conmigo, pero no te quejes de los demás."), delta: { moral: 1 }, dPuesto: 0 };
    else if (T.has("consejo") || T.has("tactica") || T.has("pregunta")) r = { texto: op("Hablá poco y corré mucho. Y no tengas miedo de pedirla.", "Mirame a mí: primero el equipo, después el lucimiento.", "Anticipá siempre, que acá el fútbol es de segundos."), delta: { moral: 2, mentalidad: 1 }, dPuesto: 1 };
    else if (T.has("gracias") || T.has("humilde") || T.has("motivacion")) r = { texto: op("Así me gusta, pibe. Con ese espíritu vamos a pelear todo.", "Vas a ser un crack si seguís así."), delta: { moral: 3, confianzaDT: 1 }, dPuesto: 1 };
    else if (T.has("broma")) r = { texto: "Jajaja, sos un loco. ¡Este finde hay asado en mi casa!", delta: { moral: 3 }, dPuesto: 0 };
    else r = { texto: op("Dale, pibe. Cualquier cosa me avisás.", "Acá estamos para ayudarte."), delta: { moral: 1 }, dPuesto: 0 };
  } else if (contacto.id === "rival") {
    if (T.has("insulto")) r = { texto: "Ja. Con eso te alcanza para quedarte en el banco.", delta: { moral: -2 }, dPuesto: -1 };
    else if (T.has("minutos") || T.has("queja")) r = { texto: op("Competencia sana, hermano. El mejor va a jugar.", "No me corras con eso, yo también la trabajo todos los días."), delta: { moral: -1 }, dPuesto: 0 };
    else if (T.has("consejo") || T.has("tactica") || T.has("pregunta")) r = { texto: op("Mirá, para mí hay que ser frío en el área. Pero no te voy a regalar el puesto, eh.", "Te explico algo: el DT valora que corras hacia atrás también."), delta: { moral: 1, mentalidad: 1 }, dPuesto: 0 };
    else if (T.has("gracias") || T.has("humilde") || T.has("broma")) r = { texto: op("Jaja, está bien. Pero igual voy a ser titular yo.", "Respeto, eh. Nos exigimos entre los dos y sale lo mejor."), delta: { moral: 2 }, dPuesto: 0 };
    else r = { texto: op("Ya veremos quién se queda con el puesto.", "Dale. Nos vemos en el entrenamiento."), delta: {}, dPuesto: 0 };
  } else {
    if (T.has("insulto")) r = { texto: "Eh, tranqui. ¿Qué te pasa hoy?", delta: { moral: -1 }, dPuesto: 0 };
    else if (T.has("broma")) r = { texto: op("¡Jajaja! Sos único. Salimos a comer después.", "Qué grande, necesitaba reírme. 😂", "Jajaja, me matás. Mañana jugamos a la Play."), delta: { moral: 4 }, dPuesto: 0 };
    else if (T.has("queja") || T.has("salud")) r = { texto: op("Tranquilo, hermano. Te entiendo. Contá conmigo para lo que necesites.", "Ya va a pasar. Hoy nos tomamos un helado y se te pasa."), delta: { moral: 3 }, dPuesto: 0 };
    else if (T.has("gracias") || T.has("motivacion") || T.has("humilde")) r = { texto: op("¡Vamos que vos podés! Siempre te la banco.", "Gracias a vos, hermano. Entre todos lo sacamos."), delta: { moral: 3 }, dPuesto: 0 };
    else if (T.has("consejo") || T.has("pregunta") || T.has("tactica")) r = { texto: op("Escuchame: disfrutá, el fútbol es para eso. Y entrená como si fuera la última.", "No te acelerés. Todo llega."), delta: { moral: 2, mentalidad: 1 }, dPuesto: 0 };
    else if (T.has("saludo")) r = { texto: op("¡Qué hacés, crack! ¿Todo bien?", "¡Buenas! ¿Salimos a tomar algo?"), delta: { moral: 1 }, dPuesto: 0 };
    else r = { texto: op("Jaja, dale, contame más.", "Te escucho, hermano.", "Ahí va, entiendo."), delta: { moral: 1 }, dPuesto: 0 };
  }
  return r;
}

// ---------- Redes sociales ----------
const HINCHAS = ["@pibe_azulgrana", "@la12_de_corazon", "@hincha_fiel", "@elgallo_deportes", "@futbolero88", "@tribunaloca", "@desde_la_popular", "@elpibedelbarrio", "@mate_y_pelota", "@bandera_roja", "@el_relator_fan", "@aguante_el_club"];
const PRENSA = ["@DiarioDeportivo", "@Ole_Pelota", "@TyC_Noticias", "@ESPNF_Arg", "@Radio_Fútbol", "@Mundo_Gol"];

// Comentarios de un posteo. tono: "pos" | "neg" | "mix"
const COM_POS = ["Qué grande 👏", "¡Vamos, vamos! 💚", "Crack total", "Te banco siempre", "Este pibe llega lejos", "Aguante, no aflojes", "Orgullo de club ❤️", "Grande, campeón", "Se viene algo lindo 🔥"];
const COM_NEG = ["Esperaba más, la verdad", "Hoy no, eh...", "A mejorar, que se puede", "No convenció para nada", "Mucha crítica pero hay que bancar", "Pónganlo de suplente un rato 🤷", "Siempre lo mismo..."];
const COM_MIX = ["Jajaja", "Opino lo mismo", "Depende del día, eh", "Ya veremos más adelante", "¿Alguien vio el partido? 👀", "Mañana será otro día", "+1", "Hay que ser pacientes"];
function comentariosPara(tono, j, n = 0) {
  const cant = n || randInt(3, 7);
  const pool = tono === "pos" ? [...COM_POS, ...COM_POS, ...COM_MIX] : tono === "neg" ? [...COM_NEG, ...COM_NEG, ...COM_MIX, ...COM_POS.slice(0, 2)] : [...COM_MIX, ...COM_POS, ...COM_NEG];
  const usados = new Set();
  const out = [];
  let g = 0;
  while (out.length < cant && g++ < 40) {
    const t = pick(pool);
    if (usados.has(t)) continue;
    usados.add(t);
    out.push({ autor: pick(HINCHAS), texto: t, likes: randInt(0, 60) });
  }
  return out;
}
const tonoDeTexto = (t) => (/crack|golazo|figura|gracias|campe|show|lujo|grande|merece|respeto|bancamos|aguante|vamos|ídolo|idolo/i.test(t) ? "pos" : /flojo|dormid|no da|olvido|duele|expuls|perdi|derrota|pónganlo|ponganlo|critic|polémica/i.test(t) ? "neg" : "mix");

function generarPosteos(j, p, res) {
  const out = [];
  const ap = j.apellido;
  const pop = 1 + (j.popularidad || 10) / 25 + (j.reputacion || 8) / 60;
  const post = (autor, tipo, texto, base = 60) => out.push({ id: `${Date.now()}-${out.length}-${randInt(0, 9999)}`, autor, tipo, texto, likes: Math.round(base * pop * rand(0.6, 1.6)), t: j.temporada, c: `${p.comp} · ${p.ronda}`, comentarios: comentariosPara(tonoDeTexto(texto), j) });
  const ganamos = res.gA > res.gB || res.ganoPenales === true;
  const perdimos = res.gA < res.gB || res.ganoPenales === false;
  const jugo = res.titular || res.entro;
  if (jugo && res.golesJ >= 2) {
    post(pick(PRENSA), "prensa", `🔥 ${ap.toUpperCase()} DESATADO: ${res.golesJ} goles y show total en el ${j.equipo}.`, 220);
    post(pick(HINCHAS), "hincha", `¡¡${ap} ES UN CRACK!! Qué partidazo, no lo puedo creer 😭⚽⚽`, 150);
  } else if (jugo && res.golesJ === 1) {
    post(j.equipo, "club", `⚽ ¡GOL de ${j.nombre} ${ap}! ${res.gA}-${res.gB} ante ${p.rival}.`, 120);
    post(pick(HINCHAS), "hincha", pick([`Qué golazo de ${ap}, así se hace 👏`, `${ap} la rompió, hay pibe para rato`, `Este chico va a ser ídolo, se los digo`]), 80);
  } else if (jugo && res.asistJ >= 1) {
    post(pick(HINCHAS), "hincha", `Qué pase de ${ap}, un lujo para ver 🎩`, 70);
  }
  if (jugo && res.nota >= 8) post(pick(PRENSA), "prensa", `📊 ${ap}, la figura del partido con ${res.nota} puntos.`, 110);
  else if (jugo && res.nota !== null && res.nota <= 5.2) post(pick(HINCHAS), "hincha", pick([`${ap} hoy no estuvo, se quedó dormido 😡`, `Que alguien le explique a ${ap} cómo se juega`, `No da ${ap}, hoy muy flojo.`]), 90);
  if (!jugo && res.ausente === "nc") post(pick(HINCHAS), "hincha", `¿Por qué ${ap} no ni siquiera está convocado? Hay que darle chances 🤔`, 50);
  else if (!jugo && !res.ausente) post(pick(HINCHAS), "hincha", `Pongan a ${ap}, por favor. El pibe se lo merece 🙏`, 45);
  if (res.ausente === "lesion") post(pick(PRENSA), "prensa", `🩹 ${ap} sigue en recuperación: el cuerpo médico no lo apura.`, 50);
  if (ganamos && p.esFinal) post(j.equipo, "club", `🏆 ¡CAMPEONES! Gracias a todos los hinchas. ${p.comp}.`, 400);
  if (perdimos && p.esFinal) post(pick(HINCHAS), "hincha", "Duele, pero seguimos juntos. Nos vemos en la próxima 💪", 150);
  if (res.roja) post(pick(PRENSA), "prensa", `🟥 Expulsión de ${ap}: puede ser sancionado por varias fechas.`, 90);
  if (!out.length) post(pick(HINCHAS), "hincha", pick([`Se viene ${p.rival}, ¡vamos club! 💚`, `${j.equipo} ${res.gA}-${res.gB} ${p.rival}. Seguimos.`, "Una fecha más, a dar todo 👊"]), 30);
  return out;
}

function respuestasAPost(texto, j) {
  const a = analizar(texto);
  const out = [];
  let dPop = 0, dMoral = 0, dDT = 0, dRep = 0;
  const pop = 1 + (j.popularidad || 10) / 25;
  const add = (autor, tipo, t, base = 50) => out.push({ id: `${Date.now()}-${out.length}-${randInt(0, 9999)}`, autor, tipo, texto: t, likes: Math.round(base * pop * rand(0.6, 1.4)), t: j.temporada, c: "Respuesta a tu posteo", comentarios: comentariosPara(tonoDeTexto(t), j, randInt(1, 3)) });
  if (a.vacio) return { out, dPop, dMoral, dDT, dRep };
  if (a.tags.has("insulto") || a.tags.has("polemica")) {
    dPop = a.tags.has("polemica") ? 1 : -3; dMoral = -1; dDT = -2; dRep = -1;
    add(pick(PRENSA), "prensa", `⚠️ Polémica: ${j.apellido} publicó un mensaje que genera críticas.`, 160);
    add(pick(HINCHAS), "hincha", pick(["Eso no se hace, ${ap}. Sos del club.".replace("${ap}", j.apellido), "Mucho ruido y poco partido 🙄", "Callate y jugá"]), 90);
  } else if (a.tags.has("gracias") || a.tags.has("humilde") || a.tags.has("motivacion")) {
    dPop = 2; dMoral = 2; dDT = 1; dRep = 1;
    add(pick(HINCHAS), "hincha", pick(["Así se habla, pibe. Respeto 👏", "Este chico tiene la cabeza en su lugar 💚", "¡Vamos, " + j.apellido + "! Te bancamos siempre"]), 110);
    add(j.equipo, "club", `💬 ${j.apellido} habló y mostró el espíritu del club.`, 90);
  } else if (a.tags.has("broma")) {
    dPop = 2; dMoral = 3;
    add(pick(HINCHAS), "hincha", pick(["Jajaja el pibe es un genio 😂", "Mirá lo que puso, qué personaje 🤣"]), 130);
  } else if (a.tags.has("queja")) {
    dPop = -1; dMoral = 0; dDT = -2;
    add(pick(HINCHAS), "hincha", pick(["Esas cosas se hablan puertas adentro...", "El pibe tiene razón, pero no era el lugar."]), 70);
  } else {
    dPop = 1;
    add(pick(HINCHAS), "hincha", pick(["¡Vamos, vamos! 👏", "Seguí así, " + j.apellido, "❤️❤️❤️"]), 60);
  }
  return { out, dPop, dMoral, dDT, dRep };
}

const seguidoresDe = (j) => j.seguidores ?? Math.round(250 + (j.popularidad || 0) * 120);

function nombrePartidoCorto(p) { return `${p.comp} · ${p.ronda}`; }

// Frase de la nota
function etiquetaNota(n) {
  if (n === null || n === undefined) return { t: "Sin nota", e: "🪑", c: "#8A8A8A" };
  if (n >= 9) return { t: "¡Figura total!", e: "🌟", c: "#E5C158" };
  if (n >= 8) return { t: "Gran partido", e: "🔥", c: "#22C55E" };
  if (n >= 7) return { t: "Buen partido", e: "👍", c: "#4FAE7C" };
  if (n >= 6) return { t: "Cumplió", e: "🙂", c: "#B0B0B0" };
  if (n >= 5) return { t: "Flojo", e: "😕", c: "#E5C158" };
  return { t: "Para el olvido", e: "😖", c: "#E06666" };
}
// =========================== ESTADIOS Y LADOS DEL MARCADOR ===========================

const ESTADIOS = {
  "River Plate": "Estadio Mâs Monumental", "Boca Juniors": "La Bombonera", "Racing Club": "Estadio Presidente Perón",
  "Estudiantes de La Plata": "Estadio UNO", "Vélez Sarsfield": "Estadio José Amalfitani", "Rosario Central": "Gigante de Arroyito",
  Independiente: "Libertadores de América", "San Lorenzo": "Nuevo Gasómetro", "Talleres de Córdoba": "Estadio Mario Alberto Kempes",
  Lanús: "Ciudad de Lanús", Huracán: "Tomás Adolfo Ducó", "Argentinos Juniors": "Diego Armando Maradona", Belgrano: "Julio César Villagra",
  "Newell's Old Boys": "Marcelo Bielsa", "Defensa y Justicia": "Norberto Tomaghello", "Gimnasia y Esgrima La Plata": "Juan Carmelo Zerillo",
  Platense: "Ciudad de Vicente López", "Unión de Santa Fe": "15 de Abril", "Independiente Rivadavia": "Bautista Gargantini",
  Tigre: "José Dellagiovanna", Instituto: "Presidente Perón (Alta Córdoba)", "Barracas Central": "Claudio Chiqui Tapia", Banfield: "Florencio Sola",
  "Central Córdoba (SdE)": "Alfredo Terrera", "Atlético Tucumán": "Monumental José Fierro", "Sarmiento de Junín": "Eva Perón",
  "Deportivo Riestra": "Guillermo Laza", "Gimnasia y Esgrima Mendoza": "Víctor Legrotaglie", "Estudiantes de Río Cuarto": "Antonio Candini",
  Aldosivi: "José María Minella", Colón: "Brigadier López", "Godoy Cruz": "Malvinas Argentinas", Quilmes: "Centenario", Patronato: "Presbítero Grella",
  "Ferro Carril Oeste": "Arquitecto Ricardo Etcheverry", "All Boys": "Islas Malvinas", "Chacarita Juniors": "Chacarita Juniors", "Nueva Chicago": "Nueva Chicago",
  Atlanta: "León Kolbowski", Almagro: "Tres de Febrero", "Real Madrid": "Santiago Bernabéu", Barcelona: "Spotify Camp Nou", "Atlético de Madrid": "Metropolitano",
  "Manchester City": "Etihad Stadium", Liverpool: "Anfield", "Manchester United": "Old Trafford", Arsenal: "Emirates Stadium", Chelsea: "Stamford Bridge",
  "Tottenham Hotspur": "Tottenham Hotspur Stadium", "Newcastle United": "St James' Park", "Inter de Milán": "San Siro", "AC Milan": "San Siro", Juventus: "Allianz Stadium",
  Napoli: "Diego Armando Maradona (Nápoles)", Roma: "Estadio Olímpico", "Bayern Múnich": "Allianz Arena", "Borussia Dortmund": "Signal Iduna Park",
  "Paris Saint-Germain": "Parc des Princes", Marsella: "Orange Vélodrome", Ajax: "Johan Cruyff Arena", Benfica: "Estádio da Luz", Porto: "Estádio do Dragão",
  "Sporting CP": "Estádio José Alvalade", Flamengo: "Maracanã", Fluminense: "Maracanã", Palmeiras: "Allianz Parque", Corinthians: "Neo Química Arena",
  "São Paulo": "Morumbi", Santos: "Vila Belmiro", "Grêmio": "Arena do Grêmio", Internacional: "Beira-Rio", "Atlético Mineiro": "Arena MRV", Botafogo: "Nilton Santos",
  "Inter Miami": "Chase Stadium", "LA Galaxy": "Dignity Health Sports Park", LAFC: "BMO Stadium", "Seattle Sounders": "Lumen Field",
};
const NEUTRALES_ARG = ["Estadio Mario Alberto Kempes (Córdoba)", "Estadio Único Madre de Ciudades (Santiago del Estero)", "Estadio Ciudad de La Plata", "Estadio Malvinas Argentinas (Mendoza)", "Estadio Bicentenario (San Juan)", "Estadio Libertadores de América", "Estadio José Fierro (Tucumán)"];
const NEUTRALES_MUNDO = ["Estadio Neutral Internacional", "Gran Estadio Continental", "Arena de las Finales", "Estadio de la Copa"];

const estadioDe = (club) => ESTADIOS[club] || `Cancha de ${club}`;

function sedeDelPartido(j, p) {
  if (p.neutral) {
    const h = hashStr(String(p.id || p.comp));
    const arg = LIGAS[j.liga] && LIGAS[j.liga].pais === "Argentina" && (p.rivalLiga ? LIGAS[p.rivalLiga] && LIGAS[p.rivalLiga].pais === "Argentina" : true);
    return (arg ? NEUTRALES_ARG : NEUTRALES_MUNDO)[h % (arg ? NEUTRALES_ARG.length : NEUTRALES_MUNDO.length)];
  }
  return estadioDe(p.local ? j.equipo : p.rival);
}

// Local a la izquierda, visitante a la derecha (en cancha neutral, tu equipo a la izquierda).
function ladosPartido(j, p, gA, gB) {
  const visita = !p.local && !p.neutral;
  return visita
    ? { izq: p.rival, der: j.equipo, gIzq: gB, gDer: gA, yoIzq: false }
    : { izq: j.equipo, der: p.rival, gIzq: gA, gDer: gB, yoIzq: true };
}

function MarcadorPartido({ jugador, partido, gA, gB }) {
  const l = ladosPartido(jugador, partido, gA, gB);
  const nom = (club, yo) => <p className="text-xs" style={{ color: yo ? "#7FE3A3" : "#FFFFFF", fontWeight: yo ? 700 : 400 }}>{club}</p>;
  return (
    <div className="mb-2">
      <div className="grid grid-cols-3 items-center text-center">
        {nom(l.izq, l.yoIzq)}
        <p className="text-3xl text-white" style={FD}>{l.gIzq} - {l.gDer}</p>
        {nom(l.der, !l.yoIzq)}
      </div>
      <div className="flex justify-between text-[9px] uppercase tracking-wide mt-0.5" style={{ color: "#666" }}>
        <span>{partido.neutral ? "Neutral" : "Local"}</span><span>{partido.neutral ? "" : "Visitante"}</span>
      </div>
      <p className="text-center text-[11px] mt-1" style={{ color: "#9A9A9A" }}>🏟️ {sedeDelPartido(jugador, partido)}</p>
    </div>
  );
}

// =========================== PARTIDOS ===========================

const ES_OFENSIVO = ["Delantero Centro", "Extremo Derecho", "Extremo Izquierdo", "Mediapunta"];
const ES_MEDIO = ["Mediocentro", "Mediocentro Defensivo"];

// Las notas altas cuestan: por encima de 7,5 se comprimen.
function suavizarNota(n) {
  const x = n > 7.5 ? 7.5 + (n - 7.5) * 0.55 : n;
  return Math.round(clamp(x, 3, 10) * 10) / 10;
}

function contextoPartido(j, p) {
  let ausente = (j.lesionFechas || 0) > 0 ? "lesion" : (j.suspFechas || 0) > 0 ? "suspension" : null;
  // Con la barra de puesto muy baja, hay chances de que ni te convoquen.
  if (!ausente && puestoDe(j) < 30 && Math.random() < 0.6) ausente = "nc";
  const titular = !ausente && Math.random() < probTitularReal(j);
  let minEntrada = null;
  if (!titular && !ausente && Math.random() < clamp(0.25 + ((j.confianzaDT || 50) - 40) / 150, 0.1, 0.7)) minEntrada = randInt(55, 80);
  const propio = poderClub(j.liga, j.equipo) + (p.local ? 3 : 0);
  const rival = poderClub(p.rivalLiga, p.rival) + (!p.local && !p.neutral ? 3 : 0);
  return { ausente, titular, minEntrada, entro: minEntrada !== null, propio, rival, previa: p.previa || null };
}

// Simula el partido completo (sin intervención del usuario). Con interactivo=true el usuario no
// aporta goles por azar: los aportará en los minijuegos.
function simularPartido(j, p, ctx = null, interactivo = false) {
  const c = ctx || contextoPartido(j, p);
  const { ausente, titular, minEntrada, entro } = c;
  const eventos = [];
  const enCancha = titular || entro;
  const minDesde = titular ? 0 : (minEntrada || 999);
  const lamA = golesEsperados(c.propio + (titular ? (j.media - 55) * 0.04 : 0), c.rival) * (interactivo ? 0.75 : 1) * (c.previa === "agresivo" ? 1.1 : 1);
  const lamB = golesEsperados(c.rival, c.propio) * (interactivo ? 0.9 : 1);
  const gA = poisson(lamA), gB = poisson(lamB);

  let golesJ = 0, asistJ = 0;
  const factor = 0.6 + j.media / 80;
  const reduccion = titular ? 1 : 0.4;
  for (let i = 0; i < gA; i++) {
    const min = 1 + Math.floor(Math.random() * 90);
    let texto = `Gol de ${goleadorDe(j.equipo)}.`, mio = false;
    if (!interactivo && enCancha && min >= minDesde) {
      if (Math.random() < Math.min(0.8, (SHARE_GOL[j.posicion] || 0.05) * factor * reduccion)) {
        golesJ++; mio = true; texto = `¡GOL de ${j.apellido}! Define con categoría.`;
      } else if (Math.random() < Math.min(0.7, (SHARE_ASIST[j.posicion] || 0.05) * factor * reduccion)) {
        asistJ++; mio = true; texto = `Gol de ${goleadorDe(j.equipo)}, con asistencia de ${j.apellido}.`;
      }
    }
    eventos.push({ min, tipo: "gol", propio: true, mio, texto });
  }
  for (let i = 0; i < gB; i++) eventos.push({ min: 1 + Math.floor(Math.random() * 90), tipo: "gol", propio: false, mio: false, texto: `Gol de ${goleadorDe(p.rival)} (${p.rival}).` });

  if (entro && !interactivo) eventos.push({ min: minEntrada, tipo: "cambio", mio: true, texto: `Ingresás por un compañero (${minEntrada}').` });

  let amarilla = 0, roja = 0, lesionFechas = 0;
  if (enCancha) {
    const k = titular ? 1 : 0.35;
    const mn = () => Math.max(minDesde, 5) + Math.floor(Math.random() * Math.max(1, 90 - Math.max(minDesde, 5)));
    const defensivo = POSICIONES_DEFENSIVAS.includes(j.posicion);
    if (Math.random() < (defensivo ? 0.2 : 0.11) * k * (c.previa === "agresivo" ? 1.6 : 1)) { amarilla = 1; eventos.push({ min: mn(), tipo: "amarilla", mio: true, texto: "Tarjeta amarilla para vos." }); }
    if (Math.random() < 0.012 * k) { roja = 1; eventos.push({ min: mn(), tipo: "roja", mio: true, texto: "¡Te expulsan! Roja directa." }); }
    if (Math.random() < 0.028 * k * (1.25 - (j.estadoFisico || 70) / 100)) {
      lesionFechas = 1 + Math.floor(Math.random() * 6);
      eventos.push({ min: mn(), tipo: "lesion", mio: true, texto: `Te lesionás y tenés que salir (${lesionFechas} fechas fuera).` });
    }
  }
  eventos.sort((a, b) => a.min - b.min);

  let ganoPenales = null, requierePenales = false;
  if (p.eliminatoria && gA === gB) {
    if (p.esFinal) requierePenales = true;
    else {
      ganoPenales = Math.random() < clamp(0.5 + (c.propio - c.rival) / 200, 0.3, 0.7);
      eventos.push({ min: 120, tipo: "penales", mio: false, texto: ganoPenales ? "Tu equipo gana la tanda de penales." : "Perdés en los penales." });
    }
  }

  let nota = null;
  if (enCancha) {
    nota = 6.0 + (c.previa === "concentrado" ? 0.2 : 0) + golesJ * 0.8 + asistJ * 0.45 + (gA > gB ? 0.25 : gA < gB ? -0.4 : 0) - roja * 1.5 + rand(-0.6, 0.5);
    if (POSICIONES_DEFENSIVAS.includes(j.posicion) && gB === 0) nota += 0.4;
    nota = suavizarNota(nota);
  }
  return { previa: c.previa || null, gA, gB, titular, entro, minEntrada, ausente, eventos, golesJ, asistJ, amarilla, roja, lesionFechas, nota, ganoPenales, requierePenales };
}

// =========================== MINIJUEGOS (lógica) ===========================

const TIPOS_MOMENTO = {
  remate: { kind: "timing", ofensivo: true, titulo: "¡Remate al arco!", desc: "Frená la barra en la zona verde para definir." },
  tirolibre: { kind: "timing", ofensivo: true, titulo: "¡Tiro libre!", desc: "Frená la barra en la zona verde para acertarle al ángulo." },
  regate: { kind: "direccion", ofensivo: true, titulo: "¡Uno contra uno!", desc: "Elegí por dónde encarar al defensor. Fijate hacia dónde se inclina." },
  pase: { kind: "pase", ofensivo: true, titulo: "¡Pase clave!", desc: "Elegí el pase: más riesgo, más peligro." },
  quite: { kind: "timing", ofensivo: false, titulo: "¡Hay que recuperar!", desc: "Frená la barra en la zona verde para cortar el ataque." },
  despeje: { kind: "timing", ofensivo: false, titulo: "¡Centro al área!", desc: "Frená la barra en la zona verde para despejar de cabeza." },
  marca: { kind: "direccion", ofensivo: false, titulo: "¡Te encaran!", desc: "Elegí hacia dónde cerrar al atacante. Fijate hacia dónde mira." },
  atajada: { kind: "direccion", ofensivo: false, titulo: "¡Remate al arco!", desc: "Elegí hacia dónde tirarte. Fijate hacia dónde apunta el delantero." },
  salida: { kind: "timing", ofensivo: false, titulo: "¡Balón dividido!", desc: "Frená la barra en la zona verde para salir justo." },
};

function tiposParaPosicion(pos) {
  if (ES_OFENSIVO.includes(pos)) return ["remate", "remate", "regate", "pase", "regate"];
  if (pos === "Mediapunta") return ["pase", "remate", "pase", "regate"];
  if (ES_MEDIO.includes(pos)) return ["pase", "pase", "remate", "quite", "quite"];
  if (pos === "Portero") return ["atajada", "atajada", "atajada", "salida", "atajada"];
  if (pos === "Defensa Central") return ["marca", "quite", "despeje", "marca", "quite", "pase"];
  return ["quite", "marca", "despeje", "marca", "pase"]; // defensores
}

// Variantes de minijuego por tipo de jugada (se elige una al azar).
const VARIANTES = {
  remate: ["timing", "mira", "potencia"], tirolibre: ["timing", "mira", "potencia"],
  regate: ["direccion", "secuencia"], marca: ["direccion", "secuencia", "seguir", "duelo"],
  quite: ["timing", "taps", "duelo", "seguir"], salida: ["timing", "taps", "reflejo"], despeje: ["timing", "secuencia", "taps", "duelo"],
  pase: ["pase"], atajada: ["direccion", "mira", "reflejo", "zona"],
};
// Minijuegos exclusivos por puesto: arqueros (reflejo, zona) y defensores centrales (duelo, seguir).
const SOLO_PUESTO = { reflejo: ["Portero"], zona: ["Portero"], duelo: ["Defensa Central"], seguir: ["Defensa Central"] };
const variantesPara = (tipo, pos) => (VARIANTES[tipo] || []).filter((k) => !SOLO_PUESTO[k] || SOLO_PUESTO[k].includes(pos));
const DESC_KIND = {
  reflejo: "Esperá la señal ¡YA! y tocá lo más rápido que puedas (si te adelantás, fallás).",
  zona: "Mirá bien a qué zona del arco va el remate y tocá esa zona antes de que se acabe el tiempo.",
  duelo: "Tocá IZQUIERDA y DERECHA alternando lo más rápido que puedas para ganar el duelo.",
  seguir: "Seguí con la vista al delantero que tiene la pelota mientras cambian de lugar y señalá dónde quedó.",
  timing: "Frená la barra en la zona verde.",
  mira: "Tocá el blanco justo cuando la mira lo cruza.",
  potencia: "Frená la barra de potencia en la zona verde (ni muy fuerte ni muy débil).",
  secuencia: "Memorizá las flechas y repetilas en el mismo orden.",
  taps: "¡Tocá el botón lo más rápido que puedas antes de que se acabe el tiempo!",
};

// Factor de dificultad: rival flojo = más fácil (zona/blanco más grande), rival en gran nivel = más difícil.
function factorDificultad(c) {
  if (!c || c.propio === undefined) return 1;
  return clamp((1 + (c.propio - c.rival) / 30) * (c.previa === "concentrado" ? 1.1 : c.previa === "agresivo" ? 0.95 : 1), 0.6, 1.6);
}

function generarMomentos(j, c) {
  const titular = c.titular, entro = c.entro;
  if (!titular && !entro) return [];
  const cantidad = titular ? 5 : 2;
  const desde = titular ? 8 : c.minEntrada + 2;
  const mins = new Set();
  let guard = 0;
  while (mins.size < cantidad && guard++ < 50) mins.add(randInt(desde, 88));
  const tipos = tiposParaPosicion(j.posicion);
  return [...mins].sort((a, b) => a - b).map((min, i) => {
    const tipo = tipos[(i + randInt(0, 2)) % tipos.length];
    const base = TIPOS_MOMENTO[tipo];
    const kind = pick(variantesPara(tipo, j.posicion).length ? variantesPara(tipo, j.posicion) : [base.kind]);
    return { min, tipo, ...base, kind, desc: kind === base.kind ? base.desc : DESC_KIND[kind], id: `m${i}`, fac: factorDificultad(c) };
  });
}

// Ancho de la zona verde: mejor media y mejor estado físico = zona más grande.
function anchoZona(j) {
  return clamp(0.12 + j.media / 300 + ((j.estadoFisico || 70) - 70) / 800, 0.12, 0.4);
}

function resolverMomento(j, m, entrada) {
  const res = { exito: false, perfecto: false, gol: null, concede: false, texto: "", dNota: 0 };
  const media = j.media;
  const fac = m.fac || 1;
  if (m.kind === "timing" || m.kind === "potencia") {
    const s = entrada.score;
    res.exito = s > 0; res.perfecto = s >= 0.7;
  } else if (["mira", "taps", "secuencia", "reflejo", "zona", "duelo", "seguir"].includes(m.kind)) {
    const s = entrada.score;
    res.exito = s >= 0.5; res.perfecto = s >= 0.9;
  } else if (m.kind === "direccion") {
    const real = Math.random() < clamp(0.65 - (fac - 1) * 0.35, 0.4, 0.85) ? entrada.pista : pick([0, 1, 2]);
    res.exito = m.ofensivo ? entrada.eleccion !== real : entrada.eleccion === real;
    res.perfecto = res.exito && Math.random() < 0.3;
  } else if (m.kind === "pase") {
    const base = [0.8, 0.55, 0.35][entrada.opcion] + (media - 60) / 300 + (fac - 1) * 0.25;
    res.exito = Math.random() < clamp(base, 0.1, 0.95);
    res.opcion = entrada.opcion;
  }

  const tipo = m.tipo;
  if (m.ofensivo) {
    if (tipo === "remate") {
      const gol = res.exito && (res.perfecto || Math.random() < 0.55);
      res.gol = gol ? "propio" : null;
      res.texto = gol ? `¡GOL de ${j.apellido}!` : res.exito ? "Tu remate se va apenas desviado." : "Tu remate sale lejos del arco.";
    } else if (tipo === "tirolibre") {
      const gol = res.exito && (res.perfecto || Math.random() < 0.65);
      res.gol = gol ? "propio" : null;
      res.texto = gol ? `¡GOLAZO de ${j.apellido} de tiro libre!` : "La barrera desvía tu tiro libre.";
    } else if (tipo === "regate") {
      if (res.exito) {
        const r = Math.random();
        if (r < 0.35) { res.gol = "propio"; res.texto = `¡Dejás atrás al defensor y definís! Gol de ${j.apellido}.`; }
        else if (r < 0.6) { res.gol = "asist"; res.texto = `Desborde de ${j.apellido} y gol de un compañero.`; }
        else res.texto = "Superás al defensor y ganás espacio.";
      } else res.texto = "El defensor te quita la pelota.";
    } else if (tipo === "pase") {
      const pay = [0.1, 0.45, 0.65][entrada.opcion];
      if (res.exito && Math.random() < pay) { res.gol = "asist"; res.texto = `Pase de ${j.apellido} y gol de tu equipo.`; }
      else res.texto = res.exito ? "Buen pase, pero no termina en peligro." : "El pase es interceptado.";
    }
    res.dNota = res.gol ? (res.gol === "propio" ? 1.2 : 0.8) : res.exito ? 0.3 : -0.4;
  } else {
    if (res.exito) { res.texto = tipo === "atajada" ? `¡Atajadón de ${j.apellido}!` : "¡Gran intervención defensiva!"; res.dNota = res.perfecto ? 0.8 : 0.5; }
    else {
      res.concede = Math.random() < (tipo === "atajada" ? 0.75 : 0.5);
      res.texto = res.concede ? "Fallás y el rival aprovecha: gol en contra." : "Fallás, pero el peligro pasa sin consecuencias.";
      res.dNota = res.concede ? -0.9 : -0.3;
    }
  }
  return res;
}

// Arma el resultado final de un partido jugado con minijuegos.
function armarResultadoInteractivo(j, p, ctx, base, extras, notaMom) {
  const eventos = [...base.eventos, ...extras].sort((a, b) => a.min - b.min);
  const gA = eventos.filter((e) => e.tipo === "gol" && e.propio).length;
  const gB = eventos.filter((e) => e.tipo === "gol" && !e.propio).length;
  const golesJ = extras.filter((e) => e.gol === "propio").length;
  const asistJ = extras.filter((e) => e.gol === "asist").length;
  const enCancha = ctx.titular || ctx.entro;
  let ganoPenales = null, requierePenales = false;
  if (p.eliminatoria && gA === gB) {
    if (p.esFinal) requierePenales = true;
    else {
      ganoPenales = Math.random() < clamp(0.5 + (ctx.propio - ctx.rival) / 200, 0.3, 0.7);
      eventos.push({ min: 120, tipo: "penales", mio: false, texto: ganoPenales ? "Tu equipo gana la tanda de penales." : "Perdés en los penales." });
    }
  }
  let nota = null;
  if (enCancha) {
    nota = 6.0 + notaMom * 0.45 + (ctx.previa === "concentrado" ? 0.2 : 0) + (gA > gB ? 0.25 : gA < gB ? -0.4 : 0) - base.roja * 1.5 + rand(-0.4, 0.3);
    if (POSICIONES_DEFENSIVAS.includes(j.posicion) && gB === 0) nota += 0.4;
    nota = suavizarNota(nota);
  }
  return {
    previa: ctx.previa || null, gA, gB, titular: ctx.titular, entro: ctx.entro, minEntrada: ctx.minEntrada, ausente: ctx.ausente, eventos,
    golesJ, asistJ, amarilla: base.amarilla, roja: base.roja, lesionFechas: base.lesionFechas, nota, ganoPenales, requierePenales,
  };
}

function Campo({ label, children }) {
  return (
    <div className="mb-3">
      <label className="text-[11px] uppercase tracking-wide mb-1 block" style={{ color: "#7FE3A3" }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = { background: "#141414", border: "1px solid rgba(255,255,255,0.12)", color: "#FFFFFF" };

const BANDERAS = {
  Argentina: "🇦🇷", Brasil: "🇧🇷", Uruguay: "🇺🇾", Chile: "🇨🇱", Colombia: "🇨🇴", Paraguay: "🇵🇾", Perú: "🇵🇪",
  España: "🇪🇸", Portugal: "🇵🇹", Inglaterra: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", Francia: "🇫🇷", Alemania: "🇩🇪", Italia: "🇮🇹",
  "Países Bajos": "🇳🇱", Bélgica: "🇧🇪", Croacia: "🇭🇷", Serbia: "🇷🇸", "Estados Unidos": "🇺🇸", México: "🇲🇽",
  Japón: "🇯🇵", "Corea del Sur": "🇰🇷", Marruecos: "🇲🇦", Senegal: "🇸🇳", Ghana: "🇬🇭", Nigeria: "🇳🇬", Egipto: "🇪🇬",
};
const EMOJI_POS = { "Portero": "🧤", "Defensa Central": "🛡️", "Lateral Derecho": "🏃", "Lateral Izquierdo": "🏃", "Mediocentro Defensivo": "⚙️", "Mediocentro": "🧠", "Mediapunta": "🎩", "Extremo Derecho": "⚡", "Extremo Izquierdo": "⚡", "Delantero Centro": "🎯" };
const EMOJI_LIGA = { [LPF]: "🇦🇷", [PN]: "🇦🇷", [PB]: "🇦🇷", [PC]: "🇦🇷", "Premier League": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", LaLiga: "🇪🇸", "Serie A": "🇮🇹", Bundesliga: "🇩🇪", "Ligue 1": "🇫🇷", Eredivisie: "🇳🇱", "Primeira Liga": "🇵🇹", "Brasileirão Série A": "🇧🇷", "Major League Soccer": "🇺🇸" };

function Paso({ activo, n, titulo }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="rounded-full flex items-center justify-center text-[11px] font-bold" style={{ width: 24, height: 24, background: activo ? "#22C55E" : "#1B1B1B", color: activo ? "#0A0A0A" : "#777", border: "1px solid rgba(255,255,255,0.12)" }}>{n}</span>
      <span className="text-[11px] uppercase tracking-wide hidden sm:inline" style={{ color: activo ? "#FFFFFF" : "#666" }}>{titulo}</span>
    </div>
  );
}

function Opcion({ activo, onClick, children, className = "" }) {
  return (
    <button type="button" onClick={onClick} className={`idolo-btn rounded-2xl py-3 px-2 text-sm font-semibold ${className}`}
      style={{ background: activo ? "rgba(34,197,94,0.2)" : "#141414", border: `1.5px solid ${activo ? "#22C55E" : "rgba(255,255,255,0.12)"}`, color: "#FFFFFF" }}>
      {children}
    </button>
  );
}

function PantallaCrear({ form, setForm, onCrear, fontDisplay }) {
  const [paso, setPaso] = useState(1);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const put = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const clubesLiga = LIGAS[form.liga].clubes;
  const campoCls = "w-full rounded-xl px-3 py-3 text-sm outline-none";
  const puedeSeguir = paso === 1 ? form.nombre.trim() && form.apellido.trim() : true;
  const numero = Number(form.numero) || 9;

  return (
    <div className="idolo-fade">
      <div className="rounded-3xl p-5 mb-3 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#052E16 0%,#0B5A28 60%,#16A34A 120%)", border: "1px solid rgba(34,197,94,0.4)" }}>
        <span className="absolute text-7xl opacity-20" style={{ right: -6, top: -6, animation: "idoloRebota 2.2s ease-in-out infinite" }}>⚽</span>
        <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color: "#BBF7D0" }}>⭐ Ídolo ⭐</p>
        <h1 style={fontDisplay} className="text-3xl uppercase tracking-wide text-white">Creá tu leyenda</h1>
        <p className="text-xs mt-1" style={{ color: "#D1FADF" }}>De una promesa de 16 años a ídolo del club. Empezá tu camino.</p>
      </div>

      <div className="rounded-3xl p-4 mb-3 flex items-center gap-4" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="rounded-2xl flex flex-col items-center justify-center" style={{ width: 84, height: 104, background: "linear-gradient(160deg,#16A34A,#052E16)", border: "2px solid #BBF7D0" }}>
          <span className="text-3xl text-white" style={fontDisplay}>{numero}</span>
          <span className="text-2xl">{EMOJI_POS[form.posicion] || "⚽"}</span>
          <span className="text-[9px] uppercase text-white mt-1">{SIGLA_POS[POSICIONES.indexOf(form.posicion)] || ""}</span>
        </div>
        <div className="min-w-0">
          <p className="text-lg text-white truncate" style={fontDisplay}>{form.nombre || "Nombre"} {(form.apellido || "Apellido").toUpperCase()}</p>
          <p className="text-xs" style={{ color: "#B0B0B0" }}>{BANDERAS[form.nacionalidad] || "🌍"} {form.nacionalidad} · 16 años</p>
          <p className="text-xs truncate" style={{ color: "#7FE3A3" }}>{EMOJI_LIGA[form.liga] || "🏟️"} {form.equipo}</p>
        </div>
      </div>

      <div className="rounded-3xl p-5" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="flex items-center justify-between mb-4">
          <Paso n={1} activo={paso === 1} titulo="Identidad" />
          <div className="flex-1 h-px mx-2" style={{ background: "rgba(255,255,255,0.1)" }} />
          <Paso n={2} activo={paso === 2} titulo="Perfil" />
          <div className="flex-1 h-px mx-2" style={{ background: "rgba(255,255,255,0.1)" }} />
          <Paso n={3} activo={paso === 3} titulo="Club" />
        </div>

        {paso === 1 && (
          <div className="idolo-fade">
            <div className="grid grid-cols-2 gap-x-3">
              <Campo label="Nombre"><input value={form.nombre} onChange={set("nombre")} placeholder="Ej: Lionel" className={campoCls} style={inputStyle} /></Campo>
              <Campo label="Apellido"><input value={form.apellido} onChange={set("apellido")} placeholder="Ej: Rivas" className={campoCls} style={inputStyle} /></Campo>
            </div>
            <Campo label="Nacionalidad">
              <select value={form.nacionalidad} onChange={set("nacionalidad")} className={campoCls} style={inputStyle}>
                {NACIONALIDADES.map((n) => <option key={n} value={n}>{BANDERAS[n] || ""} {n}</option>)}
              </select>
            </Campo>
            <div className="grid grid-cols-3 gap-x-3">
              <Campo label="Edad"><div className={campoCls} style={{ ...inputStyle, opacity: 0.75 }}>16 🔒</div></Campo>
              <Campo label="Altura (cm)"><input type="number" value={form.altura} onChange={set("altura")} className={campoCls} style={inputStyle} /></Campo>
              <Campo label="Peso (kg)"><input type="number" value={form.peso} onChange={set("peso")} className={campoCls} style={inputStyle} /></Campo>
            </div>
          </div>
        )}

        {paso === 2 && (
          <div className="idolo-fade">
            <Campo label="Posición">
              <div className="grid grid-cols-2 gap-2">
                {POSICIONES.map((p) => (
                  <Opcion key={p} activo={form.posicion === p} onClick={() => put("posicion", p)} className="text-left flex items-center gap-2">
                    <span className="text-lg">{EMOJI_POS[p]}</span><span className="text-xs">{p}</span>
                  </Opcion>
                ))}
              </div>
            </Campo>
            <Campo label="Pierna hábil">
              <div className="grid grid-cols-3 gap-2">
                {[["Derecha", "🦵➡️"], ["Izquierda", "⬅️🦵"], ["Ambidiestro", "🔄"]].map(([v, e]) => (
                  <Opcion key={v} activo={form.pierna === v} onClick={() => put("pierna", v)}><div className="text-lg">{e}</div><div className="text-[11px]">{v}</div></Opcion>
                ))}
              </div>
            </Campo>
            <Campo label="Número de camiseta">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => put("numero", clamp(numero - 1, 1, 99))} className="idolo-btn rounded-full text-xl text-white" style={{ width: 46, height: 46, background: "#1B1B1B", border: "1px solid rgba(255,255,255,0.14)" }}>−</button>
                <input type="number" min={1} max={99} value={form.numero} onChange={set("numero")} className="flex-1 rounded-xl px-3 py-3 text-center text-xl outline-none" style={{ ...inputStyle, ...fontDisplay }} />
                <button type="button" onClick={() => put("numero", clamp(numero + 1, 1, 99))} className="idolo-btn rounded-full text-xl text-white" style={{ width: 46, height: 46, background: "#1B1B1B", border: "1px solid rgba(255,255,255,0.14)" }}>+</button>
              </div>
              <div className="flex gap-2 mt-2 flex-wrap">
                {[7, 9, 10, 11, 5, 1].map((n) => <button key={n} type="button" onClick={() => put("numero", n)} className="idolo-btn rounded-full text-xs px-3 py-1" style={{ background: numero === n ? "#22C55E" : "#1B1B1B", color: numero === n ? "#0A0A0A" : "#B0B0B0" }}>{n}</button>)}
              </div>
            </Campo>
          </div>
        )}

        {paso === 3 && (
          <div className="idolo-fade">
            <Campo label="Liga">
              <select value={form.liga} onChange={(e) => setForm((f) => ({ ...f, liga: e.target.value, equipo: LIGAS[e.target.value].clubes[0] }))} className={campoCls} style={inputStyle}>
                {ligasJugables().map((l) => <option key={l} value={l}>{EMOJI_LIGA[l] || "🏟️"} {l}</option>)}
              </select>
            </Campo>
            <Campo label="Equipo">
              <select value={form.equipo} onChange={set("equipo")} className={campoCls} style={inputStyle}>
                {clubesLiga.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Campo>
            <p className="text-[11px] mb-1" style={{ color: "#8A8A8A" }}>💡 Los clubes chicos te dan más minutos al principio; los grandes, más gloria (y más competencia).</p>
          </div>
        )}

        <div className="flex gap-2 mt-3">
          {paso > 1 && <button type="button" onClick={() => setPaso(paso - 1)} className="idolo-btn rounded-2xl py-4 px-5 text-sm font-semibold" style={{ background: "#1B1B1B", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.14)" }}>Atrás</button>}
          {paso < 3 ? (
            <button type="button" onClick={() => puedeSeguir && setPaso(paso + 1)} disabled={!puedeSeguir} className="idolo-btn flex-1 rounded-2xl py-4 text-sm font-bold uppercase tracking-wide disabled:opacity-40" style={{ background: "#22C55E", color: "#0A0A0A" }}>Siguiente ▶</button>
          ) : (
            <button type="button" onClick={onCrear} disabled={!form.nombre.trim() || !form.apellido.trim()} className="idolo-btn flex-1 rounded-2xl py-4 text-sm font-bold uppercase tracking-wide disabled:opacity-40" style={{ background: "#22C55E", color: "#0A0A0A" }}>⚽ Comenzar carrera</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Barra({ label, valor, color, icon: Icon }) {
  return (
    <div className="mb-1.5">
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] uppercase tracking-wide flex items-center gap-1" style={{ color: "#8A8A8A" }}><Icon size={11} /> {label}</span>
        <span className="text-[10px] text-white">{Math.round(valor)}</span>
      </div>
      <div className="w-full h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${clamp(valor)}%`, background: color }} />
      </div>
    </div>
  );
}
function TarjetaEvento({ evento, onElegir, fontDisplay }) {
  const Icon = evento.icon || Newspaper;
  return (
    <div className="rounded-2xl p-5 idolo-fade" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.08)" }}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1 flex items-center gap-1" style={{ color: "#22C55E" }}><Icon size={12} /> {evento.categoria}</p>
      <h3 style={fontDisplay} className="text-lg uppercase tracking-wide mb-2 text-white">{evento.titulo}</h3>
      <p className="text-sm mb-4" style={{ color: "#C9C9C9" }}>{evento.texto}</p>
      <div className="flex flex-col gap-2">
        {evento.opciones.map((op, i) => (
          <button key={i} onClick={() => onElegir(op)} className="idolo-btn w-full text-left rounded-2xl px-4 py-3.5 text-sm" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#FFFFFF" }}>
            {op.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function BotonPrimario({ onClick, label, icon: Icon }) {
  return (
    <button onClick={onClick} className="idolo-btn w-full rounded-2xl py-3.5 text-sm font-bold uppercase tracking-wide flex items-center justify-center gap-2" style={{ background: "#22C55E", color: "#0A0A0A" }}>
      {label} {Icon && <Icon size={16} />}
    </button>
  );
}

function PenalShootout({ contexto, onResolver, fontDisplay }) {
  const [ronda, setRonda] = useState(1);
  const [marcadorJugador, setMarcadorJugador] = useState(0);
  const [marcadorRival, setMarcadorRival] = useState(0);
  const [turno, setTurno] = useState("jugador");
  const [mensaje, setMensaje] = useState(null);
  const [terminado, setTerminado] = useState(null);

  function tirar(direccion) {
    const atajada = Math.random() < 0.25;
    const gol = !atajada;
    const nuevoMarcador = gol ? marcadorJugador + 1 : marcadorJugador;
    setMarcadorJugador(nuevoMarcador);
    setMensaje(gol ? "¡Gol! Remate perfecto." : "El arquero rival lo ataja.");
    setTurno("rival");
    setTimeout(() => {
      const golRival = Math.random() < 0.72;
      const marcadorRivalNuevo = golRival ? marcadorRival + 1 : marcadorRival;
      setMarcadorRival(marcadorRivalNuevo);
      setMensaje(golRival ? "El rival también convierte." : "¡La ataja tu arquero!");
      setTurno("jugador");
      if (ronda >= 5) {
        const gano = nuevoMarcador > marcadorRivalNuevo ? true : nuevoMarcador < marcadorRivalNuevo ? false : Math.random() < 0.5;
        setTerminado(gano);
      } else {
        setRonda((r) => r + 1);
      }
    }, 700);
  }

  return (
    <div className="rounded-2xl p-5 idolo-fade text-center" style={{ background: "#141414", border: "1px solid rgba(34,197,94,0.35)" }}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: "#22C55E" }}>Definición por penales</p>
      <h3 style={fontDisplay} className="text-lg uppercase tracking-wide mb-3 text-white">Final de {contexto.competicion}</h3>
      <p className="text-3xl mb-2" style={{ ...fontDisplay, color: "#FFFFFF" }}>{marcadorJugador} - {marcadorRival}</p>
      <p className="text-xs mb-4" style={{ color: "#8A8A8A" }}>Ronda {Math.min(ronda, 5)} de 5</p>

      {mensaje && <p className="text-sm mb-4" style={{ color: "#D1FADF" }}>{mensaje}</p>}

      {terminado === null && turno === "jugador" && (
        <div className="grid grid-cols-3 gap-2">
          {["Izquierda", "Centro", "Derecha"].map((dir) => (
            <button key={dir} onClick={() => tirar(dir)} className="idolo-btn rounded-2xl py-4 text-sm font-semibold" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#FFFFFF" }}>
              {dir}
            </button>
          ))}
        </div>
      )}

      {terminado !== null && (
        <div>
          <p className="text-sm mb-4 font-semibold" style={{ color: terminado ? "#22C55E" : "#E06666" }}>
            {terminado ? "¡Sos campeón! El equipo te levanta en andas." : "Se escapa el título en la tanda de penales."}
          </p>
          <BotonPrimario onClick={() => onResolver(terminado)} label="Continuar" icon={ChevronRight} />
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg px-3 py-2" style={{ background: "#0F0F0F" }}>
      <p className="text-[10px] uppercase" style={{ color: "#8A8A8A" }}>{label}</p>
      <p className="text-sm mt-0.5 text-white font-semibold">{value}</p>
    </div>
  );
}
function PantallaMercado({ jugador, ofertas, onAceptar, onNegociar, onRechazar, onRescindir, onCerrar, fontDisplay }) {
  return (
    <div className="rounded-2xl p-5 idolo-fade" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.08)" }}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: "#22C55E" }}>Mercado de pases</p>
      <h3 style={fontDisplay} className="text-xl uppercase tracking-wide mb-4 text-white">Ofertas por vos</h3>

      {ofertas.length === 0 && (
        <p className="text-sm mb-4" style={{ color: "#8A8A8A" }}>No quedan ofertas sobre la mesa.</p>
      )}

      <div className="flex flex-col gap-3 mb-4">
        {ofertas.map((o, i) => (
          <div key={i} className="rounded-xl p-4" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.12)" }}>
            <p className="text-sm font-semibold text-white mb-0.5">{o.club} <span style={{ color: "#7FE3A3", fontWeight: 400 }}>· {o.liga}</span></p>
            <p className="text-xs mb-2" style={{ color: "#8A8A8A" }}>{o.rol}</p>
            <div className="grid grid-cols-3 gap-2 mb-3 text-center">
              <Stat label="Salario" value={`€${o.salario.toLocaleString("es-ES")}`} />
              <Stat label="Contrato" value={`${o.duracion} temp.`} />
              <Stat label="Transferencia" value={`€${o.valorTransferencia.toLocaleString("es-ES")}`} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => onAceptar(o)} className="idolo-btn rounded-xl py-2 text-xs font-bold uppercase" style={{ background: "#22C55E", color: "#0A0A0A" }}>Aceptar</button>
              <button onClick={() => onNegociar(o)} className="idolo-btn rounded-xl py-2 text-xs font-bold uppercase" style={{ background: "transparent", border: "1px solid #22C55E", color: "#22C55E" }}>Negociar</button>
              <button onClick={() => onRechazar(o)} className="idolo-btn rounded-xl py-2 text-xs font-bold uppercase" style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#8A8A8A" }}>Rechazar</button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <button onClick={onCerrar} className="idolo-btn w-full rounded-2xl py-3.5 text-sm font-bold uppercase tracking-wide" style={{ background: "#22C55E", color: "#0A0A0A" }}>
          Quedarme en {jugador.equipo}
        </button>
        <button onClick={onRescindir} className="idolo-btn w-full rounded-2xl py-3 text-xs font-semibold uppercase tracking-wide" style={{ background: "transparent", border: "1px solid rgba(224,102,102,0.5)", color: "#E06666" }}>
          Rescindir contrato con {jugador.equipo}
        </button>
      </div>
    </div>
  );
}

// =========================== UI NUEVA ===========================

const FD = { fontFamily: "'Oswald', sans-serif" };
const card = { background: "#141414", border: "1px solid rgba(255,255,255,0.08)" };
const VERDE = "#22C55E";

function Marcador({ jugador }) {
  return (
    <div className="rounded-2xl px-4 py-3 mb-3 flex items-center justify-between" style={{ background: "#141414", border: "1px solid rgba(34,197,94,0.3)" }}>
      <div>
        <p className="text-base uppercase tracking-wide text-white" style={FD}>{jugador.nombre} {jugador.apellido}</p>
        <p className="text-[11px] uppercase tracking-wide" style={{ color: "#7FE3A3" }}>{jugador.posicion} · {jugador.equipo} · #{jugador.numero}</p>
      </div>
      <div className="text-right">
        <p className="text-xl" style={{ ...FD, color: VERDE }}>{jugador.media}</p>
        <p className="text-[10px] uppercase" style={{ color: "#7FE3A3" }}>media · {jugador.edad} años</p>
      </div>
    </div>
  );
}

function FichaStats({ jugador }) {
  return (
    <div className="rounded-2xl px-4 py-3 mb-4" style={{ background: "#101010", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wide" style={{ color: "#7FE3A3" }}>Potencial {jugador.potencial}</span>
        <span className="text-xs" style={{ color: "#7FE3A3" }}>{fmtEuro(jugador.valorMercado)}</span>
      </div>
      <Barra label="Moral" valor={jugador.moral} color={VERDE} icon={Users} />
      <Barra label="Estado físico" valor={jugador.estadoFisico} color="#4FAE7C" icon={Zap} />
      <Barra label="Confianza del DT" valor={jugador.confianzaDT} color="#5B9BD5" icon={Brain} />
      <Barra label="Popularidad" valor={jugador.popularidad} color="#E5C158" icon={Trophy} />
      <Barra label="Reputación" valor={jugador.reputacion} color="#9B7FD4" icon={Award} />
      <div className="mt-2 mb-1"><BarraPuesto jugador={jugador} /></div>
      {((jugador.lesionFechas || 0) > 0 || (jugador.suspFechas || 0) > 0) && (
        <p className="text-[11px] mt-2" style={{ color: "#E06666" }}>
          {jugador.lesionFechas > 0 ? `Lesionado: ${jugador.lesionFechas} fecha(s) fuera. ` : ""}
          {jugador.suspFechas > 0 ? `Suspendido: ${jugador.suspFechas} fecha(s). ` : ""}
        </p>
      )}
    </div>
  );
}


function Seccion({ titulo, icon: Icon, children }) {
  return (
    <div className="rounded-2xl p-4 mb-3 idolo-fade" style={card}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-2 flex items-center gap-1" style={{ color: VERDE }}>{Icon && <Icon size={12} />} {titulo}</p>
      {children}
    </div>
  );
}

function BotonSecundario({ onClick, label, disabled, icon: Icon }) {
  return (
    <button onClick={onClick} disabled={disabled} className="idolo-btn w-full rounded-2xl py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-40" style={{ background: "transparent", border: `1px solid ${VERDE}`, color: VERDE }}>
      {Icon && <Icon size={16} />} {label}
    </button>
  );
}

// ---------- Vista de partido en vivo ----------

function VistaPartido({ jugador, partido, res, velocidad, onTerminar }) {
  const total = res.eventos.some((e) => e.min > 90) ? 120 : 90;
  const [minuto, setMinuto] = useState(0);
  const fin = minuto >= total;

  useEffect(() => {
    if (fin) return undefined;
    const ms = velocidad === "rapida" ? 25 : velocidad === "lenta" ? 160 : 70;
    const id = setInterval(() => setMinuto((m) => Math.min(total, m + 1)), ms);
    return () => clearInterval(id);
  }, [fin, velocidad, total]);

  const vistos = res.eventos.filter((e) => e.min <= minuto);
  const gA = vistos.filter((e) => e.tipo === "gol" && e.propio).length;
  const gB = vistos.filter((e) => e.tipo === "gol" && !e.propio).length;
  const nombreLocal = partido.local || partido.neutral ? jugador.equipo : partido.rival;

  return (
    <div className="rounded-2xl p-5 idolo-fade" style={{ ...card, border: "1px solid rgba(34,197,94,0.35)" }}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1 text-center" style={{ color: VERDE }}>{partido.comp} · {partido.ronda}</p>
      <MarcadorPartido jugador={jugador} partido={partido} gA={gA} gB={gB} />
      <p className="text-center text-xs mb-3" style={{ color: "#8A8A8A" }}>
        {fin ? "Final del partido" : `${minuto}'`}{partido.neutral ? " · Cancha neutral" : partido.local ? " · Local" : " · Visitante"}
      </p>
      <div className="w-full h-1 rounded-full mb-3" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-1 rounded-full" style={{ width: `${(minuto / total) * 100}%`, background: VERDE, transition: "width .1s linear" }} />
      </div>

      <p className="text-xs mb-3 text-center" style={{ color: res.titular ? "#7FE3A3" : "#E5C158" }}>
        {res.titular ? "Sos titular" : res.ausente === "nc" ? "No te convocaron para este partido" : res.ausente === "lesion" ? "No jugás: estás lesionado" : res.ausente === "suspension" ? "No jugás: estás suspendido" : "Empezás en el banco y no entrás"}
      </p>

      <div className="rounded-xl p-3 mb-4" style={{ background: "#0F0F0F", minHeight: 96 }}>
        {vistos.length === 0 && <p className="text-xs" style={{ color: "#666" }}>Rueda la pelota…</p>}
        {[...vistos].reverse().map((e, i) => (
          <p key={i} className="text-xs mb-1.5" style={{ color: e.mio ? "#D1FADF" : e.propio ? "#FFFFFF" : "#8A8A8A", fontWeight: e.mio ? 600 : 400 }}>
            {e.min > 90 ? "120'+" : `${e.min}'`} — {e.texto}
          </p>
        ))}
      </div>

      {!fin ? (
        <BotonSecundario onClick={() => setMinuto(total)} label="Saltar al final" icon={FastForward} />
      ) : (
        <div>
          {res.titular && <p className="text-center text-sm mb-3 text-white">Tu nota: <span style={{ color: VERDE, fontWeight: 700 }}>{res.nota}</span></p>}
          <BotonPrimario onClick={onTerminar} label={res.requierePenales ? "Ir a los penales" : "Continuar"} icon={ChevronRight} />
        </div>
      )}
    </div>
  );
}

// ---------- Pestañas ----------




function PestanaCarrera({ jugador, temp }) {
  const st = temp.stats;
  return (
    <div>
      <Seccion titulo="Datos del jugador" icon={User}>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Nacionalidad" value={jugador.nacionalidadSecundaria ? `${jugador.nacionalidad} / ${jugador.nacionalidadSecundaria}` : jugador.nacionalidad} />
          <Stat label="Altura / peso" value={`${jugador.altura} cm · ${jugador.peso} kg`} />
          <Stat label="Pierna hábil" value={jugador.pierna} />
          <Stat label="Contrato" value={`${jugador.contratoAnios} temp.`} />
          <Stat label="Salario" value={`${fmtEuro(jugador.salario)}/temp`} />
          <Stat label="Dinero" value={fmtEuro(jugador.dinero || 0)} />
        </div>
      </Seccion>
      <Seccion titulo="Estadísticas" icon={Activity}>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <Stat label="Partidos (total)" value={jugador.partidos} />
          <Stat label="Goles (total)" value={jugador.goles} />
          <Stat label="Asistencias (total)" value={jugador.asistencias} />
          <Stat label="Tarjetas" value={`🟨 ${jugador.amarillas} · 🟥 ${jugador.rojas}`} />
          <Stat label="Lesiones" value={jugador.lesionesCount} />
          <Stat label="Selección" value={`${jugador.seleccionCaps} part. · ${jugador.seleccionGoles} goles`} />
        </div>
        <p className="text-[11px]" style={{ color: "#8A8A8A" }}>Esta temporada: {st.titular} partidos como titular, {st.goles} goles, {st.asistencias} asistencias, nota {st.notas.length ? promedio(st.notas).toFixed(2) : "—"}.</p>
      </Seccion>
      <Seccion titulo="Títulos" icon={Trophy}>
        {jugador.titulos.length === 0 ? <p className="text-xs" style={{ color: "#8A8A8A" }}>Todavía sin títulos.</p> : jugador.titulos.map((t, i) => <p key={i} className="text-sm text-white mb-1">🏆 {t}</p>)}
      </Seccion>
      <Seccion titulo="Premios individuales" icon={Award}>
        {jugador.premios.length === 0 ? <p className="text-xs" style={{ color: "#8A8A8A" }}>Todavía sin premios.</p> : jugador.premios.map((t, i) => <p key={i} className="text-sm text-white mb-1">⭐ {t}</p>)}
      </Seccion>
      <Seccion titulo="Historial de clubes" icon={Shirt}>
        {jugador.historialClubes.map((h, i) => <p key={i} className="text-sm text-white mb-1">{h.club} <span style={{ color: "#8A8A8A" }}>· {h.liga} · desde la temp. {h.desde}</span></p>)}
      </Seccion>
      <Seccion titulo="Récords personales" icon={Flag}>
        {jugador.records ? (
          <p className="text-xs" style={{ color: "#C9C9C9" }}>Goles en una temporada: {jugador.records.goles} · Asistencias: {jugador.records.asistencias} · Mejor nota: {jugador.records.nota ? jugador.records.nota.toFixed(2) : "—"}</p>
        ) : <p className="text-xs" style={{ color: "#8A8A8A" }}>Se registran al cerrar cada temporada.</p>}
      </Seccion>
    </div>
  );
}

function PestanaMercado({ jugador, modo, abierto, ofertas, onAceptar, onNegociar, onRechazar, onRescindir, onCerrar, onRetirarse, fontDisplay }) {
  if (modo === "mercado" && !abierto) {
    return (
      <div>
        <Seccion titulo="Mercado de pases" icon={Briefcase}>
          <p className="text-sm text-white mb-2">Sin ofertas este año.</p>
          <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>Seguís con contrato en {jugador.equipo} por {jugador.contratoAnios} temporada(s) más. Los clubes volverán a preguntar cuando tu contrato esté por terminar o suba tu interés.</p>
          <BotonPrimario onClick={onCerrar} label="Comenzar siguiente temporada" icon={ChevronRight} />
        </Seccion>
        {jugador.edad >= 34 && <div className="mt-3"><BotonSecundario onClick={onRetirarse} label="Retirarme del fútbol" icon={Flag} /></div>}
      </div>
    );
  }
  if (modo === "mercado") {
    return (
      <div>
        <PantallaMercado jugador={jugador} ofertas={ofertas} onAceptar={onAceptar} onNegociar={onNegociar} onRechazar={onRechazar} onRescindir={onRescindir} onCerrar={onCerrar} fontDisplay={fontDisplay} />
        {jugador.edad >= 34 && <div className="mt-3"><BotonSecundario onClick={onRetirarse} label="Retirarme del fútbol" icon={Flag} /></div>}
      </div>
    );
  }
  return (
    <Seccion titulo="Mercado de pases" icon={Briefcase}>
      <p className="text-sm text-white mb-2">Mercado cerrado.</p>
      <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>Las ofertas llegan al terminar la temporada. Tu contrato con {jugador.equipo} dura {jugador.contratoAnios} temporada(s) más y tu valor ronda los {fmtEuro(jugador.valorMercado)}.</p>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Interés de otros clubes" value={`${Math.round(jugador.interesClubes || 0)}%`} />
        <Stat label="Salario" value={`${fmtEuro(jugador.salario)}/temp`} />
      </div>
    </Seccion>
  );
}



function PantallaFin({ jugador, onNueva, fontDisplay }) {
  let legado = "Una carrera discreta, pero con pasión por el fútbol.";
  const mejor = Math.max(...jugador.historialClubes.map((h) => poderClub(h.liga, h.club)));
  if (jugador.titulos.length >= 8 || jugador.premios.some((p) => p.includes("Balón de Oro"))) legado = "Una leyenda del fútbol mundial.";
  else if (mejor >= 85 && jugador.titulos.length >= 3) legado = "Un ídolo de los grandes clubes.";
  else if (jugador.titulos.length >= 1) legado = "Un campeón que dejó su marca.";
  return (
    <div className="rounded-2xl p-6 text-center idolo-fade" style={{ ...card, border: "1px solid rgba(34,197,94,0.35)" }}>
      <Trophy size={32} style={{ color: VERDE }} className="mx-auto mb-2" />
      <p className="text-xs tracking-[0.2em] uppercase mb-1" style={{ color: VERDE }}>Fin de carrera</p>
      <h2 style={fontDisplayFix(fontDisplay)} className="text-2xl uppercase tracking-wide mb-2 text-white">{jugador.nombre} {jugador.apellido}</h2>
      <p className="text-sm mb-4" style={{ color: "#7FE3A3" }}>{legado}</p>
      <div className="grid grid-cols-2 gap-2 text-left mb-4">
        <Stat label="Temporadas" value={jugador.temporada} />
        <Stat label="Partidos" value={jugador.partidos} />
        <Stat label="Goles" value={jugador.goles} />
        <Stat label="Asistencias" value={jugador.asistencias} />
        <Stat label="Títulos" value={jugador.titulos.length} />
        <Stat label="Premios" value={jugador.premios.length} />
      </div>
      <BotonPrimario onClick={onNueva} label="Empezar otra carrera" icon={RotateCcw} />
    </div>
  );
}

const fontDisplayFix = (f) => f || FD;


// =========================== UI NUEVA (v2) ===========================

function BarraTabs({ tab, setTab }) {
  const tabs = [
    { id: "inicio", label: "Inicio", icon: Home },
    { id: "club", label: "Club", icon: Shirt },
    { id: "liga", label: "Liga", icon: BarChart3 },
    { id: "social", label: "Redes", icon: Newspaper },
    { id: "charla", label: "Charla", icon: Handshake },
    { id: "carrera", label: "Carrera", icon: User },
    { id: "mercado", label: "Mercado", icon: Briefcase },
    { id: "mas", label: "Más", icon: Menu },
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-center px-3 pb-3 pt-2" style={{ background: "linear-gradient(transparent, #0A0A0A 40%)" }}>
      <div className="w-full max-w-md grid grid-cols-8 gap-0.5 rounded-3xl p-1" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.1)" }}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const act = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} className="idolo-btn rounded-2xl py-2 flex flex-col items-center gap-0.5 min-w-0" style={{ background: act ? VERDE : "transparent", color: act ? "#0A0A0A" : "#9A9A9A" }}>
              <Icon size={17} />
              <span className="text-[8px] font-semibold uppercase tracking-tight">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PestanaInicio({ previa, setPrevia, jugador, temp, modo, evento, ultimoResultado, onElegirEvento, onJugar, onSimular, onRapido, onHastaEvento, onEntrenar, onDescansar, onCerrarTemporada, fontDisplay }) {
  const proximo = temp.calendario[temp.idx];
  const accionLibre = !temp.accionUsada;
  const fin = temp.idx >= temp.calendario.length;
  const ausente = (jugador.lesionFechas || 0) > 0 ? "lesionado" : (jugador.suspFechas || 0) > 0 ? "suspendido" : null;

  return (
    <div>
      {ultimoResultado && (
        <div className="rounded-xl px-4 py-3 mb-4 text-sm idolo-fade" style={{ background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.35)", color: "#D1FADF" }}>
          {ultimoResultado}
        </div>
      )}

      {evento ? (
        <TarjetaEvento evento={evento} onElegir={onElegirEvento} fontDisplay={fontDisplay} />
      ) : !fin ? (
        <>
          <Seccion titulo={`Próximo partido · ${proximo.comp}`} icon={Play}>
            <p className="text-lg text-white mb-0.5" style={FD}>{proximo.ronda}</p>
            <p className="text-sm text-white">{ladosPartido(jugador, proximo, 0, 0).izq} vs {ladosPartido(jugador, proximo, 0, 0).der}</p>
            <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>
              {proximo.neutral ? "Cancha neutral" : proximo.local ? "Local" : "Visitante"} · {ausente ? `Estás ${ausente}` : `Tu rol: ${textoRol(jugador)}`}
              {proximo.eliminatoria ? " · Eliminación directa" : ""}
            </p>
            <PreviaPartido jugador={jugador} proximo={proximo} temp={temp} previa={previa} setPrevia={setPrevia} />
            <div className="grid grid-cols-2 gap-2 mb-2">
              <BotonPrimario onClick={onJugar} label="⚽ Jugar" icon={Play} />
              <BotonSecundario onClick={onSimular} label="📺 Simular" icon={FastForward} />
            </div>
            <p className="text-[11px] mb-2" style={{ color: "#6F6F6F" }}>Jugar: decidís las jugadas clave con minijuegos. Simular: ves el partido en vivo sin intervenir.</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={onRapido} className="idolo-btn rounded-xl py-2 text-xs font-semibold" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#D0D0D0" }}>Resultado rápido</button>
              <button onClick={onHastaEvento} className="idolo-btn rounded-xl py-2 text-xs font-semibold" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#D0D0D0" }}>Avanzar hasta el próximo evento</button>
            </div>
          </Seccion>

          <Seccion titulo="Preparación semanal" icon={Dumbbell}>
            <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>{accionLibre ? "Elegí una actividad antes del partido." : "Ya hiciste tu actividad de esta semana."}</p>
            <div className="grid grid-cols-2 gap-2">
              <BotonSecundario onClick={() => onEntrenar("tecnica")} label="Técnica" disabled={!accionLibre} icon={Target} />
              <BotonSecundario onClick={() => onEntrenar("fisico")} label="Físico" disabled={!accionLibre} icon={Dumbbell} />
              <BotonSecundario onClick={() => onEntrenar("mental")} label="Mentalidad" disabled={!accionLibre} icon={Brain} />
              <BotonSecundario onClick={onDescansar} label="Descansar" disabled={!accionLibre} icon={Heart} />
            </div>
          </Seccion>
        </>
      ) : modo === "juego" ? (
        <Seccion titulo={`Temporada ${jugador.temporada} terminada`} icon={Flag}>
          <p className="text-sm mb-3" style={{ color: "#C9C9C9" }}>Se jugaron todos los partidos. Es momento de ver el balance del año.</p>
          <BotonPrimario onClick={onCerrarTemporada} label="Ver resumen de temporada" icon={ChevronRight} />
        </Seccion>
      ) : null}
    </div>
  );
}

// ---------- Plantel de un club ----------

function VistaPlantel({ club, jugador }) {
  const pl = MUNDO && MUNDO.planteles[club];
  if (!pl) return <p className="text-xs" style={{ color: "#8A8A8A" }}>Sin datos de plantel.</p>;
  const once = onceDe(pl);
  const idsOnce = new Set(once);
  const suplentes = pl.filter((x) => !idsOnce.has(x)).sort((a, b) => b[3] - a[3]);
  const propio = jugador && club === jugador.equipo;
  const poder = poderClub(ligaDeClub(club), club);
  const fila = (x, i, titular) => (
    <div key={`${x[0]}-${i}`} className="grid text-xs py-1" style={{ gridTemplateColumns: "34px 1fr 32px 32px", color: titular ? "#FFFFFF" : "#A8A8A8", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <span style={{ color: VERDE, fontWeight: 600 }}>{SIGLA_POS[x[1]]}</span>
      <span className="truncate">{x[0]}</span>
      <span className="text-right">{x[2]}</span>
      <span className="text-right font-semibold">{x[3]}</span>
    </div>
  );
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-white font-semibold">{club}</p>
        <p className="text-xs" style={{ color: "#7FE3A3" }}>Media del once: {poder.toFixed(1)}</p>
      </div>
      <div className="grid text-[10px] uppercase mb-1" style={{ gridTemplateColumns: "34px 1fr 32px 32px", color: "#666" }}>
        <span>Pos</span><span>Titulares</span><span className="text-right">Edad</span><span className="text-right">Media</span>
      </div>
      {once.map((x, i) => fila(x, i, true))}
      {propio && (
        <div className="grid text-xs py-1.5 px-1 rounded-md my-1" style={{ gridTemplateColumns: "34px 1fr 32px 32px", background: "rgba(34,197,94,0.15)", color: "#FFFFFF", fontWeight: 700 }}>
          <span style={{ color: VERDE }}>{SIGLA_POS[POSICIONES.indexOf(jugador.posicion)]}</span>
          <span className="truncate">{jugador.apellido} (vos)</span>
          <span className="text-right">{jugador.edad}</span>
          <span className="text-right">{jugador.media}</span>
        </div>
      )}
      <p className="text-[10px] uppercase tracking-wide mt-3 mb-1" style={{ color: "#666" }}>Suplentes</p>
      {suplentes.map((x, i) => fila(x, i, false))}
    </div>
  );
}

function PestanaClub({ jugador }) {
  const umbral = Math.round(umbralTitular(jugador));
  return (
    <div>
      <Seccion titulo="Tu lugar en el plantel" icon={Users}>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Tu media" value={jugador.media} />
          <Stat label="Titular en tu puesto" value={`Media ${umbral}`} />
          <Stat label="Chances de ser titular" value={`${Math.round(probTitular(jugador) * 100)}%`} />
          <Stat label="Rol actual" value={textoRol(jugador)} />
        </div>
      </Seccion>
      <Seccion titulo="Plantel" icon={Shirt}>
        <VistaPlantel club={jugador.equipo} jugador={jugador} />
      </Seccion>
    </div>
  );
}

// ---------- Liga ----------

function vistasDeTabla(jugador, temp) {
  const v = [];
  const t = temp.tablas;
  if (t.unica) v.push({ id: "unica", label: jugador.liga, filas: tablaOrdenada(t.unica) });
  if (t.pn) ["A", "B"].forEach((z) => v.push({ id: `pn${z}`, label: `Zona ${z}${z === temp.zonaUsuario ? " (tu zona)" : ""}`, filas: tablaOrdenada(t.pn[z]) }));
  if (t.ap && t.cl) {
    v.push({ id: "anual", label: "Tabla anual", filas: tablaAnualLPF(temp) });
    ["ap", "cl"].forEach((f) => ["A", "B"].forEach((z) => v.push({ id: `${f}${z}`, label: `${f === "ap" ? "Apertura" : "Clausura"} · Zona ${z}${z === temp.zonaUsuario ? " (tu zona)" : ""}`, filas: tablaOrdenada(t[f][z]) })));
  }
  if (temp.grupoCont) {
    const gc = temp.grupoCont;
    const orden = [gc.miG, ...Object.keys(gc.tablas).filter((g) => g !== gc.miG)];
    orden.forEach((g) => v.push({ id: `cg${g}`, label: `${gc.comp} · Grupo ${g}${g === gc.miG ? " (tu grupo)" : ""}`, filas: tablaOrdenada(gc.tablas[g]) }));
  }
  return v;
}

function PestanaLiga({ jugador, temp }) {
  const vistas = vistasDeTabla(jugador, temp);
  const [sel, setSel] = useState(vistas[0] ? vistas[0].id : "");
  const vista = vistas.find((v) => v.id === sel) || vistas[0];
  const jugados = temp.calendario.filter((p) => p.jugado).slice(-5).reverse();
  const proximos = temp.calendario.slice(temp.idx, temp.idx + 4);
  const torneos = Object.values(temp.torneos).filter((k) => k.ultimaRonda || k.vivos.includes(jugador.equipo));
  return (
    <div>
      <Seccion titulo={`Tabla · ${jugador.liga}`} icon={BarChart3}>
        {vistas.length > 1 && (
          <select value={sel} onChange={(e) => setSel(e.target.value)} className="w-full rounded-lg px-3 py-2 text-xs outline-none mb-3" style={inputStyle}>
            {vistas.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        )}
        <div className="grid text-[10px] uppercase mb-1" style={{ gridTemplateColumns: "22px 1fr 24px 24px 28px", color: "#666" }}>
          <span>#</span><span>Club</span><span className="text-right">PJ</span><span className="text-right">DG</span><span className="text-right">Pts</span>
        </div>
        <div style={{ maxHeight: 340, overflowY: "auto" }}>
          {vista && vista.filas.map((f, i) => {
            const mio = f.club === jugador.equipo;
            return (
              <div key={f.club} className="grid text-xs py-1 px-1 rounded-md" style={{ gridTemplateColumns: "22px 1fr 24px 24px 28px", background: mio ? "rgba(34,197,94,0.15)" : "transparent", color: mio ? "#FFFFFF" : "#BDBDBD", fontWeight: mio ? 700 : 400 }}>
                <span>{i + 1}</span><span className="truncate">{f.club}</span><span className="text-right">{f.pj}</span><span className="text-right">{f.gf - f.gc}</span><span className="text-right">{f.pts}</span>
              </div>
            );
          })}
        </div>
      </Seccion>

      <Seccion titulo="Torneos de la temporada" icon={Trophy}>
        {torneos.length === 0 && <p className="text-xs" style={{ color: "#8A8A8A" }}>Todavía no hay torneos en juego.</p>}
        {torneos.map((k) => (
          <p key={k.id} className="text-xs mb-1.5 text-white">
            {k.nombre}: <span style={{ color: "#8A8A8A" }}>
              {k.campeon ? (k.campeon === jugador.equipo ? "¡Campeón!" : `campeón ${k.campeon}`) : `${k.rondas[k.rondaIdx]} · ${k.vivos.length} clubes`}
            </span>
          </p>
        ))}
        {temp.continental && <p className="text-[11px] mt-2" style={{ color: "#7FE3A3" }}>Competís en {temp.continental}.</p>}
      </Seccion>

      <Seccion titulo="Calendario" icon={Flag}>
        {proximos.length === 0 && <p className="text-xs" style={{ color: "#8A8A8A" }}>No quedan partidos esta temporada.</p>}
        {proximos.map((p) => (
          <p key={p.id} className="text-xs mb-1.5 text-white">{p.comp} · {p.ronda}: <span style={{ color: "#8A8A8A" }}>vs {p.rival}</span></p>
        ))}
      </Seccion>

      <Seccion titulo="Últimos resultados" icon={Trophy}>
        {jugados.length === 0 && <p className="text-xs" style={{ color: "#8A8A8A" }}>Todavía no jugaste.</p>}
        {jugados.map((p) => (
          <p key={p.id} className="text-xs mb-1.5 text-white">
            {p.comp} · {p.ronda} · {p.rival}: <span style={{ color: p.resultado.gano ? VERDE : p.resultado.empate ? "#E5C158" : "#E06666", fontWeight: 700 }}>{p.resultado.gA}-{p.resultado.gB}</span>
          </p>
        ))}
      </Seccion>
    </div>
  );
}

// ---------- Más ----------

function PestanaMas({ jugador, velocidad, setVelocidad, onGuardar, onNueva, guardadoOk }) {
  const [ligaSel, setLigaSel] = useState(jugador.liga);
  const [clubSel, setClubSel] = useState(null);
  const [confirmar, setConfirmar] = useState(false);
  const clubes = clubesDe(ligaSel);
  return (
    <div>
      <Seccion titulo="Velocidad de los partidos" icon={Play}>
        <div className="grid grid-cols-3 gap-2">
          {[["lenta", "Lenta"], ["normal", "Normal"], ["rapida", "Rápida"]].map(([id, lab]) => (
            <button key={id} onClick={() => setVelocidad(id)} className="idolo-btn rounded-2xl py-3 text-sm font-semibold" style={{ background: velocidad === id ? VERDE : "#0F0F0F", color: velocidad === id ? "#0A0A0A" : "#FFFFFF", border: "1px solid rgba(255,255,255,0.14)" }}>{lab}</button>
          ))}
        </div>
      </Seccion>
      <Seccion titulo="Guardado" icon={Save}>
        <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>La carrera se guarda sola después de cada acción.</p>
        <BotonSecundario onClick={onGuardar} label={guardadoOk ? "Guardado" : "Guardar ahora"} icon={Save} />
      </Seccion>
      <Seccion titulo="Explorar clubes y planteles" icon={Globe}>
        <select value={ligaSel} onChange={(e) => { setLigaSel(e.target.value); setClubSel(null); }} className="w-full rounded-lg px-3 py-2.5 text-sm outline-none mb-3" style={inputStyle}>
          {Object.keys(LIGAS).map((l) => <option key={l} value={l}>{l} ({clubesDe(l).length})</option>)}
        </select>
        {!clubSel ? (
          <div style={{ maxHeight: 280, overflowY: "auto" }}>
            {[...clubes].sort((a, b) => poderDe(b) - poderDe(a)).map((c, i) => (
              <button key={c} onClick={() => setClubSel(c)} className="idolo-btn w-full text-left text-xs py-1.5 flex justify-between" style={{ color: c === jugador.equipo ? VERDE : "#D0D0D0", fontWeight: c === jugador.equipo ? 700 : 400 }}>
                <span>{i + 1}. {c}</span><span style={{ color: "#666" }}>{poderDe(c).toFixed(1)}</span>
              </button>
            ))}
          </div>
        ) : (
          <div>
            <button onClick={() => setClubSel(null)} className="text-xs underline mb-2" style={{ color: VERDE }}>← Volver a la lista</button>
            <div style={{ maxHeight: 360, overflowY: "auto" }}><VistaPlantel club={clubSel} jugador={jugador} /></div>
          </div>
        )}
      </Seccion>
      <Seccion titulo="Nueva carrera" icon={RotateCcw}>
        {!confirmar ? (
          <BotonSecundario onClick={() => setConfirmar(true)} label="Empezar de cero" icon={RotateCcw} />
        ) : (
          <div>
            <p className="text-xs mb-3" style={{ color: "#E06666" }}>Se borra la carrera guardada. No se puede deshacer.</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={onNueva} className="idolo-btn rounded-2xl py-3 text-sm font-bold" style={{ background: "#E06666", color: "#0A0A0A" }}>Sí, borrar</button>
              <button onClick={() => setConfirmar(false)} className="idolo-btn rounded-2xl py-3 text-sm font-semibold" style={{ background: "#0F0F0F", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.14)" }}>Cancelar</button>
            </div>
          </div>
        )}
      </Seccion>
    </div>
  );
}

// ---------- Resumen de temporada ----------

function PantallaResumen({ jugador, resumen, onContinuar, fontDisplay }) {
  const r = resumen;
  return (
    <div className="rounded-2xl p-5 idolo-fade" style={card}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1" style={{ color: VERDE }}>Temporada {r.temporada}</p>
      <h3 style={fontDisplay} className="text-xl uppercase tracking-wide mb-4 text-white">Resumen de temporada</h3>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Stat label={r.formato === "pn" ? "Posición en tu zona" : "Posición final"} value={`${r.posicionLiga}º de ${r.totalEquipos}`} />
        <Stat label={r.formato === "lpf" ? "Campeón de Liga" : r.formato === "pn" ? "Líder de tu zona" : "Campeón"} value={r.campeon} />
        <Stat label="Partidos (titular)" value={`${r.jugo} (${r.titular})`} />
        <Stat label="Balance del equipo" value={r.balance} />
        <Stat label="Goles" value={r.goles} />
        <Stat label="Asistencias" value={r.asistencias} />
        <Stat label="Nota promedio" value={r.notaMedia ? r.notaMedia.toFixed(2) : "—"} />
        <Stat label="Tarjetas" value={`🟨 ${r.amarillas} · 🟥 ${r.rojas}`} />
        <Stat label="Lesiones" value={r.lesiones} />
        <Stat label="Evolución de la media" value={`${r.mediaAnterior} → ${r.mediaNueva}`} />
        <Stat label="Valor de mercado" value={fmtEuro(r.valorMercado)} />
        <Stat label="Equipo ideal" value={r.equipoIdeal ? "Incluido" : "No incluido"} />
      </div>
      {r.avisos && r.avisos.length > 0 && r.avisos.map((a, i) => <p key={i} className="text-sm mb-2" style={{ color: "#E5C158" }}>{a}</p>)}
      {r.competiciones.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] uppercase tracking-wide mb-1 flex items-center gap-1" style={{ color: VERDE }}><Flag size={12} /> Competiciones</p>
          {r.competiciones.map((c, i) => <p key={i} className="text-xs text-white mb-0.5">{c.nombre}: <span style={{ color: c.resultado === "Campeón" ? "#E5C158" : "#8A8A8A" }}>{c.resultado}</span></p>)}
        </div>
      )}
      {r.torneoSeleccion && <p className="text-xs mb-3" style={{ color: "#7FE3A3" }}>{r.torneoSeleccion.nombre}: {r.torneoSeleccion.campeon ? "¡Campeón!" : r.torneoSeleccion.final ? "Finalista" : `eliminado en la ronda ${r.torneoSeleccion.ronda}`}</p>}
      {r.titulosTemporada.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] uppercase tracking-wide mb-1 flex items-center gap-1" style={{ color: "#E5C158" }}><Trophy size={12} /> Títulos</p>
          {r.titulosTemporada.map((t, i) => <p key={i} className="text-sm text-white">• {t}</p>)}
        </div>
      )}
      {r.premios.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] uppercase tracking-wide mb-1 flex items-center gap-1" style={{ color: "#E5C158" }}><Award size={12} /> Premios individuales</p>
          {r.premios.map((t, i) => <p key={i} className="text-sm text-white">• {t}</p>)}
        </div>
      )}
      {r.records.length > 0 && (
        <div className="mb-4">
          <p className="text-[10px] uppercase tracking-wide mb-1 flex items-center gap-1" style={{ color: "#E5C158" }}><Flag size={12} /> Récords</p>
          {r.records.map((t, i) => <p key={i} className="text-sm text-white">• {t}</p>)}
        </div>
      )}
      <BotonPrimario onClick={onContinuar} label="Abrir mercado de pases" icon={ChevronRight} />
    </div>
  );
}


// =========================== MINIJUEGOS (UI) ===========================

const LADOS = ["Izquierda", "Centro", "Derecha"];

function MiniTiming({ jugador, momento, onEntrada, potencia = false }) {
  const fac = momento.fac || 1;
  const [centro] = useState(() => (potencia ? rand(0.55, 0.85) : rand(0.28, 0.72)));
  const ancho = clamp(anchoZona(jugador) * fac, 0.08, 0.6);
  const [pos, setPos] = useState(0);
  const posRef = useRef(0);
  const parado = useRef(false);

  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const periodo = potencia ? 1300 : 1700;
    const paso = (t) => {
      if (parado.current) return;
      const ph = ((t - t0) % periodo) / periodo;
      const v = potencia ? ph : ph < 0.5 ? ph * 2 : 2 - ph * 2;
      posRef.current = v;
      setPos(v);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);

  function frenar() {
    if (parado.current) return;
    parado.current = true;
    const d = Math.abs(posRef.current - centro);
    const dentro = d <= ancho / 2;
    onEntrada({ score: dentro ? Math.max(0.05, clamp(1 - d / (ancho / 2), 0, 1)) : 0 });
  }
  return (
    <div>
      <p className="text-[10px] uppercase tracking-widest mb-1 text-center" style={{ color: "#8A8A8A" }}>{potencia ? "Potencia" : "Precisión"}</p>
      <div className="relative w-full rounded-full mb-4 overflow-hidden" style={{ height: 34, background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)" }}>
        <div className="absolute top-0 bottom-0 rounded-full" style={{ left: `${(centro - ancho / 2) * 100}%`, width: `${ancho * 100}%`, background: "rgba(34,197,94,0.45)", border: "1px solid #22C55E" }} />
        {potencia && <div className="absolute top-0 bottom-0 left-0" style={{ width: `${pos * 100}%`, background: "rgba(255,255,255,0.12)" }} />}
        <div className="absolute top-0 bottom-0" style={{ left: `calc(${pos * 100}% - 2px)`, width: 4, background: "#FFFFFF", borderRadius: 2 }} />
      </div>
      <BotonPrimario onClick={frenar} label={potencia ? "¡Patear!" : "¡Ahora!"} />
    </div>
  );
}

function MiniMira({ jugador, momento, onEntrada }) {
  const fac = momento.fac || 1;
  const r = clamp(0.1 * fac + (jugador.media - 60) / 700, 0.06, 0.22);
  const [blanco] = useState(() => ({ x: rand(0.25, 0.75), y: rand(0.3, 0.7) }));
  const [cruz, setCruz] = useState({ x: 0.5, y: 0.5 });
  const cruzRef = useRef({ x: 0.5, y: 0.5 });
  const parado = useRef(false);
  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const fx = rand(1.1, 1.7), fy = rand(1.5, 2.3);
    const paso = (t) => {
      if (parado.current) return;
      const s = (t - t0) / 1000;
      const c = { x: 0.5 + 0.46 * Math.sin(s * fx * 2), y: 0.5 + 0.42 * Math.sin(s * fy * 2 + 1) };
      cruzRef.current = c; setCruz(c);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);
  function disparar() {
    if (parado.current) return;
    parado.current = true;
    const c = cruzRef.current;
    const d = Math.hypot((c.x - blanco.x) * 1.6, c.y - blanco.y);
    onEntrada({ score: d <= r ? (d <= r * 0.4 ? 1 : 0.65) : 0.1 });
  }
  return (
    <div>
      <div className="relative w-full rounded-2xl mb-4 overflow-hidden" style={{ height: 170, background: "linear-gradient(180deg,#0F1F14,#0A0A0A)", border: "2px solid rgba(255,255,255,0.7)" }}>
        <div className="absolute rounded-full" style={{ left: `${blanco.x * 100}%`, top: `${blanco.y * 100}%`, width: `${(2 * r / 1.6) * 100}%`, height: `${2 * r * 100}%`, transform: "translate(-50%,-50%)", border: "2px dashed #22C55E", background: "rgba(34,197,94,0.15)" }} />
        <span className="absolute text-2xl" style={{ left: `${cruz.x * 100}%`, top: `${cruz.y * 100}%`, transform: "translate(-50%,-50%)" }}>🎯</span>
      </div>
      <BotonPrimario onClick={disparar} label="¡Disparar!" />
    </div>
  );
}

const FLECHAS = [{ s: "⬆️", n: "arriba" }, { s: "⬇️", n: "abajo" }, { s: "⬅️", n: "izq" }, { s: "➡️", n: "der" }];
function MiniSecuencia({ momento, onEntrada }) {
  const fac = momento.fac || 1;
  const largo = fac >= 1.3 ? 2 : fac >= 0.9 ? 3 : 4;
  const [sec] = useState(() => Array.from({ length: largo }, () => randInt(0, 3)));
  const [fase, setFase] = useState("mostrar");
  const [mostrar, setMostrar] = useState(0);
  const [ing, setIng] = useState([]);
  useEffect(() => {
    if (fase !== "mostrar") return undefined;
    const id = setTimeout(() => { if (mostrar + 1 >= sec.length) setFase("repetir"); else setMostrar(mostrar + 1); }, 650);
    return () => clearTimeout(id);
  }, [fase, mostrar]);
  function tocar(i) {
    if (fase !== "repetir") return;
    const k = ing.length;
    if (sec[k] !== i) { onEntrada({ score: 0 }); return; }
    const nuevo = [...ing, i];
    setIng(nuevo);
    if (nuevo.length === sec.length) onEntrada({ score: 1 });
  }
  return (
    <div>
      <div className="rounded-2xl flex items-center justify-center mb-4" style={{ height: 90, background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", fontSize: 44 }}>
        {fase === "mostrar" ? <span key={mostrar} className="idolo-fade">{FLECHAS[sec[mostrar]].s}</span>
          : <span className="text-sm" style={{ color: "#8A8A8A" }}>{ing.length}/{sec.length} · repetí el orden</span>}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {FLECHAS.map((f, i) => (
          <button key={f.n} onClick={() => tocar(i)} disabled={fase !== "repetir"} className="idolo-btn rounded-2xl py-4 text-2xl" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", opacity: fase === "repetir" ? 1 : 0.4 }}>{f.s}</button>
        ))}
      </div>
    </div>
  );
}

function MiniTaps({ momento, onEntrada }) {
  const fac = momento.fac || 1;
  const meta = clamp(Math.round(18 / fac), 8, 30);
  const [n, setN] = useState(0);
  const nRef = useRef(0);
  const [resta, setResta] = useState(3.5);
  const fin = useRef(false);
  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => {
      const r = 3.5 - (performance.now() - t0) / 1000;
      setResta(Math.max(0, r));
      if (r <= 0 && !fin.current) {
        fin.current = true; clearInterval(id);
        const c = nRef.current;
        onEntrada({ score: c >= meta * 1.3 ? 1 : c >= meta ? 0.7 : 0.2 });
      }
    }, 50);
    return () => clearInterval(id);
  }, []);
  function tap() { if (fin.current) return; nRef.current += 1; setN(nRef.current); }
  return (
    <div>
      <div className="w-full h-2 rounded-full mb-2" style={{ background: "rgba(255,255,255,0.1)" }}>
        <div className="h-2 rounded-full" style={{ width: `${clamp(n / meta, 0, 1) * 100}%`, background: n >= meta ? VERDE : "#E5C158" }} />
      </div>
      <p className="text-center text-xs mb-3" style={{ color: "#B0B0B0" }}>{n}/{meta} toques · {resta.toFixed(1)}s</p>
      <button onClick={tap} className="idolo-btn w-full rounded-3xl text-3xl" style={{ height: 110, background: VERDE, color: "#06210F", fontWeight: 700 }}>🏃 ¡Dale!</button>
    </div>
  );
}

function MiniReflejo({ momento, onEntrada }) {
  const fac = momento.fac || 1;
  const [fase, setFase] = useState("espera"); // espera | ya
  const t0 = useRef(0);
  const fin = useRef(false);
  useEffect(() => {
    const id = setTimeout(() => { t0.current = performance.now(); setFase("ya"); }, randInt(1200, 2800));
    return () => clearTimeout(id);
  }, []);
  // Si nunca tocás, falla a los 1.5 s de la señal.
  useEffect(() => {
    if (fase !== "ya") return undefined;
    const id = setTimeout(() => { if (!fin.current) { fin.current = true; onEntrada({ score: 0.1 }); } }, 1500);
    return () => clearTimeout(id);
  }, [fase]);
  function tocar() {
    if (fin.current) return;
    fin.current = true;
    if (fase !== "ya") { onEntrada({ score: 0 }); return; }
    const ms = performance.now() - t0.current;
    const limite = 420 * fac; // rival flojo = más tiempo para reaccionar
    onEntrada({ score: ms <= limite * 0.55 ? 1 : ms <= limite ? 0.65 : 0.2 });
  }
  return (
    <div>
      <button onClick={tocar} className="idolo-btn w-full rounded-3xl text-3xl font-bold" style={{ height: 150, background: fase === "ya" ? VERDE : "#7F1D1D", color: fase === "ya" ? "#06210F" : "#FFFFFF" }}>
        {fase === "ya" ? "⚡ ¡YA! ⚡" : "✋ Esperá…"}
      </button>
    </div>
  );
}

function MiniZona({ jugador, momento, onEntrada }) {
  const fac = momento.fac || 1;
  const [objetivo] = useState(() => randInt(0, 5));
  const [visible, setVisible] = useState(true);
  const [resta, setResta] = useState(2.4);
  const fin = useRef(false);
  useEffect(() => {
    const a = setTimeout(() => setVisible(false), clamp(750 * fac, 450, 1100));
    return () => clearTimeout(a);
  }, []);
  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => {
      const r = 2.4 + 0.6 * (fac - 1) - (performance.now() - t0) / 1000;
      setResta(Math.max(0, r));
      if (r <= 0 && !fin.current) { fin.current = true; clearInterval(id); onEntrada({ score: 0 }); }
    }, 60);
    return () => clearInterval(id);
  }, []);
  function elegir(i) {
    if (fin.current) return;
    fin.current = true;
    onEntrada({ score: i === objetivo ? 1 : 0 });
  }
  return (
    <div>
      <p className="text-center text-xs mb-2" style={{ color: visible ? "#E5C158" : "#B0B0B0" }}>{visible ? "¡Mirá dónde va!" : `¿A qué zona fue? · ${resta.toFixed(1)}s`}</p>
      <div className="grid grid-cols-3 gap-2 mb-1">
        {Array.from({ length: 6 }, (_, i) => (
          <button key={i} onClick={() => elegir(i)} className="idolo-btn rounded-2xl text-2xl" style={{ height: 64, background: visible && i === objetivo ? "rgba(34,197,94,0.35)" : "#0F0F0F", border: `1.5px solid ${visible && i === objetivo ? "#22C55E" : "rgba(255,255,255,0.18)"}` }}>
            {visible && i === objetivo ? "⚽" : ""}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-center" style={{ color: "#666" }}>Arco visto de frente (arriba y abajo, izquierda–centro–derecha)</p>
    </div>
  );
}

function MiniDuelo({ momento, onEntrada }) {
  const fac = momento.fac || 1;
  const meta = clamp(Math.round(14 / fac), 7, 24);
  const [n, setN] = useState(0);
  const nRef = useRef(0);
  const ult = useRef(null);
  const [resta, setResta] = useState(3.5);
  const fin = useRef(false);
  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => {
      const r = 3.5 - (performance.now() - t0) / 1000;
      setResta(Math.max(0, r));
      if (r <= 0 && !fin.current) {
        fin.current = true; clearInterval(id);
        const c = nRef.current;
        onEntrada({ score: c >= meta * 1.25 ? 1 : c >= meta ? 0.7 : 0.2 });
      }
    }, 50);
    return () => clearInterval(id);
  }, []);
  function tocar(lado) {
    if (fin.current || ult.current === lado) return; // hay que alternar
    ult.current = lado; nRef.current += 1; setN(nRef.current);
  }
  return (
    <div>
      <div className="w-full h-2 rounded-full mb-2" style={{ background: "rgba(255,255,255,0.1)" }}>
        <div className="h-2 rounded-full" style={{ width: `${clamp(n / meta, 0, 1) * 100}%`, background: n >= meta ? VERDE : "#E5C158" }} />
      </div>
      <p className="text-center text-xs mb-3" style={{ color: "#B0B0B0" }}>{n}/{meta} empujones · {resta.toFixed(1)}s</p>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => tocar("i")} className="idolo-btn rounded-3xl text-2xl font-bold" style={{ height: 110, background: "#1B1B1B", border: "2px solid #22C55E", color: "#FFFFFF" }}>💪 ◀</button>
        <button onClick={() => tocar("d")} className="idolo-btn rounded-3xl text-2xl font-bold" style={{ height: 110, background: "#1B1B1B", border: "2px solid #22C55E", color: "#FFFFFF" }}>▶ 💪</button>
      </div>
    </div>
  );
}

function MiniSeguir({ momento, onEntrada }) {
  const fac = momento.fac || 1;
  const pasos = fac >= 1.3 ? 3 : fac >= 0.9 ? 5 : 7;
  const [orden, setOrden] = useState([0, 1, 2]); // orden[i] = posición (0..2) del atacante i
  const [pelota] = useState(() => randInt(0, 2)); // atacante que tiene la pelota
  const [fase, setFase] = useState("ver"); // ver | mezclar | elegir
  const [hechos, setHechos] = useState(0);
  const fin = useRef(false);
  useEffect(() => {
    if (fase === "ver") { const id = setTimeout(() => setFase("mezclar"), 1300); return () => clearTimeout(id); }
    if (fase === "mezclar") {
      if (hechos >= pasos) { setFase("elegir"); return undefined; }
      const id = setTimeout(() => {
        setOrden((o) => { const n = [...o]; const a = randInt(0, 2); let b = randInt(0, 2); if (b === a) b = (a + 1) % 3; [n[a], n[b]] = [n[b], n[a]]; return n; });
        setHechos((h) => h + 1);
      }, 520);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [fase, hechos]);
  function elegir(pos) {
    if (fase !== "elegir" || fin.current) return;
    fin.current = true;
    onEntrada({ score: orden[pelota] === pos ? 1 : 0 });
  }
  const posDe = (i) => orden.indexOf(i);
  return (
    <div>
      <p className="text-center text-xs mb-2" style={{ color: "#B0B0B0" }}>{fase === "ver" ? "Mirá quién tiene la pelota…" : fase === "mezclar" ? "¡Seguilo!" : "¿Dónde quedó la pelota?"}</p>
      <div className="relative rounded-2xl mb-3" style={{ height: 90, background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)" }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute text-4xl" style={{ left: `${posDe(i) * 33.3 + 16.6}%`, top: "50%", transform: "translate(-50%,-50%)", transition: "left .45s ease" }}>
            {fase === "ver" && i === pelota ? "🏃⚽" : "🏃"}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((p) => (
          <button key={p} onClick={() => elegir(p)} disabled={fase !== "elegir"} className="idolo-btn rounded-2xl py-4 text-sm font-semibold" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#FFFFFF", opacity: fase === "elegir" ? 1 : 0.4 }}>{["Izquierda", "Centro", "Derecha"][p]}</button>
        ))}
      </div>
    </div>
  );
}

const INSTRUCCIONES = {
  timing: { emoji: "🎯", titulo: "Frená la barra", texto: "Una barra va y viene. Tocá el botón cuando la marca blanca esté DENTRO de la zona verde. Si frenás adentro, acertás; cuanto más al centro, mejor." },
  potencia: { emoji: "🦵", titulo: "Barra de potencia", texto: "La barra se llena una y otra vez. Tocá ¡Patear! cuando la marca esté dentro de la zona verde: ni muy flojo ni muy fuerte." },
  mira: { emoji: "🎯", titulo: "Puntería", texto: "Una mira se mueve por el arco. Tocá ¡Disparar! cuando la mira pase por el círculo verde punteado." },
  secuencia: { emoji: "🧠", titulo: "Memoria de flechas", texto: "Vas a ver unas flechas, de a una y rápido. Memorizá el orden. Cuando termine, tocá las flechas en el MISMO orden. Un error y fallás." },
  taps: { emoji: "🏃", titulo: "Carrera de toques", texto: "Tocá el botón verde lo más rápido que puedas hasta llenar la barra antes de que se termine el tiempo." },
  direccion: { emoji: "🧭", titulo: "Elegí el lado", texto: "Vas a ver una pista sobre hacia dónde va la jugada, pero no siempre es cierta. Elegí Izquierda, Centro o Derecha." },
  pase: { emoji: "📨", titulo: "Elegí el pase", texto: "Elegí entre un pase seguro, uno filtrado o un pelotazo. Más riesgo = más chances de gol pero menos de acertar." },
  reflejo: { emoji: "🧤", titulo: "Reflejos de arquero", texto: "Al principio el botón está rojo: ¡NO toques! Cuando se ponga verde y diga ¡YA!, tocá lo más rápido que puedas. Si te adelantás, fallás." },
  zona: { emoji: "🥅", titulo: "Leé el remate", texto: "Vas a ver un instante a qué zona del arco va la pelota (⚽). Después desaparece: tocá esa misma zona antes de que se acabe el tiempo." },
  duelo: { emoji: "💪", titulo: "Duelo cuerpo a cuerpo", texto: "Tocá IZQUIERDA y DERECHA alternando (no vale repetir el mismo lado) lo más rápido que puedas para ganar el duelo." },
  seguir: { emoji: "👀", titulo: "Seguí al delantero", texto: "Primero ves quién tiene la pelota (🏃⚽). Después los delanteros cambian de lugar. Al final elegí en qué lugar quedó el que la tenía." },
};

function MiniDireccion({ momento, onEntrada }) {
  const [pista] = useState(() => pick([0, 1, 2]));
  const frase = momento.tipo === "regate" ? `El defensor se inclina hacia la ${LADOS[pista].toLowerCase()}.`
    : momento.tipo === "atajada" ? `El delantero mira hacia la ${LADOS[pista].toLowerCase()}.`
    : `El atacante apunta hacia la ${LADOS[pista].toLowerCase()}.`;
  return (
    <div>
      <p className="text-xs mb-3 text-center" style={{ color: "#E5C158" }}>{frase} <span style={{ color: "#8A8A8A" }}>(la pista no siempre es cierta)</span></p>
      <div className="grid grid-cols-3 gap-2">
        {LADOS.map((l, i) => (
          <button key={l} onClick={() => onEntrada({ eleccion: i, pista })} className="idolo-btn rounded-2xl py-4 text-sm font-semibold" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#FFFFFF" }}>{l}</button>
        ))}
      </div>
    </div>
  );
}

function MiniPase({ jugador, onEntrada }) {
  const opciones = [
    { label: "Pase corto y seguro", detalle: "Poco riesgo, poco peligro", base: 0.8 },
    { label: "Pase filtrado entre líneas", detalle: "Riesgo medio, mucho peligro", base: 0.55 },
    { label: "Pelotazo al espacio", detalle: "Mucho riesgo, gran premio", base: 0.35 },
  ];
  return (
    <div className="flex flex-col gap-2">
      {opciones.map((o, i) => (
        <button key={o.label} onClick={() => onEntrada({ opcion: i })} className="idolo-btn w-full text-left rounded-2xl px-4 py-3" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.14)", color: "#FFFFFF" }}>
          <p className="text-sm font-semibold">{o.label}</p>
          <p className="text-[11px]" style={{ color: "#8A8A8A" }}>{o.detalle} · acierto ≈ {Math.round(clamp(o.base + (jugador.media - 60) / 300, 0.1, 0.95) * 100)}%</p>
        </button>
      ))}
    </div>
  );
}

function MiniJuego({ momento, jugador, onTerminar }) {
  const [res, setRes] = useState(null);
  const [listo, setListo] = useState(false);
  const ins = INSTRUCCIONES[momento.kind] || INSTRUCCIONES.timing;
  const fac = momento.fac || 1;
  function entrada(e) { setRes(resolverMomento(jugador, momento, e)); }
  return (
    <div className="rounded-2xl p-5 idolo-fade" style={{ ...card, border: "1px solid rgba(34,197,94,0.5)" }}>
      <p className="text-[10px] uppercase tracking-[0.2em] mb-1 text-center" style={{ color: VERDE }}>Minuto {momento.min}'</p>
      <h3 className="text-lg uppercase tracking-wide mb-1 text-center text-white" style={FD}>{momento.titulo}</h3>
      {!listo && (
        <div className="idolo-fade">
          <div className="rounded-2xl p-4 mb-4 text-center" style={{ background: "#0F0F0F", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p className="text-4xl mb-1">{ins.emoji}</p>
            <p className="text-sm font-semibold text-white mb-1">{ins.titulo}</p>
            <p className="text-xs" style={{ color: "#B0B0B0" }}>{ins.texto}</p>
          </div>
          <p className="text-[11px] text-center mb-3" style={{ color: fac >= 1.15 ? "#7FE3A3" : fac <= 0.88 ? "#E06666" : "#8A8A8A" }}>
            {fac >= 1.15 ? "Rival flojo: la tenés más fácil" : fac <= 0.88 ? "Rival de gran nivel: va a costar" : "Partido parejo"}
          </p>
          <BotonPrimario onClick={() => setListo(true)} label="¡Empezar el juego!" icon={Play} />
        </div>
      )}
      {listo && !res && <p className="text-xs mb-3 text-center" style={{ color: "#B0B0B0" }}>{momento.desc}</p>}
      {listo && !res && momento.kind === "timing" && <MiniTiming jugador={jugador} momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "potencia" && <MiniTiming jugador={jugador} momento={momento} onEntrada={entrada} potencia />}
      {listo && !res && momento.kind === "mira" && <MiniMira jugador={jugador} momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "secuencia" && <MiniSecuencia momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "taps" && <MiniTaps momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "reflejo" && <MiniReflejo momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "zona" && <MiniZona jugador={jugador} momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "duelo" && <MiniDuelo momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "seguir" && <MiniSeguir momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "direccion" && <MiniDireccion momento={momento} onEntrada={entrada} />}
      {listo && !res && momento.kind === "pase" && <MiniPase jugador={jugador} onEntrada={entrada} />}
      {res && (
        <div className="idolo-fade">
          <p className="text-center text-sm font-semibold mb-1" style={{ color: res.exito || res.gol ? VERDE : "#E06666" }}>
            {res.perfecto ? "¡Perfecto!" : res.exito ? "¡Bien!" : "No salió"}
          </p>
          <p className="text-center text-sm mb-4 text-white">{res.texto}</p>
          <BotonPrimario onClick={() => onTerminar(res)} label="Seguir" icon={ChevronRight} />
        </div>
      )}
    </div>
  );
}

// ---------- Partido con minijuegos ----------

function PartidoInteractivo({ jugador, partido, velocidad, onTerminar }) {
  const [ini] = useState(() => {
    const ctx = contextoPartido(jugador, partido);
    const base = simularPartido(jugador, partido, ctx, true);
    if (ctx.entro) base.eventos.push({ min: ctx.minEntrada, tipo: "cambio", mio: true, texto: `Ingresás por un compañero (${ctx.minEntrada}').` });
    return { ctx, base, momentos: generarMomentos(jugador, ctx) };
  });
  const { ctx, base, momentos } = ini;
  const [minuto, setMinuto] = useState(0);
  const [extras, setExtras] = useState([]);
  const [idx, setIdx] = useState(0);
  const [activo, setActivo] = useState(null);
  const [notaMom, setNotaMom] = useState(0);
  const [empezo, setEmpezo] = useState(false);
  const [final, setFinal] = useState(null);

  const eventos = [...base.eventos, ...extras].filter((e) => e.min <= minuto).sort((a, b) => a.min - b.min);
  const gA = eventos.filter((e) => e.tipo === "gol" && e.propio).length;
  const gB = eventos.filter((e) => e.tipo === "gol" && !e.propio).length;

  useEffect(() => {
    if (!empezo || activo || final) return undefined;
    const ms = velocidad === "rapida" ? 25 : velocidad === "lenta" ? 140 : 60;
    const id = setTimeout(() => {
      const m = minuto + 1;
      if (m > 90) {
        setFinal(armarResultadoInteractivo(jugador, partido, ctx, base, extras, notaMom));
        return;
      }
      setMinuto(m);
      const prox = momentos[idx];
      if (prox && prox.min <= m) {
        let mom = prox;
        const marcador = [...base.eventos, ...extras].filter((e) => e.min <= m && e.tipo === "gol");
        const dif = Math.abs(marcador.filter((e) => e.propio).length - marcador.filter((e) => !e.propio).length);
        if (m >= 70 && dif <= 1 && !POSICIONES_DEFENSIVAS.includes(jugador.posicion) && Math.random() < 0.35 && prox.tipo !== "tirolibre") {
          mom = { ...prox, tipo: "tirolibre", ...TIPOS_MOMENTO.tirolibre, titulo: "¡Tiro libre decisivo!" };
        }
        setActivo(mom);
      }
    }, ms);
    return () => clearTimeout(id);
  }, [empezo, activo, final, minuto, idx, velocidad]);

  function terminarMomento(r) {
    const m = activo;
    const ev = r.concede
      ? { min: m.min, tipo: "gol", propio: false, mio: true, texto: r.texto }
      : r.gol
        ? { min: m.min, tipo: "gol", propio: true, mio: true, gol: r.gol, texto: r.texto }
        : { min: m.min, tipo: "momento", propio: true, mio: true, texto: r.texto };
    setExtras((x) => [...x, ev]);
    setNotaMom((n) => n + r.dNota);
    setIdx((i) => i + 1);
    setActivo(null);
  }

  const estado = ctx.ausente === "nc" ? "No te convocaron para este partido" : ctx.ausente === "lesion" ? "No jugás: estás lesionado" : ctx.ausente === "suspension" ? "No jugás: estás suspendido"
    : ctx.titular ? "Sos titular: vas a decidir las jugadas clave" : ctx.entro ? `Arrancás en el banco, pero ingresás al ${ctx.minEntrada}'` : "Arrancás en el banco y hoy no ingresás";

  return (
    <div>
      {activo && <MiniJuego key={activo.id + activo.tipo} momento={activo} jugador={jugador} onTerminar={terminarMomento} />}
      <div className="rounded-2xl p-5 idolo-fade mt-0" style={{ ...card, border: "1px solid rgba(34,197,94,0.35)", display: activo ? "none" : "block" }}>
        <p className="text-[10px] uppercase tracking-[0.2em] mb-1 text-center" style={{ color: VERDE }}>{partido.comp} · {partido.ronda}</p>
        <MarcadorPartido jugador={jugador} partido={partido} gA={gA} gB={gB} />
        <p className="text-center text-xs mb-3" style={{ color: "#8A8A8A" }}>
          {final ? "Final del partido" : `${minuto}'`}{partido.neutral ? " · Cancha neutral" : partido.local ? " · Local" : " · Visitante"}
        </p>
        <div className="w-full h-1 rounded-full mb-3" style={{ background: "rgba(255,255,255,0.08)" }}>
          <div className="h-1 rounded-full" style={{ width: `${(minuto / 90) * 100}%`, background: VERDE }} />
        </div>
        <p className="text-xs mb-3 text-center" style={{ color: ctx.titular || ctx.entro ? "#7FE3A3" : "#E5C158" }}>{estado}</p>
        <div className="rounded-xl p-3 mb-4" style={{ background: "#0F0F0F", minHeight: 96, maxHeight: 220, overflowY: "auto" }}>
          {eventos.length === 0 && <p className="text-xs" style={{ color: "#666" }}>{empezo ? "Rueda la pelota…" : "Todo listo para el pitazo inicial."}</p>}
          {[...eventos].reverse().map((e, i) => (
            <p key={i} className="text-xs mb-1.5" style={{ color: e.mio ? "#D1FADF" : e.propio ? "#FFFFFF" : "#8A8A8A", fontWeight: e.mio ? 600 : 400 }}>{e.min > 90 ? "120'+" : `${e.min}'`} — {e.texto}</p>
          ))}
        </div>
        {!empezo && <BotonPrimario onClick={() => setEmpezo(true)} label="Empezar el partido" icon={Play} />}
        {empezo && !final && <BotonSecundario onClick={() => {}} label="En juego…" disabled />}
        {final && (
          <div>
            {(ctx.titular || ctx.entro) && <p className="text-center text-sm mb-3 text-white">Tu nota: <span style={{ color: VERDE, fontWeight: 700 }}>{final.nota}</span></p>}
            <BotonPrimario onClick={() => onTerminar(final)} label={final.requierePenales ? "Ir a los penales" : "Continuar"} icon={ChevronRight} />
          </div>
        )}
      </div>
    </div>
  );
}

// =========================== NOTAS, REDES, CHARLAS Y PREVIA ===========================

function BarraPuesto({ jugador }) {
  const p = puestoDe(jugador);
  const d = jugador.ultimoPuestoDelta || 0;
  return (
    <div className="mb-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] uppercase tracking-wide" style={{ color: "#B0B0B0" }}>Puesto en el plantel</span>
        <span className="text-xs font-semibold" style={{ color: colorRol(p) }}>
          {emojiRol(p)} {rolDePuesto(p)} · {p}{d ? <span style={{ color: d > 0 ? "#22C55E" : "#E06666" }}> ({d > 0 ? "▲" : "▼"}{Math.abs(d)})</span> : null}
        </span>
      </div>
      <div className="relative w-full rounded-full overflow-hidden" style={{ height: 10, background: "linear-gradient(90deg,#7F1D1D 0 30%,#854D0E 30% 60%,#14532D 60% 100%)" }}>
        <div className="absolute top-0 bottom-0" style={{ left: `calc(${p}% - 3px)`, width: 6, background: "#FFFFFF", borderRadius: 3, boxShadow: "0 0 6px rgba(255,255,255,0.8)", transition: "left .6s ease" }} />
      </div>
      <div className="flex justify-between text-[9px] mt-0.5" style={{ color: "#666" }}>
        <span>No convocado</span><span>Suplente</span><span>Titular</span>
      </div>
    </div>
  );
}

function ResultadoPartido({ reporte, jugador, onCerrar }) {
  const { partido, res, puestoAntes, puestoDespues, post } = reporte;
  const jugo = res.titular || res.entro;
  const et = etiquetaNota(jugo ? res.nota : null);
  const gano = res.gA > res.gB || res.ganoPenales === true;
  const perdio = res.gA < res.gB || res.ganoPenales === false;
  const d = puestoDespues - puestoAntes;
  const [verNota, setVerNota] = useState(0);
  useEffect(() => {
    if (!jugo) return undefined;
    let v = 0;
    const id = setInterval(() => { v += 0.2; if (v >= res.nota) { v = res.nota; clearInterval(id); } setVerNota(v); }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="fixed inset-0 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.9)", zIndex: 55 }}>
      <div className="w-full max-w-md rounded-3xl p-5 idolo-fade" style={{ background: "#0F0F0F", border: `1px solid ${gano ? "rgba(34,197,94,0.6)" : perdio ? "rgba(224,102,102,0.5)" : "rgba(255,255,255,0.2)"}`, maxHeight: "94vh", overflowY: "auto" }}>
        <p className="text-center text-[10px] uppercase tracking-[0.25em] mb-1" style={{ color: VERDE }}>{partido.comp} · {partido.ronda}</p>
        <MarcadorPartido jugador={jugador} partido={partido} gA={res.gA} gB={res.gB} />
        <p className="text-center text-xs mb-3" style={{ color: "#B0B0B0" }}>
          {gano ? "· 🎉 Victoria" : perdio ? "· 😔 Derrota" : "· 🤝 Empate"}
          {res.ganoPenales === true ? " (por penales)" : res.ganoPenales === false ? " (perdés por penales)" : ""}
        </p>

        <div className="rounded-2xl p-4 mb-3 text-center" style={{ background: "#141414", border: `1px solid ${et.c}55` }}>
          <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>Tu puntuación</p>
          {jugo ? (
            <>
              <p className="text-6xl" style={{ ...FD, color: et.c }}>{verNota.toFixed(1)}</p>
              <p className="text-sm mt-1" style={{ color: et.c }}>{et.e} {et.t}</p>
            </>
          ) : (
            <>
              <p className="text-4xl mb-1">{res.ausente === "nc" ? "📋" : res.ausente ? "🩹" : "🪑"}</p>
              <p className="text-sm text-white">{res.ausente === "nc" ? "No te convocaron" : res.ausente === "lesion" ? "Estás lesionado" : res.ausente === "suspension" ? "Estás suspendido" : "Te quedaste en el banco"}</p>
            </>
          )}
          {jugo && (
            <div className="flex justify-center gap-4 mt-3 text-xs" style={{ color: "#D0D0D0" }}>
              <span>⚽ {res.golesJ || 0}</span><span>🎯 {res.asistJ || 0}</span>
              <span>{res.titular ? "🟢 Titular" : `🔄 Ingresaste ${res.minEntrada}'`}</span>
              {res.amarilla ? <span>🟨</span> : null}{res.roja ? <span>🟥</span> : null}{res.lesionFechas ? <span>🩹 {res.lesionFechas}f</span> : null}
            </div>
          )}
        </div>

        <div className="rounded-2xl p-3 mb-3" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.08)" }}>
          <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>Tu lugar en el plantel</p>
          <BarraPuesto jugador={{ ...jugador, ultimoPuestoDelta: d }} />
          <p className="text-[11px] mt-2" style={{ color: d > 0 ? "#7FE3A3" : d < 0 ? "#E06666" : "#8A8A8A" }}>
            {d > 0 ? `▲ Subiste ${d} puntos por tu rendimiento.` : d < 0 ? `▼ Bajaste ${Math.abs(d)} puntos.` : "Sin cambios en tu lugar."}
            {rolDePuesto(puestoAntes) !== rolDePuesto(puestoDespues) ? ` Ahora sos: ${rolDePuesto(puestoDespues)}.` : ""}
          </p>
        </div>

        {post && (
          <div className="rounded-2xl p-3 mb-4" style={{ background: "#101010", border: "1px solid rgba(255,255,255,0.08)" }}>
            <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>📱 Lo que dicen en redes</p>
            <p className="text-xs" style={{ color: "#7FE3A3" }}>{post.autor}</p>
            <p className="text-sm text-white">{post.texto}</p>
            <p className="text-[11px] mt-1" style={{ color: "#8A8A8A" }}>♥ {post.likes}</p>
          </div>
        )}
        <BotonPrimario onClick={onCerrar} label="Continuar" icon={ChevronRight} />
      </div>
    </div>
  );
}

// ---------- Previa del partido ----------
function PreviaPartido({ jugador, proximo, temp, previa, setPrevia }) {
  const pa = poderClub(jugador.liga, jugador.equipo) + (proximo.local ? 3 : 0);
  const pb = poderClub(proximo.rivalLiga || jugador.liga, proximo.rival) + (!proximo.local && !proximo.neutral ? 3 : 0);
  const pw = clamp(1 / (1 + Math.exp(-(pa - pb) / 11)), 0.08, 0.92);
  const forma = temp.calendario.filter((x) => x.jugado && x.resultado).slice(-5).map((x) => (x.resultado.gano ? "✅" : x.resultado.empate ? "🟨" : "❌"));
  const etiqueta = pw >= 0.65 ? ["Sos favorito", "#22C55E", "😎"] : pw >= 0.45 ? ["Partido parejo", "#E5C158", "😬"] : ["Rival de peso", "#E06666", "🥶"];
  const opciones = [
    { id: "concentrado", e: "🧠", t: "Concentrado", d: "+0,3 de nota · minijuegos más fáciles" },
    { id: "agresivo", e: "🔥", t: "A todo o nada", d: "Más goles, pero más tarjetas" },
    { id: "relajado", e: "😌", t: "Relajado", d: "+3 de moral al terminar" },
  ];
  const rolP = puestoDe(jugador);
  return (
    <div className="mb-3">
      <div className="rounded-2xl p-3 mb-3" style={{ background: "linear-gradient(135deg,#0B2B16,#101010)", border: "1px solid rgba(34,197,94,0.3)" }}>
        <div className="grid grid-cols-3 items-center text-center mb-2">
          {(() => {
            const yoIzq = proximo.local || proximo.neutral;
            const yo = <div key="yo"><p className="text-2xl">🛡️</p><p className="text-[11px] truncate" style={{ color: "#7FE3A3", fontWeight: 700 }}>{jugador.equipo}</p><p className="text-[10px]" style={{ color: "#7FE3A3" }}>Fuerza {pa.toFixed(0)}</p></div>;
            const ri = <div key="ri"><p className="text-2xl">⚔️</p><p className="text-[11px] text-white truncate">{proximo.rival}</p><p className="text-[10px]" style={{ color: "#E5C158" }}>Fuerza {pb.toFixed(0)}</p></div>;
            const medio = <div key="m"><p className="text-xl" style={{ ...FD, color: "#FFFFFF" }}>VS</p><p className="text-[10px]" style={{ color: "#8A8A8A" }}>{proximo.neutral ? "Neutral" : proximo.local ? "Local" : "Visitante"}</p></div>;
            return yoIzq ? [yo, medio, ri] : [ri, medio, yo];
          })()}
        </div>
        <p className="text-center text-[11px] mb-2" style={{ color: "#9A9A9A" }}>🏟️ {sedeDelPartido(jugador, proximo)}</p>
        <div className="w-full h-2 rounded-full overflow-hidden flex mb-1" style={{ background: "#2A2A2A" }}>
          <div style={{ width: `${pw * 100}%`, background: "#22C55E", transition: "width .5s" }} />
        </div>
        <div className="flex justify-between items-center text-[11px]">
          <span style={{ color: etiqueta[1] }}>{etiqueta[2]} {etiqueta[0]}</span>
          <span style={{ color: "#8A8A8A" }}>Forma: {forma.length ? forma.join(" ") : "—"}</span>
        </div>
        <p className="text-[11px] mt-2" style={{ color: colorRol(rolP) }}>{emojiRol(rolP)} Venís como {rolDePuesto(rolP).toLowerCase()} · puesto {rolP}/100</p>
        {proximo.esFinal && <p className="text-xs mt-2 text-center" style={{ color: "#E5C158" }}>🏆 ¡Es una FINAL! Todo se define acá.</p>}
        {proximo.clasico && <p className="text-xs mt-2 text-center" style={{ color: "#E5C158" }}>🔥 ¡Es un CLÁSICO! La hinchada no perdona.</p>}
      </div>
      <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>Tu mentalidad para hoy</p>
      <div className="grid grid-cols-3 gap-2">
        {opciones.map((o) => (
          <button key={o.id} onClick={() => setPrevia(o.id)} className="idolo-btn rounded-2xl py-2 px-1 text-center" style={{ background: previa === o.id ? "rgba(34,197,94,0.2)" : "#0F0F0F", border: `1.5px solid ${previa === o.id ? "#22C55E" : "rgba(255,255,255,0.12)"}`, color: "#FFFFFF" }}>
            <div className="text-xl">{o.e}</div><div className="text-[11px] font-semibold">{o.t}</div>
          </button>
        ))}
      </div>
      <p className="text-[10px] mt-1 text-center" style={{ color: "#8A8A8A" }}>{(opciones.find((o) => o.id === previa) || {}).d}</p>
    </div>
  );
}

// ---------- Redes sociales ----------
const COLOR_TIPO = { hincha: "#7FE3A3", prensa: "#5B9BD5", club: "#E5C158", yo: "#FFFFFF" };
function Post({ x, jugador, onAbrir }) {
  const yo = x.tipo === "yo";
  return (
    <div onClick={onAbrir} className="rounded-2xl p-3 mb-2 idolo-fade" style={{ background: yo ? "rgba(34,197,94,0.1)" : "#101010", border: `1px solid ${yo ? "rgba(34,197,94,0.35)" : "rgba(255,255,255,0.08)"}` }}>
      <div className="flex items-center gap-2 mb-1">
        <span className="rounded-full flex items-center justify-center text-sm" style={{ width: 26, height: 26, background: "#1B1B1B" }}>{x.tipo === "prensa" ? "📰" : x.tipo === "club" ? "🛡️" : yo ? "⭐" : "🧑"}</span>
        <p className="text-xs font-semibold truncate" style={{ color: COLOR_TIPO[x.tipo] || "#FFFFFF" }}>{yo ? `@${(jugador.nombre + jugador.apellido).replace(/\s/g, "").toLowerCase()}` : x.autor}</p>
        <span className="text-[10px] ml-auto" style={{ color: "#666" }}>T{x.t}</span>
      </div>
      <p className="text-sm text-white">{x.texto}</p>
      <p className="text-[10px] mt-1" style={{ color: "#8A8A8A" }}>{x.c} · ♥ {x.likes}{onAbrir ? ` · 💬 ${(x.comentarios || []).length || "ver"}` : ""}</p>
    </div>
  );
}

function DetallePost({ x, jugador, onVolver }) {
  const coms = useMemo(() => x.comentarios || comentariosPara(tonoDeTexto(x.texto), jugador), [x.id]);
  return (
    <div className="idolo-fade">
      <button onClick={onVolver} className="idolo-btn rounded-xl px-3 py-2 text-xs font-semibold mb-3" style={{ background: "#1B1B1B", color: "#FFFFFF", border: "1px solid rgba(255,255,255,0.14)" }}>◀ Volver al timeline</button>
      <Post x={x} jugador={jugador} />
      <p className="text-[10px] uppercase tracking-widest mb-2 mt-3" style={{ color: "#8A8A8A" }}>💬 Comentarios ({coms.length})</p>
      {coms.map((c, i) => (
        <div key={i} className="rounded-xl p-2.5 mb-1.5" style={{ background: "#101010", border: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-[11px]" style={{ color: "#7FE3A3" }}>{c.autor}</p>
          <p className="text-sm text-white">{c.texto}</p>
          <p className="text-[10px] mt-0.5" style={{ color: "#6F6F6F" }}>♥ {c.likes}</p>
        </div>
      ))}
    </div>
  );
}

function PestanaSocial({ jugador, temp, onPublicar }) {
  const [texto, setTexto] = useState("");
  const usada = !!temp.socialUsada;
  const feed = jugador.feed || [];
  const [abierto, setAbierto] = useState(null);
  const sel = abierto ? feed.find((f) => f.id === abierto) : null;
  if (sel) return <DetallePost x={sel} jugador={jugador} onVolver={() => setAbierto(null)} />;
  return (
    <div>
      <Seccion titulo="Tu perfil" icon={Newspaper}>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Seguidores" value={seguidoresDe(jugador).toLocaleString("es-AR")} />
          <Stat label="Popularidad" value={Math.round(jugador.popularidad)} />
          <Stat label="Reputación" value={Math.round(jugador.reputacion)} />
        </div>
      </Seccion>
      <Seccion titulo="Publicar algo" icon={Heart}>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={160} rows={3} placeholder="¿Qué querés decir? (agradecer, bromear, opinar…)" disabled={usada}
          className="w-full rounded-xl px-3 py-2.5 text-sm outline-none mb-2" style={{ ...inputStyle, resize: "none" }} />
        <div className="flex flex-wrap gap-1.5 mb-2">
          {["Gracias a todos por el aguante 💚", "A seguir trabajando con humildad", "Jajaja qué día, ¡vamos equipo!"].map((s) => (
            <button key={s} disabled={usada} onClick={() => setTexto(s)} className="idolo-btn rounded-full text-[10px] px-2.5 py-1" style={{ background: "#1B1B1B", color: "#B0B0B0", opacity: usada ? 0.4 : 1 }}>{s}</button>
          ))}
        </div>
        <BotonPrimario onClick={() => { if (texto.trim() && !usada) { onPublicar(texto.trim()); setTexto(""); } }} label={usada ? "Ya publicaste esta semana" : "Publicar"} icon={ChevronRight} />
        <p className="text-[10px] mt-2" style={{ color: "#6F6F6F" }}>Lo que escribas importa: agradecer y mostrar humildad suma popularidad; los insultos o las polémicas pueden costarte con el DT.</p>
      </Seccion>
      <Seccion titulo="Timeline" icon={Globe}>
        {feed.length === 0 && <p className="text-xs" style={{ color: "#8A8A8A" }}>Todavía no hay novedades. Jugá un partido y mirá qué dicen.</p>}
        {feed.slice(0, 25).map((x) => <Post key={x.id} x={x} jugador={jugador} onAbrir={() => setAbierto(x.id)} />)}
      </Seccion>
    </div>
  );
}

// ---------- Charla con DT y compañeros ----------
function PestanaCharla({ jugador, temp, onEnviar }) {
  const contactos = contactosDe(jugador);
  const [sel, setSel] = useState("dt");
  const [texto, setTexto] = useState("");
  const c = contactos.find((x) => x.id === sel) || contactos[0];
  const msgs = (jugador.chat && jugador.chat[c.id]) || [];
  const hablado = !!(temp.charlasCon && temp.charlasCon[c.id]);
  const fin = useRef(null);
  useEffect(() => { if (fin.current && fin.current.scrollIntoView) fin.current.scrollIntoView({ block: "nearest" }); }, [msgs.length, sel]);
  function enviar() { if (!texto.trim()) return; onEnviar(c, texto.trim()); setTexto(""); }
  const saludo = c.id === "dt" ? `Buenas, ${jugador.apellido}. Decime qué necesitás.` : c.id === "cap" ? "¿Cómo viene el pibe? Contame." : c.id === "rival" ? "Ah, sos vos. ¿Qué querés?" : "¡Hola! ¿Qué onda?";
  return (
    <div>
      <Seccion titulo="Con quién hablás" icon={Users}>
        <div className="grid grid-cols-2 gap-2">
          {contactos.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} className="idolo-btn rounded-2xl p-2.5 text-left" style={{ background: sel === x.id ? "rgba(34,197,94,0.18)" : "#0F0F0F", border: `1.5px solid ${sel === x.id ? "#22C55E" : "rgba(255,255,255,0.12)"}` }}>
              <p className="text-lg">{x.emoji}</p>
              <p className="text-xs text-white font-semibold truncate">{x.nombre}</p>
              <p className="text-[10px] truncate" style={{ color: "#8A8A8A" }}>{x.rol}</p>
            </button>
          ))}
        </div>
      </Seccion>
      <Seccion titulo={`${c.emoji} ${c.nombre}`} icon={Handshake}>
        <div className="rounded-xl p-3 mb-3" style={{ background: "#0F0F0F", minHeight: 150, maxHeight: 280, overflowY: "auto" }}>
          <div className="mb-2 flex"><span className="rounded-2xl px-3 py-2 text-xs" style={{ background: "#1B1B1B", color: "#D0D0D0", maxWidth: "85%" }}>{saludo}</span></div>
          {msgs.map((m, i) => (
            <div key={i} className={`mb-2 flex ${m.de === "yo" ? "justify-end" : ""}`}>
              <span className="rounded-2xl px-3 py-2 text-xs" style={{ background: m.de === "yo" ? "#16A34A" : "#1B1B1B", color: m.de === "yo" ? "#06210F" : "#E0E0E0", maxWidth: "85%" }}>
                {m.texto}
                {m.efecto && <span className="block text-[10px] mt-1" style={{ color: "#7FE3A3" }}>{m.efecto}</span>}
              </span>
            </div>
          ))}
          <div ref={fin} />
        </div>
        <div className="flex gap-2">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") enviar(); }} placeholder="Escribí lo que quieras…" maxLength={200} className="flex-1 rounded-xl px-3 py-3 text-sm outline-none" style={inputStyle} />
          <button onClick={enviar} className="idolo-btn rounded-xl px-4 text-sm font-bold" style={{ background: VERDE, color: "#0A0A0A" }}>Enviar</button>
        </div>
        <p className="text-[10px] mt-2" style={{ color: "#6F6F6F" }}>
          {hablado ? "Ya hablaste con esta persona: seguís charlando, pero sin efecto hasta el próximo partido." : "Tu primera charla con cada persona por partido afecta tu moral, tu relación con el DT y tu puesto."}
          {" "}Probá pedir minutos, hacer una consulta táctica, agradecer, bromear…
        </p>
      </Seccion>
    </div>
  );
}

// =========================== PANTALLA DE CARGA Y EFECTOS ===========================

function Splash() {
  const estrellas = Array.from({ length: 18 }, (_, i) => i);
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden" style={{ background: "linear-gradient(180deg,#02140A 0%,#04210F 55%,#0B5A28 100%)" }}>
      <div className="absolute inset-x-0 top-[14%] flex justify-center gap-10 text-2xl opacity-80">
        {["🔦", "🔦", "🔦"].map((e, i) => <span key={i} style={{ animation: `idoloTitila 2s ${i * 0.4}s infinite` }}>{e}</span>)}
      </div>
      {estrellas.map((i) => (
        <span key={i} className="absolute text-xs" style={{ top: `${(i * 37) % 45}%`, left: `${(i * 53) % 100}%`, opacity: 0.6, animation: `idoloTitila ${1.5 + (i % 4) * 0.5}s ${i * 0.1}s infinite` }}>✨</span>
      ))}
      <div className="absolute bottom-0 inset-x-0" style={{ height: "42%", background: "repeating-linear-gradient(90deg,#127A38 0 40px,#0F6A31 40px 80px)", borderTop: "2px solid rgba(255,255,255,0.5)" }}>
        <div className="absolute left-1/2 top-[18%] -translate-x-1/2 rounded-full" style={{ width: 120, height: 120, border: "2px solid rgba(255,255,255,0.45)" }} />
        <div className="absolute inset-x-0 top-[18%]" style={{ height: 120, borderTop: "2px solid rgba(255,255,255,0.45)", marginTop: 59 }} />
      </div>
      <div className="absolute bottom-[40%] inset-x-0 flex justify-around text-xl opacity-70">
        {Array.from({ length: 9 }).map((_, i) => <span key={i}>{["🧑‍🤝‍🧑", "📣", "🎺", "🚩"][i % 4]}</span>)}
      </div>
      <div className="relative flex items-center gap-3">
        <h1 className="text-6xl text-white tracking-widest uppercase" style={{ ...FD, textShadow: "0 4px 24px rgba(34,197,94,0.7)", animation: "idoloFade .8s ease" }}>Ídolo</h1>
        <span className="text-5xl" style={{ animation: "idoloRebota 1s ease-in-out infinite" }}>⚽</span>
      </div>
      <p className="relative mt-3 text-xs uppercase tracking-[0.3em]" style={{ color: "#7FE3A3" }}>Cargando tu carrera…</p>
      <div className="relative mt-5 w-40 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.15)" }}>
        <div className="h-full rounded-full" style={{ background: "#22C55E", animation: "idoloBarra 2s ease-out forwards" }} />
      </div>
    </div>
  );
}

// Lluvia de emojis para celebrar. Se vuelve a disparar cuando cambia `disparo.id`.
function Fiesta({ disparo }) {
  if (!disparo) return null;
  return (
    <div key={disparo.id} className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 40 }}>
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className="absolute text-2xl" style={{ left: `${(i * 4.7 + (i % 3) * 3) % 100}%`, top: -40, animation: `idoloCae ${1.8 + (i % 5) * 0.35}s ${(i % 7) * 0.12}s ease-in forwards` }}>
          {disparo.emojis[i % disparo.emojis.length]}
        </span>
      ))}
    </div>
  );
}

const CSS_FX = `
  @keyframes idoloTitila { 0%,100% { opacity:.25; } 50% { opacity:1; } }
  @keyframes idoloRebota { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-14px) rotate(180deg); } }
  @keyframes idoloBarra { from { width:0; } to { width:100%; } }
  @keyframes idoloCae { to { transform: translateY(110vh) rotate(360deg); opacity:.9; } }
`;

// Sorteo de grupos (Libertadores/Sudamericana) o de la llave de la Copa Argentina.
function SorteoOverlay({ sorteo, jugador, onCerrar }) {
  const letras = sorteo.tipo === "grupos" ? Object.keys(sorteo.grupos) : [];
  const [rev, setRev] = useState(0);
  const total = sorteo.tipo === "grupos" ? letras.length : 1;
  useEffect(() => {
    if (rev >= total) return undefined;
    const id = setTimeout(() => setRev(rev + 1), sorteo.tipo === "grupos" ? 500 : 1400);
    return () => clearTimeout(id);
  }, [rev, total]);
  const listo = rev >= total;
  return (
    <div className="fixed inset-0 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.88)", zIndex: 60 }}>
      <div className="w-full max-w-md rounded-3xl p-5 idolo-fade" style={{ background: "#0F0F0F", border: "1px solid rgba(34,197,94,0.5)", maxHeight: "92vh", overflowY: "auto" }}>
        <p className="text-center text-3xl mb-1" style={{ animation: "idoloRebota 1.2s infinite" }}>🎲</p>
        <h2 className="text-center text-xl uppercase tracking-wide text-white mb-1" style={FD}>Sorteo · {sorteo.comp}</h2>
        {sorteo.tipo === "grupos" ? (
          <>
            <p className="text-center text-xs mb-3" style={{ color: "#8A8A8A" }}>8 grupos de 4 · 6 fechas · clasifican 2 por grupo a octavos</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {letras.map((g, i) => {
                const mio = g === sorteo.miG;
                return (
                  <div key={g} className="rounded-xl p-2" style={{ background: mio ? "rgba(34,197,94,0.18)" : "#141414", border: `1px solid ${mio ? "#22C55E" : "rgba(255,255,255,0.08)"}`, opacity: i < rev ? 1 : 0.12, transition: "opacity .4s" }}>
                    <p className="text-[10px] uppercase tracking-widest mb-1" style={{ color: mio ? "#7FE3A3" : "#666" }}>Grupo {g}</p>
                    {i < rev ? sorteo.grupos[g].map((c) => (
                      <p key={c} className="text-[11px] truncate" style={{ color: c === jugador.equipo ? "#FFFFFF" : "#B0B0B0", fontWeight: c === jugador.equipo ? 700 : 400 }}>{c}</p>
                    )) : <p className="text-[11px]" style={{ color: "#444" }}>🎱 …</p>}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center my-6">
            <p className="text-xs mb-3" style={{ color: "#8A8A8A" }}>{sorteo.n} equipos · arranca en {sorteo.ronda}</p>
            {rev < 1 ? <p className="text-5xl" style={{ animation: "idoloRebota 0.6s infinite" }}>🎱</p> : (
              <div className="idolo-fade">
                <p className="text-sm text-white mb-1">{jugador.equipo}</p>
                <p className="text-xs mb-1" style={{ color: "#8A8A8A" }}>enfrenta a</p>
                <p className="text-lg" style={{ ...FD, color: VERDE }}>{sorteo.rival || "—"}</p>
              </div>
            )}
          </div>
        )}
        <BotonPrimario onClick={listo ? onCerrar : () => setRev(total)} label={listo ? "Ver el calendario" : "Saltar sorteo"} icon={ChevronRight} />
      </div>
    </div>
  );
}

// =========================== APP ===========================

const FORM_INICIAL = {
  nombre: "", apellido: "", nacionalidad: "Argentina", edad: 16,
  altura: 178, peso: 72, pierna: "Derecha", posicion: "Delantero Centro",
  numero: 9, liga: LPF, equipo: "River Plate",
};

const textoPartido = (j, p, res) => {
  const lp = ladosPartido(j, p, res.gA, res.gB);
  const marc = `${lp.izq} ${lp.gIzq}-${lp.gDer} ${lp.der}${res.ganoPenales === true ? " (gana por penales)" : res.ganoPenales === false ? " (pierde por penales)" : ""}`;
  const extra = res.titular || res.entro
    ? ` · Tu nota: ${res.nota}${res.golesJ ? ` · ${res.golesJ} gol(es)` : ""}${res.asistJ ? ` · ${res.asistJ} asist.` : ""}`
    : res.ausente === "nc" ? " · No te convocaron" : res.ausente ? " · No jugaste (lesión/suspensión)" : " · No jugaste";
  return marc + extra;
};

export default function Idolo() {
  const [cargado, setCargado] = useState(false);
  const [pantalla, setPantalla] = useState("crear"); // crear | juego
  const [tab, setTab] = useState("inicio");
  const [modo, setModo] = useState("juego"); // juego | resumen | mercado | fin
  const [jugador, setJugador] = useState(null);
  const [temp, setTemp] = useState(null);
  const [ofertas, setOfertas] = useState([]);
  const [mercadoAbierto, setMercadoAbierto] = useState(true);
  const [resumen, setResumen] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [ultimoResultado, setUltimoResultado] = useState(null);
  const [partidoVivo, setPartidoVivo] = useState(null);
  const [interactivo, setInteractivo] = useState(null);
  const [penalesCtx, setPenalesCtx] = useState(null);
  const [velocidad, setVelocidad] = useState("normal");
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [splash, setSplash] = useState(true);
  const [previa, setPrevia] = useState("concentrado");
  const [reporte, setReporte] = useState(null);
  const [disparo, setDisparo] = useState(null);
  useEffect(() => { const t = setTimeout(() => setSplash(false), 2200); return () => clearTimeout(t); }, []);
  const celebrar = (emojis) => setDisparo({ id: Date.now(), emojis });
  useEffect(() => {
    if (typeof ultimoResultado !== "string") return;
    const x = ultimoResultado.toLowerCase();
    if (/campe[oó]n|título|titulo|copa/.test(x) && /ganaste|campe/.test(x)) celebrar(["🏆", "🎉", "🥇", "✨"]);
    else if (/gol/.test(x) && !/no (marc|conv)|concedi|recibi/.test(x)) celebrar(["⚽", "🔥", "🙌"]);
    else if (/ganaste|victoria|ganaron/.test(x)) celebrar(["🎉", "💪", "⚽"]);
    else if (/lesi[oó]n|lesionaste/.test(x)) celebrar(["🩹", "😖"]);
  }, [ultimoResultado]);
  useEffect(() => { if (resumen && resumen.campeon === jugador?.equipo) celebrar(["🏆", "🎊", "🥳", "⭐"]); }, [resumen]);

  const fontBody = { fontFamily: "'Inter', sans-serif" };
  const payload = () => ({ jugador, temp, modo, ofertas, resumen, mercadoAbierto, velocidad, mundo: getMundo() ? { ...getMundo(), cache: undefined } : null });

  useEffect(() => {
    (async () => {
      const g = await cargarPartida();
      if (g && g.jugador && g.temp && g.mundo) {
        setMundo(g.mundo);
        setJugador(g.jugador); setTemp(g.temp); setModo(g.modo || "juego");
        setOfertas(g.ofertas || []); setResumen(g.resumen || null);
        setMercadoAbierto(g.mercadoAbierto !== false);
        setVelocidad(g.velocidad || "normal");
        setPantalla("juego");
      }
      setCargado(true);
    })();
  }, []);

  const jugando = partidoVivo || interactivo || penalesCtx;
  useEffect(() => {
    if (!cargado || !jugador || !temp || jugando) return;
    guardarPartida(payload());
  }, [cargado, jugador, temp, modo, ofertas, resumen, mercadoAbierto, velocidad, jugando]);

  const evento = modo === "juego" && temp ? eventoPendiente(temp) : null;

  // ---------- Creación ----------
  function crearJugador() {
    if (!form.nombre.trim() || !form.apellido.trim()) return;
    setMundo(crearMundo());
    // Media inicial entre 60 y 70 según la fuerza del club elegido.
    const poder = poderClub(form.liga, form.equipo);
    const m0 = Math.round(60 + 10 * clamp((poder - 28) / 60, 0, 1));
    const base = {
      nombre: form.nombre.trim(), apellido: form.apellido.trim(),
      nacionalidad: form.nacionalidad, nacionalidadSecundaria: null,
      edad: 16, altura: Number(form.altura), peso: Number(form.peso),
      pierna: form.pierna, posicion: form.posicion, numero: Number(form.numero),
      liga: form.liga, equipo: form.equipo,
      tecnica: m0 + 2, fisicoAtributo: m0 - 1, mentalidad: m0 - 1,
      potencial: clamp(Math.round(m0 + 10 + Math.random() * 20), 0, 96), media: m0,
      valorMercado: 150000, salario: 12000, contratoAnios: 3, dinero: 0,
      moral: 65, estadoFisico: 100, confianzaDT: 55, popularidad: 15, reputacion: 8,
      interesClubes: 0, temporadasEnPaisExtranjero: 0,
      partidos: 0, goles: 0, asistencias: 0, amarillas: 0, rojas: 0, lesionesCount: 0,
      lesionFechas: 0, suspFechas: 0,
      titulos: [], premios: [], records: null,
      historialClubes: [{ club: form.equipo, liga: form.liga, desde: 1 }],
      seleccionCaps: 0, seleccionGoles: 0, convocadoEstaTemporada: false,
      temporada: 1,
    };
    base.puesto = clamp(Math.round(probTitular(base) * 100), 36, 100);
    base.feed = []; base.chat = {}; base.seguidores = 250;
    base.valorMercado = Math.max(150000, valorDeMercado(base));
    base.salario = Math.max(12000, Math.round(base.valorMercado * 0.012));
    base.proxContinental = continentalInicial(base);
    setJugador(base);
    setTemp(construirTemporada(base));
    setModo("juego"); setTab("inicio"); setUltimoResultado(null);
    setOfertas([]); setResumen(null);
    setPantalla("juego");
  }

  // ---------- Eventos ----------
  function elegirOpcion(opcion) {
    const atenuar = (d) => { const x = { ...d }; ["tecnica", "fisicoAtributo", "mentalidad"].forEach((k) => { if (x[k]) x[k] = Math.round(x[k] * 0.4); }); return x; };
    let n = aplicarDelta(jugador, atenuar(opcion.delta));
    if (opcion.riesgoLesion && Math.random() < opcion.riesgoLesion) {
      n.lesionesCount += 1;
      n.lesionFechas = 1 + Math.floor(Math.random() * 4);
      n.estadoFisico = clamp(n.estadoFisico - 15);
    }
    if (opcion.convocatoria) {
      n.seleccionCaps += 1;
      n.seleccionGoles += Math.random() < 0.3 ? 1 : 0;
      n.convocadoEstaTemporada = true;
    }
    if (opcion.nacionalizar) n.nacionalidadSecundaria = LIGAS[n.liga]?.pais || n.nacionalidad;
    setJugador(n);
    setTemp(avanzarEventos({ ...temp, eventoIdx: temp.eventoIdx + 1 }, n));
    setUltimoResultado(opcion.result);
  }

  // ---------- Preparación ----------
  function entrenar(tipo) {
    const g = () => (Math.random() < 0.15 ? 1 : 0); // la mejora por entrenamiento es lenta
    const mapa = { tecnica: { tecnica: g() }, fisico: { fisicoAtributo: g() }, mental: { mentalidad: g() } };
    setJugador(aplicarDelta(jugador, { ...mapa[tipo], estadoFisico: -6, confianzaDT: 1 }));
    setTemp({ ...temp, accionUsada: true });
    setUltimoResultado("Entrenaste duro. La mejora se nota de a poco.");
  }
  function descansar() {
    setJugador(aplicarDelta(jugador, { estadoFisico: 14, moral: 2 }));
    setTemp({ ...temp, accionUsada: true });
    setUltimoResultado("Descansaste y recuperaste energía.");
  }

  // ---------- Partidos ----------
  function confirmarPartido(p, res) {
    const r = aplicarPartido(jugador, temp, p, res);
    setReporte({ partido: p, res, puestoAntes: puestoDe(jugador), puestoDespues: puestoDe(r.jugador), post: (r.jugador.feed || [])[0] || null });
    if (res.golesJ > 0) celebrar(["⚽", "🔥", "🙌", "🎉"]);
    else if (res.nota >= 8) celebrar(["🌟", "👏", "🔥"]);
    setJugador(r.jugador);
    setTemp(r.temp);
    setUltimoResultado(textoPartido(jugador, p, res));
    setPartidoVivo(null); setInteractivo(null); setPenalesCtx(null);
  }
  const proximoPartido = () => temp.calendario[temp.idx];
  function jugarConMinijuegos() { setInteractivo({ partido: { ...proximoPartido(), previa } }); }
  function simularEnVivo() {
    const p = { ...proximoPartido(), previa };
    setPartidoVivo({ partido: p, res: simularPartido(jugador, p) });
  }
  function resultadoRapido() {
    const p = { ...proximoPartido(), previa };
    const res = simularPartido(jugador, p);
    if (res.requierePenales) setPartidoVivo({ partido: p, res });
    else confirmarPartido(p, res);
  }
  function hastaEvento() {
    let j = jugador, t = temp, n = 0;
    while (n < 200) {
      if (eventoPendiente(t) || t.idx >= t.calendario.length) break;
      const p = t.calendario[t.idx];
      if (p.esFinal) break;
      const res = simularPartido(j, p);
      const r = aplicarPartido(j, t, p, res);
      j = r.jugador; t = r.temp; n++;
    }
    setJugador(j); setTemp(t);
    setUltimoResultado(n ? `Avanzaste ${n} partido(s) simulados.` : "Las finales se juegan a mano: elegí Jugar o Simular.");
  }
  function terminarVivo() {
    const { partido, res } = partidoVivo;
    if (res.requierePenales) setPenalesCtx({ partido, res });
    else confirmarPartido(partido, res);
  }
  function terminarInteractivo(res) {
    const partido = interactivo.partido;
    if (res.requierePenales) setPenalesCtx({ partido, res });
    else confirmarPartido(partido, res);
  }
  function resolverPenales(gano) {
    const { partido, res } = penalesCtx;
    confirmarPartido(partido, { ...res, ganoPenales: gano, requierePenales: false });
  }

  // ---------- Redes y charlas ----------
  function publicarPost(texto) {
    const r = respuestasAPost(texto, jugador);
    const mio = { id: `yo-${Date.now()}`, autor: "yo", tipo: "yo", texto, likes: Math.round(40 * (1 + jugador.popularidad / 25) * rand(0.6, 1.4)), t: jugador.temporada, c: "Tu posteo", comentarios: comentariosPara(r.dPop >= 2 ? "pos" : r.dPop < 0 ? "neg" : "mix", jugador, randInt(4, 8)) };
    let n = aplicarDelta(jugador, { popularidad: r.dPop, moral: r.dMoral, confianzaDT: r.dDT, reputacion: r.dRep });
    n.feed = [...r.out, mio, ...(n.feed || [])].slice(0, 60);
    n.seguidores = Math.max(0, seguidoresDe(n) + Math.round(r.dPop * 60));
    setJugador(n);
    setTemp({ ...temp, socialUsada: true });
    if (r.dPop > 0) celebrar(["❤️", "👏", "📱"]);
  }
  function enviarCharla(c, texto) {
    const rep = responderCharla(c, texto, jugador);
    const yaHablo = !!(temp.charlasCon && temp.charlasCon[c.id]);
    let n = { ...jugador };
    let efecto = null;
    if (!yaHablo && !rep.sinEfecto) {
      const d = { ...rep.delta };
      if (d.mentalidad && Math.random() > 0.15) delete d.mentalidad;
      n = aplicarDelta(n, d);
      if (rep.dPuesto) { const dp = clamp(rep.dPuesto, -2, 1); const nuevo = clamp(puestoDe(n) + dp); n.puesto = dp > 0 ? Math.min(nuevo, Math.max(puestoDe(n), techoPuesto(n))) : nuevo; }
      const partes = [];
      if (d.moral) partes.push(`moral ${d.moral > 0 ? "+" : ""}${d.moral}`);
      if (d.confianzaDT) partes.push(`confianza DT ${d.confianzaDT > 0 ? "+" : ""}${d.confianzaDT}`);
      if (rep.dPuesto) partes.push(`puesto ${rep.dPuesto > 0 ? "+1" : "-"+Math.min(2, Math.abs(rep.dPuesto))}`);
      if (d.estadoFisico) partes.push(`físico +${d.estadoFisico}`);
      if (d.mentalidad) partes.push("mentalidad +1");
      efecto = partes.length ? partes.join(" · ") : null;
      setTemp({ ...temp, charlasCon: { ...(temp.charlasCon || {}), [c.id]: true } });
    }
    const chat = { ...(n.chat || {}) };
    chat[c.id] = [...(chat[c.id] || []), { de: "yo", texto }, { de: c.id, texto: rep.texto, efecto }].slice(-40);
    n.chat = chat;
    setJugador(n);
  }

  // ---------- Fin de temporada y mercado ----------
  function cerrar() {
    const r = cerrarTemporada(jugador, temp);
    setJugador(r.jugador);
    setResumen(r.resumen);
    setModo("resumen");
  }

  function abrirMercado() {
    const abierto = jugador.contratoAnios <= 1 || (jugador.interesClubes || 0) >= 55;
    setOfertas(abierto ? generarOfertas(jugador, 1 + Math.floor(Math.random() * 3)) : []);
    setMercadoAbierto(abierto);
    setModo("mercado");
    setTab("mercado");
  }

  function iniciarSiguiente(n) {
    let j = { ...n };
    if (j.contratoAnios <= 0) { j.contratoAnios = 2; j.salario = Math.round(j.salario * 1.05); }
    j = { ...j, edad: j.edad + 1, temporada: j.temporada + 1, interesClubes: Math.max(0, (j.interesClubes || 0) - 20) };
    setJugador(j);
    setTemp(construirTemporada(j));
    setOfertas([]); setResumen(null); setUltimoResultado(null);
    setModo("juego"); setTab("inicio");
  }

  function aceptarOferta(o) {
    const n = {
      ...jugador, equipo: o.club, liga: o.liga, salario: o.salario, contratoAnios: o.duracion,
      valorMercado: o.valorTransferencia, interesClubes: 0, confianzaDT: 50, moral: clamp(jugador.moral + 5),
      historialClubes: [...jugador.historialClubes, { club: o.club, liga: o.liga, desde: jugador.temporada + 1 }],
    };
    n.puesto = Math.round(probTitular(n) * 80);
    n.proxContinental = continentalInicial(n);
    iniciarSiguiente(n);
  }
  function negociarOferta(o) {
    if (Math.random() < 0.5) {
      const mejor = { ...o, salario: Math.round(o.salario * 1.15), valorTransferencia: Math.round(o.valorTransferencia * 1.1) };
      setOfertas((prev) => prev.map((x) => (x === o ? mejor : x)));
    } else {
      setOfertas((prev) => prev.filter((x) => x !== o));
      setJugador((j) => aplicarDelta(j, { moral: -2 }));
    }
  }
  function rechazarOferta(o) { setOfertas((prev) => prev.filter((x) => x !== o)); }
  function rescindir() {
    const penal = Math.round(jugador.valorMercado * 0.3);
    const n = { ...jugador, dinero: (jugador.dinero || 0) - penal, contratoAnios: 0, interesClubes: 70 };
    setJugador(n);
    setOfertas(generarOfertas(n, 2, 0.85));
    setMercadoAbierto(true);
  }
  function retirarse() { setModo("fin"); }

  function guardarAhora() {
    guardarPartida(payload());
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 1500);
  }
  function nuevaCarrera() {
    borrarPartida();
    setMundo(null);
    setJugador(null); setTemp(null); setOfertas([]); setResumen(null); setUltimoResultado(null);
    setPartidoVivo(null); setInteractivo(null); setPenalesCtx(null); setForm(FORM_INICIAL);
    setModo("juego"); setTab("inicio"); setPantalla("crear");
  }

  if (!cargado || splash) return <><style>{`@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&display=swap');.idolo-fade{animation:idoloFade .35s ease}@keyframes idoloFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}${CSS_FX}`}</style><Splash /></>;

  return (
    <div className="min-h-screen w-full flex flex-col items-center px-4 pt-6" style={{ background: "#0A0A0A", paddingBottom: 110, ...fontBody }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        .idolo-btn { transition: transform .15s ease, background .2s ease, border-color .2s ease; }
        .idolo-btn:active { transform: scale(0.97); }
        .idolo-fade { animation: idoloFade .35s ease; }
        @keyframes idoloFade { from { opacity:0; transform: translateY(6px);} to {opacity:1; transform:none;} }${CSS_FX}`}</style>
      <Fiesta disparo={disparo} />
      {reporte && jugador && <ResultadoPartido reporte={reporte} jugador={jugador} onCerrar={() => setReporte(null)} />}
      {!reporte && pantalla === "juego" && jugador && temp && modo === "juego" && temp.sorteos && temp.sorteos.length > 0 && (
        <SorteoOverlay key={temp.sorteos[0].comp + temp.sorteos[0].tipo} sorteo={temp.sorteos[0]} jugador={jugador} onCerrar={() => setTemp((t) => ({ ...t, sorteos: t.sorteos.slice(1) }))} />
      )}

      <div className="w-full max-w-md">
        {pantalla === "crear" && <PantallaCrear form={form} setForm={setForm} onCrear={crearJugador} fontDisplay={FD} />}

        {pantalla === "juego" && jugador && temp && modo === "fin" && <PantallaFin jugador={jugador} onNueva={nuevaCarrera} fontDisplay={FD} />}

        {pantalla === "juego" && jugador && temp && modo !== "fin" && (
          <>
            <Marcador jugador={jugador} />

            {interactivo && !penalesCtx && (
              <PartidoInteractivo key={interactivo.partido.id} jugador={jugador} partido={interactivo.partido} velocidad={velocidad} onTerminar={terminarInteractivo} />
            )}
            {partidoVivo && !penalesCtx && (
              <VistaPartido key={partidoVivo.partido.id} jugador={jugador} partido={partidoVivo.partido} res={partidoVivo.res} velocidad={velocidad} onTerminar={terminarVivo} />
            )}
            {penalesCtx && <PenalShootout contexto={{ competicion: penalesCtx.partido.comp }} onResolver={resolverPenales} fontDisplay={FD} />}

            {!jugando && tab === "inicio" && (
              <>
                <FichaStats jugador={jugador} />
                {modo === "resumen" && resumen ? (
                  <PantallaResumen jugador={jugador} resumen={resumen} onContinuar={abrirMercado} fontDisplay={FD} />
                ) : modo === "mercado" ? (
                  <Seccion titulo="Mercado de pases" icon={Briefcase}>
                    <p className="text-sm text-white mb-3">{mercadoAbierto ? "Tenés ofertas esperando." : "No llegaron ofertas, pero podés pasar al mercado."}</p>
                    <BotonPrimario onClick={() => setTab("mercado")} label="Ir al mercado" icon={ChevronRight} />
                  </Seccion>
                ) : (
                  <PestanaInicio
                    previa={previa} setPrevia={setPrevia}
                    jugador={jugador} temp={temp} modo={modo} evento={evento} ultimoResultado={ultimoResultado}
                    onElegirEvento={elegirOpcion} onJugar={jugarConMinijuegos} onSimular={simularEnVivo}
                    onRapido={resultadoRapido} onHastaEvento={hastaEvento}
                    onEntrenar={entrenar} onDescansar={descansar} onCerrarTemporada={cerrar} fontDisplay={FD}
                  />
                )}
              </>
            )}

            {!jugando && tab === "club" && <PestanaClub jugador={jugador} />}
            {!jugando && tab === "liga" && <PestanaLiga jugador={jugador} temp={temp} />}
            {!jugando && tab === "social" && <PestanaSocial jugador={jugador} temp={temp} onPublicar={publicarPost} />}
            {!jugando && tab === "charla" && <PestanaCharla jugador={jugador} temp={temp} onEnviar={enviarCharla} />}
            {!jugando && tab === "carrera" && <PestanaCarrera jugador={jugador} temp={temp} />}
            {!jugando && tab === "mercado" && (
              <PestanaMercado
                jugador={jugador} modo={modo} abierto={mercadoAbierto} ofertas={ofertas}
                onAceptar={aceptarOferta} onNegociar={negociarOferta} onRechazar={rechazarOferta}
                onRescindir={rescindir} onCerrar={() => iniciarSiguiente(jugador)} onRetirarse={retirarse} fontDisplay={FD}
              />
            )}
            {!jugando && tab === "mas" && (
              <PestanaMas jugador={jugador} velocidad={velocidad} setVelocidad={setVelocidad} onGuardar={guardarAhora} onNueva={nuevaCarrera} guardadoOk={guardadoOk} />
            )}
          </>
        )}
      </div>

      {pantalla === "juego" && modo !== "fin" && !jugando && <BarraTabs tab={tab} setTab={setTab} />}
    </div>
  );
}
