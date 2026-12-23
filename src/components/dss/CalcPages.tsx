'use client';

import React from 'react';
import { useDSSData } from '@/lib/dss-store';
import { calculateSAW, calculateWP, getAssessmentMatrix, formatNumber, normalizedWeight } from '@/lib/dss-data';
import { Card, CardHeader, DataTable, Td, Badge, Loading } from '@/components/ui/Parts';

function useCalc() {
  const d = useDSSData();
  const ok = d.ready && d.alternatives.length > 0 && d.criteria.length > 0;
  const saw = ok ? calculateSAW(d.alternatives, d.criteria, d.assessments) : [];
  const wp = ok ? calculateWP(d.alternatives, d.criteria, d.assessments) : [];
  const matrix = ok ? getAssessmentMatrix(d.alternatives, d.criteria, d.assessments) : {};
  return { ...d, ok, saw, wp, matrix };
}

const Empty = () => (
  <Card><p className="text-sm text-center py-6" style={{ color: 'var(--muted-foreground)' }}>Data varian/kriteria belum lengkap, perhitungan belum bisa dilakukan.</p></Card>
);

export function SawNormalisasi() {
  const c = useCalc();
  if (!c.ready) return <Loading />;
  if (!c.ok) return <Empty />;
  const stat = (critId: string, kind: 'max' | 'min') => {
    const vals = c.alternatives.map((a) => c.matrix[a.id][critId]);
    return kind === 'max' ? Math.max(...vals) : Math.min(...vals);
  };
  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader title="Langkah 1 — Nilai Maksimum / Minimum" desc="Benefit memakai nilai maksimum kolom, Cost memakai nilai minimum kolom" />
        <DataTable head={['Keterangan', ...c.criteria.map((x) => `${x.kode} ${x.nama}`)]}>
          <tr><Td className="font-medium">Jenis</Td>{c.criteria.map((x) => <Td key={x.id}><Badge tone={x.jenis === 'BENEFIT' ? 'success' : 'warning'}>{x.jenis === 'BENEFIT' ? 'Benefit' : 'Cost'}</Badge></Td>)}</tr>
          <tr><Td className="font-medium">Max</Td>{c.criteria.map((x) => <Td key={x.id}>{stat(x.id, 'max').toLocaleString('id-ID')}</Td>)}</tr>
          <tr><Td className="font-medium">Min</Td>{c.criteria.map((x) => <Td key={x.id}>{stat(x.id, 'min').toLocaleString('id-ID')}</Td>)}</tr>
          <tr><Td className="font-medium">Bobot (Wj)</Td>{c.criteria.map((x) => <Td key={x.id}>{formatNumber(normalizedWeight(x, c.criteria), 4)}</Td>)}</tr>
        </DataTable>
        <p className="text-xs mt-3" style={{ color: 'var(--muted-foreground)' }}>Rumus: Benefit r = x / max · Cost r = min / x · Wj = bobot ÷ total bobot</p>
        {c.criteria.some((x) => x.truncateDecimals !== undefined) && (
          <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
            Pemotongan desimal (TRUNC) aktif pada: {c.criteria.filter((x) => x.truncateDecimals !== undefined).map((x) => `${x.kode} ${x.nama} (${x.truncateDecimals} desimal)`).join(', ')} — sesuai perhitungan Excel penelitian. Dapat diubah di Data Kriteria.
          </p>
        )}
      </Card>
      <Card>
        <CardHeader title="Langkah 2 — Matriks Ternormalisasi (R)" />
        <DataTable head={['Varian', ...c.criteria.map((x) => `${x.kode} ${x.nama}`)]}>
          {c.saw.slice().sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true })).map((r) => (
            <tr key={r.alternativeId} className="table-row-hover">
              <Td className="font-medium whitespace-nowrap"><span className="font-semibold" style={{ color: 'var(--primary)' }}>{r.kode}</span> {r.nama}</Td>
              {c.criteria.map((x) => <Td key={x.id}>{formatNumber(r.normalizedValues[x.id])}</Td>)}
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}

export function SawPreferensi() {
  const c = useCalc();
  if (!c.ready) return <Loading />;
  if (!c.ok) return <Empty />;
  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader title="Nilai Preferensi SAW (V)" desc="V = Σ (Wj × rij), dengan Wj = bobot ÷ total bobot" />
        <DataTable head={['Rank', 'Varian', ...c.criteria.map((x) => `${x.kode} (W ${formatNumber(normalizedWeight(x, c.criteria), 4)})`), 'Nilai V']}>
          {c.saw.map((r) => (
            <tr key={r.alternativeId} className="table-row-hover">
              <Td><span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${r.ranking <= 3 ? `badge-rank-${r.ranking}` : ''}`} style={r.ranking > 3 ? { backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' } : undefined}>{r.ranking}</span></Td>
              <Td className="font-medium whitespace-nowrap">{r.nama}</Td>
              {c.criteria.map((x) => <Td key={x.id}>{formatNumber(r.weightedValues[x.id])}</Td>)}
              <Td className="font-bold" style={{ color: 'var(--primary)' }}>{formatNumber(r.nilaiSAW)}</Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}

export function WpVektorS() {
  const c = useCalc();
  if (!c.ready) return <Loading />;
  if (!c.ok) return <Empty />;
  const sorted = c.wp.slice().sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader title="Pangkat Bobot (Wj)" desc="Wj = bobot ÷ Σ bobot · pangkat bernilai positif untuk Benefit dan negatif untuk Cost" />
        <DataTable head={['Kriteria', 'Jenis', 'Bobot', 'Wj', 'Pangkat']}>
          {c.criteria.map((k) => {
            const w = normalizedWeight(k, c.criteria);
            return (
              <tr key={k.id} className="table-row-hover">
                <Td className="font-medium"><span className="font-semibold" style={{ color: 'var(--primary)' }}>{k.kode}</span> {k.nama}</Td>
                <Td><Badge>{k.jenis === 'BENEFIT' ? 'Benefit' : 'Cost'}</Badge></Td>
                <Td>{k.bobot}</Td>
                <Td>{formatNumber(w)}</Td>
                <Td className="font-semibold">{formatNumber(k.jenis === 'COST' ? -w : w)}</Td>
              </tr>
            );
          })}
        </DataTable>
      </Card>
      <Card>
        <CardHeader title="Vektor S" desc="Si = Π (xij ^ pangkat) · memakai nilai asli xij (tanpa normalisasi SAW)" />
        <DataTable head={['Varian', ...c.criteria.map((k) => `${k.kode}^pangkat`), 'Vektor S']}>
          {sorted.map((r) => (
            <tr key={r.alternativeId} className="table-row-hover">
              <Td className="font-medium whitespace-nowrap"><span className="font-semibold" style={{ color: 'var(--primary)' }}>{r.kode}</span> {r.nama}</Td>
              {c.criteria.map((k) => <Td key={k.id}>{formatNumber(r.poweredValues[k.id], 6)}</Td>)}
              <Td className="font-bold" style={{ color: 'var(--primary)' }}>{formatNumber(r.sValue, 6)}</Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}

export function WpNilaiV() {
  const c = useCalc();
  if (!c.ready) return <Loading />;
  if (!c.ok) return <Empty />;
  const top = c.wp[0]?.nilaiWP || 1;
  const totalS = c.wp.reduce((sum, r) => sum + r.sValue, 0);
  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader title="Nilai V & Ranking WP" desc={`Vi = Si ÷ Σ S · Σ S = ${formatNumber(totalS, 6)}`} />
        <DataTable head={['Rank', 'Varian', 'Vektor S', 'Nilai V', '']}>
          {c.wp.map((r) => (
            <tr key={r.alternativeId} className="table-row-hover">
              <Td><span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${r.ranking <= 3 ? `badge-rank-${r.ranking}` : ''}`} style={r.ranking > 3 ? { backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' } : undefined}>{r.ranking}</span></Td>
              <Td className="font-medium whitespace-nowrap">{r.nama}</Td>
              <Td>{formatNumber(r.sValue, 6)}</Td>
              <Td className="font-bold" style={{ color: 'var(--primary)' }}>{formatNumber(r.nilaiWP, 6)}</Td>
              <Td className="w-40">
                <div className="h-2 rounded-full" style={{ backgroundColor: 'var(--muted)' }}>
                  <div className="h-2 rounded-full" style={{ width: `${(r.nilaiWP / top) * 100}%`, backgroundColor: 'var(--primary)' }} />
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </div>
  );
}
