// ── FORMATTERS ────────────────────────────────────────────────────
export const fmt = (n) => n >= 1000 ? `${(n/1000).toFixed(0)}k€` : `${Math.round(n)}€`
export const ceil = (n) => Math.max(1, Math.ceil(n))
export const pct = (v,t) => t > 0 ? Math.min(150, Math.round((v/t)*100)) : 0
export const evol = (a,p) => p === 0 ? 0 : Math.round(((a-p)/p)*100)

// ── STATUTS — CODE COULEUR 5 NIVEAUX ─────────────────────────────
export function getStatus(p) {
  if(p >= 110) return { color:"#3B82F6", label:"Objectif dépassé", short:"Dépassé",    emoji:"🔵" }
  if(p >= 90)  return { color:"#22C55E", label:"Dans l'axe",       short:"Dans l'axe", emoji:"🟢" }
  if(p >= 70)  return { color:"#EAB308", label:"Déviation",        short:"Déviation",  emoji:"🟡" }
  if(p >= 50)  return { color:"#F97316", label:"Décrochage",       short:"Décrochage", emoji:"🟠" }
  return             { color:"#EF4444", label:"Critique",          short:"Critique",   emoji:"🔴" }
}

export function getStatusTraj(p) {
  if(p >= 110) return { color:"#3B82F6", label:"Accélération",     short:"Accélération",  emoji:"🔵" }
  if(p >= 90)  return { color:"#22C55E", label:"Dans l'axe",       short:"Dans l'axe",    emoji:"🟢" }
  if(p >= 70)  return { color:"#EAB308", label:"Déviation",        short:"Déviation",     emoji:"🟡" }
  if(p >= 50)  return { color:"#F97316", label:"Décrochage",       short:"Décrochage",    emoji:"🟠" }
  return             { color:"#EF4444", label:"Hors trajectoire",  short:"Hors traj.",    emoji:"🔴" }
}

export function getIndiceLabel(s) {
  if(s >= 80) return { color:"#3B82F6", label:"Excellent" }
  if(s >= 65) return { color:"#22C55E", label:"Correct" }
  if(s >= 45) return { color:"#EAB308", label:"Fragile" }
  if(s >= 30) return { color:"#F97316", label:"Problématique" }
  return            { color:"#EF4444", label:"Critique" }
}

// ── OBJECTIFS D'HORIZON ───────────────────────────────────────────
export function calcPyramide(revenuNet) {
  const revenuBrut    = revenuNet / (1 - 0.26)
  const caAGenerer    = revenuBrut / 0.50
  const ventes        = caAGenerer / 14000
  const mandats       = ventes / 0.50
  const estimations   = mandats / 0.30
  const contacts      = estimations / 0.02
  return { revenuNet, revenuBrut, caAGenerer, ventes, mandats, estimations, contacts }
}

// ── RYTHME ATTENDU À DATE ─────────────────────────────────────────
export function pctRythme(realise, objPeriode, joursEcoules, dureePeriode) {
  if(objPeriode === 0) return 100
  const attendu = objPeriode * (joursEcoules / dureePeriode)
  if(attendu === 0) return 100
  return Math.min(200, Math.round((realise / attendu) * 100))
}

export function getJoursPeriode(nego, periode) {
  const ecoules = { semaine:nego.jourSemaine, mois:nego.jourMois, trimestre:nego.jourTrimestre, annee:nego.jourAnnee }
  const durees  = { semaine:7, mois:30, trimestre:91, annee:365 }
  return { ecoules:ecoules[periode], duree:durees[periode] }
}

export function calcScoreObjectifs(nego, periode) {
  const facteurs  = { semaine:52, mois:12, trimestre:4, annee:1 }
  const realiseMap = { semaine:nego.realiseSemaine, mois:nego.realiseMois, trimestre:nego.realiseTrimestre, annee:nego.realiseAnnee }
  const realise   = realiseMap[periode]
  const f         = facteurs[periode]
  const { ecoules, duree } = getJoursPeriode(nego, periode)
  const items     = Object.keys(nego.objAnnuel)
  const scores    = items.map(k => {
    const obj = ceil(nego.objAnnuel[k] / f)
    return Math.min(150, pctRythme(realise[k], obj, ecoules, duree))
  })
  return Math.round(scores.reduce((a,b) => a+b, 0) / scores.length)
}

// ── INDICE QUALITÉ PORTEFEUILLE ───────────────────────────────────
export function calcIndiceQualite(portefeuille) {
  if(portefeuille.total === 0) return 0
  const pctExclusifs = portefeuille.exclusif / portefeuille.total
  const pctFrais     = (portefeuille.total - portefeuille.plusSixMois) / portefeuille.total
  return Math.min(100, Math.round((pctExclusifs * 60) + (pctFrais * 40)))
}

// ── PIPELINE — CONDITIONS SUSPENSIVES ────────────────────────────
export const CS_OPTIONS = [
  { id:"comptant",       label:"Comptant sans CS",               qualite:1.00, delai:60,  color:"#22C55E", desc:"Idéal — vente rapide ~2 mois" },
  { id:"financement_ok", label:"Financement + accord banque",    qualite:0.90, delai:90,  color:"#3B82F6", desc:"Rassurant — vente normale ~3 mois" },
  { id:"financement_ko", label:"Financement sans accord banque", qualite:0.70, delai:120, color:"#F97316", desc:"Risqué — à surveiller" },
  { id:"permis",         label:"CS Permis de construire",        qualite:0.50, delai:180, color:"#EF4444", desc:"Danger — vente longue ~6 mois" },
]

export const getCS = (id) => CS_OPTIONS.find(c => c.id === id) || CS_OPTIONS[1]

export function calcIndiceQualitePipeline(dossiers) {
  if(!dossiers || dossiers.length === 0) return 0
  const total = dossiers.reduce((s,d) => s + d.ca, 0)
  if(!total) return 0
  const pond = dossiers.reduce((s,d) => s + d.ca * getCS(d.cs).qualite, 0)
  return Math.round((pond / total) * 100)
}

export function calcCAPipeline(offres=[], compromis=[], actes=[]) {
  return Math.round(
    offres.reduce((s,d)    => s + d.ca * 0.60 * getCS(d.cs).qualite, 0) +
    compromis.reduce((s,d) => s + d.ca * 0.95 * getCS(d.cs).qualite, 0) +
    actes.reduce((s,d)     => s + d.ca, 0)
  )
}

// ── ALERTES DATES BUTOIR ─────────────────────────────────────────
export function alerteButoir(dateButoir, jourAnnee) {
  if(!dateButoir) return null
  const restants = dateButoir - jourAnnee
  if(restants < 0)   return { color:"#EF4444", msg:`Dépassée de ${Math.abs(restants)}j`, urgent:true }
  if(restants <= 7)  return { color:"#EF4444", msg:`J-${restants} URGENT`, urgent:true }
  if(restants <= 15) return { color:"#F97316", msg:`J-${restants} À préparer` }
  if(restants <= 30) return { color:"#EAB308", msg:`J-${restants}` }
  return null
}

// ── TRAJECTOIRE ANNUELLE ──────────────────────────────────────────
export function calcTrajectoire(nego, offres=[], compromis=[], actes=[]) {
  const jours  = nego.jourAnnee
  const r      = nego.realiseAnnee
  const objCA  = nego.objAnnuel.ventes * 14000

  // CA pipeline
  const caActes    = actes.reduce((s,d)     => s + d.ca, 0)
  const caCompromis= compromis.reduce((s,d) => s + d.ca * 0.95 * getCS(d.cs).qualite, 0)
  const caOffres   = offres.reduce((s,d)    => s + d.ca * 0.60 * getCS(d.cs).qualite, 0)

  // CA stock projeté
  const mandatsFrais    = nego.portefeuille.total - nego.portefeuille.plusSixMois
  const exclusifsFrais  = Math.min(nego.portefeuille.exclusif, mandatsFrais)
  const simplesFrais    = Math.max(0, mandatsFrais - exclusifsFrais)
  const caStock = (exclusifsFrais * 14000 * 0.75) + (simplesFrais * 14000 * 0.30) + (nego.portefeuille.plusSixMois * 14000 * 0.10)

  // CA futur prospection
  const rythmContacts = r.contacts / jours
  const caProspection = (rythmContacts * 365) * 0.02 * 0.30 * 0.50 * 14000

  // Coefficients de risque
  const engFaits      = nego.coachings?.[0]?.engagements?.filter(e => e.statut === "fait").length || 0
  const totalEng      = nego.coachings?.[0]?.engagements?.length || 1
  const tauxEng       = engFaits / totalEng
  const pctExclusifs  = nego.portefeuille.total > 0 ? nego.portefeuille.exclusif / nego.portefeuille.total : 0
  const attenduEstim  = (r.contacts * 0.02)
  const coeffTransfo  = attenduEstim > 0 ? r.estimations / attenduEstim : 1

  const risquePortefeuille = pctExclusifs < 0.2 ? 0.75 : pctExclusifs < 0.4 ? 0.88 : pctExclusifs < 0.6 ? 0.95 : 1
  const risqueFlux         = coeffTransfo < 0.3 ? 0.75 : coeffTransfo < 0.6 ? 0.88 : 1
  const risqueEng          = tauxEng < 0.35 ? 0.85 : tauxEng < 0.60 ? 0.92 : 1
  const risqueMindset      = nego.eod?.tendance === "baisse" ? 0.95 : 1
  const risqueVolume       = nego.portefeuille.total < 3 ? 0.75 : nego.portefeuille.total < 6 ? 0.88 : 1
  const coeffRisque        = risquePortefeuille * risqueFlux * risqueEng * risqueMindset * risqueVolume

  const caTotal = (caActes + caCompromis + caOffres + caStock + caProspection) * coeffRisque
  const score   = Math.min(130, Math.round((caTotal / objCA) * 100))

  // Signaux
  const signaux = []
  if(pctExclusifs < 0.3) signaux.push({ type:"risk", msg:`Seulement ${nego.portefeuille.exclusif} exclusif(s) — taux de sortie faible` })
  if(coeffTransfo < 0.5) signaux.push({ type:"risk", msg:`Vos contacts ne génèrent pas assez d'estimations` })
  if(tauxEng < 0.6)      signaux.push({ type:"risk", msg:`Engagements coaching tenus à ${Math.round(tauxEng*100)}%` })
  if(nego.eod?.tendance === "baisse") signaux.push({ type:"risk", msg:"Mindset en baisse — surveiller" })
  if(caActes + caCompromis > objCA * 0.3) signaux.push({ type:"good", msg:`Pipeline financier solide (${fmt(caActes+caCompromis)})` })
  if(pctExclusifs >= 0.5) signaux.push({ type:"good", msg:`Bon ratio exclusifs (${Math.round(pctExclusifs*100)}%)` })

  return { score, caTotal, caActes, caCompromis, caOffres, caStock, caProspection, coeffRisque, objCA, signaux }
}

// ── IMPACT ABSENCE ────────────────────────────────────────────────
export function calcImpactAbsence(nego, offres=[], compromis=[], actes=[], dureeJours, jourDebut) {
  const traj           = calcTrajectoire(nego, offres, compromis, actes)
  const caPerdu        = Math.round((traj.caProspection / 365) * dureeJours)
  const caAvecAbsence  = traj.caTotal - caPerdu
  const trajApres      = Math.min(130, Math.round((caAvecAbsence / traj.objCA) * 100))
  const delta          = trajApres - traj.score
  const indiceQ        = calcIndiceQualite(nego.portefeuille)
  const caPipe         = calcCAPipeline(offres, compromis, actes)
  const portefeuilleProtege = indiceQ >= 65 && nego.portefeuille.exclusif >= 5
  const pipelineSolide      = caPipe > traj.objCA * 0.3

  let impact, couleur, message, conseils
  if(Math.abs(delta) <= 3 && portefeuilleProtege && pipelineSolide) {
    impact="Négligeable"; couleur="#22C55E"
    message=`Votre absence de ${dureeJours} jours n'aura pas d'impact significatif. Votre portefeuille et pipeline protègent votre trajectoire.`
    conseils=["Vos compromis avancent sans vous","Votre stock d'exclusifs assure des leads au retour","Profitez pleinement de vos vacances"]
  } else if(Math.abs(delta) <= 8) {
    impact="Limité"; couleur="#EAB308"
    message=`Légère déviation de trajectoire (${delta}pts). Récupérable en 2-3 semaines à votre retour.`
    conseils=["Prévoir 1 semaine de reprise intensive","Relancer les contacts en attente avant de partir","Vérifier que vos dossiers sont bien suivis"]
  } else if(Math.abs(delta) <= 15) {
    impact="Modéré"; couleur="#F97316"
    message=`Décrochage notable (${delta}pts). Rattrapage possible mais effort réel nécessaire.`
    conseils=["Intensifier la prospection 2 semaines avant","Rentrer 2-3 mandats supplémentaires avant le départ","Planifier une reprise à 150% du rythme"]
  } else {
    impact="Significatif"; couleur="#EF4444"
    message=`Impact sérieux sur votre trajectoire annuelle (${delta}pts). Attention au creux de CA.`
    conseils=["Réduire ou fractionner l'absence si possible","Rentrer un maximum de mandats avant","Plan de rattrapage intensif avec votre coach"]
  }

  return { trajAvant:traj.score, trajApres, delta, caPerdu, caPipeline:caPipe, impact, couleur, message, conseils, portefeuilleProtege, pipelineSolide }
}