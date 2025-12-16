'use client';

import { API_URL, API_KEY } from '@/lib/config';
import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { calculateLevel, getBadge, Badge } from '@/lib/levelUtils';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, Star, Shield, Zap } from 'lucide-react';
import Image from 'next/image';

interface LeaderboardEntry {
    googleId: string;
    displayName: string;
    xp: number;
    imageUrl?: string; // Assuming we might add this later, or use placeholders
}

export default function LeaderboardPage() {
    const { getToken, userId } = useAuth();
    const [users, setUsers] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/leaderboard`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const topThree = users.slice(0, 3);
    const rest = users.slice(3);

    const RankBadge = ({ rank }: { rank: number }) => {
        if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
        if (rank === 2) return <Medal className="w-6 h-6 text-slate-400 fill-slate-400" />;
        if (rank === 3) return <Medal className="w-6 h-6 text-orange-600 fill-orange-600" />;
        return <span className="font-mono font-bold text-slate-400">#{rank}</span>;
    };

    return (
        <div className="min-h-full pb-20 bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-12">

                {/* Header */}
                <div className="text-center space-y-4">
                    <div className="inline-block p-4 bg-yellow-400/10 rounded-full mb-2 ring-1 ring-yellow-400/50 shadow-[0_0_20px_rgba(250,204,21,0.2)]">
                        <Trophy className="w-12 h-12 text-yellow-500" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
                        Elite <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500">Hall of Fame</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
                        Top agents ranked by mission XP. Compete for the ultimate legend status.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full" />
                    </div>
                ) : (
                    <>
                        {/* Top 3 Podium */}
                        {topThree.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end justify-center max-w-3xl mx-auto mb-16">
                                {/* 2nd Place */}
                                {topThree[1] && <PodiumCard user={topThree[1]} rank={2} />}

                                {/* 1st Place */}
                                {topThree[0] && <PodiumCard user={topThree[0]} rank={1} isWinner />}

                                {/* 3rd Place */}
                                {topThree[2] && <PodiumCard user={topThree[2]} rank={3} />}
                            </div>
                        )}

                        {/* List View */}
                        <div className="bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="font-bold text-lg text-slate-800 dark:text-white">Global Rankings</h3>
                                <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                                    Updating Live
                                </div>
                            </div>

                            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                {rest.map((user, idx) => (
                                    <ListRow key={user.googleId} user={user} rank={idx + 4} isMe={user.googleId === userId} />
                                ))}
                                {users.length === 0 && (
                                    <div className="text-center py-12 text-slate-500">
                                        No agents found. Be the first!
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function PodiumCard({ user, rank, isWinner }: { user: LeaderboardEntry; rank: number; isWinner?: boolean }) {
    const { level } = calculateLevel(user.xp);
    const badge = getBadge(level);
    const BadgeIcon = badge.icon || Shield; // Fallback

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: rank * 0.1 }}
            className={`
                relative flex flex-col items-center p-6 rounded-3xl border-2
                ${isWinner
                    ? 'bg-gradient-to-b from-yellow-500/10 to-transparent border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.2)] md:-mt-12 order-first md:order-none z-10'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }
            `}
        >
            {isWinner && (
                <div className="absolute -top-6 text-4xl animate-bounce">👑</div>
            )}

            <div className={`
                w-20 h-20 rounded-full mb-4 flex items-center justify-center font-black text-2xl text-white shadow-lg relative overflow-hidden ring-4 ring-offset-2 ring-offset-slate-50 dark:ring-offset-slate-950
                ${rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 ring-yellow-400' : (rank === 2 ? 'bg-gradient-to-br from-slate-300 to-slate-400 ring-slate-300' : 'bg-gradient-to-br from-orange-700 to-amber-800 ring-orange-700')}
            `}>
                {user.imageUrl ? (
                    <Image src={user.imageUrl} alt={user.displayName} width={80} height={80} className="w-full h-full object-cover" />
                ) : (
                    user.displayName.slice(0, 1).toUpperCase()
                )}
                <div className="absolute bottom-0 right-0 p-1 bg-black/50 backdrop-blur-sm rounded-tl-lg text-[10px] font-mono">
                    Lvl {level}
                </div>
            </div>

            <div className="text-center">
                <div className="font-bold text-slate-900 dark:text-white truncate max-w-[120px] mx-auto mb-1">
                    {user.displayName}
                </div>

                <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mb-3 ${badge.bg} ${badge.color} border ${badge.border}`}>
                    {badge.name}
                </div>

                <div className="font-mono font-black text-xl text-slate-700 dark:text-slate-200">
                    {user.xp.toLocaleString()} <span className="text-xs text-slate-400">XP</span>
                </div>
            </div>

            <div className={`
                absolute -bottom-3 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-4 border-slate-50 dark:border-slate-950
                ${rank === 1 ? 'bg-yellow-500 text-yellow-900' : (rank === 2 ? 'bg-slate-300 text-slate-700' : 'bg-orange-700 text-orange-100')}
            `}>
                #{rank}
            </div>
        </motion.div>
    );
}

function ListRow({ user, rank, isMe }: { user: LeaderboardEntry; rank: number; isMe: boolean }) {
    const { level } = calculateLevel(user.xp);
    const badge = getBadge(level);

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`
                flex items-center gap-4 p-4 transition-colors
                ${isMe ? 'bg-indigo-50/50 dark:bg-indigo-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}
            `}
        >
            <div className="font-mono font-bold text-slate-400 w-8 text-center">#{rank}</div>

            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-400 overflow-hidden relative">
                {user.imageUrl ? (
                    <Image src={user.imageUrl} alt={user.displayName} fill className="object-cover" />
                ) : (
                    user.displayName.slice(0, 1).toUpperCase()
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <span className={`font-bold truncate ${isMe ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-white'}`}>
                        {user.displayName} {isMe && '(You)'}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${badge.bg} ${badge.color} border ${badge.border}`}>
                        {badge.name}
                    </span>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2">
                    Level {level}
                </div>
            </div>

            <div className="text-right">
                <div className="font-mono font-bold text-slate-700 dark:text-slate-200">
                    {user.xp.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">XP</div>
            </div>
        </motion.div>
    );
}
