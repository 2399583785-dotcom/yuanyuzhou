import React, { useState } from 'react';
import { generateEmoji } from '../services/geminiService';
import * as historyService from '../services/historyService';
import ImageUploader from './ImageUploader';
import Spinner from './Spinner';
import { SparklesIcon, ArrowDownTrayIcon } from './Icons';

type Similarity = 'low' | 'medium' | 'high';

const similarityOptions: { id: Similarity, label: string }[] = [
    { id: 'low', label: '低' },
    { id: 'medium', label: '中' },
    { id: 'high', label: '高' },
];

const EmojiStudio: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [similarity, setSimilarity] = useState<Similarity>('medium');
  const [generatedEmojis, setGeneratedEmojis] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
    setGeneratedEmojis([]);
  };

  const handleSubmit = async () => {
    if (!imageFile || !prompt) {
      setError('请上传图片并输入提示。');
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedEmojis([]);

    try {
      const imageData = {
        inlineData: {
          data: await fileToBase64(imageFile),
          mimeType: imageFile.type,
        },
      };
      const results = await generateEmoji(imageData, prompt, similarity);
      setGeneratedEmojis(results);

      // Save to history
      results.forEach(src => {
        historyService.saveEmoji({
            id: `emoji-${Date.now()}-${Math.random()}`,
            src,
            prompt,
            createdAt: new Date().toISOString(),
        });
      });

    } catch (e) {
      setError('表情包生成失败，请重试。');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">表情包工作室</h2>
      <p className="text-center text-gray-500 mb-6">上传一张照片，描述你的表情包，然后见证魔法！</p>
      
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          {!imagePreview ? (
             <ImageUploader 
                onFileSelect={handleFileSelect}
                title="上传你的照片"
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
            placeholder="例如：赛博朋克风格，加上眼泪和彩虹"
            className="w-full bg-white/80 border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
          />

          <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">相似度</label>
              <div className="grid grid-cols-3 gap-2">
                  {similarityOptions.map(option => (
                      <button
                          key={option.id}
                          onClick={() => setSimilarity(option.id)}
                          className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                              similarity === option.id ? 'bg-pink-500 text-white font-semibold' : 'bg-white hover:bg-pink-100'
                          }`}
                      >
                          {option.label}
                      </button>
                  ))}
              </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !imageFile || !prompt}
            className="w-full flex justify-center items-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30"
          >
            {isLoading ? '生成中...' : <> <SparklesIcon className="w-5 h-5"/> 创建表情包</>}
          </button>
        </div>
        
        <div className="bg-pink-50/50 p-6 rounded-2xl min-h-[300px] flex items-center justify-center border border-gray-200">
          {isLoading && <Spinner />}
          {error && <p className="text-red-500">{error}</p>}
          {!isLoading && !error && generatedEmojis.length === 0 && <p className="text-gray-400">您生成的表情包将显示在此处。</p>}
          
          {generatedEmojis.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {generatedEmojis.map((emojiSrc, index) => (
                <div key={index} className="relative group">
                    <img src={emojiSrc} alt={`生成的表情包 ${index + 1}`} className="rounded-lg shadow-md w-full h-auto object-cover" />
                    <a
                      href={emojiSrc}
                      download={`emoji-${index + 1}.png`}
                      className="absolute bottom-2 right-2 bg-white/70 p-2 rounded-full text-pink-500 hover:bg-white hover:text-pink-600 transition-all opacity-0 group-hover:opacity-100"
                      aria-label="下载表情包"
                    >
                      <ArrowDownTrayIcon className="w-5 h-5" />
                    </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmojiStudio;