// ── DONNÉES DE TEST — 12 AVRIL 2026 (Jour 102) ───────────────────
const DATE = {
  jourAnnee: 102,
  jourTrimestre: 12,
  jourMois: 12,
  jourSemaine: 7,
}

export const SCENARIOS = {
  thomas: {
    nom: "Thomas Mercier",
    initiales: "TM",
    label: "🏃 Fort en terrain, faible en transfo",
    revenuNet: 60000,
    ...DATE,
    objAnnuel: {
      contacts:1800, primoListe:900, followUp:520, posts:260,
      bienUse:1040, pige:780, r1:120, r2:60, estimations:60, mandats:18, ventes:9
    },
    realiseAnnee:     { contacts:520, primoListe:180, followUp:85,  posts:28,  bienUse:210, pige:220, r1:38, r2:12, estimations:8,  mandats:4, ventes:2 },
    realiseTrimestre: { contacts:95,  primoListe:30,  followUp:14,  posts:5,   bienUse:38,  pige:42,  r1:7,  r2:2,  estimations:1,  mandats:0, ventes:0 },
    realiseMois:      { contacts:95,  primoListe:30,  followUp:14,  posts:5,   bienUse:38,  pige:42,  r1:7,  r2:2,  estimations:1,  mandats:0, ventes:0 },
    realiseSemaine:   { contacts:32,  primoListe:10,  followUp:5,   posts:2,   bienUse:12,  pige:14,  r1:2,  r2:0,  estimations:0,  mandats:0, ventes:0 },
    portefeuille: { total:4, simple:3, exclusif:1, plusSixMois:0 },
    leads:   { actuel:6,  prev:9 },
    visites: { actuel:4,  prev:7 },
    eod: {
      mindsets: [7,7,8,7,6,6,7,7,6,5],
      blocages: ["Prospects pas intéressés à l'estimation", "Argumentaire insuffisant"],
      victoires: ["Volume contacts record cette semaine"],
      tendance: "stable"
    },
    planDuJour: {
      priorite1: "Retravailler le pitch d'accroche estimation",
      priorite2: "Relancer les 5 contacts terrain de jeudi",
      priorite3: "Préparer les questions pour le coaching",
      actions: [
        { heure:"9h00",  action:"Revoir script accroche estimation", fait:false },
        { heure:"10h30", action:"Relance 5 contacts chauds", fait:false },
        { heure:"14h00", action:"15 contacts terrain", fait:false },
        { heure:"17h00", action:"EOD + préparation coaching", fait:false },
      ],
      engagementCoaching: "Décrocher 3 estimations cette semaine minimum"
    },
    coachings: [{
      semaine: "S14 — 6 au 12 avril",
      date: "13 avril 2026",
      taux: 60,
      axe: "Conversion contact → estimation",
      resume: "Thomas prospecte beaucoup mais n'arrive pas à convertir en estimation. Le problème est l'accroche — il parle trop du bien et pas assez des besoins du vendeur.",
      pointsForts: ["Excellent volume contacts", "Régularité terrain"],
      pointsVigilance: ["Taux de conversion très faible", "Manque de confiance en estimation"],
      engagements: [
        { action:"Tester nouveau script accroche sur 10 contacts", mesure:"10 contacts", statut:"fait",     note:"Résultats mitigés", priorite:"haute" },
        { action:"Décrocher 3 estimations",                        mesure:"3 estim.",    statut:"non",      note:"1 seule obtenue",   priorite:"haute" },
        { action:"5 contacts primo liste",                         mesure:"5 appels",    statut:"fait",     note:"6 appelés",         priorite:"normale" },
        { action:"Post LinkedIn conseil vendeur",                  mesure:"1 post",      statut:"non",      note:"Pas eu le temps",   priorite:"normale" },
      ]
    }]
  },

  sarah: {
    nom: "Sarah Lambert",
    initiales: "SL",
    label: "🎯 Bon en transfo, pipeline vide",
    revenuNet: 48000,
    ...DATE,
    objAnnuel: {
      contacts:1440, primoListe:720, followUp:416, posts:208,
      bienUse:832, pige:624, r1:96, r2:48, estimations:48, mandats:14, ventes:7
    },
    realiseAnnee:     { contacts:180, primoListe:60,  followUp:110, posts:18,  bienUse:95,  pige:30,  r1:30, r2:20, estimations:22, mandats:10, ventes:4 },
    realiseTrimestre: { contacts:25,  primoListe:8,   followUp:18,  posts:3,   bienUse:16,  pige:4,   r1:5,  r2:4,  estimations:4,  mandats:2,  ventes:1 },
    realiseMois:      { contacts:25,  primoListe:8,   followUp:18,  posts:3,   bienUse:16,  pige:4,   r1:5,  r2:4,  estimations:4,  mandats:2,  ventes:1 },
    realiseSemaine:   { contacts:6,   primoListe:2,   followUp:4,   posts:1,   bienUse:3,   pige:1,   r1:1,  r2:1,  estimations:1,  mandats:1,  ventes:0 },
    portefeuille: { total:10, simple:4, exclusif:6, plusSixMois:0 },
    leads:   { actuel:14, prev:12 },
    visites: { actuel:10, prev:8 },
    eod: {
      mindsets: [8,8,7,8,7,7,8,7,6,7],
      blocages: ["Pas assez de temps pour prospecter", "Gestion des dossiers chronophage"],
      victoires: ["3 compromis signés ce mois", "Excellent taux de conversion R2"],
      tendance: "stable"
    },
    planDuJour: {
      priorite1: "URGENT : Reprendre la prospection terrain",
      priorite2: "10 appels pige avant 11h",
      priorite3: "Planifier 2h/jour de prospection cette semaine",
      actions: [
        { heure:"8h30",  action:"10 appels pige secteur Marais", fait:false },
        { heure:"10h30", action:"5 contacts primo liste", fait:false },
        { heure:"14h00", action:"Suivi compromis Durand + Martin", fait:false },
        { heure:"16h00", action:"Bloquer créneaux prospection S16", fait:false },
      ],
      engagementCoaching: "Minimum 20 contacts terrain par semaine"
    },
    coachings: [{
      semaine: "S14 — 6 au 12 avril",
      date: "13 avril 2026",
      taux: 45,
      axe: "Équilibre prospection / gestion",
      resume: "Sarah excelle en conversion mais a complètement arrêté de prospecter. Risque de trou de CA dans 6-8 semaines.",
      pointsForts: ["Excellent taux conversion", "Qualité relation client"],
      pointsVigilance: ["Prospection à l'arrêt", "Pipeline entrant vide"],
      engagements: [
        { action:"20 contacts terrain minimum", mesure:"20 contacts", statut:"non",  note:"8 seulement",  priorite:"haute" },
        { action:"10 appels pige",              mesure:"10 appels",   statut:"non",  note:"4 seulement",  priorite:"haute" },
        { action:"Bloquer 2h/jour prospection", mesure:"Agenda bloqué",statut:"non", note:"Pas fait",     priorite:"haute" },
        { action:"Relancer 3 estimations",      mesure:"3 appels",    statut:"fait", note:"1 convertie",  priorite:"normale" },
      ]
    }]
  },

  julie: {
    nom: "Julie Petit",
    initiales: "JP",
    label: "⭐ Négo équilibré — tout dans l'axe",
    revenuNet: 80000,
    ...DATE,
    objAnnuel: {
      contacts:2400, primoListe:1200, followUp:690, posts:345,
      bienUse:1380, pige:1035, r1:160, r2:80, estimations:80, mandats:24, ventes:12
    },
    realiseAnnee:     { contacts:630, primoListe:320, followUp:190, posts:92,  bienUse:370, pige:278, r1:44, r2:22, estimations:24, mandats:7,  ventes:3 },
    realiseTrimestre: { contacts:118, primoListe:60,  followUp:36,  posts:17,  bienUse:70,  pige:52,  r1:8,  r2:4,  estimations:4,  mandats:2,  ventes:1 },
    realiseMois:      { contacts:118, primoListe:60,  followUp:36,  posts:17,  bienUse:70,  pige:52,  r1:8,  r2:4,  estimations:4,  mandats:2,  ventes:1 },
    realiseSemaine:   { contacts:38,  primoListe:20,  followUp:12,  posts:6,   bienUse:22,  pige:17,  r1:3,  r2:1,  estimations:2,  mandats:1,  ventes:0 },
    portefeuille: { total:13, simple:4, exclusif:9, plusSixMois:1 },
    leads:   { actuel:20, prev:17 },
    visites: { actuel:14, prev:12 },
    eod: {
      mindsets: [8,7,8,8,9,7,8,8,7,8],
      blocages: ["Quelques objections sur les délais de vente"],
      victoires: ["Rythme régulier maintenu", "1 exclusif converti depuis simple"],
      tendance: "hausse"
    },
    planDuJour: {
      priorite1: "20 contacts terrain secteur Vincennes",
      priorite2: "Finaliser dossier compromis Leblanc",
      priorite3: "Proposer exclusivité au vendeur Rousseau",
      actions: [
        { heure:"9h00",  action:"20 contacts terrain Vincennes", fait:false },
        { heure:"11h00", action:"Appel notaire dossier Leblanc", fait:false },
        { heure:"14h00", action:"R2 vendeur Rousseau — exclusivité", fait:false },
        { heure:"16h00", action:"8 appels pige + 3 primo liste", fait:false },
        { heure:"17h30", action:"Post Instagram + EOD", fait:false },
      ],
      engagementCoaching: "Maintenir 35 contacts/sem + proposer exclusivité sur 2 mandats"
    },
    coachings: [{
      semaine: "S14 — 6 au 12 avril",
      date: "13 avril 2026",
      taux: 88,
      axe: "Optimisation portefeuille — passage en exclusif",
      resume: "Excellente semaine. Julie maintient un rythme remarquable. L'objectif est d'augmenter la part d'exclusifs.",
      pointsForts: ["Rythme exemplaire", "Qualité portefeuille"],
      pointsVigilance: ["Surveiller la fatigue sur le long terme"],
      engagements: [
        { action:"35 contacts terrain minimum",         mesure:"35 contacts", statut:"fait", note:"38 contacts !",          priorite:"haute" },
        { action:"Proposer exclusivité sur 2 mandats",  mesure:"2 proposi.",  statut:"fait", note:"1 accepté → exclusif",   priorite:"haute" },
        { action:"Post réseaux 3x minimum",             mesure:"3 posts",     statut:"fait", note:"4 posts cette semaine",  priorite:"normale" },
        { action:"Relancer estimation froide Marchand", mesure:"1 appel",     statut:"non",  note:"Reporter S15",           priorite:"normale" },
      ]
    }]
  },

  marc: {
    nom: "Marc Denis",
    initiales: "MD",
    label: "📉 Décrochage silencieux",
    revenuNet: 36000,
    ...DATE,
    objAnnuel: {
      contacts:1080, primoListe:540, followUp:312, posts:156,
      bienUse:624, pige:468, r1:72, r2:36, estimations:36, mandats:11, ventes:5
    },
    realiseAnnee:     { contacts:105, primoListe:28, followUp:22, posts:8,  bienUse:42, pige:18, r1:8,  r2:4,  estimations:4,  mandats:1, ventes:2 },
    realiseTrimestre: { contacts:18,  primoListe:4,  followUp:4,  posts:1,  bienUse:7,  pige:3,  r1:1,  r2:1,  estimations:0,  mandats:0, ventes:1 },
    realiseMois:      { contacts:18,  primoListe:4,  followUp:4,  posts:1,  bienUse:7,  pige:3,  r1:1,  r2:1,  estimations:0,  mandats:0, ventes:1 },
    realiseSemaine:   { contacts:4,   primoListe:1,  followUp:1,  posts:0,  bienUse:2,  pige:1,  r1:0,  r2:0,  estimations:0,  mandats:0, ventes:0 },
    portefeuille: { total:6, simple:5, exclusif:1, plusSixMois:4 },
    leads:   { actuel:3, prev:7 },
    visites: { actuel:2, prev:6 },
    eod: {
      mindsets: [5,4,5,4,3,4,4,3,3,4],
      blocages: ["Pas motivé à prospecter", "Peur du rejet"],
      victoires: ["1 acte signé cette semaine"],
      tendance: "baisse"
    },
    planDuJour: {
      priorite1: "ALERTE : Pipeline quasi vide — sortir prospecter",
      priorite2: "10 contacts terrain minimum aujourd'hui",
      priorite3: "Appeler le coach pour coaching d'urgence",
      actions: [
        { heure:"9h00",  action:"10 contacts terrain — sortir du bureau", fait:false },
        { heure:"11h00", action:"5 appels pige", fait:false },
        { heure:"14h00", action:"Appel coach urgence", fait:false },
        { heure:"16h00", action:"Revue prix mandats +6 mois", fait:false },
      ],
      engagementCoaching: "Sortir prospecter tous les jours cette semaine"
    },
    coachings: [{
      semaine: "S14 — 6 au 12 avril",
      date: "13 avril 2026",
      taux: 25,
      axe: "Discipline et motivation — retrouver le rythme",
      resume: "Marc est en décrochage profond. Il se repose sur 2 ventes issues du stock hérité mais n'a pas prospecté depuis 3 semaines. Situation critique.",
      pointsForts: ["2 ventes actées"],
      pointsVigilance: ["Prospection à zéro", "Mindset en berne", "Pipeline vide"],
      engagements: [
        { action:"15 contacts terrain minimum", mesure:"15 contacts", statut:"non",  note:"4 seulement",          priorite:"haute" },
        { action:"Revoir prix 4 mandats +6 mois",mesure:"4 RDV",     statut:"non",  note:"Pas contacté vendeurs", priorite:"haute" },
        { action:"5 appels pige",               mesure:"5 appels",   statut:"non",  note:"1 seul appel",          priorite:"haute" },
        { action:"Appel coach mi-semaine",       mesure:"1 appel",    statut:"fait", note:"Conversation difficile",priorite:"haute" },
      ]
    }]
  }
}

// Pipeline de test
export const PIPELINE_INIT = {
  offres: [
    { id:1, nom:"Dupont / Bernard",  ca:14000, cs:"financement_ok", mandatType:"exclusif", plusSixMois:false, dateButoir:112, date:95 },
    { id:2, nom:"Martin / Rousseau", ca:18000, cs:"comptant",       mandatType:"simple",   plusSixMois:false, dateButoir:132, date:98 },
  ],
  compromis: [
    { id:3, nom:"Leblanc / Chen",    ca:16000, cs:"financement_ko", mandatType:"exclusif", plusSixMois:false, dateButoir:195, date:82 },
  ],
  actes: [
    { id:4, nom:"Garcia / Petit",    ca:14000, cs:"financement_ok", mandatType:"simple",   plusSixMois:false, dateButoir:null, date:70 },
  ],
  perdus: []
}