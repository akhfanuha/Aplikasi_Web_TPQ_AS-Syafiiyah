'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { supabase } from '@/lib/supabase'
import FilterKelas from '@/components/FilterKelas'
import { hariIni, ambilKelas, ambilSantri, gagal } from '@/lib/util'

export default function Hafalan() {
  const [santri, setSantri] = useState([])
  const [list, setList] = useState([])
  const [kelas, setKelas] = useState([])
  const [kls, setKls] = useState('')
  const [f, setF] = useState({ santri_id: '', jenis: 'Iqra', detail: '', nilai: '', tanggal: hariIni() })
  const load = async () => {
    try {
      setKelas(await ambilKelas())
      setSantri(await ambilSantri())
      let q = supabase.from('hafalan').select('*, santri!inner(nama,kelas_id)').order('tanggal', { ascending: false }).order('id', { ascending: false }).limit(50)
      if (kls) q = q.eq('santri.kelas_id', kls)
      const { data, error } = await q
      if (error) throw error
      setList(data)
    } catch (e) { gagal(e) }
  }
  useEffect(() => { load() }, [kls])
  const reset = () => setF({ ...f, id: undefined, santri_id: '', detail: '', nilai: '', catatan: null, tanggal: hariIni() })
  async function simpan(e) {
    e.preventDefault()
    const { id, ...isian } = f
    const row = { ...isian, nilai: f.nilai === '' ? null : +f.nilai }
    const { error } = await (id ? supabase.from('hafalan').update(row).eq('id', id) : supabase.from('hafalan').insert(row))
    if (error) return gagal(error)
    if (id) reset(); else setF({ ...f, detail: '', nilai: '' })
    load()
  }
  async function hapus(id) {
    if (!confirm('Hapus setoran ini?')) return
    const { error } = await supabase.from('hafalan').delete().eq('id', id)
    if (error) return gagal(error)
    if (f.id === id) reset()
    load()
  }
  const ubah = ({ id, santri_id, jenis, detail, nilai, tanggal, catatan }) => setF({ id, santri_id, jenis, detail, nilai: nilai ?? '', tanggal, catatan })
  const pilihan = santri.filter(s => !kls || String(s.kelas_id) === kls || String(s.id) === String(f.santri_id))
  return (
    <Shell>
      <h2>Setoran hafalan</h2>
      <form className="row" onSubmit={simpan}>
        <select value={f.santri_id} onChange={e => setF({ ...f, santri_id: e.target.value })} required>
          <option value="">Pilih santri</option>{f.id && !pilihan.some(s => String(s.id) === String(f.santri_id)) && <option value={f.santri_id}>Santri nonaktif</option>}{pilihan.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={f.jenis} onChange={e => setF({ ...f, jenis: e.target.value })}>
          {['Iqra', 'Juz Amma', 'Surat', 'Doa', 'Tajwid'].map(j => <option key={j}>{j}</option>)}
        </select>
        <input placeholder="Detail (mis. Iqra 2 hal. 10)" value={f.detail} onChange={e => setF({ ...f, detail: e.target.value })} required />
        <input type="number" min="0" max="100" placeholder="Nilai" value={f.nilai} onChange={e => setF({ ...f, nilai: e.target.value })} style={{ width: 90 }} />
        <input type="date" value={f.tanggal} onChange={e => setF({ ...f, tanggal: e.target.value })} />
        <button>{f.id ? 'Simpan perubahan' : 'Simpan setoran'}</button>
        {f.id && <button type="button" className="small" onClick={reset}>Batal</button>}
      </form>
      <div className="row"><FilterKelas kelas={kelas} value={kls} onChange={v => { setKls(v); reset() }} /></div>
      <div className="scroll"><table><thead><tr><th>Tanggal</th><th>Santri</th><th>Jenis</th><th>Detail</th><th>Nilai</th><th></th></tr></thead><tbody>
        {list.map(h => <tr key={h.id}><td>{h.tanggal}</td><td>{h.santri?.nama}</td><td>{h.jenis}</td><td>{h.detail}</td><td>{h.nilai ?? '-'}</td><td><button className="small" onClick={() => ubah(h)}>Ubah</button>{' '}<button className="small bahaya" onClick={() => hapus(h.id)}>Hapus</button></td></tr>)}
        {!list.length && <tr><td colSpan="6" className="muted">Belum ada setoran tercatat.</td></tr>}
      </tbody></table></div>
    </Shell>
  )
}
