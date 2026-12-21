'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { supabase } from '@/lib/supabase'
import { hariIni, rp, semua, ambilSantri, gagal } from '@/lib/util'

export default function Spp() {
  const [bulan, setBulan] = useState(hariIni().slice(0, 7))
  const [nominal, setNominal] = useState(50000)
  const [tunggak, setTunggak] = useState(false)
  const [list, setList] = useState([])
  const [versi, setVersi] = useState(0)
  const load = () => setVersi(v => v + 1)
  useEffect(() => {
    let batal = false
    setList([])
    semua(() => {
      const q = supabase.from('spp').select('*, santri(nama)').order('bulan').order('id')
      return tunggak ? q.eq('lunas', false).lte('bulan', hariIni().slice(0, 7)) : q.eq('bulan', bulan)
    }).then(d => !batal && setList(d)).catch(e => !batal && gagal(e))
    return () => { batal = true }
  }, [bulan, tunggak, versi])
  async function buat() {
    if (!(+nominal > 0)) return alert('Isi nominal SPP lebih dari 0.')
    try {
      const rows = (await ambilSantri()).map(s => ({ santri_id: s.id, bulan, jumlah: +nominal }))
      const { error } = await supabase.from('spp').upsert(rows, { onConflict: 'santri_id,bulan', ignoreDuplicates: true })
      if (error) throw error
      load()
    } catch (e) { gagal(e) }
  }
  async function tandai(x, lunas) {
    if (!lunas && !confirm(`Batalkan status lunas ${x.santri?.nama}?`)) return
    const { error } = await supabase.from('spp').update({ lunas, tgl_bayar: lunas ? hariIni() : null }).eq('id', x.id)
    if (error) return gagal(error)
    load()
  }
  const total = list.reduce((a, x) => a + (x.lunas === !tunggak ? x.jumlah : 0), 0)
  return (
    <Shell>
      <h2>Pembayaran SPP</h2>
      <div className="row">
        <label><input type="checkbox" checked={tunggak} onChange={e => setTunggak(e.target.checked)} /> Semua tunggakan</label>
        {!tunggak && <>
          <input type="month" value={bulan} onChange={e => e.target.value && setBulan(e.target.value)} />
          <input type="number" min="1" value={nominal} onChange={e => setNominal(e.target.value)} style={{ width: 120 }} aria-label="Nominal SPP" />
          <button onClick={buat}>Buat tagihan</button>
        </>}
        <span>{tunggak ? 'Total tunggakan' : 'Terkumpul'}: <b>{rp(total)}</b></span>
      </div>
      <div className="scroll"><table><thead><tr><th>Santri</th><th>Bulan</th><th>Jumlah</th><th>Status</th><th></th></tr></thead><tbody>
        {list.map(x => <tr key={x.id}><td>{x.santri?.nama}</td><td>{x.bulan}</td><td>{rp(x.jumlah)}</td><td>{x.lunas ? 'Lunas ' + x.tgl_bayar : 'Belum lunas'}</td>
          <td><button className="small" onClick={() => tandai(x, !x.lunas)}>{x.lunas ? 'Batal lunas' : 'Tandai lunas'}</button></td></tr>)}
        {!list.length && <tr><td colSpan="5" className="muted">{tunggak ? 'Tidak ada tunggakan.' : 'Belum ada tagihan untuk bulan ini.'}</td></tr>}
      </tbody></table></div>
    </Shell>
  )
}
