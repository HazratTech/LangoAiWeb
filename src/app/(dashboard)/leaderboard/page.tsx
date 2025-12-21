"use client";

import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { Crown, Medal, Trophy, User as UserIcon } from "lucide-react";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

interface LeaderboardUser {
    googleId: string;
    displayName: string;
    imageUrl?: string;
    xp: number;
}

export default function LeaderboardPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const token = await getToken();
                // API_URL already includes /api, so we just append the route endpoint without /api prefix if API_URL ends with it, 
                // BUT typically API_URL is the base. Let's assume API_URL is '.../api' based on the constant definition.
                // The constant is: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";
                // So calling `${API_URL}/api/...` makes it `.../api/api/...`.
                // Correct Endpoint: /api/user/leaderboard
                const res = await fetch(`${API_URL}/user/leaderboard`, {
                    headers: { Authorization: `Bearer ${token}` }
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
        fetchLeaderboard();
    }, [getToken]);

    if (loading) {
        return (
            <div className="min-h-full bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-10">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    const topThree = users.slice(0, 3);
    const rest = users.slice(3);

    return (
        <div className="min-h-full bg-slate-50 dark:bg-slate-950 pb-20 relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="relative py-12 px-6 text-center z-10 mb-8 md:mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/50 border border-slate-700 backdrop-blur-md text-amber-400 text-xs font-bold uppercase tracking-widest mb-6 shadow-xl">
                    <Trophy className="w-3 h-3" /> Division Rankings
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">Hall of Fame</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto text-sm md:text-base">
                    Top linguistic agents leading the global intelligence operations.
                </p>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                {/* Podium */}
                {users.length > 0 && (
                    <div className="flex flex-col md:flex-row items-end justify-center gap-8 md:gap-4 mb-16 px-4 pb-4">

                        {/* 2nd Place (On Mobile: Order 2) */}
                        {topThree[1] && (
                            <div className="order-2 md:order-1 flex flex-col items-center group w-full md:w-auto">
                                <div className="relative mb-4">
                                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full p-1 bg-gradient-to-tr from-slate-300 to-slate-500 dark:from-slate-700 dark:to-slate-600 shadow-2xl">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[1].imageUrl ? (
                                                <Image src={topThree[1].imageUrl} alt="Rank 2" fill className="object-cover" />
                                            ) : <span className="text-slate-400 font-bold text-xl">{topThree[1].displayName[0]}</span>}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-600 shadow-lg">
                                        #2
                                    </div>
                                </div>
                                <div className="text-center mb-2">
                                    <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm line-clamp-1 max-w-[100px]">{topThree[1].displayName}</h3>
                                    <div className="text-indigo-500 dark:text-indigo-400 font-bold text-xs">{topThree[1].xp} XP</div>
                                </div>
                                {/* Pedestal */}
                                <div className="w-24 md:w-28 h-20 md:h-24 bg-gradient-to-t from-slate-200/50 to-white/10 dark:from-slate-800/50 dark:to-slate-700/10 backdrop-blur-md border-t border-slate-300/50 dark:border-slate-600/30 rounded-t-xl relative overflow-hidden flex justify-center items-end pb-2">
                                    <span className="text-4xl font-black text-slate-400/20">2</span>
                                </div>
                            </div>
                        )}

                        {/* 1st Place (On Mobile: Order 1 - Top) */}
                        {topThree[0] && (
                            <div className="order-1 md:order-2 flex flex-col items-center z-10 scale-100 md:scale-110 group w-full md:w-auto mb-4 md:mb-0">
                                <div className="relative mb-4">
                                    <div className="absolute -top-10 md:-top-12 left-1/2 -translate-x-1/2">
                                        <Crown className="w-8 h-8 md:w-10 md:h-10 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.6)] animate-bounce" />
                                    </div>
                                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full p-1 bg-gradient-to-tr from-yellow-300 via-amber-400 to-yellow-600 shadow-[0_0_30px_rgba(234,179,8,0.3)]">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[0].imageUrl ? (
                                                <Image src={topThree[0].imageUrl} alt="Rank 1" fill className="object-cover" />
                                            ) : <span className="text-yellow-500 font-bold text-2xl">{topThree[0].displayName[0]}</span>}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-yellow-500 text-white text-xs font-black px-3 py-0.5 rounded-full border border-yellow-400 shadow-lg">
                                        #1
                                    </div>
                                </div>
                                <div className="text-center mb-2">
                                    <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-1 max-w-[120px]">{topThree[0].displayName}</h3>
                                    <div className="text-amber-500 font-black text-sm">{topThree[0].xp} XP</div>
                                </div>
                                {/* Pedestal */}
                                <div className="w-28 md:w-32 h-28 md:h-36 bg-gradient-to-t from-yellow-500/10 to-amber-500/5 backdrop-blur-xl border-t border-amber-500/30 rounded-t-2xl relative overflow-hidden flex justify-center items-end pb-4">
                                    <span className="text-5xl md:text-6xl font-black text-amber-500/20">1</span>
                                </div>
                            </div>
                        )}

                        {/* 3rd Place (On Mobile: Order 3) */}
                        {topThree[2] && (
                            <div className="order-3 flex flex-col items-center group w-full md:w-auto">
                                <div className="relative mb-4">
                                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full p-1 bg-gradient-to-tr from-orange-300 to-orange-600 dark:from-orange-800 dark:to-orange-700 shadow-2xl">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[2].imageUrl ? (
                                                <Image src={topThree[2].imageUrl} alt="Rank 3" fill className="object-cover" />
                                            ) : <span className="text-orange-400 font-bold text-xl">{topThree[2].displayName[0]}</span>}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-400 shadow-lg">
                                        #3
                                    </div>
                                </div>
                                <div className="text-center mb-2">
                                    <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm line-clamp-1 max-w-[100px]">{topThree[2].displayName}</h3>
                                    <div className="text-indigo-500 dark:text-indigo-400 font-bold text-xs">{topThree[2].xp} XP</div>
                                </div>
                                {/* Pedestal */}
                                <div className="w-24 md:w-28 h-16 md:h-20 bg-gradient-to-t from-orange-500/10 to-orange-500/5 backdrop-blur-md border-t border-orange-500/20 rounded-t-xl relative overflow-hidden flex justify-center items-end pb-2">
                                    <span className="text-4xl font-black text-orange-500/20">3</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* List View */}
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg rounded-3xl border border-white/60 dark:border-slate-700/60 shadow-xl overflow-hidden">
                    {rest.length > 0 ? (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {rest.map((entry, i) => (
                                <div key={entry.googleId} className={`flex items-center p-4 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 group ${entry.googleId === user?.id ? 'bg-indigo-50/80 dark:bg-indigo-900/20' : ''}`}>
                                    <div className="w-10 text-center font-bold text-slate-400 text-sm font-mono opacity-50 group-hover:opacity-100 transition-opacity">
                                        {i + 4}
                                    </div>
                                    <div className="ml-2 w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative border border-slate-200 dark:border-slate-700">
                                        {entry.imageUrl ? (
                                            <Image src={entry.imageUrl} alt={entry.displayName} fill className="object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full"><UserIcon className="w-5 h-5 text-slate-400" /></div>
                                        )}
                                    </div>
                                    <div className="ml-4 flex-1">
                                        <div className="font-bold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-2">
                                            {entry.displayName}
                                            {entry.googleId === user?.id && <span className="text-[10px] px-2 py-0.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 rounded-full font-extrabold border border-indigo-200 dark:border-indigo-500/30">YOU</span>}
                                        </div>
                                    </div>
                                    <div className="font-black text-indigo-600 dark:text-indigo-400 tracking-tight">{entry.xp} XP</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        users.length === 0 && (
                            <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-4">
                                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full">
                                    <Trophy className="w-8 h-8 text-slate-400" />
                                </div>
                                <p>No agents found yet.<br />Be the first to claim the throne!</p>
                            </div>
                        )
                    )}
                </div>

                {/* Footer Message */}
                <div className="text-center mt-8 text-xs text-slate-400 uppercase tracking-widest font-medium opacity-60">
                    Leaderboard updates in real-time
                </div>
            </div>
        </div>
    );
}
