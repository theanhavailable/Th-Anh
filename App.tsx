
import React, { useState } from 'react';
import { FlexibleInput } from './components/FlexibleInput';
import { ResultTable } from './components/ResultTable';
import { analyzeInput } from './services/gemini';
import { AppState, InputData, AppMode } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    mode: 'comparison',
    input1: { type: 'text', content: '' },
    input2: { type: 'text', content: '' },
    results: [],
    isProcessing: false,
    error: null,
  });

  const handleModeChange = (mode: AppMode) => {
    setState(prev => ({ ...prev, mode, results: [], error: null }));
  };

  const handleInputChange = (key: 'input1' | 'input2', data: InputData) => {
    setState(prev => ({ ...prev, [key]: data, error: null }));
  };

  const handleCheck = async () => {
    const { mode, input1, input2 } = state;
    
    if (!input1.content) {
      setState(prev => ({ ...prev, error: 'Vui lòng nhập nội dung hoặc tải ảnh cho Ô 1.' }));
      return;
    }
    if (mode === 'comparison' && !input2.content) {
      setState(prev => ({ ...prev, error: 'Vui lòng nhập nội dung hoặc tải ảnh cho Ô 2 (Phụ đề).' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null, results: [] }));

    try {
      const results = await analyzeInput(mode, input1, input2);
      setState(prev => ({ ...prev, results, isProcessing: false }));
    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        error: err.message || 'Đã xảy ra lỗi không xác định.' 
      }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">
          English <span className="text-indigo-600">Sub & Grammar</span>
        </h1>
        <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
          Công cụ AI giúp bạn kiểm tra chính tả, ngữ pháp và so sánh kịch bản một cách nhanh chóng.
        </p>
      </header>

      {/* Mode Selector */}
      <div className="flex justify-center mb-10">
        <div className="bg-slate-200 p-1.5 rounded-2xl inline-flex shadow-inner">
          <button
            onClick={() => handleModeChange('comparison')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              state.mode === 'comparison' 
              ? 'bg-white text-indigo-600 shadow-md' 
              : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            So sánh Kịch bản vs Sub
          </button>
          <button
            onClick={() => handleModeChange('direct')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              state.mode === 'direct' 
              ? 'bg-white text-indigo-600 shadow-md' 
              : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Check Ngữ Pháp (Direct)
          </button>
        </div>
      </div>

      {/* Main UI */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 p-8 border border-slate-100 relative overflow-hidden">
        <div className={`grid gap-8 mb-10 ${state.mode === 'comparison' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'}`}>
          <FlexibleInput 
            label={state.mode === 'comparison' ? "Ô 1: Kịch bản chuẩn (Original)" : "Nhập văn bản hoặc Hình ảnh cần check"}
            data={state.input1}
            onChange={(d) => handleInputChange('input1', d)}
            placeholder="Dán kịch bản gốc tại đây hoặc dán hình ảnh (Ctrl+V)..."
          />
          
          {state.mode === 'comparison' && (
            <FlexibleInput 
              label="Ô 2: Phụ đề tự động (Adobe Sub)"
              data={state.input2}
              onChange={(d) => handleInputChange('input2', d)}
              placeholder="Dán phụ đề Adobe tại đây hoặc dán hình ảnh (Ctrl+V)..."
            />
          )}
        </div>

        {state.error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-800 rounded-r-xl flex items-center space-x-3">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-semibold">{state.error}</p>
          </div>
        )}

        <div className="flex justify-center mt-4">
          <button
            onClick={handleCheck}
            disabled={state.isProcessing}
            className={`group px-10 py-4 rounded-2xl font-black text-white shadow-xl shadow-indigo-200 transition-all flex items-center space-x-3 ${
              state.isProcessing
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-1 active:translate-y-0'
            }`}
          >
            {state.isProcessing ? (
              <>
                <svg className="animate-spin h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Đang phân tích dữ liệu...</span>
              </>
            ) : (
              <>
                <span>Bắt đầu kiểm tra</span>
                <svg className="h-5 w-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </button>
        </div>

        <ResultTable results={state.results} mode={state.mode} />
      </div>

      <footer className="mt-16 text-center text-slate-400 text-sm font-medium">
        <p>Phát triển cho quy trình sản xuất Video Subtitle chuyên nghiệp.</p>
        <p className="mt-1 italic">Hỗ trợ dán ảnh trực tiếp từ Clipboard (Ctrl+V) và nhập văn bản thủ công.</p>
      </footer>
    </div>
  );
};

export default App;
