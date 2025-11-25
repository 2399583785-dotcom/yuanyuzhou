import React, { useState, useEffect, useCallback } from 'react';
import { generateVideo } from '../services/geminiService';
import ImageUploader from './ImageUploader';
import Spinner from './Spinner';
import { VideoCameraIcon } from './Icons';

// Augment the window object
declare global {
  // FIX: Define the AIStudio interface to resolve the type conflict.
  // The error indicates that window.aistudio is expected to be of type 'AIStudio'.
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const loadingMessages = [
    "正在预热视频引擎...",
    "正在渲染初始帧...",
    "正在应用魔法效果...",
    "正在合成场景...",
    "正在添加音景（开个玩笑！）...",
    "快好了，正在润色像素...",
];

const VideoWizard: React.FC = () => {
    const [apiKeySelected, setApiKeySelected] = useState<boolean | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">('16:9');
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);

    const checkApiKey = useCallback(async () => {
        if (window.aistudio) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setApiKeySelected(hasKey);
        } else {
            // If aistudio is not available, assume we can proceed for local dev
            setApiKeySelected(true); 
        }
    }, []);

    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);

    useEffect(() => {
        // FIX: Use 'number' for setInterval return type in a browser environment, not 'NodeJS.Timeout'.
        let interval: number;
        if (isLoading) {
            interval = window.setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    return loadingMessages[(currentIndex + 1) % loadingMessages.length];
                });
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isLoading]);


    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Assume selection is successful and proceed.
            setApiKeySelected(true);
        } else {
            alert("在此环境中无法选择API密钥。");
        }
    };
    
    const handleFileSelect = (file: File) => {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setError('');
        setGeneratedVideo(null);
    };

    const handleSubmit = async () => {
        if (!imageFile || !prompt) {
            setError('请上传图片并输入提示。');
            return;
        }

        setIsLoading(true);
        setError('');
        setGeneratedVideo(null);
        setLoadingMessage(loadingMessages[0]);

        try {
            const result = await generateVideo(imageFile, prompt, aspectRatio);
            setGeneratedVideo(result);
        } catch (e: any) {
            let errorMessage = '视频生成失败，请重试。';
            if (e.message && e.message.includes("Requested entity was not found")) {
                errorMessage = "未找到或API密钥无效。请选择一个有效的API密钥。";
                setApiKeySelected(false); // Reset key selection state
            }
            setError(errorMessage);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (apiKeySelected === null) {
        return <div className="text-center"><Spinner /></div>;
    }

    if (!apiKeySelected) {
        return (
            <div className="text-center animate-fade-in p-8">
                <h2 className="text-2xl font-bold mb-4 text-pink-500">视频生成需要API密钥</h2>
                <p className="text-gray-500 mb-6">Veo视频模型要求您选择一个API密钥。这有助于管理此强大功能的资源分配。</p>
                <button
                    onClick={handleSelectKey}
                    className="bg-pink-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-pink-600 transition-colors shadow-lg shadow-pink-500/20"
                >
                    选择API密钥
                </button>
                <p className="text-xs text-gray-400 mt-4">
                    有关计费的更多信息，请访问{' '}
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:underline">
                        官方文档
                    </a>。
                </p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">视频向导</h2>
            <p className="text-center text-gray-500 mb-6">上传一张起始图片，描述一个场景，即可创建一个短视频。</p>
            
            <div className="grid md:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                    {!imagePreview ? (
                        <ImageUploader 
                            onFileSelect={handleFileSelect}
                            title="上传起始图片"
                            subtitle="这张图片将作为您视频的第一帧"
                        />
                    ) : (
                        <div className="text-center">
                            <img src={imagePreview} alt="预览" className="max-w-full max-h-64 mx-auto rounded-lg shadow-lg" />
                            <button onClick={() => {setImagePreview(null); setImageFile(null)}} className="mt-4 text-sm text-pink-500 hover:text-pink-600 font-semibold">
                                选择另一张图片
                            </button>
                        </div>
                    )}

                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="例如：镜头慢慢拉远，展现一座未来主义城市"
                        className="w-full h-24 bg-white/80 border border-gray-300 rounded-lg px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />

                    <div className="flex gap-4 items-center">
                        <label className="text-gray-600 font-medium">宽高比:</label>
                        <button onClick={() => setAspectRatio("16:9")} className={`px-4 py-2 rounded-lg text-sm transition-colors ${aspectRatio === "16:9" ? 'bg-pink-500 text-white font-semibold' : 'bg-white hover:bg-pink-100'}`}>16:9 (横向)</button>
                        <button onClick={() => setAspectRatio("9:16")} className={`px-4 py-2 rounded-lg text-sm transition-colors ${aspectRatio === "9:16" ? 'bg-pink-500 text-white font-semibold' : 'bg-white hover:bg-pink-100'}`}>9:16 (纵向)</button>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={isLoading || !imageFile || !prompt}
                        className="w-full flex justify-center items-center gap-2 bg-pink-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/20 hover:shadow-xl hover:shadow-pink-500/30"
                    >
                        {isLoading ? '创建视频中...' : <><VideoCameraIcon className="w-5 h-5"/> 生成视频</>}
                    </button>
                </div>
                
                <div className="bg-pink-50/50 p-4 rounded-2xl min-h-[400px] flex items-center justify-center border border-gray-200">
                    {isLoading && (
                        <div className="text-center">
                            <Spinner />
                            <p className="mt-4 text-pink-500 font-semibold">{loadingMessage}</p>
                            <p className="text-sm text-gray-400 mt-2">视频生成可能需要几分钟时间。</p>
                        </div>
                    )}
                    {error && <p className="text-red-500">{error}</p>}
                    {!isLoading && !error && !generatedVideo && <p className="text-gray-400">您生成的视频将显示在此处。</p>}
                    
                    {generatedVideo && (
                        <video src={generatedVideo} controls autoPlay loop className="rounded-lg w-full" />
                    )}
                </div>
            </div>
        </div>
    );
};

export default VideoWizard;