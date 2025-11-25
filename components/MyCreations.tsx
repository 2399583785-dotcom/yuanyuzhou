import React, { useState, useEffect } from 'react';
import * as historyService from '../services/historyService';
import { HistoryEmoji, HistoryImage, HistoryChat, ChatMessage } from '../types';
import { TrashIcon, HeartIcon } from './Icons';

// FIX: Moved the Section component outside of MyCreations to avoid re-declaration on render and fix type inference issues.
// Refactored to use React.FC for better type inference, especially for the `children` prop.
const Section: React.FC<{ title: string; onClear: () => void; children: React.ReactNode; count: number; }> = ({ title, onClear, children, count }) => (
    <div className="mb-12">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-pink-500">{title} ({count})</h3>
            {count > 0 && (
                <button onClick={onClear} className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-500 transition-colors">
                    <TrashIcon className="w-4 h-4" />
                    清空
                </button>
            )}
        </div>
        {children}
    </div>
);

const MyCreations: React.FC = () => {
    const [emojis, setEmojis] = useState<HistoryEmoji[]>([]);
    const [images, setImages] = useState<HistoryImage[]>([]);
    const [chats, setChats] = useState<HistoryChat[]>([]);
    const [selectedChat, setSelectedChat] = useState<HistoryChat | null>(null);

    const loadHistory = () => {
        setEmojis(historyService.getEmojis());
        setImages(historyService.getImages());
        setChats(historyService.getChats());
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const handleClearEmojis = () => {
        if (window.confirm('您确定要清空所有表情包记录吗？')) {
            historyService.clearEmojis();
            loadHistory();
        }
    };
    const handleClearImages = () => {
        if (window.confirm('您确定要清空所有图像记录吗？')) {
            historyService.clearImages();
            loadHistory();
        }
    };
    const handleClearChats = () => {
        if (window.confirm('您确定要清空所有聊天记录吗？')) {
            historyService.clearChats();
            loadHistory();
        }
    };
    
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };
    
    return (
        <div className="animate-fade-in max-h-[70vh] overflow-y-auto pr-4">
            <h2 className="text-2xl font-bold text-center mb-2 text-pink-500 flex items-center justify-center gap-2"><HeartIcon /> 我的创作</h2>
            <p className="text-center text-gray-500 mb-8">您所有的魔法创作和对话都保存在这里。</p>
            
            <Section title="我的表情包" onClear={handleClearEmojis} count={emojis.length}>
                {emojis.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {emojis.map(emoji => (
                            <div key={emoji.id} className="bg-white p-2 rounded-lg shadow-md hover:shadow-xl transition-shadow group">
                                <img src={emoji.src} alt={emoji.prompt} className="w-full h-auto object-cover rounded aspect-square" />
                                <p className="text-xs text-gray-500 mt-2 truncate group-hover:whitespace-normal" title={emoji.prompt}>{emoji.prompt}</p>
                            </div>
                        ))}
                    </div>
                ) : <p className="text-center text-gray-400 py-4">您还没有生成任何表情包。</p>}
            </Section>

            <Section title="我的图像" onClear={handleClearImages} count={images.length}>
                {images.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {images.map(image => (
                            <div key={image.id} className="bg-white p-2 rounded-lg shadow-md hover:shadow-xl transition-shadow group">
                                <img src={image.src} alt={image.prompt} className="w-full h-auto object-cover rounded" />
                                <p className="text-sm text-gray-600 font-semibold mt-2 truncate group-hover:whitespace-normal" title={image.prompt}>{image.prompt}</p>
                                <p className="text-xs text-gray-400">{formatDate(image.createdAt)}</p>
                            </div>
                        ))}
                    </div>
                ) : <p className="text-center text-gray-400 py-4">您还没有生成任何图像。</p>}
            </Section>

            <Section title="我的聊天记录" onClear={handleClearChats} count={chats.length}>
                {chats.length > 0 ? (
                    <div className="space-y-3">
                        {chats.map(chat => (
                            <div key={chat.id} onClick={() => setSelectedChat(chat)} className="bg-white p-4 rounded-lg shadow-md hover:shadow-xl hover:bg-pink-50 transition-all cursor-pointer">
                                <p className="font-semibold text-gray-700 truncate">{chat.title}</p>
                                <p className="text-xs text-gray-400">{formatDate(chat.createdAt)}</p>
                            </div>
                        ))}
                    </div>
                ) : <p className="text-center text-gray-400 py-4">您还没有任何聊天记录。</p>}
            </Section>

             {selectedChat && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedChat(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b">
                            <h3 className="text-lg font-bold text-pink-500">{selectedChat.title}</h3>
                            <p className="text-xs text-gray-400">{formatDate(selectedChat.createdAt)}</p>
                        </div>
                        <div className="p-4 overflow-y-auto">
                           {selectedChat.messages.map((msg, index) => (
                                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                                    <div className={`max-w-prose p-3 rounded-xl ${msg.role === 'user' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                        <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                         <div className="p-3 border-t text-right">
                             <button onClick={() => setSelectedChat(null)} className="bg-pink-100 text-pink-600 font-semibold px-4 py-2 rounded-lg hover:bg-pink-200 transition-colors">关闭</button>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyCreations;