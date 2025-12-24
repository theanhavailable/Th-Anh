
import React, { useRef, useState } from 'react';
import { InputData, InputType } from '../types';

interface FlexibleInputProps {
  label: string;
  data: InputData;
  onChange: (newData: InputData) => void;
  placeholder?: string;
}

export const FlexibleInput: React.FC<FlexibleInputProps> = ({ label, data, onChange, placeholder }) => {
  const [activeTab, setActiveTab] = useState<InputType>(data.type);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setActiveTab('image');
            onChange({ type: 'image', content: reader.result as string });
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange({ type: 'image', content: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col space-y-3 w-full">
      <div className="flex justify-between items-center">
        <label className="text-sm font-bold text-slate-700">{label}</label>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => { setActiveTab('text'); onChange({ ...data, type: 'text' }); }}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'text' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
          >
            Văn bản
          </button>
          <button 
            onClick={() => { setActiveTab('image'); onChange({ ...data, type: 'image' }); }}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'image' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
          >
            Hình ảnh
          </button>
        </div>
      </div>

      <div 
        onPaste={handlePaste}
        className="relative min-h-[160px] bg-white border-2 border-slate-200 rounded-xl overflow-hidden focus-within:border-indigo-500 transition-all shadow-sm"
      >
        {activeTab === 'text' ? (
          <textarea
            className="w-full h-full p-4 text-sm text-slate-700 focus:outline-none resize-none min-h-[160px]"
            placeholder={placeholder || "Dán văn bản vào đây..."}
            value={data.type === 'text' ? data.content : ''}
            onChange={(e) => onChange({ type: 'text', content: e.target.value })}
          />
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-full min-h-[160px] flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors"
          >
            {data.type === 'image' && data.content ? (
              <img src={data.content} alt="Preview" className="max-h-[150px] object-contain p-2" />
            ) : (
              <div className="text-center p-6">
                <div className="mx-auto h-12 w-12 text-slate-300 mb-2">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs text-slate-500">Tải ảnh lên hoặc <span className="text-indigo-600 font-bold">Ctrl+V</span> để dán ảnh</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
          </div>
        )}
        
        {data.content && (
          <button 
            onClick={() => onChange({ ...data, content: '' })}
            className="absolute top-2 right-2 p-1 bg-white/80 hover:bg-white text-red-500 rounded-full shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
