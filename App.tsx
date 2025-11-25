import React, { useState } from 'react';
import { AppTab } from './types';
import { TABS } from './constants';
import TabButton from './components/TabButton';
import EmojiStudio from './components/EmojiStudio';
import ImageGenie from './components/ImageGenie';
import VideoWizard from './components/VideoWizard';
import ProThinker from './components/ProThinker';
import QuickChat from './components/QuickChat';
import ImageInspector from './components/ImageInspector';
import MyCreations from './components/MyCreations';
import { SparklesIcon } from './components/Icons';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  type: 'star' | 'flower';
}


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.EmojiStudio);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.EmojiStudio:
        return <EmojiStudio />;
      case AppTab.ImageGenie:
        return <ImageGenie />;
      case AppTab.VideoWizard:
        return <VideoWizard />;
      case AppTab.ProThinker:
        return <ProThinker />;
      case AppTab.QuickChat:
        return <QuickChat />;
      case AppTab.ImageInspector:
        return <ImageInspector />;
      case AppTab.MyCreations:
        return <MyCreations />;
      default:
        return <EmojiStudio />;
    }
  };

  const handleBackgroundClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;

    const newSparkle: Sparkle = {
      id: Date.now() + Math.random(),
      x: e.clientX,
      y: e.clientY,
      type: Math.random() > 0.5 ? 'star' : 'flower',
    };
    setSparkles(prev => [...prev, newSparkle]);
  };

  const handleAnimationEnd = (id: number) => {
    setSparkles(prev => prev.filter(s => s.id !== id));
  };


  return (
    <div className="min-h-screen bg-pink-50 text-gray-800 font-sans relative overflow-hidden" onClick={handleBackgroundClick}>
        {/* Interactive Sparkles */}
        {sparkles.map(sparkle => (
            <span
              key={sparkle.id}
              className="sparkle-element"
              style={{ top: `${sparkle.y}px`, left: `${sparkle.x}px` }}
              onAnimationEnd={() => handleAnimationEnd(sparkle.id)}
            >
              {sparkle.type === 'star' ? '✨' : '🌸'}
            </span>
        ))}
        
        {/* Corner Emojis */}
        <div className="corner-emoji top-4 left-4">🌸</div>
        <div className="corner-emoji top-4 right-4" style={{animationDelay: '-5s'}}>✨</div>
        <div className="corner-emoji bottom-4 left-4" style={{animationDelay: '-10s'}}>💖</div>
        <div className="corner-emoji bottom-4 right-4" style={{animationDelay: '-15s'}}>🦄</div>

        {/* Decorative Blobs */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-50"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-50"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-50"></div>
        
      <div className="container mx-auto p-4 md:p-8 relative z-10">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-4">
             <SparklesIcon className="w-10 h-10 text-pink-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 text-transparent bg-clip-text">
              表情包元宇宙
            </h1>
          </div>
          <p className="text-gray-500 mt-2">您的个人AI驱动的数字魔法工作室。</p>
        </header>

        <nav className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8">
          {TABS.map((tab) => (
            <TabButton
              key={tab.id}
              label={tab.label}
              icon={tab.icon}
              isActive={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </nav>

        <main className="bg-white/60 backdrop-blur-lg rounded-3xl shadow-xl shadow-pink-900/5 p-4 md:p-8 border border-gray-200 min-h-[60vh]">
          {renderContent()}
        </main>
        
        <footer className="text-center mt-8 text-gray-400 text-sm">
            <p>由 Gemini 强力驱动。创造、革新、分享您的魔法。</p>
        </footer>
      </div>
    </div>
  );
};

export default App;