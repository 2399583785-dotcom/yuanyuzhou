import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import * as historyService from '../services/historyService';
import { AspectRatio } from '../types';
import Spinner from './Spinner';
import { PhotoIcon } from './Icons';

const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const ImageGenie: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async () => {
    if (!prompt) {
      setError('请输入提示以生成图像。');
      return;
    }

    setIsLoading(true);
    setError('');
    setGeneratedImage(null);

    try {
      const result = await generateImage(prompt, aspectRatio);
      setGeneratedImage(result);

      // Save to history
      historyService.saveImage({
        id: `image-${Date.now()}`,
        src: result,
        prompt,
        aspectRatio,
        createdAt: new Date().toISOString(),
      });

    } catch (e) {
      setError('图像生成失败，请重试。');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const getAspectRatioClass = (ratio: AspectRatio) => {
      switch(ratio) {
          case '1:1': return 'aspect-square';
          case '16:9': return 'aspect-video';
          case '9:16': return 'aspect-[9/16]';
          case '4:3': return 'aspect-[4/3]';
          case '3:4': return 'aspect-[3/4]';
          default: return 'aspect-square';
      }
  }

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">图像精灵</h2>
      <p className="text-center text-gray-500 mb-6">描述您想创建的图像。您的愿望就是我的命令。</p>
      
      <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3 space-y-4">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：一只猫以最高速度驾驶的霓虹全息图"
                className="w-full h-32 bg-white/80 border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
              />

              <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">宽高比</label>
                  <div className="grid grid-cols-3 gap-2">
                      {aspectRatios.map(ratio => (
                          <button
                              key={ratio}
                              onClick={() => setAspectRatio(ratio)}
                              className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                                  aspectRatio === ratio ? 'bg-pink-500 text-white font-semibold' : 'bg-white hover:bg-pink-100'
                              }`}
                          >
                              {ratio}
                          </button>
                      ))}
                  </div>
              </div>
              
              <button
                onClick={handleSubmit}
                disabled={isLoading || !prompt}
                className="w-full flex justify-center items-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30"
              >
                {isLoading ? '施法中...' : <><PhotoIcon className="w-5 h-5"/> 生成</>}
              </button>
          </div>
          
          <div className="md:w-2/3 bg-pink-50/50 p-4 rounded-2xl flex items-center justify-center border border-gray-200 min-h-[400px]">
              {isLoading && <Spinner />}
              {error && <p className="text-red-500">{error}</p>}
              {!isLoading && !error && !generatedImage && <p className="text-gray-400">您生成的图像将显示在此处。</p>}
              
              {generatedImage && (
                  <img 
                    src={generatedImage} 
                    alt="生成的图像" 
                    className={`rounded-lg shadow-lg object-contain max-w-full max-h-[500px] ${getAspectRatioClass(aspectRatio)}`}
                  />
              )}
          </div>
      </div>
    </div>
  );
};

export default ImageGenie;