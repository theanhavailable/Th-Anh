
import React from 'react';
import { ComparisonResult, AppMode } from '../types';

interface ResultTableProps {
  results: ComparisonResult[];
  mode: AppMode;
}

export const ResultTable: React.FC<ResultTableProps> = ({ results, mode }) => {
  if (results.length === 0) return null;

  const isComparison = mode === 'comparison';

  return (
    <div className="mt-12 overflow-x-auto rounded-2xl border border-slate-200 shadow-md bg-white">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
              {isComparison ? 'Kịch bản gốc' : 'Văn bản gốc'}
            </th>
            {isComparison && (
              <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Dòng trong Sub</th>
            )}
            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Lỗi phát hiện</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Cách sửa gợi ý</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Giải thích & Gợi ý</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {results.map((result, idx) => (
            <tr key={idx} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 text-sm text-slate-800 font-medium italic">"{result.originalLine}"</td>
              {isComparison && (
                <td className="px-6 py-4 text-sm text-slate-600">"{result.subLine || 'N/A'}"</td>
              )}
              <td className="px-6 py-4 text-sm">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100">
                  {result.errorFound}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-emerald-600 font-bold">{result.suggestedFix}</td>
              <td className="px-6 py-4 text-sm text-slate-600 max-w-xs leading-relaxed">
                {result.grammarExplanation}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
