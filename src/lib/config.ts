export const API_URL = process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === 'production' && typeof window !== 'undefined' && window.location.hostname !== 'localhost'
        ? 'https://api.langos.top'
        : 'http://localhost:5001');
export const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';
export const UNITY_GAME_ID = process.env.NEXT_PUBLIC_UNITY_GAME_ID || '';
export const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-2489956198626091';
