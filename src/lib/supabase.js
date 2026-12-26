import { createClient } from '@supabase/supabase-js'

// Supabase is optional in local development. Live pages fall back when it isn't configured.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Helper to check if Supabase is configured
export const isSupabaseConfigured = () => !!supabase

// Map Supabase snake_case database fields to camelCase expected by components
export function mapProject(project) {
  if (!project) return null
  return {
    ...project,
    shortDescription: project.short_description,
    fullDescription: project.full_description,
    keyFeatures: project.key_features || [],
    techStack: project.tech_stack || [],
    liveUrl: project.live_url,
    thumbnailUrl: project.thumbnail_url,
    galleryUrls: project.gallery_urls || [],
    isFeatured: project.is_featured,
    displayOrder: project.display_order,
  }
}

// Columns needed to render project cards (keeps list payloads small).
const PROJECT_CARD_COLUMNS = 'id, slug, title, short_description, industry, tags, thumbnail_url, live_url, is_featured, display_order'

// Supabase query helpers (use these when Supabase is set up)
export async function fetchProjects() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_CARD_COLUMNS)
    .order('display_order', { ascending: true })

  if (error) { console.error('Error fetching projects:', error); return [] }
  return data.map(mapProject)
}

export async function fetchFeaturedProjects() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_CARD_COLUMNS)
    .eq('is_featured', true)
    .order('display_order', { ascending: true })

  if (error) { console.error('Error fetching featured projects:', error); return [] }
  return data.map(mapProject)
}

export async function fetchProjectBySlug(slug) {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) { console.error('Error fetching project:', error); return null }
  return mapProject(data)
}

export async function fetchAdjacentProjects(slug) {
  if (!supabase) return { prev: null, next: null }

  const { data: allProjects, error } = await supabase
    .from('projects')
    .select('slug, title, industry, display_order')
    .order('display_order', { ascending: true })

  if (error || !allProjects || allProjects.length === 0) {
    return { prev: null, next: null }
  }

  const idx = allProjects.findIndex(p => p.slug === slug)
  if (idx === -1) return { prev: null, next: null }

  const prev = idx > 0 ? allProjects[idx - 1] : allProjects[allProjects.length - 1]
  const next = idx < allProjects.length - 1 ? allProjects[idx + 1] : allProjects[0]

  return { prev, next }
}

export async function fetchProjectSlugs() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('projects')
    .select('slug, created_at, updated_at')
    .order('display_order', { ascending: true })

  if (error) { console.error('Error fetching project slugs:', error); return [] }
  return data
}

export async function fetchFaqs() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('faqs')
    .select('id, topic, question, answer, display_order')
    .order('display_order', { ascending: true })

  if (error) { console.error('Error fetching faqs:', error); return [] }
  return data
}
export async function submitBlueprintLead(formData) {
  if (!supabaseUrl || !supabaseAnonKey) {
    return { error: new Error('Lead submission is not configured.') }
  }

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/submit-lead`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: formData,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return {
        error: new Error(data?.error || 'Unable to submit your estimate.'),
      }
    }

    return { data }
  } catch (error) {
    console.error('Error submitting lead:', error)
    return { error: new Error('Unable to submit your estimate.') }
  }
}

export async function submitSpaLead(leadData) {
  if (!supabase) return { error: 'Supabase not configured' }
  const { data, error } = await supabase
    .from('spa_burn')
    .insert([leadData])

  if (error) { console.error('Error submitting spa lead:', error); return { error } }
  return { data }
}

