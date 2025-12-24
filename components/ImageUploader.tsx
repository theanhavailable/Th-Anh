
import React, { useRef } from 'react';

interface ImageUploaderProps {
  label: string;
  image: string | null;
  onImageUpload: (base64: string) => void;
  id: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, image, onImageUpload, id }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col space-y-2 w-full">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`relative h-48 border-2 border-dashed rounded-xl flex items-center justify-center cursor-pointer transition-all overflow-hidden ${
          image ? 'border-indigo-500 bg-white' : 'border-slate-300 bg-slate-50 hover:border-indigo-400'
        }`}
      >
        {image ? (
          <img src={image} alt="Preview" className="w-full h-full object-contain" />
        ) : (
          <div className="text-center p-4">
            <svg className="mx-auto h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2 text-xs text-slate-500">Nhấn để tải lên hoặc kéo thả</p>
          </div>
        )}
      </div>
      <input 
        id={id}
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      {image && (
        <button 
          onClick={() => onImageUpload('')}
          className="text-xs text-red-500 hover:text-red-700 font-medium self-end"
        >
          Xóa ảnh
        </button>
      )}
    </div>
  );
};
