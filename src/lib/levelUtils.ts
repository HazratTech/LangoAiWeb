/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { LucideIcon, Trophy, Medal, Star, Crown, Shield, Rocket, Zap, Sword, Target } from 'lucide-react';

export interface Badge {
    name: string;
    icon: any; // Lucide icon
    color: string;
    minLevel: number;
}

export const LEVELS = [
    { min: 1, name: "Cadet", color: "text-slate-500", bg: "bg-slate-100", border: "border-slate-200", icon: Shield },
    { min: 5, name: "Scout", color: "text-emerald-500", bg: "bg-emerald-100", border: "border-emerald-200", icon: Target },
    { min: 10, name: "Ranger", color: "text-blue-500", bg: "bg-blue-100", border: "border-blue-200", icon: Zap },
    { min: 20, name: "Captain", color: "text-indigo-500", bg: "bg-indigo-100", border: "border-indigo-200", icon: Medal },
    { min: 35, name: "Commander", color: "text-purple-500", bg: "bg-purple-100", border: "border-purple-200", icon: Star },
    { min: 50, name: "Admiral", color: "text-orange-500", bg: "bg-orange-100", border: "border-orange-200", icon: Crown },
    { min: 75, name: "Legend", color: "text-yellow-500", bg: "bg-yellow-100", border: "border-yellow-200", icon: Trophy },
    { min: 100, name: "Titan", color: "text-red-500", bg: "bg-red-100", border: "border-red-200", icon: Sword },
];

export function calculateLevel(xp: number): { level: number; progress: number; xpForNextLevel: number } {
    // Formula: Level = Math.floor(XP / 100) + 1
    // Simple linear progression for "Endless" feel
    const xpPerLevel = 100;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const xpInCurrentLevel = xp % xpPerLevel;
    const progress = (xpInCurrentLevel / xpPerLevel) * 100;

    return {
        level,
        progress,
        xpForNextLevel: xpPerLevel - xpInCurrentLevel
    };
}

export function getBadge(level: number) {
    // Find the highest badge where badge.min <= level
    return LEVELS.slice().reverse().find(b => level >= b.min) || LEVELS[0];
}
