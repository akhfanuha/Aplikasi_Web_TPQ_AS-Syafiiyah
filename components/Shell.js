'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAdmin } from '@/lib/peran'

const menu = [['/', 'Ringkasan'], ['/santri', 'Data santri'], ['/absensi', 'Absensi'], ['/rekap', 'Rekap absensi'], ['/hafalan', 'Setoran hafalan'], ['/spp', 'Pembayaran SPP']]

export default function Shell({ children }) {
  const [ok, setOk] = useState(false)
  const path = usePathname()
  const router = useRouter()
  const admin = useAdmin()
  const terlarang = admin === false && path === '/spp'
  useEffect(() => { if (terlarang) router.replace('/') }, [terlarang, router])
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => (data.session ? setOk(true) : router.replace('/login')))
  }, [router])
  if (!ok || admin === null || terlarang) return <p className="muted pad">Memuat…</p>
  return (
    <div className="shell">
      <aside>
        <h1>TPQ AS SYAFI'IYAH</h1>
        <nav>{menu.filter(([h]) => admin || h !== '/spp').map(([h, t]) => <Link key={h} href={h} className={path === h ? 'on' : ''}>{t}</Link>)}</nav>
        <button className="ghost" onClick={async () => { await supabase.auth.signOut(); router.replace('/login') }}>Keluar</button>
      </aside>
      <main>{children}</main>
    </div>
  )
}
