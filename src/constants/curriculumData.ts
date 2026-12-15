/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

export interface LessonNode {
    id: string;
    unitId: number;
    lessonId: number;
    title: string;
    description: string;
    category: 'basics' | 'food' | 'travel' | 'social' | 'work';
    prompt: string;
    xpReward: number;
}

export interface Unit {
    id: number;
    title: string;
    cefrLevel: 'A1' | 'A2' | 'B1' | 'B2';
    description: string;
    lessons: LessonNode[];
}

export const CEFR_CURRICULUM: Unit[] = [
    {
        id: 1,
        title: "Unit 1: First Steps & Greetings",
        cefrLevel: "A1",
        description: "Master basic greetings, introductions, and everyday politeness.",
        lessons: [
            {
                id: "u1_l1",
                unitId: 1,
                lessonId: 1,
                title: "Greetings & Introductions",
                description: "Learn how to say hello, introduce yourself, and ask how someone is doing.",
                category: "basics",
                prompt: "Act as a friendly native tutor helping me practice basic greetings and introductions.",
                xpReward: 20
            },
            {
                id: "u1_l2",
                unitId: 1,
                lessonId: 2,
                title: "Asking Where Someone is From",
                description: "Talk about your origin, city, and nationality.",
                category: "basics",
                prompt: "Practice asking and answering where someone is from in a polite conversation.",
                xpReward: 25
            },
            {
                id: "u1_l3",
                unitId: 1,
                lessonId: 3,
                title: "Polite Expressions & Courtesy",
                description: "Saying please, thank you, excuse me, and you're welcome.",
                category: "basics",
                prompt: "Teach me how to use polite expressions in context during daily encounters.",
                xpReward: 25
            }
        ]
    },
    {
        id: 2,
        title: "Unit 2: Cafe & Food Ordering",
        cefrLevel: "A1",
        description: "Order drinks, food, ask for prices, and pay bills at restaurants.",
        lessons: [
            {
                id: "u2_l1",
                unitId: 2,
                lessonId: 1,
                title: "Ordering Coffee & Drinks",
                description: "Roleplay as a customer ordering coffee, tea, or juice.",
                category: "food",
                prompt: "Roleplay as a barista in a cafe while I practice ordering coffee and pastries.",
                xpReward: 30
            },
            {
                id: "u2_l2",
                unitId: 2,
                lessonId: 2,
                title: "Asking for the Menu & Bill",
                description: "Learn essential phrases to navigate dining at a restaurant.",
                category: "food",
                prompt: "Roleplay as a waiter while I order a meal, ask for recommendations, and request the bill.",
                xpReward: 35
            }
        ]
    },
    {
        id: 3,
        title: "Unit 3: Travel & Navigation",
        cefrLevel: "A2",
        description: "Ask for directions, buy transit tickets, and navigate cities confidently.",
        lessons: [
            {
                id: "u3_l1",
                unitId: 3,
                lessonId: 1,
                title: "Asking for Directions",
                description: "Learn phrases like 'Where is...?', 'Turn left', 'Go straight'.",
                category: "travel",
                prompt: "Roleplay as a local on the street while I ask for directions to the nearest train station.",
                xpReward: 40
            },
            {
                id: "u3_l2",
                unitId: 3,
                lessonId: 2,
                title: "Hotel Check-in & Reservations",
                description: "Check in at a hotel, ask about amenities, and report room issues.",
                category: "travel",
                prompt: "Roleplay as a hotel receptionist while I check into my reserved room.",
                xpReward: 45
            }
        ]
    },
    {
        id: 4,
        title: "Unit 4: Work & Professional Socializing",
        cefrLevel: "B1",
        description: "Discuss your job, professional interests, and exchange workplace ideas.",
        lessons: [
            {
                id: "u4_l1",
                unitId: 4,
                lessonId: 1,
                title: "Describing Your Job & Routine",
                description: "Talk about your role, daily tasks, and company activities.",
                category: "work",
                prompt: "Act as a coworker at a global conference networking and discussing current work projects.",
                xpReward: 50
            }
        ]
    }
];
