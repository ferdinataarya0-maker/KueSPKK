'use client';

import React, { useState } from 'react';
import type { WPResult, Criteria } from '@/lib/dss-data';
import { formatNumber, normalizedWeight } from '@/lib/dss-data';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface Props {
  results: WPResult[];
  criteria: Criteria[];
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold badge-rank-1">🥇 1</span>
  );
  if (rank === 2) return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold badge-rank-2">🥈 2</span>
  );
  if (rank === 3) return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold badge-rank-3">🥉 3</span>
  );
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold"
      style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}
    >
      {rank}
    </span>
  );
}

type SortKey = 'ranking' | 'sValue' | 'nilaiWP';

export default function RankingTableWP({ results, criteria }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('ranking');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'ranking' ? 'asc' : 'desc');
    }
  };

  const sorted = [...results].sort((a, b) => {
    const aVal = a[sortKey] as number;
    const bVal = b[sortKey] as number;
    return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const totalS = results.reduce((sum, r) => sum + r.sValue, 0);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown size={12} className="opacity-40" />;
    return sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
  };

  const thStyle = { color: 'var(--muted-foreground)', fontSize: '12px', letterSpacing: '0.04em' } as const;

  return (
    <div className="card-warm overflow-hidden">
      <div className="p-5 pb-0">
        <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
          <h3 className="text-base font-bold" style={{ color: 'var(--foreground)' }}>
            Ranking Metode WP
          </h3>
          <span
            className="text-xs px-2.5 py-1 rounded-full font-semibold"
            style={{ backgroundColor: 'var(--peach-100)', color: 'var(--accent)' }}
          >
            Weighted Product
          </span>
        </div>
        <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>
          S<sub>i</sub> = Π x<sub>ij</sub><sup>±W<sub>j</sub></sup> dan V<sub>i</sub> = S<sub>i</sub> ÷ Σ S — Semakin besar nilai V, semakin baik peringkat
        </p>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ backgroundColor: 'var(--muted)' }}>
              <th
                className="px-4 py-3 text-left font-semibold cursor-pointer select-none whitespace-nowrap"
                style={thStyle}
                onClick={() => handleSort('ranking')}
              >
                <div className="flex items-center gap-1.5">PERINGKAT <SortIcon col="ranking" /></div>
              </th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap" style={thStyle}>KODE</th>
              <th className="px-4 py-3 text-left font-semibold whitespace-nowrap" style={thStyle}>NAMA VARIAN</th>
              {criteria.map((c) => (
                <th key={`th-wp-pow-${c.id}`} className="px-4 py-3 text-center font-semibold whitespace-nowrap" style={thStyle}>
                  <div>{c.kode}</div>
                  <div className="text-xs font-normal" style={{ fontSize: '10px' }}>x^pangkat</div>
                </th>
              ))}
              <th
                className="px-4 py-3 text-center font-semibold cursor-pointer select-none whitespace-nowrap"
                style={{ ...thStyle, backgroundColor: 'var(--peach-100)' }}
                onClick={() => handleSort('sValue')}
              >
                <div className="flex items-center justify-center gap-1">VEKTOR S <SortIcon col="sValue" /></div>
              </th>
              <th
                className="px-4 py-3 text-center font-semibold cursor-pointer select-none whitespace-nowrap"
                style={{ ...thStyle, backgroundColor: 'var(--brown-100)' }}
                onClick={() => handleSort('nilaiWP')}
              >
                <div className="flex items-center justify-center gap-1">NILAI V <SortIcon col="nilaiWP" /></div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => (
              <tr
                key={`wp-row-${row.alternativeId}`}
                className="table-row-hover"
                style={{
                  backgroundColor: idx % 2 === 0 ? 'var(--card)' : 'var(--brown-50)',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <td className="px-4 py-3"><RankBadge rank={row.ranking} /></td>
                <td className="px-4 py-3">
                  <span
                    className="font-mono text-xs font-bold px-2 py-1 rounded"
                    style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)' }}
                  >
                    {row.kode}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: 'var(--foreground)' }}>{row.nama}</td>
                {criteria.map((c) => (
                  <td
                    key={`td-wp-${row.alternativeId}-${c.id}`}
                    className="px-4 py-3 text-center font-tabular"
                    style={{ color: 'var(--muted-foreground)', fontSize: '13px' }}
                  >
                    {formatNumber(row.poweredValues[c.id] || 0, 6)}
                  </td>
                ))}
                <td
                  className="px-4 py-3 text-center font-tabular font-semibold"
                  style={{ color: 'var(--accent)', fontSize: '13px', backgroundColor: 'rgba(231,111,81,0.04)' }}
                >
                  {formatNumber(row.sValue, 6)}
                </td>
                <td
                  className="px-4 py-3 text-center font-tabular font-bold"
                  style={{
                    color: 'var(--primary)',
                    fontSize: '14px',
                    backgroundColor: row.ranking === 1 ? 'rgba(181,101,29,0.06)' : undefined,
                  }}
                >
                  {formatNumber(row.nilaiWP, 6)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ backgroundColor: 'var(--brown-100)', borderTop: '2px solid var(--border)' }}>
              <td colSpan={3} className="px-4 py-3 font-semibold text-sm" style={{ color: 'var(--foreground)' }}>
                Pangkat (±Wj)
              </td>
              {criteria.map((c) => (
                <td
                  key={`tf-wp-${c.id}`}
                  className="px-4 py-3 text-center font-tabular font-semibold text-sm"
                  style={{ color: 'var(--primary)' }}
                >
                  {(c.jenis === 'COST' ? -1 : 1) * Number(normalizedWeight(c, criteria).toFixed(4))}
                </td>
              ))}
              <td colSpan={2} className="px-4 py-3 text-center text-xs" style={{ color: 'var(--muted-foreground)' }}>
                Σ S = {formatNumber(totalS, 6)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Formula note */}
      <div className="p-4 mx-5 mb-5 mt-3 rounded-xl text-xs" style={{ backgroundColor: 'var(--muted)' }}>
        <p className="font-semibold mb-1" style={{ color: 'var(--foreground)' }}>Formula WP:</p>
        <p style={{ color: 'var(--muted-foreground)' }}>
          • <strong>Pangkat:</strong> +W<sub>j</sub> (Benefit), −W<sub>j</sub> (Cost) &nbsp;|&nbsp;
          • <strong>S:</strong> Π(x<sub>ij</sub><sup>pangkat</sup>) &nbsp;|&nbsp;
          • <strong>V:</strong> S<sub>i</sub> ÷ Σ S
        </p>
      </div>
    </div>
  );
}
