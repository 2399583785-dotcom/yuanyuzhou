import React from 'react';
import { AppTab } from './types';
import { 
    FaceSmileIcon, 
    PhotoIcon, 
    VideoCameraIcon, 
    CpuChipIcon, 
    ChatBubbleLeftRightIcon, 
    MagnifyingGlassIcon,
    HeartIcon
} from './components/Icons';

export const TABS = [
  { id: AppTab.EmojiStudio, label: '表情包工作室', icon: React.createElement(FaceSmileIcon) },
  { id: AppTab.ImageGenie, label: '图像精灵', icon: React.createElement(PhotoIcon) },
  { id: AppTab.VideoWizard, label: '视频向导', icon: React.createElement(VideoCameraIcon) },
  { id: AppTab.ProThinker, label: '专业思考者', icon: React.createElement(CpuChipIcon) },
  { id: AppTab.QuickChat, label: '快速聊天', icon: React.createElement(ChatBubbleLeftRightIcon) },
  { id: AppTab.ImageInspector, label: '图像审查员', icon: React.createElement(MagnifyingGlassIcon) },
  { id: AppTab.MyCreations, label: '我的', icon: React.createElement(HeartIcon) },
];

export const MODEL_NAMES = {
    emojiCreator: 'gemini-2.5-flash-image',
    imageGenerator: 'imagen-4.0-generate-001',
    videoGenerator: 'veo-3.1-fast-generate-preview',
    proThinker: 'gemini-2.5-pro',
    chatDefault: 'gemini-2.5-flash',
    chatLite: 'gemini-2.5-flash-lite',
    imageAnalyzer: 'gemini-2.5-flash',
};