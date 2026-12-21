import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// null = sedang dicek, true = admin, false = ustadz
export function useAdmin() {
  const [admin, setAdmin] = useState(null)
  useEffect(() => { supabase.rpc('is_admin').then(({ data }) => setAdmin(data === true)) }, [])
  return admin
}
