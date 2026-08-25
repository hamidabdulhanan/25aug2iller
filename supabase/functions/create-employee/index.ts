// Supabase Edge Function — the ONLY place in this project allowed to
// create a login account with a specific password on someone else's
// behalf. That requires the service_role key, which must never be
// shipped to the browser — this function holds it server-side only
// (Supabase injects it automatically into every Edge Function's
// environment) and re-verifies the caller is really the Owner before
// doing anything privileged.
//
// Deploy with:  supabase functions deploy create-employee
// No extra secrets to set — SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// are provided automatically by the Supabase platform to every
// Edge Function.

import { createClient } from 'jsr:@supabase/supabase-js@2'

const EMPLOYEE_ROLES = ['manager', 'waiter', 'kitchen_staff', 'cashier', 'delivery_rider']

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return json({ error: 'Missing authorization.' }, 401)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')

    // Client scoped to the CALLER's own JWT — used only to find out
    // who is calling, nothing privileged happens through this one.
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user: caller },
    } = await callerClient.auth.getUser()

    if (!caller) {
      return json({ error: 'Invalid session.' }, 401)
    }

    // Full-privilege client — service role key, server-side only.
    const admin = createClient(supabaseUrl, serviceRoleKey)

    const { data: callerProfile } = await admin
      .from('profiles')
      .select('role, status')
      .eq('id', caller.id)
      .maybeSingle()

    if (!callerProfile || callerProfile.role !== 'owner' || callerProfile.status !== 'active') {
      return json({ error: 'Only the Owner can add employees.' }, 403)
    }

    const { name, email, phone, password, role } = await req.json()

    if (!name || !email || !password || !role) {
      return json({ error: 'Name, email, password, and role are all required.' }, 400)
    }
    if (password.length < 6) {
      return json({ error: 'Password must be at least 6 characters.' }, 400)
    }
    if (!EMPLOYEE_ROLES.includes(role)) {
      return json({ error: 'Invalid role.' }, 400)
    }

    // Create the login — email_confirm: true means they can sign in
    // immediately with the password the Owner just set, no
    // confirmation email step (the Owner already verified them).
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, phone },
    })

    if (createError) {
      return json({ error: createError.message }, 400)
    }

    // The handle_new_user() trigger already created a profile row
    // defaulted to role='customer' — overwrite it with the role the
    // Owner actually assigned.
    const { error: profileError } = await admin
      .from('profiles')
      .update({ name, phone, role, status: 'active' })
      .eq('id', created.user.id)

    if (profileError) {
      // Roll back the auth user so we don't leave an orphaned,
      // wrongly-roled account behind.
      await admin.auth.admin.deleteUser(created.user.id)
      return json({ error: profileError.message }, 400)
    }

    return json({ success: true, id: created.user.id })
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Unexpected error.' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
