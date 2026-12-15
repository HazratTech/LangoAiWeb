'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { Eraser, RotateCcw, Check, Sparkles } from 'lucide-react';

interface TracingCanvasProps {
    char: string;
    onComplete?: (score: number) => void;
}

export default function TracingCanvas({ char, onComplete }: TracingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const strokeCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [strokePointsCount, setStrokePointsCount] = useState(0);
    const [completed, setCompleted] = useState(false);

    // Initialize stroke buffer
    const initBuffer = useCallback((width: number, height: number) => {
        const sCanvas = document.createElement('canvas');
        sCanvas.width = width;
        sCanvas.height = height;
        strokeCanvasRef.current = sCanvas;
    }, []);

    // Draw Calligraphy Practice Grid & Ghost Character
    const renderCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const strokeCanvas = strokeCanvasRef.current;
        if (!canvas || !strokeCanvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        // 1. Clean Paper Background
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 2. Handwriting Calligraphy Guide Lines
        ctx.lineWidth = 1;

        // Ascender / Cap Line (top)
        ctx.strokeStyle = '#e2e8f0'; // slate-200
        ctx.beginPath();
        ctx.moveTo(30, height * 0.2);
        ctx.lineTo(width - 30, height * 0.2);
        ctx.stroke();

        // Midline / X-Height (dashed line)
        ctx.strokeStyle = '#cbd5e1'; // slate-300
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(30, height * 0.5);
        ctx.lineTo(width - 30, height * 0.5);
        ctx.stroke();

        // Baseline (solid line)
        ctx.setLineDash([]);
        ctx.strokeStyle = '#94a3b8'; // slate-400
        ctx.beginPath();
        ctx.moveTo(30, height * 0.8);
        ctx.lineTo(width - 30, height * 0.8);
        ctx.stroke();

        // Center Vertical Guide (dashed)
        ctx.strokeStyle = '#f1f5f9';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(width / 2, 20);
        ctx.lineTo(width / 2, height - 20);
        ctx.stroke();
        ctx.setLineDash([]);

        // 3. Ghost Letter (Subtle guide silhouette)
        ctx.font = `bold ${height * 0.55}px "Inter", -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Light background fill
        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.fillText(char, width / 2, height * 0.5);

        // Dotted character stroke outline
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 8]);
        ctx.strokeText(char, width / 2, height * 0.5);
        ctx.setLineDash([]);

        // 4. Draw User's Ink Strokes
        ctx.drawImage(strokeCanvas, 0, 0);
    }, [char]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            initBuffer(canvas.width, canvas.height);
            renderCanvas();
        }
    }, [char, initBuffer, renderCanvas]);

    const getPointerPos = (e: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e: any) => {
        const strokeCanvas = strokeCanvasRef.current;
        if (!strokeCanvas) return;
        const ctx = strokeCanvas.getContext('2d');
        if (!ctx) return;

        const { x, y } = getPointerPos(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if (!isDrawing) return;
        const strokeCanvas = strokeCanvasRef.current;
        if (!strokeCanvas) return;

        const ctx = strokeCanvas.getContext('2d');
        if (!ctx) return;
        if ('touches' in e) e.preventDefault();

        const { x, y } = getPointerPos(e);

        // Smooth Calligraphic Ink Stroke
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 32;
        ctx.strokeStyle = '#4f46e5'; // Indigo-600 smooth ink

        ctx.lineTo(x, y);
        ctx.stroke();

        renderCanvas();
        setStrokePointsCount(prev => prev + 1);
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const ctx = strokeCanvasRef.current?.getContext('2d');
        ctx?.closePath();

        // If learner has drawn sufficient strokes, trigger completion
        if (strokePointsCount > 12 && !completed) {
            setCompleted(true);
            if (onComplete) onComplete(100);
        }
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const strokeCanvas = strokeCanvasRef.current;
        if (canvas && strokeCanvas) {
            const sCtx = strokeCanvas.getContext('2d');
            sCtx?.clearRect(0, 0, strokeCanvas.width, strokeCanvas.height);
            renderCanvas();
        }
        setStrokePointsCount(0);
        setCompleted(false);
    };

    return (
        <div className="flex flex-col items-center gap-5 w-full max-w-sm mx-auto">
            {/* Calligraphy Board */}
            <div className="relative w-full aspect-square rounded-3xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 shadow-md bg-white">
                <canvas
                    ref={canvasRef}
                    width={600}
                    height={600}
                    role="img"
                    aria-label={`Practice tracing the character ${char}`}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-full cursor-crosshair touch-none select-none"
                    style={{ touchAction: 'none' }}
                />

                {completed && (
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1 animate-in zoom-in-50 duration-200">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Traced!</span>
                    </div>
                )}
            </div>

            {/* Tracing Controls */}
            <div className="flex items-center justify-between w-full px-2">
                <button
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Canvas</span>
                </button>

                <span className="text-[11px] text-slate-400 font-medium">
                    Trace with mouse or touch
                </span>
            </div>
        </div>
    );
}
