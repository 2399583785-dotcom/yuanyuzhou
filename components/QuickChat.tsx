import React, { useState, useRef, useEffect } from 'react';
import { sendMessage } from '../services/geminiService';
import * as historyService from '../services/historyService';
import { MODEL_NAMES } from '../constants';
import { ChatMessage, GroundingChunk } from '../types';
import Spinner from './Spinner';
import { PaperAirplaneIcon } from './Icons';

const QuickChat: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [useLowLatency, setUseLowLatency] = useState<boolean>(false);
    const [useGrounding, setUseGrounding] = useState<boolean>(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesRef = useRef(messages);
    messagesRef.current = messages;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    useEffect(() => {
        // When toggling grounding, we should start a new conversation.
        setMessages([]);
    }, [useGrounding]);

    // Save chat history on unmount
    useEffect(() => {
        return () => {
            const currentMessages = messagesRef.current;
            if (currentMessages.length > 1 && currentMessages.find(m => m.role === 'user')) {
                const firstUserMessage = currentMessages.find(m => m.role === 'user')!.parts[0].text;
                historyService.saveChat({
                    id: `chat-${Date.now()}`,
                    title: firstUserMessage.substring(0, 40) + (firstUserMessage.length > 40 ? '...' : ''),
                    messages: currentMessages,
                    createdAt: new Date().toISOString(),
                });
            }
        };
    }, []); // Empty array ensures this runs only on unmount


    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const model = useLowLatency && !useGrounding ? MODEL_NAMES.chatLite : MODEL_NAMES.chatDefault;
            const response = await sendMessage(input, model, useGrounding);
            
            const modelMessage: ChatMessage = {
                role: 'model',
                parts: [{ text: response.text }],
                groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks
            };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "抱歉，我遇到了一个错误。请重试。" }] };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !isLoading) {
            handleSend();
        }
    };
    
    return (
        <div className="animate-fade-in flex flex-col h-[70vh]">
            <h2 className="text-2xl font-bold text-center mb-2 text-pink-500">快速聊天</h2>
            <p className="text-center text-gray-500 mb-4">您的友好AI助手。问我任何问题！</p>

            <div className="flex justify-center gap-4 mb-4">
                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="lowLatency"
                        checked={useLowLatency} 
                        onChange={(e) => setUseLowLatency(e.target.checked)}
                        disabled={useGrounding}
                        className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500"
                    />
                    <label htmlFor="lowLatency" className="ml-2 text-sm font-medium text-gray-700">低延迟模式</label>
                </div>
                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="grounding"
                        checked={useGrounding} 
                        onChange={(e) => {
                            setUseGrounding(e.target.checked);
                            if(e.target.checked) setUseLowLatency(false);
                        }}
                        className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500"
                    />
                    <label htmlFor="grounding" className="ml-2 text-sm font-medium text-gray-700">搜索增强（用于最新信息）</label>
                </div>
            </div>

            <div className="flex-grow bg-white p-4 rounded-t-lg overflow-y-auto border border-b-0 border-gray-200">
                {messages.length === 0 && (
                    <div className="flex justify-center items-center h-full">
                        <p className="text-gray-400">对话将显示在此处。</p>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`max-w-prose p-3 rounded-xl ${msg.role === 'user' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                            <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                            {msg.role === 'model' && msg.groundingChunks && (
                                <div className="mt-2 pt-2 border-t border-gray-200">
                                    <h4 className="text-xs font-semibold text-gray-500 mb-1">来源：</h4>
                                    <ul className="list-disc list-inside text-xs">
                                        {msg.groundingChunks.map((chunk: GroundingChunk, i: number) => chunk.web && (
                                            <li key={i}>
                                                <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:underline">
                                                    {chunk.web.title || chunk.web.uri}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex justify-start mb-4">
                        <div className="bg-gray-100 p-3 rounded-xl">
                            <Spinner size="sm" />
                        </div>
                    </div>
                 )}
                <div ref={messagesEndRef} />
            </div>

            <div className="flex items-center bg-gray-100 p-2 rounded-b-lg border border-t-0 border-gray-200">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入您的消息..."
                    className="flex-grow bg-white border-none rounded-l-lg px-4 py-2 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading}
                    className="bg-pink-500 text-white font-bold py-2 px-4 rounded-r-lg hover:bg-pink-600 disabled:bg-gray-300 transition-colors"
                >
                    <PaperAirplaneIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
    );
};

export default QuickChat;