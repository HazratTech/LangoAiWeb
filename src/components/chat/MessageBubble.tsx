'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { XCircle, CheckCircle2, Volume2, Lightbulb, Sparkles } from 'lucide-react';
import InteractivePhrase from './InteractivePhrase';
import TTSButton from '../common/TTSButton';
import { getLanguageConfig, detectScriptLanguage } from '@/config/languages';
import { getTextDirection } from '@/utils/textDirection';

interface MessageBubbleProps {
    role: 'user' | 'system' | 'assistant';
    content: string;
    language?: string;
    mode?: 'LEARN' | 'PRACTICE' | 'CHAT';
}

const renderWithIcons = (text: string) => {
    const parts = text.split(/(❌|✅|🟢|🔊|💡)/g);

    return parts.map((part, i) => {
        if (part === '❌') {
            return (
                <span key={i} className="inline-flex items-center gap-1 text-rose-500 font-bold mx-0.5 align-middle">
                    <XCircle className="w-3.5 h-3.5" />
                </span>
            );
        }
        if (part === '✅' || part === '🟢') {
            return (
                <span key={i} className="inline-flex items-center gap-1 text-emerald-500 font-bold mx-0.5 align-middle">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
            );
        }
        if (part === '🔊') {
            return (
                <span key={i} className="inline-flex items-center gap-1 text-indigo-500 font-bold mx-0.5 align-middle">
                    <Volume2 className="w-3.5 h-3.5" />
                </span>
            );
        }
        if (part === '💡') {
            return (
                <span key={i} className="inline-flex items-center gap-1 text-amber-500 font-bold mx-0.5 align-middle">
                    <Lightbulb className="w-3.5 h-3.5" />
                </span>
            );
        }
        return <span key={i}>{part}</span>;
    });
};

export default function MessageBubble({
    role,
    content,
    language = 'English',
    mode = 'LEARN'
}: MessageBubbleProps) {
    const isUser = role === 'user';

    const targetLang = language.includes('→') ? language.split('→')[1].trim() : language;
    const detectedScript = detectScriptLanguage(content);
    const config = detectedScript?.fontClass ? detectedScript : getLanguageConfig(targetLang);

    let direction: 'ltr' | 'rtl' = 'ltr';
    if (isUser) {
        direction = getTextDirection(content);
    } else {
        if (mode === 'LEARN') direction = 'ltr';
        else direction = config?.direction || 'ltr';
    }

    const cleanAudioText = content
        .replace(/\[\[|\]\]|~~|\*/g, '')
        .replace(/\s*\([A-Za-z\s\-']{2,}\)/g, '')
        .replace(/❌|✅|🟢|💡|🔊/g, '')
        .trim();

    if (isUser) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-end mb-4 select-text"
            >
                <div
                    dir={direction}
                    className={`max-w-[85%] sm:max-w-[75%] bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100 dark:border dark:border-slate-700/80 rounded-2xl rounded-tr-xs px-4.5 py-3 text-sm leading-relaxed shadow-xs ${
                        direction === 'rtl' ? 'text-right' : 'text-left'
                    } ${config?.fontClass || ''}`}
                >
                    <p className="whitespace-pre-wrap">{content}</p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start mb-6 select-text"
        >
            <div
                dir={direction}
                className={`max-w-[90%] sm:max-w-[82%] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-xs text-sm leading-relaxed text-slate-800 dark:text-slate-200 ${
                    direction === 'rtl' ? 'text-right' : 'text-left'
                } ${config?.fontClass || ''}`}
            >
                {/* Tutor Card Header */}
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>AI Tutor • {targetLang}</span>
                    </div>

                    <TTSButton
                        text={cleanAudioText}
                        language={targetLang}
                        className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    />
                </div>

                {/* Body Content */}
                <div className="prose max-w-none dark:prose-invert prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-p:leading-relaxed prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:text-indigo-600 dark:prose-a:text-indigo-400 text-sm">
                    {(() => {
                        let processedContent = content
                            .replace(/\s*\([A-Za-z\s\-']{2,}\)/g, '')
                            .replace(
                                /([^\n])\s*(\**)(❌ Mistake:|✅ Correction:|🟢 Correction:|💡 Reason:|🔊 Pronunciation:)/gi,
                                '$1<br/>$2$3'
                            );

                        processedContent = processedContent.replace(
                            /(❌ Mistake:|✅ Correction:|🟢 Correction:|💡 Reason:|🔊 Pronunciation:)\s*\n+\s*/gi,
                            '$1 '
                        );

                        const parts = processedContent.split(
                            /(~~\s*\[\[.*?\]\]\s*~~|\*\s*\[\[.*?\]\]\s*\*|\[\[.*?\]\])/g
                        );

                        const parsedParts = parts.map((part) => {
                            let phrase = '';
                            let variant: 'neutral' | 'error' | 'success' = 'neutral';
                            const trimmedPart = part.trim();

                            if (trimmedPart.startsWith('~~') && trimmedPart.endsWith('~~')) {
                                const inner = trimmedPart.slice(2, -2).trim();
                                if (inner.startsWith('[[') && inner.endsWith(']]')) {
                                    phrase = inner.slice(2, -2);
                                    variant = 'error';
                                }
                            } else if (trimmedPart.startsWith('*') && trimmedPart.endsWith('*')) {
                                const inner = trimmedPart.slice(1, -1).trim();
                                if (inner.startsWith('[[') && inner.endsWith(']]')) {
                                    phrase = inner.slice(2, -2);
                                    variant = 'success';
                                }
                            } else if (trimmedPart.startsWith('[[') && trimmedPart.endsWith(']]')) {
                                phrase = trimmedPart.slice(2, -2);
                                variant = 'neutral';
                            }

                            return { part, phrase, variant };
                        });

                        const groupedCheck = parsedParts.reduce((acc: any[], item) => {
                            const isPhrase = !!item.phrase;
                            if (isPhrase) {
                                const prev = acc[acc.length - 1];
                                if (prev && prev.type === 'phrase-group') {
                                    prev.items.push(item);
                                } else if (
                                    prev &&
                                    prev.type === 'whitespace' &&
                                    acc.length > 1 &&
                                    acc[acc.length - 2].type === 'phrase-group'
                                ) {
                                    const whitespaceItem = acc.pop();
                                    const group = acc[acc.length - 1];
                                    group.items.push(whitespaceItem.item);
                                    group.items.push(item);
                                } else {
                                    acc.push({ type: 'phrase-group', items: [item] });
                                }
                            } else if (!item.phrase && !item.part.trim()) {
                                acc.push({ type: 'whitespace', item });
                            } else {
                                acc.push({ type: 'text', item });
                            }
                            return acc;
                        }, []);

                        return groupedCheck.map((group, groupIndex) => {
                            if (group.type === 'phrase-group') {
                                return (
                                    <span
                                        key={groupIndex}
                                        dir={config?.direction || 'ltr'}
                                        className={`inline leading-relaxed ${config?.fontClass || ''}`}
                                    >
                                        {group.items.map((item: any, i: number) => {
                                            if (item.phrase) {
                                                return (
                                                    <InteractivePhrase
                                                        key={i}
                                                        text={item.phrase}
                                                        language={targetLang}
                                                        variant={item.variant}
                                                    />
                                                );
                                            }
                                            return <span key={i}>{item.part}</span>;
                                        })}
                                    </span>
                                );
                            }

                            const item = group.type === 'whitespace' ? group.item : group.item;

                            return (
                                <ReactMarkdown
                                    key={groupIndex}
                                    remarkPlugins={[remarkGfm]}
                                    rehypePlugins={[rehypeRaw]}
                                    components={{
                                        p: ({ node, ...props }) => {
                                            const processChildren = (children: any): any => {
                                                if (typeof children === 'string') return renderWithIcons(children);
                                                if (Array.isArray(children)) return children.map(processChildren);
                                                if (children && children.props && children.props.children) {
                                                    return {
                                                        ...children,
                                                        props: {
                                                            ...children.props,
                                                            children: processChildren(children.props.children)
                                                        }
                                                    };
                                                }
                                                return children;
                                            };
                                            return (
                                                <span className={`inline ${config?.fontClass || ''}`} {...props}>
                                                    {processChildren(props.children)}
                                                </span>
                                            );
                                        },
                                        div: ({ node, ...props }) => <span {...props} />,
                                        strong: ({ node, ...props }) => (
                                            <span className="font-extrabold text-slate-900 dark:text-white" {...props} />
                                        ),
                                        code: ({ node, ...props }) => (
                                            <span
                                                className="font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-800/60 font-mono text-xs mx-0.5"
                                                {...props}
                                            />
                                        ),
                                        del: ({ node, ...props }) => (
                                            <span
                                                className="text-rose-600 dark:text-rose-400 line-through decoration-rose-400 mx-1 font-medium bg-rose-50 dark:bg-rose-950/40 px-1 rounded border border-rose-200 dark:border-rose-900/40"
                                                {...props}
                                            />
                                        ),
                                        blockquote: ({ node, ...props }) => {
                                            const { ref, cite, ...validProps } = props as any;
                                            return (
                                                <div
                                                    className="border-l-2 border-indigo-500 bg-slate-50 dark:bg-slate-800/40 p-3 my-2 rounded-r-xl text-slate-700 dark:text-slate-300 not-italic"
                                                    {...validProps}
                                                />
                                            );
                                        }
                                    }}
                                >
                                    {item.part}
                                </ReactMarkdown>
                            );
                        });
                    })()}
                </div>
            </div>
        </motion.div>
    );
}
