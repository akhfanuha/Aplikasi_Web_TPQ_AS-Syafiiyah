import { supabase } from '@/lib/supabase'

// Tanggal mengikuti jam perangkat (WIB), bukan UTC
export const hariIni = () => new Date().toLocaleDateString('en-CA')
export const rp = n => 'Rp ' + n.toLocaleString('id-ID')

// Supabase membatasi 1000 baris per permintaan, jadi ambil bertahap
export async function semua(buatQuery) {
  let hasil = []
  for (let i = 0; ; i += 1000) {
    const { data, error } = await buatQuery().range(i, i + 999)
    if (error) throw error
    hasil = hasil.concat(data)
    if (data.length < 1000) return hasil
  }
}

export const ambilKelas = () => semua(() => supabase.from('kelas').select('*').order('nama'))
export const ambilSantri = () => semua(() => supabase.from('santri').select('id,nama,kelas_id').eq('aktif', true).order('nama').order('id'))
export const gagal = async e => {
  const { data } = await supabase.auth.getSession()
  if (data.session) alert('Gagal: ' + (e.message || 'data tidak bisa dimuat'))
}