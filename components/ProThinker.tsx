import React, { useState } from 'react';
import { askPro } from '../services/geminiService';
import Spinner from './Spinner';
import { CpuChipIcon } from './Icons';

const ProThinker: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [response, setResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async () => {
    if (!prompt) {
      setError('请输入一个复杂的问题。');
      return;
    }

    setIsLoading(true);
    setError('');
    setResponse('');

    try {
      const result = await askPro(prompt);
      setResponse(result);
    } catch (e) {
      setError('获取回应失败，请重试。');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">专业思考者模式</h2>
      <p className="text-center text-gray-500 mb-6">提出您最复杂的问题。由 Gemini 2.5 Pro 强力驱动，具有最大思考预算。</p>

      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="输入一个复杂的提示，例如：‘编写一个用于可视化实时股票市场数据的Web应用程序的Python代码’..."
          className="w-full h-32 bg-white/80 border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading || !prompt}
          className="w-full flex justify-center items-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30"
        >
          {isLoading ? '思考中...' : <><CpuChipIcon className="w-5 h-5"/> 提交给专家</>}
        </button>
      </div>
      
      <div className="mt-8 bg-pink-50/50 p-6 rounded-2xl min-h-[200px] border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 text-gray-600">回应</h3>
        {isLoading && <Spinner />}
        {error && <p className="text-red-500">{error}</p>}
        {response && (
          <div className="prose prose-pre:bg-slate-100 prose-pre:rounded-md max-w-none text-gray-700 whitespace-pre-wrap">
            {response}
          </div>
        )}
        {!isLoading && !error && !response && (
            <p className="text-gray-400">模型的回应将显示在此处。</p>
        )}
      </div>
    </div>
  );
};

export default ProThinker;