'use client';

import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { User, Sparkles, XCircle, CheckCircle2, Volume2, Lightbulb } from 'lucide-react';
import InteractivePhrase from './InteractivePhrase';
import { getLanguageConfig, detectScriptLanguage } from '@/config/languages';
import { getTextDirection } from '@/utils/textDirection';

interface MessageBubbleProps {
    role: 'user' | 'system' | 'assistant';
    content: string;
    language?: string;
    mode?: 'LEARN' | 'PRACTICE' | 'CHAT';
}



// Custom text renderer to swap Emojis with Lucide Icons
const renderWithIcons = (text: string) => {
    // Split by known emojis
    const parts = text.split(/(❌|✅|🔊|💡)/g);

    return parts.map((part, i) => {
        if (part === '❌') return <XCircle key={i} className="w-4 h-4 text-rose-500 inline-block mx-0.5 align-middle" />;
        if (part === '✅') return <CheckCircle2 key={i} className="w-4 h-4 text-emerald-500 inline-block mx-0.5 align-middle" />;
        if (part === '🔊') return <Volume2 key={i} className="w-4 h-4 text-blue-500 inline-block mx-0.5 align-middle" />;
        if (part === '💡') return <Lightbulb key={i} className="w-4 h-4 text-amber-500 inline-block mx-0.5 align-middle" />;
        return <span key={i}>{part}</span>;
    });
};

// ... (existing imports)


export default function MessageBubble({ role, content, language = 'English', mode = 'LEARN' }: MessageBubbleProps) {
    const isUser = role === 'user';

    // Extract target language (e.g. "English -> Japanese" => "Japanese" or just "Japanese")
    const targetLang = language.includes('→') ? language.split('→')[1].trim() : language;

    // Auto-detect script to override font if content is Arabic (or other special script)
    const detectedScript = detectScriptLanguage(content);
    const config = (detectedScript?.fontClass) ? detectedScript : getLanguageConfig(targetLang);

    // Determine Bubble Direction
    let direction: 'ltr' | 'rtl' = 'ltr';

    if (isUser) {
        direction = getTextDirection(content);
    } else {
        // AI: Learn mode defaults to LTR (for English explanations), others follow target config
        if (mode === 'LEARN') direction = 'ltr';
        else direction = config?.direction || 'ltr';
    }

    // Theme Styles based on Mode
    let bubbleStyles = '';
    if (!isUser) {
        switch (mode) {
            case 'PRACTICE':
                bubbleStyles = 'bg-fuchsia-50 dark:bg-fuchsia-900/20 border border-fuchsia-100 dark:border-fuchsia-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm';
                break;
            case 'CHAT':
                bubbleStyles = 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm';
                break;
            case 'LEARN':
            default:
                bubbleStyles = 'bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-slate-200/50 dark:shadow-slate-900/50';
                break;
        }
    } else {
        bubbleStyles = 'bg-indigo-600 text-white rounded-br-none shadow-indigo-900/10 dark:shadow-indigo-900/30';
    }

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
                dir={direction}
                className={`max-w-[85%] md:max-w-[75%] p-4 md:p-5 rounded-[2rem] shadow-lg text-sm md:text-base leading-relaxed backdrop-blur-sm ${bubbleStyles} ${direction === 'rtl' ? 'text-right' : 'text-left'} ${config?.fontClass || ''}`}
            >
                <div
                    className={`prose max-w-none ${isUser ? 'prose-invert prose-p:text-white' : 'dark:prose-invert prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:text-cyan-600 dark:prose-a:text-cyan-400'}`}
                >
                    {/* NEW PARSING LOGIC: Group adjacent bubbles for correct RTL flow */}
                    {(() => {
                        // ENFORCE: Structured feedback sections must start on new lines
                        let processedContent = content.replace(
                            /([^\n])\s*(\**)(❌ Mistake:|✅ Correction:|💡 Reason:|🔊 Pronunciation:)/g,
                            '$1<br/>$2$3'
                        );

                        // ENFORCE: Value follows label on same line (remove intermediate newlines)
                        processedContent = processedContent.replace(
                            /(❌ Mistake:|✅ Correction:|💡 Reason:|🔊 Pronunciation:)\s*\n+\s*/g,
                            '$1 '
                        );

                        const parts = processedContent.split(/(~~\s*\[\[.*?\]\]\s*~~|\*\s*\[\[.*?\]\]\s*\*|\[\[.*?\]\])/g);

                        // Parse parts into objects first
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
                            } else if (trimmedPart.startsWith('*') && trimmedPart.endsWith('*')) { // Note: Previous code seemingly had closing * check?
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

                        // Group adjacent phrases (and intervening whitespace)
                        const groupedCheck = parsedParts.reduce((acc: any[], item) => {
                            const isPhrase = !!item.phrase;
                            // Check for raw HTML break in whitespace? 
                            // item.part might contain <br/> if regex put it there. 
                            // But split logic preserved it in "part" if it wasn't the separator.
                            // Yes.

                            const isWhitespace = !item.phrase && !item.part.trim() && !item.part.includes('<br'); // Careful with <br> being considered whitespace
                            // Actually, if it has <br>, it's TEXT, not whitespace gap.

                            if (isPhrase) {
                                // If previous was a phrase group, append to it
                                const prev = acc[acc.length - 1];
                                if (prev && prev.type === 'phrase-group') {
                                    prev.items.push(item);
                                } else if (prev && prev.type === 'whitespace' && acc.length > 1 && acc[acc.length - 2].type === 'phrase-group') {
                                    // If we have [Group] [Whitespace] [NewPhrase], merge them all
                                    // Remove the trailing whitespace token and add it to the group
                                    const whitespaceItem = acc.pop();
                                    const group = acc[acc.length - 1];
                                    group.items.push(whitespaceItem.item); // Add the whitespace raw item
                                    group.items.push(item);
                                } else {
                                    // Start a new phrase group
                                    acc.push({ type: 'phrase-group', items: [item] });
                                }
                            } else if (!item.phrase && !item.part.trim()) {
                                // Pure whitespace (no BR)
                                acc.push({ type: 'whitespace', item });
                            } else {
                                // Text (includes <br/>)
                                acc.push({ type: 'text', item });
                            }
                            return acc;
                        }, []);

                        return groupedCheck.map((group, groupIndex) => {
                            if (group.type === 'phrase-group') {
                                // Render the whole group in a wrapper
                                return (
                                    <span key={groupIndex} dir={config?.direction || 'ltr'} className={`inline leading-relaxed ${config?.fontClass || ''}`}>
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
                                            } else {
                                                // It's the whitespace between
                                                return <span key={i}>{item.part}</span>;
                                            }
                                        })}
                                    </span>
                                );
                            }

                            // Handle whitespace or text
                            const item = group.type === 'whitespace' ? group.item : group.item;

                            // Normal Markdown Content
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
                                                    return { ...children, props: { ...children.props, children: processChildren(children.props.children) } };
                                                }
                                                return children;
                                            };
                                            return <span className={`inline ${config?.fontClass || ''}`} {...props}>{processChildren(props.children)}</span>;
                                        },
                                        div: ({ node, ...props }) => <span {...props} />,
                                        strong: ({ node, ...props }) => <span className="font-extrabold text-slate-900 dark:text-white" {...props} />,
                                        code: ({ node, ...props }) => <span className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50 px-1 py-0.5 rounded mx-0.5 border border-emerald-200 dark:border-emerald-500/30 font-sans" {...props} />,
                                        del: ({ node, ...props }) => <span className="text-rose-500 dark:text-rose-400 line-through decoration-2 decoration-rose-500/50 decoration-solid mx-1 font-medium bg-rose-50 dark:bg-rose-900/20 px-1 rounded" {...props} />,
                                        blockquote: ({ node, ...props }) => {

                                            const { ref, cite, ...validProps } = props as any;
                                            return <div className="border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-900/20 p-4 my-3 rounded-r-xl text-slate-700 dark:text-slate-300 not-italic shadow-sm flex flex-col gap-2" {...validProps} />;
                                        },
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
