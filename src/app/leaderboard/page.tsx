'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LeaderboardRow from '@/components/leaderboard/LeaderboardRow';
import { Trophy } from 'lucide-react';

interface LeaderboardEntry {
    googleId: string;
    displayName: string;
    xp: number;
}

export default function LeaderboardPage() {
    const { getToken, userId } = useAuth();
    const [users, setUsers] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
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
        fetchLeaderboard();
    }, [getToken]);

    return (
        <DashboardLayout>
            <div className="p-8 max-w-4xl mx-auto">
                <div className="text-center mb-8">
                    <div className="inline-block p-4 bg-yellow-100 rounded-full mb-4">
                        <Trophy className="w-10 h-10 text-yellow-600" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-800">Leaderboard</h1>
                    <p className="text-gray-500">Top learners this week!</p>
                </div>

                <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-6 shadow-sm">
                    {loading ? (
                        <div className="text-center text-gray-500">Loading rankings...</div>
                    ) : (
                        users.map((user, index) => (
                            <LeaderboardRow
                                key={user.googleId}
                                rank={index + 1}
                                displayName={user.displayName || 'Learner'}
                                xp={user.xp}
                                isCurrentUser={user.googleId === userId}
                            />
                        ))
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
