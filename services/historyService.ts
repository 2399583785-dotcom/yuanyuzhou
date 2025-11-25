import { HistoryEmoji, HistoryImage, HistoryChat } from '../types';

const EMOJI_KEY = 'emojiHistory';
const IMAGE_KEY = 'imageHistory';
const CHAT_KEY = 'chatHistory';

// --- Generic Helper Functions ---
const getHistory = <T>(key: string): T[] => {
    try {
        const items = localStorage.getItem(key);
        return items ? JSON.parse(items) : [];
    } catch (error) {
        console.error(`Error reading history from localStorage for key ${key}:`, error);
        return [];
    }
};

const saveHistory = <T>(key: string, items: T[]): void => {
    try {
        localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
        console.error(`Error saving history to localStorage for key ${key}:`, error);
    }
};

const addToHistory = <T>(key: string, item: T): void => {
    const items = getHistory<T>(key);
    // Add new items to the beginning of the array
    saveHistory(key, [item, ...items]);
};

const clearHistory = (key: string): void => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error clearing history from localStorage for key ${key}:`, error);
    }
}

// --- Emoji History ---
export const getEmojis = (): HistoryEmoji[] => getHistory<HistoryEmoji>(EMOJI_KEY);
export const saveEmoji = (emoji: HistoryEmoji): void => addToHistory<HistoryEmoji>(EMOJI_KEY, emoji);
export const clearEmojis = (): void => clearHistory(EMOJI_KEY);

// --- Image History ---
export const getImages = (): HistoryImage[] => getHistory<HistoryImage>(IMAGE_KEY);
export const saveImage = (image: HistoryImage): void => addToHistory<HistoryImage>(IMAGE_KEY, image);
export const clearImages = (): void => clearHistory(IMAGE_KEY);

// --- Chat History ---
export const getChats = (): HistoryChat[] => getHistory<HistoryChat>(CHAT_KEY);
export const saveChat = (chat: HistoryChat): void => addToHistory<HistoryChat>(CHAT_KEY, chat);
export const clearChats = (): void => clearHistory(CHAT_KEY);

// --- Clear All ---
export const clearAllHistory = (): void => {
    clearEmojis();
    clearImages();
    clearChats();
}