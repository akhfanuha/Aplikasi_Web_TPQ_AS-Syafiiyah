'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import FilterKelas from '@/components/FilterKelas'
import { supabase } from '@/lib/supabase'
import { hariIni, semua, ambilKelas, gagal } from '@/lib/util'

export default function Rekap() {
  const [bulan, setBulan] = useState(hariIni().slice(0, 7))
  const [kelas, setKelas] = useState([])
  const [kls, setKls] = useState('')
  const [list, setList] = useState(null)

  useEffect(() => {
    let batal = false
    setList(null)
    const [y, m] = bulan.split('-').map(Number)
    const akhir = `${bulan}-${new Date(y, m, 0).getDate()}`
    Promise.all([
      ambilKelas(),
      semua(() => supabase.from('absensi').select('status, santri(id,nama,kelas_id)').gte('tanggal', bulan + '-01').lte('tanggal', akhir).order('id')),
    ]).then(([k, a]) => {
      if (batal) return
      const per = {}
      a.forEach(({ status, santri }) => {
        per[santri.id] ||= { ...santri, H: 0, I: 0, S: 0, A: 0 }
        per[santri.id][status]++
      })
      setKelas(k); setList(Object.values(per).sort((x, y) => x.nama.localeCompare(y.nama)))
    }).catch(e => !batal && gagal(e))
    return () => { batal = true }
  }, [bulan])

  const tampil = (list || []).filter(s => !kls || String(s.kelas_id) === kls)
  return (
    <Shell>
      <h2>Rekap absensi</h2>
      <div className="row">
        <input type="month" value={bulan} onChange={e => e.target.value && setBulan(e.target.value)} />
        <FilterKelas kelas={kelas} value={kls} onChange={setKls} />
      </div>
      <div className="scroll"><table><thead><tr><th>Nama</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alpa</th><th>Kehadiran</th></tr></thead><tbody>
        {tampil.map(s => <tr key={s.id}><td>{s.nama}</td><td>{s.H}</td><td>{s.I}</td><td>{s.S}</td><td>{s.A}</td><td>{Math.round(100 * s.H / (s.H + s.I + s.S + s.A))}%</td></tr>)}
        {!tampil.length && <tr><td colSpan="6" className="muted">{list ? 'Belum ada absensi.' : 'Memuat…'}</td></tr>}
      </tbody></table></div>
    </Shell>
  )
}
