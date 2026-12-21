'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import FilterKelas from '@/components/FilterKelas'
import { supabase } from '@/lib/supabase'
import { hariIni, semua, ambilKelas, ambilSantri, gagal } from '@/lib/util'

const opsi = [['H', 'Hadir'], ['I', 'Izin'], ['S', 'Sakit'], ['A', 'Alpa']]

export default function Absensi() {
  const [tgl, setTgl] = useState(hariIni())
  const [kelas, setKelas] = useState([])
  const [kls, setKls] = useState('')
  const [santri, setSantri] = useState([])
  const [st, setSt] = useState({})
  const [dimuat, setDimuat] = useState('') // tanggal asal data di layar
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    let batal = false
    setDimuat(''); setSt({}); setPesan('')
    Promise.all([ambilKelas(), ambilSantri(), semua(() => supabase.from('absensi').select('santri_id,status').eq('tanggal', tgl).order('id'))])
      .then(([k, s, a]) => {
        if (batal) return
        setKelas(k); setSantri(s)
        setSt(Object.fromEntries(a.map(x => [x.santri_id, x.status])))
        setDimuat(tgl)
      })
      .catch(e => !batal && setPesan('Gagal memuat: ' + e.message))
    return () => { batal = true }
  }, [tgl])

  const siap = dimuat === tgl && !sibuk
  const tampil = santri.filter(s => !kls || String(s.kelas_id) === kls)
  const isi = tampil.filter(s => st[s.id])

  function sisanyaHadir() {
    const baru = { ...st }
    tampil.forEach(s => { baru[s.id] ||= 'H' })
    setSt(baru); setPesan('')
  }
  async function simpan() {
    setSibuk(true)
    const rows = isi.map(s => ({ santri_id: s.id, tanggal: tgl, status: st[s.id] }))
    const { error } = await supabase.from('absensi').upsert(rows, { onConflict: 'santri_id,tanggal' })
    setSibuk(false)
    if (error) return gagal(error)
    setPesan(`Tersimpan: ${rows.length} dari ${tampil.length} santri.`)
  }

  return (
    <Shell>
      <h2>Absensi</h2>
      <div className="row">
        <input type="date" value={tgl} disabled={sibuk} onChange={e => e.target.value && setTgl(e.target.value)} />
        <FilterKelas kelas={kelas} value={kls} onChange={v => { setKls(v); setPesan('') }} />
        <button disabled={!siap} onClick={sisanyaHadir}>Sisanya hadir</button>
        <button disabled={!siap || !isi.length} onClick={simpan}>{sibuk ? 'Menyimpan…' : 'Simpan absensi'}</button>
        <span role="status">{pesan || (dimuat === tgl ? `${isi.length}/${tampil.length} terisi` : 'Memuat…')}</span>
      </div>
      <div className="scroll"><table className="absen"><thead><tr><th>Nama</th><th>Status</th></tr></thead><tbody>
        {tampil.map(s => (
          <tr key={s.id}><td>{s.nama}</td><td className="seg">
            {opsi.map(([k, t]) => <button key={k} disabled={!siap} aria-pressed={st[s.id] === k} className={st[s.id] === k ? 'on' : ''} onClick={() => { setSt({ ...st, [s.id]: k }); setPesan('') }}>{t}</button>)}
          </td></tr>
        ))}
      </tbody></table></div>
    </Shell>
  )
}
