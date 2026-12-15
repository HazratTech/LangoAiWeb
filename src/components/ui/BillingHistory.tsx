/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Loader2, Download, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { API_URL } from '@/lib/config';

// Basic Type Definition based on our Backend Transaction Model
interface Transaction {
    _id: string;
    amount: number;
    currency: string;
    status: 'success' | 'failed' | 'refunded';
    type: string;
    description?: string;
    invoiceUrl?: string;
    createdAt: string;
}

export const BillingHistory = () => {
    const { getToken } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/payment/history`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!res.ok) {
                    const errorText = await res.text();
                    throw new Error(errorText || `Failed to load history (${res.status})`);
                }

                const data = await res.json();
                setTransactions(data.transactions || []);
            } catch (err: any) {
                console.error(err);
                try {
                    // Try to parse JSON error if possible
                    const jsonError = JSON.parse(err.message);
                    setError(jsonError.error || 'Failed to load billing history.');
                } catch (e) {
                    setError(err.message || 'Failed to load billing history.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [getToken]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-purple-400" /></div>;

    if (error) return <div className="text-red-400 flex items-center gap-2 p-4 bg-red-500/10 rounded-lg"><AlertCircle className="w-4 h-4" /> {error}</div>;

    if (transactions.length === 0) {
        return <div className="text-center p-8 text-gray-400">No payment history found.</div>;
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
            <div className="max-h-[500px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-sm relative">
                    <thead className="sticky top-0 z-10">
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-sm">
                            <th className="p-4 font-medium text-slate-500 dark:text-slate-400">Date</th>
                            <th className="p-4 font-medium text-slate-500 dark:text-slate-400">Description</th>
                            <th className="p-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                            <th className="p-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                            <th className="p-4 font-medium text-slate-500 dark:text-slate-400 text-right">Invoice</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {transactions.map((tx) => (
                            <tr key={tx._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                                <td className="p-4 text-slate-900 dark:text-white whitespace-nowrap">
                                    {new Date(tx.createdAt).toLocaleDateString(undefined, {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </td>
                                <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                                    {tx.description || tx.type.replace('_', ' ')}
                                </td>
                                <td className="p-4 text-slate-900 dark:text-white font-mono font-medium">
                                    {(tx.amount / 100).toLocaleString('en-IN', { style: 'currency', currency: tx.currency })}
                                </td>
                                <td className="p-4">
                                    <StatusBadge status={tx.status} />
                                </td>
                                <td className="p-4 text-right">
                                    {tx.invoiceUrl ? (
                                        <a
                                            href={tx.invoiceUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline"
                                        >
                                            <Download className="w-3 h-3" />
                                            Invoice
                                        </a>
                                    ) : (
                                        <span className="text-slate-400 dark:text-slate-500 text-xs">-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const StatusBadge = ({ status }: { status: string }) => {
    if (status === 'success') {
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"><CheckCircle className="w-3 h-3" /> Paid</span>;
    }
    if (status === 'failed') {
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20"><XCircle className="w-3 h-3" /> Failed</span>;
    }
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-700">{status}</span>;
}
