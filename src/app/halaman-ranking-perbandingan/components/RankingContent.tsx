'use client';

import { useDSSData } from '@/lib/dss-store';
import React, { useState } from 'react';
import {
  calculateSAW,
  calculateWP,
  generateComparison,
} from '@/lib/dss-data';
import RankingTabs from './RankingTabs';
import RankingTableSAW from './RankingTableSAW';
import RankingTableWP from './RankingTableWP';
import RankingComparison from './RankingComparison';
import RankingConclusion from './RankingConclusion';
import RankingDetailAccordion from './RankingDetailAccordion';
import RankingComparisonChart from './RankingComparisonChart';

export default function RankingContent() {
  const { alternatives: mockAlternatives, criteria: mockCriteria, assessments: mockAssessments } = useDSSData();
  const [activeTab, setActiveTab] = useState<'overview' | 'saw' | 'wp' | 'detail'>('overview');

  // Backend integration point: Replace with Supabase calculation_results query
  // Recalculate dynamically when data changes
  const sawResults = calculateSAW(mockAlternatives, mockCriteria, mockAssessments);
  const wpResults = calculateWP(mockAlternatives, mockCriteria, mockAssessments);
  const comparison = generateComparison(sawResults, wpResults);

  const bestSAW = sawResults?.find((r) => r?.ranking === 1);
  const bestWP = wpResults?.find((r) => r?.ranking === 1);
  const isSameWinner = bestSAW?.alternativeId === bestWP?.alternativeId;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tabs */}
      <RankingTabs activeTab={activeTab} onChange={setActiveTab} />

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-slide-up">
          {/* Conclusion */}
          <RankingConclusion
            bestSAW={bestSAW}
            bestWP={bestWP}
            isSameWinner={isSameWinner}
          />

          {/* Comparison Chart */}
          <RankingComparisonChart
            sawResults={sawResults}
            wpResults={wpResults}
          />

          {/* Comparison Table */}
          <RankingComparison comparison={comparison} />
        </div>
      )}

      {/* SAW Tab */}
      {activeTab === 'saw' && (
        <div className="animate-slide-up">
          <RankingTableSAW results={sawResults} criteria={mockCriteria} />
        </div>
      )}

      {/* WP Tab */}
      {activeTab === 'wp' && (
        <div className="animate-slide-up">
          <RankingTableWP results={wpResults} criteria={mockCriteria} />
        </div>
      )}

      {/* Detail Tab */}
      {activeTab === 'detail' && (
        <div className="animate-slide-up">
          <RankingDetailAccordion
            alternatives={mockAlternatives}
            criteria={mockCriteria}
            assessments={mockAssessments}
            sawResults={sawResults}
            wpResults={wpResults}
          />
        </div>
      )}
    </div>
  );
}