'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { supabase } from '@/lib/supabase'
import { useAdmin } from '@/lib/peran'
import { hariIni, gagal } from '@/lib/util'

export default function Home() {
  const [s, setS] = useState({})
  const admin = useAdmin()
  useEffect(() => {
    (async () => {
      const today = hariIni()
      const bulan = today.slice(0, 7)
      const c = (q) => q.then(r => { if (r.error) throw r.error; return r.count ?? 0 })
      const head = { count: 'exact', head: true }
      setS({
        santri: await c(supabase.from('santri').select('*', head).eq('aktif', true)),
        hadir: await c(supabase.from('absensi').select('*', head).eq('tanggal', today).eq('status', 'H')),
        hafalan: await c(supabase.from('hafalan').select('*', head).gte('tanggal', bulan + '-01')),
        tunggakan: await c(supabase.from('spp').select('*', head).lte('bulan', bulan).eq('lunas', false)),
      })
    })().catch(gagal)
  }, [])
  const items = [['Santri aktif', s.santri], ['Hadir hari ini', s.hadir], ['Setoran bulan ini', s.hafalan], ['Tagihan SPP belum lunas', s.tunggakan]]
  return (
    <Shell>
      <h2>Ringkasan</h2>
      <div className="stats">{items.filter((_, i) => admin || i !== 3).map(([t, v]) => <div className="stat" key={t}><b>{v ?? '…'}</b>{t}</div>)}</div>
    </Shell>
  )
}
