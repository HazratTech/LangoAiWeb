'use client';

import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { motion } from 'framer-motion';
import { User, Sparkles } from 'lucide-react';
import TTSButton from '../common/TTSButton';

interface MessageBubbleProps {
    role: 'user' | 'system' | 'assistant';
    content: string;
    language?: string; // Add Language Prop
}

export default function MessageBubble({ role, content, language = 'English' }: MessageBubbleProps) {
    const isUser = role === 'user';

    // Extract target language (e.g. "English -> Japanese" => "Japanese" or just "Japanese")
    const targetLang = language.includes('→') ? language.split('→')[1].trim() : language;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex items-end gap-3 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${isUser
                ? 'bg-indigo-600 text-indigo-100 ring-2 ring-indigo-500/50'
                : 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 ring-2 ring-cyan-500/10 dark:ring-cyan-500/20 shadow-cyan-900/5 dark:shadow-cyan-900/20'
                }`}>
                {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            <div
                className={`max-w-[85%] md:max-w-[75%] p-4 md:p-5 rounded-[2rem] shadow-lg text-sm md:text-base leading-relaxed backdrop-blur-sm ${isUser
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-900/10 dark:shadow-indigo-900/30'
                    : 'bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-slate-200/50 dark:shadow-slate-900/50'
                    }`}
            >
                <div className={`prose max-w-none ${isUser ? 'prose-invert prose-p:text-white' : 'dark:prose-invert prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:text-cyan-600 dark:prose-a:text-cyan-400'}`}>
                    <ReactMarkdown
                        rehypePlugins={[rehypeRaw]}
                        components={{
                            // Use <em> for the "Corrected Sentence" Wrapper (Neutral, but handles TTS)
                            em: ({ node, ...props }) => {
                                const text = String(props.children);
                                return (
                                    <span className="inline-flex items-center gap-2 flex-wrap align-middle">
                                        <span className="not-italic text-slate-700 dark:text-slate-200" {...props} />
                                        {!isUser && (
                                            <TTSButton
                                                text={text}
                                                language={targetLang}
                                            />
                                        )}
                                    </span>
                                );
                            },
                            // Use <strong> (Markdown **) for Standard Bold (Headers like **Turkish**)
                            strong: ({ node, ...props }) => {
                                return <span className="font-extrabold text-slate-900 dark:text-white" {...props} />;
                            },
                            // Use <b> (HTML) for The Specific Correction (Green Highlight)
                            b: ({ node, ...props }) => (
                                <span className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50 px-1.5 py-0.5 rounded mx-0.5 border border-emerald-200 dark:border-emerald-500/30" {...props} />
                            ),
                            // Correction Container
                            blockquote: ({ node, ...props }) => {
                                // @ts-ignore - Strip invalid props manually if needed, but simple spread often works if types match or we accept standard HTML attributes.
                                // ReactMarkdown passes some extra props like 'node' which we already destructured.
                                // We also should strip 'cite' if it causes issues, but it is valid on blockquote.
                                // However, we are rendering a 'div', so 'cite' is invalid.
                                const { ref, cite, ...validProps } = props as any;
                                return (
                                    <div className="border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-900/20 p-4 my-3 rounded-r-xl text-slate-700 dark:text-slate-300 not-italic shadow-sm" {...validProps} />
                                );
                            },
                        }}
                    >
                        {content}
                    </ReactMarkdown>
                </div>
            </div>
        </motion.div>
    );
}
