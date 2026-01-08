'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
})

export async function login(prevState: any, formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    const error = parsed.error.flatten().fieldErrors;
    return { error: error.email?.[0] || error.password?.[0] || 'Invalid form data.' }
  }

  const { email, password } = parsed.data
  const supabase = createClient()

  const { error: authError, data: { user } } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (authError || !user) {
    return { error: 'Could not authenticate user. Please check your credentials.' }
  }

  const { data: userProfile, error: profileError } = await supabase
    .from('users')
    .select('is_subscribed, subscription_end_date')
    .eq('id', user.id)
    .single()

  if (profileError || !userProfile) {
    // Sign out user if profile doesn't exist to prevent being stuck in a logged-in but no-profile state.
    await supabase.auth.signOut();
    return { error: 'Could not find user profile.' }
  }

  const isSubscribed = userProfile.is_subscribed &&
    (userProfile.subscription_end_date ? new Date(userProfile.subscription_end_date) > new Date() : true);


  if (!isSubscribed) {
    await supabase.auth.signOut();
    return { error: 'You do not have an active subscription. Please contact support.' }
  }
  
  redirect('/dashboard')
}

export async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    return redirect('/login');
}
