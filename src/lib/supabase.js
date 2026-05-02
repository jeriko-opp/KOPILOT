import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = "https://opzslxovqvqzwjmrktat.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wenNseG92cXZxendqbXJrdGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3NDI5OTMsImV4cCI6MjA5MzMxODk5M30.fRl78ghNSD1rRyZxmfX1QpF1f9k_C56Kj71ivJjSn-M"

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUp(email, password, fullName, role) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role } },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()
  if (error) throw error
  return data
}
