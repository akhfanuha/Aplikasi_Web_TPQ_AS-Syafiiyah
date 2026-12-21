'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { supabase } from '@/lib/supabase'
import { useAdmin } from '@/lib/peran'
import { semua, ambilKelas, gagal } from '@/lib/util'

const kosong = { nama: '', kelas_id: '', wali: '', telepon: '', alamat: '' }

export default function Santri() {
  const admin = useAdmin()
  const [list, setList] = useState([])
  const [kelas, setKelas] = useState([])
  const [f, setF] = useState(kosong)
  const [cari, setCari] = useState('')
  const load = async () => {
    try {
      setList(await semua(() => supabase.from('santri').select('*, kelas(nama)').order('nama').order('id')))
      setKelas(await ambilKelas())
    } catch (e) { gagal(e) }
  }
  useEffect(() => { load() }, [])
  async function simpan(e) {
    e.preventDefault()
    const row = { ...f, kelas_id: f.kelas_id || null }
    const q = f.id ? supabase.from('santri').update(row).eq('id', f.id) : supabase.from('santri').insert(row)
    const { error } = await q
    if (error) return alert(error.message)
    setF(kosong); load()
  }
  async function hapus(id) {
    if (!confirm('Hapus PERMANEN santri ini beserta absensi, hafalan, dan SPP-nya? Untuk santri lulus/pindah, pakai Nonaktifkan.')) return
    const { error } = await supabase.from('santri').delete().eq('id', id)
    if (error) return gagal(error)
    load()
  }
  async function ubahAktif(s) {
    const { error } = await supabase.from('santri').update({ aktif: !s.aktif }).eq('id', s.id)
    if (error) return gagal(error)
    load()
  }
  const tampil = list.filter(s => s.nama.toLowerCase().includes(cari.toLowerCase()))
  return (
    <Shell>
      <h2>Data santri</h2>
      {admin && <form className="row" onSubmit={simpan}>
        <input placeholder="Nama santri" value={f.nama} onChange={e => setF({ ...f, nama: e.target.value })} required />
        <select value={f.kelas_id || ''} onChange={e => setF({ ...f, kelas_id: e.target.value })}>
          <option value="">Pilih kelas</option>{kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <input placeholder="Nama wali" value={f.wali || ''} onChange={e => setF({ ...f, wali: e.target.value })} />
        <input placeholder="No. telepon" value={f.telepon || ''} onChange={e => setF({ ...f, telepon: e.target.value })} />
        <input placeholder="Alamat" value={f.alamat || ''} onChange={e => setF({ ...f, alamat: e.target.value })} />
        <button>{f.id ? 'Simpan perubahan' : 'Tambah santri'}</button>
        {f.id && <button type="button" className="small" onClick={() => setF(kosong)}>Batal</button>}
      </form>}
      <div className="row"><input placeholder="Cari nama…" value={cari} onChange={e => setCari(e.target.value)} /></div>
      <div className="scroll"><table>
        <thead><tr><th>Nama</th><th>Kelas</th><th>Wali</th><th>Telepon</th><th></th></tr></thead>
        <tbody>
          {tampil.map(s => (
            <tr key={s.id}><td>{s.nama}{!s.aktif && <span className="muted"> (nonaktif)</span>}</td><td>{s.kelas?.nama || '-'}</td><td>{s.wali}</td><td>{s.telepon}</td>
              <td>{admin && <><button className="small" onClick={() => setF({ id: s.id, nama: s.nama, kelas_id: s.kelas_id || '', wali: s.wali, telepon: s.telepon, alamat: s.alamat })}>Ubah</button>{' '}
                <button className="small" onClick={() => ubahAktif(s)}>{s.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>{' '}
                <button className="small bahaya" onClick={() => hapus(s.id)}>Hapus</button></>}</td></tr>
          ))}
          {!tampil.length && <tr><td colSpan="5" className="muted">Belum ada santri. {admin && 'Tambahkan lewat formulir di atas.'}</td></tr>}
        </tbody>
      </table></div>
    </Shell>
  )
}
