import { useState, useEffect, useRef } from "react"
import {
  calcScoreObjectifs, calcIndiceQualite, calcTrajectoire,
  getStatus, getStatusTraj, getIndiceLabel, fmt
} from "./calculs"
import { signIn, signUp } from "./lib/supabase"

// ── PRIMITIVES ────────────────────────────────────────────────────
const Label = ({ children, Cv }) => (
  <div style={{ color:Cv.muted, fontSize:10, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>
    {children}
  </div>
)

const Card = ({ children, style={}, glow, Cv }) => (
  <div style={{
    background:Cv.card,
    border:`1px solid ${glow ? Cv.gold+"50" : Cv.border}`,
    borderRadius:14, padding:"16px", ...style
  }}>
    {children}
  </div>
)

const Pill = ({ children, color }) => (
  <span style={{
    background:`${color}20`, color,
    border:`1px solid ${color}35`,
    borderRadius:20, padding:"2px 10px",
    fontSize:10, fontWeight:700,
  }}>
    {children}
  </span>
)

// ── ARC PROGRESSION ───────────────────────────────────────────────
function MiniArc({ score, color, size=52, fontSize=12 }) {
  const r = size/2 - 6
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`${color}20`} strokeWidth="5"/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={`${2*Math.PI*r}`}
          strokeDashoffset={`${2*Math.PI*r*(1-Math.min(1,score/100))}`}
          strokeLinecap="round"
          style={{ transition:"stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div style={{
        position:"absolute", inset:0,
        display:"flex", alignItems:"center", justifyContent:"center",
        color, fontSize, fontWeight:800
      }}>{score}%</div>
    </div>
  )
}

// ── COURBE BALISTIQUE ─────────────────────────────────────────────
function CourbeBalistique({ score, color, jourAnnee=102, width=360, height=110 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    const dpr = window.devicePixelRatio || 1
    const W = width, H = height
    const PAD = { top:14, right:14, bottom:22, left:32 }

    canvas.width  = W * dpr
    canvas.height = H * dpr
    canvas.style.width  = W + "px"
    canvas.style.height = H + "px"
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, W, H)

    const toX = (j) => PAD.left + (j/365) * (W - PAD.left - PAD.right)
    const toY = (v) => H - PAD.bottom - (Math.min(v,130)/130) * (H - PAD.top - PAD.bottom)

    // Zone verte cible
    ctx.fillStyle = "#22C55E08"
    ctx.fillRect(PAD.left, toY(110), W - PAD.left - PAD.right, toY(95) - toY(110))

    // Grille
    const gridVals = [0, 50, 100]
    gridVals.forEach(v => {
      ctx.beginPath()
      ctx.moveTo(PAD.left, toY(v))
      ctx.lineTo(W - PAD.right, toY(v))
      ctx.strokeStyle = v===100 ? "#C8A84B50" : "#1C203080"
      ctx.lineWidth   = v===100 ? 1.5 : 0.5
      ctx.setLineDash(v===100 ? [4,4] : [])
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = v===100 ? "#C8A84B" : "#6B728070"
      ctx.font = (v===100 ? "bold" : "normal") + " 8px Inter,sans-serif"
      ctx.textAlign = "right"
      ctx.fillText(v+"%", PAD.left-4, toY(v)+3)
    })

    // Diagonale idéale
    ctx.beginPath()
    ctx.moveTo(toX(0), toY(0))
    ctx.lineTo(toX(365), toY(100))
    ctx.strokeStyle = "#6B728035"
    ctx.lineWidth = 1
    ctx.setLineDash([3,5])
    ctx.stroke()
    ctx.setLineDash([])

    // Courbe réelle
    const facteur = score/100
    const reelle = []
    for(let i=0; i<=6; i++) {
      const j = Math.round((i/6)*jourAnnee)
      const v = Math.max(0, (j/365)*100*facteur + Math.sin(i*1.3)*3)
      reelle.push([j,v])
    }

    // Remplissage
    ctx.beginPath()
    reelle.forEach(([j,v],i) => i===0 ? ctx.moveTo(toX(j),toY(v)) : ctx.lineTo(toX(j),toY(v)))
    ctx.lineTo(toX(reelle[reelle.length-1][0]), toY(0))
    ctx.lineTo(toX(0), toY(0))
    ctx.closePath()
    ctx.fillStyle = `${color}12`
    ctx.fill()

    // Ligne réelle
    ctx.beginPath()
    reelle.forEach(([j,v],i) => i===0 ? ctx.moveTo(toX(j),toY(v)) : ctx.lineTo(toX(j),toY(v)))
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.stroke()

    // Projection
    const dernierPt = reelle[reelle.length-1]
    ctx.beginPath()
    ctx.moveTo(toX(dernierPt[0]), toY(dernierPt[1]))
    ctx.lineTo(toX(365), toY(score))
    ctx.strokeStyle = `${color}70`
    ctx.lineWidth = 2
    ctx.setLineDash([5,4])
    ctx.stroke()
    ctx.setLineDash([])

    // Point final
    ctx.beginPath()
    ctx.arc(toX(365), toY(score), 4, 0, Math.PI*2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = color
    ctx.font = "bold 10px Inter,sans-serif"
    ctx.textAlign = "center"
    ctx.fillText(score+"%", toX(365), toY(score)-8)

    // Aujourd'hui
    ctx.beginPath()
    ctx.moveTo(toX(jourAnnee), PAD.top)
    ctx.lineTo(toX(jourAnnee), H-PAD.bottom)
    ctx.strokeStyle = "#C8A84B70"
    ctx.lineWidth = 1
    ctx.setLineDash([2,3])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = "#C8A84B"
    ctx.font = "bold 7px Inter,sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("▼", toX(jourAnnee), PAD.top-2)

    // Mois
    "JFMAMJJASOND".split("").forEach((m,i) => {
      ctx.fillStyle = "#6B728060"
      ctx.font = "7px Inter,sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(m, toX((i/12)*365), H-PAD.bottom+10)
    })
  }, [score, color, jourAnnee, width, height])

  return <canvas ref={canvasRef} style={{ borderRadius:8, display:"block", width:"100%" }}/>
}

// ── LOGIN ─────────────────────────────────────────────────────────
function PageLogin({ Cv, dark, setDark, onLogin }) {
  const [mode, setMode]         = useState("login") // "login" | "signup"
  const [email, setEmail]       = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole]         = useState("negociateur")
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)
  const [info, setInfo]         = useState(null)

  const inputStyle = {
    width:"100%", background:Cv.surface, border:`1px solid ${Cv.border}`,
    borderRadius:10, padding:"12px 14px", color:Cv.text, fontSize:14,
    fontFamily:"Inter, sans-serif", outline:"none", boxSizing:"border-box",
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)
    try {
      if (mode === "login") {
        const { user } = await signIn(email, password)
        onLogin(user)
      } else {
        await signUp(email, password, fullName, role)
        setInfo("Compte créé — vérifie ton email pour confirmer, puis connecte-toi.")
        setMode("login")
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:"100vh", background:Cv.bg,
      display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      padding:"0 24px",
    }}>
      <button onClick={() => setDark(d => !d)} style={{
        position:"fixed", top:14, right:14,
        background:Cv.surface, border:`1px solid ${Cv.border}`,
        borderRadius:20, padding:"6px 12px",
        cursor:"pointer", display:"flex", alignItems:"center", gap:6,
        fontFamily:"Inter, sans-serif",
      }}>
        <span>{dark ? "☀️" : "🌙"}</span>
        <span style={{ color:Cv.muted, fontSize:10, fontWeight:600 }}>{dark ? "CLAIR" : "SOMBRE"}</span>
      </button>

      <div style={{ textAlign:"center", marginBottom:36 }}>
        <div style={{
          width:72, height:72, borderRadius:20, margin:"0 auto 20px",
          background:`linear-gradient(145deg,${Cv.gold},${Cv.goldDim})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:32, fontWeight:700, color:"#fff",
          boxShadow:`0 8px 32px ${Cv.gold}30`,
        }}>K</div>
        <div style={{ color:Cv.text, fontSize:30, fontWeight:700 }}>Kopilot</div>
        <div style={{ color:Cv.muted, fontSize:13, marginTop:6 }}>
          Exécution · Performance · Coaching IA
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ width:"100%", maxWidth:360, display:"flex", flexDirection:"column", gap:12 }}>

        {/* Toggle login / signup */}
        <div style={{ display:"flex", background:Cv.surface, borderRadius:10, padding:3, border:`1px solid ${Cv.border}` }}>
          {[["login","Connexion"],["signup","Créer un compte"]].map(([m,label]) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(null); setInfo(null) }} style={{
              flex:1, padding:"8px 0", borderRadius:8, border:"none", cursor:"pointer",
              background: mode===m ? `${Cv.gold}20` : "transparent",
              color: mode===m ? Cv.gold : Cv.muted,
              fontWeight: mode===m ? 700 : 400,
              fontSize:12, fontFamily:"Inter, sans-serif",
            }}>{label}</button>
          ))}
        </div>

        {mode === "signup" && (
          <>
            <input
              type="text" placeholder="Nom complet" value={fullName}
              onChange={e => setFullName(e.target.value)} required
              style={inputStyle}
            />
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              <div style={{ color:Cv.muted, fontSize:10, letterSpacing:1.5, textTransform:"uppercase" }}>Rôle</div>
              <div style={{ display:"flex", gap:8 }}>
                {[
                  { id:"negociateur", icon:"🏃", label:"Négociateur" },
                  { id:"coach",       icon:"🧠", label:"Coach" },
                  { id:"dirigeant",   icon:"🎯", label:"Dirigeant" },
                ].map(r => (
                  <button key={r.id} type="button" onClick={() => setRole(r.id)} style={{
                    flex:1, background: role===r.id ? `${Cv.gold}20` : Cv.surface,
                    border:`1px solid ${role===r.id ? Cv.gold : Cv.border}`,
                    borderRadius:10, padding:"10px 4px", cursor:"pointer",
                    display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                    fontFamily:"Inter, sans-serif",
                  }}>
                    <span style={{ fontSize:18 }}>{r.icon}</span>
                    <span style={{ color: role===r.id ? Cv.gold : Cv.muted, fontSize:10, fontWeight:700 }}>{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <input
          type="email" placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} required
          style={inputStyle}
        />
        <input
          type="password" placeholder="Mot de passe" value={password}
          onChange={e => setPassword(e.target.value)} required
          style={inputStyle}
        />

        {error && (
          <div style={{ background:"#EF444415", border:"1px solid #EF444440", borderRadius:8, padding:"10px 12px", color:"#EF4444", fontSize:12 }}>
            {error}
          </div>
        )}
        {info && (
          <div style={{ background:"#22C55E15", border:"1px solid #22C55E40", borderRadius:8, padding:"10px 12px", color:"#22C55E", fontSize:12 }}>
            {info}
          </div>
        )}

        <button type="submit" disabled={loading} style={{
          background:`linear-gradient(135deg,${Cv.gold},${Cv.goldDim})`,
          border:"none", borderRadius:12, padding:"14px 0",
          color:"#fff", fontWeight:700, fontSize:15,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
          fontFamily:"Inter, sans-serif",
          marginTop:4,
        }}>
          {loading ? "…" : mode === "login" ? "Se connecter" : "Créer le compte"}
        </button>
      </form>

      <div style={{ color:Cv.muted, fontSize:10, marginTop:36, letterSpacing:1 }}>KOPILOT v1.0</div>
    </div>
  )
}

// ── HOME ──────────────────────────────────────────────────────────
function PageHome({ Cv, setPage, nego, pipeline }) {
  const [periodeObj, setPeriodeObj] = useState("semaine")
  const [planFait, setPlanFait]     = useState(nego.planDuJour.actions.map(() => false))
  const [briefing, setBriefing] = useState(null)

  const traj     = calcTrajectoire(nego, pipeline.offres, pipeline.compromis, pipeline.actes)
  const stTraj   = getStatusTraj(traj.score)
  const indiceQ  = calcIndiceQualite(nego.portefeuille)
  const indiceQL = getIndiceLabel(indiceQ)
  const scoreObj = calcScoreObjectifs(nego, periodeObj)
  const stObj    = getStatus(scoreObj)

  const engFaits = nego.coachings?.[0]?.engagements?.filter(e => e.statut === "fait").length || 0
  const totalEng = nego.coachings?.[0]?.engagements?.length || 1

  const periodeLabels = { semaine:"S15", mois:"Avr.", trimestre:"T2", annee:"2026" }

  const genBriefing = () => {
    // Briefing statique personnalisé selon le scénario
    // L'API Anthropic sera appelée via un backend plus tard (CORS)
    const briefings = {
      baisse: `${nego.nom.split(" ")[0]}, votre trajectoire à ${traj.score}% mérite votre attention aujourd'hui. Vos résultats passés montrent que vous êtes capable de bien mieux. La priorité absolue : ${nego.planDuJour.priorite1}. Ne laissez pas une mauvaise semaine devenir une mauvaise année — agissez maintenant.`,
      stable: `Bonjour ${nego.nom.split(" ")[0]}. Votre rythme est correct mais il y a de la marge. Votre trajectoire à ${traj.score}% vous laisse du potentiel inexploité. Concentrez-vous sur : ${nego.planDuJour.priorite1}. Chaque action compte, surtout aujourd'hui.`,
      hausse: `${nego.nom.split(" ")[0]}, belle dynamique ! Votre trajectoire à ${traj.score}% confirme que vous êtes sur la bonne voie. Capitalisez sur cet élan et ne relâchez pas l'effort. Priorité du jour : ${nego.planDuJour.priorite1}. Continuez, vous construisez quelque chose de solide.`,
    }
    setBriefing(briefings[nego.eod.tendance] || briefings.stable)
  }

  useEffect(() => { genBriefing() }, [nego.nom])

  return (
    <div style={{ paddingBottom:24 }}>
      {/* Header */}
      <div style={{
        padding:"20px 16px 16px",
        borderBottom:`1px solid ${Cv.border}`,
        background:Cv.isDark ? `linear-gradient(160deg,${Cv.surface},${Cv.bg})` : Cv.surface,
      }}>
        <div style={{ color:Cv.muted, fontSize:11, letterSpacing:2, textTransform:"uppercase" }}>
          Dimanche 12 Avril 2026 · Jour {nego.jourAnnee}/365
        </div>
        <div style={{ color:Cv.text, fontSize:22, fontWeight:700, marginTop:2 }}>
          Bonjour, {nego.nom.split(" ")[0]} <span style={{ color:Cv.gold }}>·</span>
        </div>
        {/* Badges période */}
        <div style={{ display:"flex", gap:6, marginTop:10 }}>
          {[
            { label:"S15",  sub:"Semaine",   color:Cv.gold },
            { label:"Avr.", sub:"Mois 4",    color:Cv.info },
            { label:"T2",   sub:"Trimestre", color:Cv.warning },
            { label:"2026", sub:"Année",     color:Cv.success },
          ].map((p,i) => (
            <div key={i} style={{
              background:Cv.surface, border:`1px solid ${Cv.border}`,
              borderRadius:8, padding:"4px 10px", textAlign:"center",
            }}>
              <div style={{ color:p.color, fontWeight:800, fontSize:13, lineHeight:1 }}>{p.label}</div>
              <div style={{ color:Cv.muted, fontSize:8, marginTop:2 }}>{p.sub.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"16px", display:"flex", flexDirection:"column", gap:14 }}>

        {/* ── BRIEFING MATIN ── */}
        <div style={{
          background:`linear-gradient(135deg,${Cv.gold}12,${Cv.card})`,
          border:`1px solid ${Cv.gold}40`,
          borderRadius:16, padding:"18px 16px",
          position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", top:0, right:0, width:80, height:80, background:`radial-gradient(circle at top right,${Cv.gold}15,transparent 70%)` }}/>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
            <div style={{
              width:32, height:32, borderRadius:10,
              background:`${Cv.gold}25`, border:`1px solid ${Cv.gold}40`,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:16,
            }}>☀️</div>
            <div>
              <div style={{ color:Cv.gold, fontSize:10, letterSpacing:2, textTransform:"uppercase" }}>Briefing du matin</div>
              <div style={{ color:Cv.muted, fontSize:10, marginTop:1 }}>Rédigé par Kopilot IA</div>
            </div>
            <button onClick={genBriefing} style={{
              marginLeft:"auto", background:"transparent",
              border:`1px solid ${Cv.border}`, color:Cv.muted,
              borderRadius:8, padding:"4px 10px", cursor:"pointer",
              fontSize:10, fontFamily:"Inter, sans-serif",
            }}>↻</button>
          </div>
          <div style={{ color:Cv.text, fontSize:13, lineHeight:1.8 }}>
            {briefing || "Chargement du briefing..."}
          </div>
        </div>

        {/* ── PRIORITÉS DU JOUR ── */}
        <Card Cv={Cv}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <Label Cv={Cv}>📋 Priorités du jour</Label>
            <div style={{ color:Cv.muted, fontSize:11 }}>
              {planFait.filter(Boolean).length}/{planFait.length} fait
            </div>
          </div>

          {/* Top 3 priorités */}
          <div style={{ marginBottom:14 }}>
            {[nego.planDuJour.priorite1, nego.planDuJour.priorite2, nego.planDuJour.priorite3].map((p,i) => (
              <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:8, marginBottom:8 }}>
                <div style={{
                  width:18, height:18, borderRadius:6, flexShrink:0, marginTop:1,
                  background:i===0 ? `${Cv.gold}30` : `${Cv.muted}15`,
                  border:`1px solid ${i===0 ? Cv.gold : Cv.border}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  color:i===0 ? Cv.gold : Cv.muted, fontSize:10, fontWeight:700,
                }}>{i+1}</div>
                <div style={{ color:i===0 ? Cv.text : Cv.dim, fontSize:12, lineHeight:1.5, fontWeight:i===0 ? 600 : 400 }}>{p}</div>
              </div>
            ))}
          </div>

          {/* Checklist actions */}
          <div style={{ borderTop:`1px solid ${Cv.border}`, paddingTop:12 }}>
            <div style={{ color:Cv.muted, fontSize:10, letterSpacing:1.5, textTransform:"uppercase", marginBottom:10 }}>
              Plan du jour
            </div>
            {nego.planDuJour.actions.map((a,i) => (
              <div
                key={i}
                onClick={() => setPlanFait(f => f.map((v,j) => j===i ? !v : v))}
                style={{
                  display:"flex", alignItems:"center", gap:10,
                  padding:"8px 0", cursor:"pointer",
                  borderBottom:i<nego.planDuJour.actions.length-1 ? `1px solid ${Cv.border}20` : "none",
                }}
              >
                <div style={{
                  width:20, height:20, borderRadius:6, flexShrink:0,
                  border:`1.5px solid ${planFait[i] ? Cv.success : Cv.border}`,
                  background:planFait[i] ? Cv.success : "transparent",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  color:"#fff", fontSize:11, fontWeight:700,
                }}>{planFait[i] ? "✓" : ""}</div>
                <div style={{ width:36, color:Cv.muted, fontSize:10, flexShrink:0 }}>{a.heure}</div>
                <div style={{
                  flex:1, color:planFait[i] ? Cv.muted : Cv.dim,
                  fontSize:12, textDecoration:planFait[i] ? "line-through" : "none",
                  lineHeight:1.4,
                }}>{a.action}</div>
              </div>
            ))}
          </div>

          {/* Engagement coaching */}
          <div style={{
            marginTop:12, background:`${Cv.gold}08`,
            border:`1px solid ${Cv.gold}25`, borderRadius:10, padding:"10px 14px",
          }}>
            <div style={{ color:Cv.gold, fontSize:10, letterSpacing:1, textTransform:"uppercase", marginBottom:4 }}>
              🎯 Engagement coaching
            </div>
            <div style={{ color:Cv.dim, fontSize:12, lineHeight:1.5 }}>
              {nego.planDuJour.engagementCoaching}
            </div>
          </div>
        </Card>

        {/* ── KPI 1 : OBJECTIFS ── */}
        <Card Cv={Cv}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <Label Cv={Cv}>Progression objectifs</Label>
            <div style={{ display:"flex", gap:4 }}>
              {["semaine","mois","trimestre","annee"].map(t => (
                <button key={t} onClick={() => setPeriodeObj(t)} style={{
                  background:periodeObj===t ? `${Cv.gold}20` : Cv.surface,
                  border:`1px solid ${periodeObj===t ? Cv.gold : Cv.border}`,
                  color:periodeObj===t ? Cv.gold : Cv.muted,
                  borderRadius:6, padding:"3px 7px", fontSize:9, fontWeight:700,
                  cursor:"pointer", fontFamily:"Inter, sans-serif",
                }}>{periodeLabels[t]}</button>
              ))}
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <MiniArc score={scoreObj} color={stObj.color} size={64} fontSize={14}/>
            <div style={{ flex:1 }}>
              <div style={{ color:stObj.color, fontWeight:700, fontSize:15 }}>{stObj.emoji} {stObj.label}</div>
              <div style={{ color:Cv.muted, fontSize:11, marginTop:3 }}>Score global {periodeObj}</div>
              <div style={{ background:Cv.border, borderRadius:4, height:4, marginTop:8 }}>
                <div style={{ background:stObj.color, borderRadius:4, height:4, width:`${Math.min(100,scoreObj)}%`, transition:"width 0.6s" }}/>
              </div>
            </div>
          </div>
          <button onClick={() => setPage("objectifs")} style={{
            marginTop:10, background:"transparent", border:"none",
            color:Cv.gold, fontSize:11, cursor:"pointer",
            padding:0, fontFamily:"Inter, sans-serif", textAlign:"right", width:"100%",
          }}>Voir le détail →</button>
        </Card>

        {/* ── KPI 2 : INDICE QUALITÉ ── */}
        <Card Cv={Cv}>
          <Label Cv={Cv}>Indice qualité portefeuille</Label>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <MiniArc score={indiceQ} color={indiceQL.color} size={64} fontSize={14}/>
            <div style={{ flex:1 }}>
              <div style={{ color:indiceQL.color, fontWeight:700, fontSize:15 }}>{indiceQL.label}</div>
              <div style={{ display:"flex", gap:10, marginTop:8 }}>
                {[
                  { v:nego.portefeuille.exclusif,    l:"Exclu.",  c:Cv.success },
                  { v:nego.portefeuille.simple,       l:"Simples", c:Cv.warning },
                  { v:nego.portefeuille.plusSixMois,  l:"+6 mois", c:nego.portefeuille.plusSixMois > 0 ? Cv.danger : Cv.success },
                  { v:nego.portefeuille.total,        l:"Total",   c:Cv.text },
                ].map((k,i) => (
                  <div key={i} style={{ textAlign:"center" }}>
                    <div style={{ color:k.c, fontWeight:800, fontSize:18 }}>{k.v}</div>
                    <div style={{ color:Cv.muted, fontSize:8 }}>{k.l.toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <button onClick={() => setPage("pipeline")} style={{
            marginTop:10, background:"transparent", border:"none",
            color:Cv.gold, fontSize:11, cursor:"pointer",
            padding:0, fontFamily:"Inter, sans-serif", textAlign:"right", width:"100%",
          }}>Voir le détail →</button>
        </Card>

        {/* ── KPI 3 : TRAJECTOIRE ── */}
        <Card Cv={Cv} style={{
          background:Cv.isDark ? `linear-gradient(135deg,${stTraj.color}08,${Cv.card})` : Cv.card,
          border:`1px solid ${stTraj.color}30`,
        }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <Label Cv={Cv}>Trajectoire annuelle</Label>
            <div style={{ display:"flex", gap:8, fontSize:10, color:Cv.muted }}>
              <div style={{ display:"flex", alignItems:"center", gap:3 }}>
                <div style={{ width:10, height:2, background:stTraj.color, borderRadius:1 }}/>Réel
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:3 }}>
                <div style={{ width:10, height:1, borderTop:`1px dashed ${stTraj.color}70` }}/>Proj.
              </div>
            </div>
          </div>
          <CourbeBalistique score={traj.score} color={stTraj.color} jourAnnee={nego.jourAnnee} width={360} height={110}/>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:10 }}>
            <div>
              <div style={{ color:stTraj.color, fontWeight:800, fontSize:16 }}>{stTraj.emoji} {stTraj.label}</div>
              {traj.signaux.some(s => s.type==="risk") && (
                <div style={{ color:Cv.warning, fontSize:11, marginTop:4 }}>
                  ⚠️ {traj.signaux.find(s => s.type==="risk").msg}
                </div>
              )}
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ color:stTraj.color, fontWeight:800, fontSize:20 }}>{fmt(traj.caTotal)}</div>
              <div style={{ color:Cv.muted, fontSize:10 }}>proj. 31 déc.</div>
            </div>
          </div>
          <button onClick={() => setPage("trajectoire")} style={{
            marginTop:10, background:"transparent", border:"none",
            color:Cv.gold, fontSize:11, cursor:"pointer",
            padding:0, fontFamily:"Inter, sans-serif", textAlign:"right", width:"100%",
          }}>Voir l'analyse complète →</button>
        </Card>

        {/* ── LÉGENDE CODE COULEUR ── */}
        <div style={{ background:Cv.surface, borderRadius:12, padding:"12px 14px" }}>
          <div style={{ color:Cv.muted, fontSize:9, letterSpacing:1.5, textTransform:"uppercase", marginBottom:10 }}>
            Guide lecture
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[
              { title:"Objectifs", items:[
                { color:"#3B82F6", label:"Dépassé" },
                { color:"#22C55E", label:"Dans l'axe" },
                { color:"#EAB308", label:"Déviation" },
                { color:"#F97316", label:"Décrochage" },
                { color:"#EF4444", label:"Critique" },
              ]},
              { title:"Trajectoire", items:[
                { color:"#3B82F6", label:"Accélération" },
                { color:"#22C55E", label:"Dans l'axe" },
                { color:"#EAB308", label:"Déviation" },
                { color:"#F97316", label:"Décrochage" },
                { color:"#EF4444", label:"Hors traj." },
              ]},
            ].map((col, ci) => (
              <div key={ci}>
                <div style={{ color:Cv.muted, fontSize:9, letterSpacing:1, textTransform:"uppercase", marginBottom:6 }}>{col.title}</div>
                {col.items.map((s,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
                    <div style={{ width:8, height:8, borderRadius:"50%", background:s.color, flexShrink:0 }}/>
                    <span style={{ color:Cv.dim, fontSize:10 }}>{s.label}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ color:Cv.muted, fontSize:9, marginTop:8, borderTop:`1px solid ${Cv.border}`, paddingTop:8 }}>
            ⬇ Le marqueur doré indique où vous devriez être à cette date
          </div>
        </div>

      </div>
    </div>
  )
}

// ── PAGE EN CONSTRUCTION ──────────────────────────────────────────
function PageEnConstruction({ Cv, page }) {
  return (
    <div style={{ padding:"60px 20px", textAlign:"center" }}>
      <div style={{ fontSize:48, marginBottom:16 }}>🚧</div>
      <div style={{ color:Cv.text, fontSize:18, fontWeight:700, marginBottom:8 }}>
        En cours de développement
      </div>
      <div style={{ color:Cv.muted, fontSize:13 }}>{page}</div>
    </div>
  )
}

// ── ROUTER ────────────────────────────────────────────────────────
export default function Pages(props) {
  const { page, Cv } = props
  if (page === "login")  return <PageLogin {...props}/>
  if (page === "home")   return <PageHome  {...props}/>
  return <PageEnConstruction Cv={Cv} page={page}/>
}
