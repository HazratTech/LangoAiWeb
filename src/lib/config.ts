export const API_URL = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? 'https://api.langos.top' : 'http://localhost:5001');
export const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';
