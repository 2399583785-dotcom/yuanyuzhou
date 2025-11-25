export enum AppTab {
  EmojiStudio = 'emoji-studio',
  ImageGenie = 'image-genie',
  VideoWizard = 'video-wizard',
  ProThinker = 'pro-thinker',
  QuickChat = 'quick-chat',
  ImageInspector = 'image-inspector',
  MyCreations = 'my-creations',
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
    groundingChunks?: any[];
}

export interface GroundingChunk {
    web?: {
        uri: string;
        title: string;
    }
}

export interface AppSettings {
  backgroundImage: string;
  backgroundColor: string;
  contentOpacity: number;
}

// Data structures for history
export interface HistoryEmoji {
  id: string;
  src: string;
  prompt: string;
  createdAt: string;
}

export interface HistoryImage {
  id:string;
  src: string;
  prompt: string;
  aspectRatio: AspectRatio;
  createdAt: string;
}

export interface HistoryChat {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}