'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [lihat, setLihat] = useState(false)
  const router = useRouter()
  async function masuk(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setErr(error.message === 'Invalid login credentials' ? 'Email atau kata sandi salah.' : error.message)
    else router.replace('/')
  }
  return (
    <form className="login" onSubmit={masuk}>
      <img src="/logo.jpg" alt="Logo TPQ AS SYAFI'IYAH Banyuurip" width="160" height="160" style={{ alignSelf: 'center', objectFit: 'contain' }} />
      <h1>TPQ AS SYAFI'IYAH</h1>
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      <div style={{ position: 'relative' }}>
        <input type={lihat ? 'text' : 'password'} placeholder="Kata sandi" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" style={{ width: '100%', paddingRight: '3rem' }} />
        <button type="button" onClick={() => setLihat(!lihat)} aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          style={{ position: 'absolute', right: 4, top: 0, bottom: 0, margin: 'auto', height: 36, padding: '0 .5rem', background: 'transparent', color: '#5f7a74', boxShadow: 'none', transform: 'none' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'block' }} aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {lihat && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
      {err && <span className="err">{err}</span>}
      <button>Masuk</button>
    </form>
  )
}