'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';
import UpgradeModal from '@/components/ui/UpgradeModal';

interface UpgradeModalProps {
    title?: string;
    subtitle?: string;
}

interface UpgradeModalContextType {
    openUpgradeModal: (props?: UpgradeModalProps) => void;
    closeUpgradeModal: () => void;
}

const UpgradeModalContext = createContext<UpgradeModalContextType | undefined>(undefined);

export function UpgradeModalProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [modalProps, setModalProps] = useState<UpgradeModalProps>({});

    const openUpgradeModal = (props?: UpgradeModalProps) => {
        setModalProps(props || {});
        setIsOpen(true);
    };

    const closeUpgradeModal = () => {
        setIsOpen(false);
        setModalProps({}); // Reset on close
    };

    return (
        <UpgradeModalContext.Provider value={{ openUpgradeModal, closeUpgradeModal }}>
            {children}
            <UpgradeModal
                isOpen={isOpen}
                onClose={closeUpgradeModal}
                title={modalProps.title}
                subtitle={modalProps.subtitle}
            />
        </UpgradeModalContext.Provider>
    );
}

export function useUpgradeModal() {
    const context = useContext(UpgradeModalContext);
    if (context === undefined) {
        throw new Error('useUpgradeModal must be used within an UpgradeModalProvider');
    }
    return context;
}
