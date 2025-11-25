import React, { useRef, useState, useCallback } from 'react';
import { ArrowUpTrayIcon } from './Icons';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  title: string;
  subtitle: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, title, subtitle }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFile(e.dataTransfer.files);
  }, [handleFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files);
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors duration-300 ${
        dragActive ? 'border-pink-400 bg-pink-100/50' : 'border-gray-300 hover:border-pink-400 hover:bg-pink-50/50'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleChange}
      />
      <div className="flex flex-col items-center text-gray-500">
        <ArrowUpTrayIcon className="w-12 h-12 mb-4 text-gray-400" />
        <p className="text-lg font-semibold text-gray-700">{title}</p>
        <p className="text-sm">{subtitle}</p>
      </div>
    </div>
  );
};

export default ImageUploader;