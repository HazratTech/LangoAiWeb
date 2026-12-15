'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, CreditCard, Bell, Shield, Lock, Laptop } from 'lucide-react';

const items = [
    { name: 'Edit Profile', href: '/settings/profile', icon: User },
    { name: 'Account', href: '/settings/account', icon: Lock },
    { name: 'Security & Devices', href: '/settings/security', icon: Laptop },
    { name: 'Billing & Subscription', href: '/settings/billing', icon: CreditCard },
    { name: 'Notifications', href: '/settings/notifications', icon: Bell },
    { name: 'Privacy', href: '/settings/privacy', icon: Shield },
];

export function SettingsSidebar() {
    const pathname = usePathname();

    return (
        <nav className="flex md:flex-col overflow-x-auto md:overflow-visible gap-2 md:gap-0 md:space-y-1 w-full md:w-64 flex-shrink-0 pb-4 md:pb-0 scrollbar-hide">
            {items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`
                            flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 flex-shrink-0 whitespace-nowrap
                            ${isActive
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                                : 'text-slate-500 dark:text-slate-400 bg-white md:bg-transparent dark:bg-slate-900 md:dark:bg-transparent border md:border-0 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                            }
                        `}
                    >
                        <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                        {item.name}
                    </Link>
                );
            })}
        </nav>
    );
}
