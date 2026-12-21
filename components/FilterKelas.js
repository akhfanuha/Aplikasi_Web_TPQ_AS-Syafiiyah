export default function FilterKelas({ kelas, value, onChange }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} aria-label="Filter kelas">
      <option value="">Semua kelas</option>
      {kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
    </select>
  )
}
