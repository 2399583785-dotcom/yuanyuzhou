import React, { useState } from 'react';
import { analyzeImage } from '../services/geminiService';
import ImageUploader from './ImageUploader';
import Spinner from './Spinner';
import { MagnifyingGlassIcon } from './Icons';

const ImageInspector: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
    setAnalysis('');
  };

  const handleSubmit = async () => {
    if (!imageFile) {
      setError('请上传一张图片进行分析。');
      return;
    }

    setIsLoading(true);
    setError('');
    setAnalysis('');

    try {
      const result = await analyzeImage(imageFile, prompt);
      setAnalysis(result);
    } catch (e) {
      setError('图片分析失败，请重试。');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">图像审查员</h2>
      <p className="text-center text-gray-500 mb-6">上传一张图片并提出相关问题，或获取详细描述。</p>
      
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          {!imagePreview ? (
             <ImageUploader 
                onFileSelect={handleFileSelect}
                title="上传图片以供分析"
                subtitle="拖拽或点击选择"
             />
          ) : (
            <div className="text-center">
                <img src={imagePreview} alt="预览" className="max-w-full max-h-64 mx-auto rounded-lg shadow-lg" />
                 <button onClick={() => {setImagePreview(null); setImageFile(null)}} className="mt-4 text-sm text-pink-500 hover:text-pink-600 font-semibold">
                    选择另一张图片
                 </button>
            </div>
          )}

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="可选：提个问题（例如：车是什么颜色的？）"
            className="w-full bg-white/80 border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !imageFile}
            className="w-full flex justify-center items-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30"
          >
            {isLoading ? '分析中...' : <><MagnifyingGlassIcon className="w-5 h-5"/> 分析图片</>}
          </button>
        </div>
        
        <div className="bg-pink-50/50 p-6 rounded-2xl min-h-[300px] border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-600">分析结果</h3>
          {isLoading && <Spinner />}
          {error && <p className="text-red-500">{error}</p>}
          {analysis && (
              <p className="text-gray-700 whitespace-pre-wrap">{analysis}</p>
          )}
          {!isLoading && !error && !analysis && (
              <p className="text-gray-400">图片的分析结果将显示在此处。</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageInspector;