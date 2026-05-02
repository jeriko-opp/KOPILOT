import { useState, useEffect } from "react"
import { SCENARIOS, PIPELINE_INIT } from "./data/negociateur"
import Pages from "./pages"
import { supabase, signOut, getProfile } from "./lib/supabase"

// ── DESIGN SYSTEM ─────────────────────────────────────────────────
export const C = {
  bg:"#080A0F", surface:"#10131A", card:"#13161F", border:"#1C2030",
  gold:"#C8A84B", goldDim:"#6B5A28",
  text:"#EDF0F7", muted:"#6B7280", dim:"#9CA3AF",
  success:"#22C55E", danger:"#EF4444", warning:"#F59E0B", info:"#60A5FA",
}

export const LIGHT = {
  bg:"#F7F6F2", surface:"#FFFFFF", card:"#FDFCF8", border:"#E4E2D8",
  gold:"#A87C28", goldDim:"#7A5818",
  text:"#1C1A14", muted:"#8A8478", dim:"#5C5A52",
  success:"#16A34A", danger:"#DC2626", warning:"#C2710C", info:"#2563EB",
}

// ── NAVIGATION ────────────────────────────────────────────────────
export const NAV = [
  { id:"home",        icon:"⌂",  label:"Home" },
  { id:"horizon",     icon:"🎯", label:"Horizon" },
  { id:"objectifs",   icon:"◈",  label:"Objectifs" },
  { id:"pipeline",    icon:"◉",  label:"Pipeline" },
  { id:"trajectoire", icon:"⟰",  label:"Traj." },
  { id:"eod",         icon:"✦",  label:"EOD" },
  { id:"coaching",    icon:"🧠", label:"Coaching" },
  { id:"absence",     icon:"🏖️", label:"Absence" },
  { id:"profil",      icon:"○",  label:"Profil" },
]

export default function App() {
  const [dark, setDark]               = useState(true)
  const [page, setPage]               = useState("home")
  const [session, setSession]         = useState(undefined) // undefined = loading
  const [profile, setProfile]         = useState(null)
  const [scenarioKey, setScenarioKey] = useState("thomas")
  const [pipeline, setPipeline]       = useState(PIPELINE_INIT)
  const [eodDone, setEodDone]         = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) loadProfile(session.user.id)
      else setProfile(null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function loadProfile(userId) {
    try {
      const p = await getProfile(userId)
      setProfile(p)
    } catch {
      setProfile(null)
    }
  }

  const Cv   = dark ? C : LIGHT
  const nego = SCENARIOS[scenarioKey]

  // Chargement initial
  if (session === undefined) {
    return (
      <div style={{ minHeight:"100vh", background:Cv.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ color:Cv.gold, fontSize:32, fontWeight:700 }}>K</div>
      </div>
    )
  }

  // Pas encore connecté → page login
  if (!session) {
    return (
      <Pages
        page="login"
        Cv={Cv}
        dark={dark}
        setDark={setDark}
        onLogin={() => setPage("home")}
      />
    )
  }

  return (
    <div style={{
  maxWidth: window.innerWidth < 769 ? 430 : "100%",
  margin: "0 auto",
  minHeight: "100vh",
  background: Cv.bg,
  fontFamily: "Inter, sans-serif",
  position: "relative",
}}>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />
      <style>{`* { box-sizing: border-box; } body { margin: 0; }`}</style>

      {/* Sélecteur scénario — bandeau test */}
      <div style={{
        position:"sticky", top:0, zIndex:200,
        background:`${Cv.surface}F8`,
        backdropFilter:"blur(12px)",
        borderBottom:`1px solid ${Cv.border}`,
        padding:"6px 12px",
      }}>
        <div style={{ color:Cv.muted, fontSize:9, letterSpacing:1.5, textTransform:"uppercase", marginBottom:4 }}>
          Scénario test — 12 Avril 2026
          {profile && <span style={{ marginLeft:8, color:Cv.gold }}>· {profile.full_name} ({profile.role})</span>}
        </div>
        <div style={{ display:"flex", gap:6, overflowX:"auto" }}>
          {Object.entries(SCENARIOS).map(([key, sc]) => (
            <button key={key} onClick={() => { setScenarioKey(key); setPage("home") }} style={{
              background: scenarioKey===key ? `${Cv.gold}20` : Cv.card,
              border: `1px solid ${scenarioKey===key ? Cv.gold : Cv.border}`,
              color: scenarioKey===key ? Cv.gold : Cv.muted,
              borderRadius:8, padding:"4px 10px", cursor:"pointer",
              fontSize:10, fontWeight:scenarioKey===key ? 700 : 400,
              whiteSpace:"nowrap", fontFamily:"Inter, sans-serif", flexShrink:0,
            }}>{sc.label}</button>
          ))}
        </div>
      </div>

      {/* Contenu page */}
      <div style={{ paddingBottom:80 }}>
        <Pages
          page={page}
          setPage={setPage}
          Cv={Cv}
          dark={dark}
          setDark={setDark}
          nego={nego}
          pipeline={pipeline}
          setPipeline={setPipeline}
          eodDone={eodDone}
          setEodDone={setEodDone}
          onLogout={async () => { await signOut(); setPage("home"); setEodDone(false) }}
        />
      </div>

      {/* Navigation bas */}
      <nav style={{
        position:"fixed", bottom:0,
        left:"50%", transform:"translateX(-50%)",
        width:"100%", maxWidth:430,
        background:`${Cv.surface}F5`,
        backdropFilter:"blur(20px)",
        borderTop:`1px solid ${Cv.border}`,
        display:"flex", padding:"8px 0 18px",
        zIndex:100, overflowX:"auto",
      }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            flex:"0 0 auto", minWidth:46,
            display:"flex", flexDirection:"column",
            alignItems:"center", gap:3,
            background:"transparent", border:"none",
            cursor:"pointer", padding:"4px 4px",
          }}>
            <span style={{
              fontSize:15,
              color: page===item.id ? Cv.gold : Cv.muted,
              filter: page===item.id ? `drop-shadow(0 0 4px ${Cv.gold})` : "none",
            }}>{item.icon}</span>
            <span style={{
              fontSize:7, fontWeight:page===item.id ? 700 : 400,
              color: page===item.id ? Cv.gold : Cv.muted,
              whiteSpace:"nowrap",
            }}>{item.label.toUpperCase()}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}