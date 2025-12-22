'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Eraser } from 'lucide-react';

interface TracingCanvasProps {
    char: string;
    onComplete?: (score: number) => void;
}

export default function TracingCanvas({ char, onComplete }: TracingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const letterCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);

    // Initialize Offscreen Buffers
    const initBuffers = useCallback((width: number, height: number) => {
        // 1. Letter Buffer (The Hidden Gem)
        const lCanvas = document.createElement('canvas');
        lCanvas.width = width;
        lCanvas.height = height;
        const lCtx = lCanvas.getContext('2d');
        if (lCtx) {
            // Rainbow Gradient Text
            const gradient = lCtx.createLinearGradient(0, 0, width, 0);
            gradient.addColorStop(0, '#f472b6'); // Pink
            gradient.addColorStop(0.2, '#a78bfa'); // Purple
            gradient.addColorStop(0.4, '#60a5fa'); // Blue
            gradient.addColorStop(0.6, '#34d399'); // Green
            gradient.addColorStop(0.8, '#fbbf24'); // Yellow
            gradient.addColorStop(1, '#f87171'); // Red

            lCtx.font = `bold ${height * 0.6}px "Inter", sans-serif`;
            lCtx.textAlign = 'center';
            lCtx.textBaseline = 'middle';
            lCtx.fillStyle = gradient;
            lCtx.fillText(char, width / 2, height / 2);
        }
        letterCanvasRef.current = lCanvas;

        // 2. Mask Buffer (User Strokes)
        const mCanvas = document.createElement('canvas');
        mCanvas.width = width;
        mCanvas.height = height;
        maskCanvasRef.current = mCanvas;
    }, [char]);

    // Main Render Function: Composition
    const renderCanvas = () => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        const letterCanvas = letterCanvasRef.current;
        if (!canvas || !maskCanvas || !letterCanvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        // 1. Clear Main Canvas
        ctx.clearRect(0, 0, width, height);

        // 2. Draw Background & Guide (Faint Gray)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // Draw Faint Guide Letter
        ctx.font = `bold ${height * 0.6}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#f1f5f9'; // Very light gray (Slate-100)
        ctx.fillText(char, width / 2, height / 2);

        // Dotted Outline
        ctx.strokeStyle = '#cbd5e1'; // Slate-300
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.strokeText(char, width / 2, height / 2);
        ctx.setLineDash([]);


        // 3. Composite: User Mask + Rainbow Letter
        const scratchCanvas = document.createElement('canvas');
        scratchCanvas.width = width;
        scratchCanvas.height = height;
        const sCtx = scratchCanvas.getContext('2d');
        if (sCtx) {
            // A. Draw User's Mask (The "Window")
            sCtx.drawImage(maskCanvas, 0, 0);

            // B. Set Composite Mode to KEEP only where both exist
            sCtx.globalCompositeOperation = 'source-in';

            // C. Draw the Rainbow Letter
            sCtx.drawImage(letterCanvas, 0, 0);
        }

        // 4. Draw the Revealed Result onto Main Canvas
        ctx.drawImage(scratchCanvas, 0, 0);
    };

    // Initialize Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            initBuffers(canvas.width, canvas.height);
            renderCanvas();
        }
    }, [char, initBuffers]);

    // Coordinate mapping for responsive canvas
    const getPointerPos = (e: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        // Calculate scaling factors (internal resolution vs displayed size)
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    // Drawing Handlers
    const startDrawing = (e: any) => {
        const maskCanvas = maskCanvasRef.current;
        if (!maskCanvas) return;
        const ctx = maskCanvas.getContext('2d');
        if (!ctx) return;

        const { x, y } = getPointerPos(e);

        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if (!isDrawing) return;
        const maskCanvas = maskCanvasRef.current;
        if (!maskCanvas) return;

        const ctx = maskCanvas.getContext('2d');
        if (!ctx) return;
        if ('touches' in e) e.preventDefault(); // Stop scrolling on mobile!

        const { x, y } = getPointerPos(e);

        // Draw Thick "Wiper" Stroke on Mask
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 45; // internal scale brush
        ctx.strokeStyle = '#000000';

        ctx.lineTo(x, y);
        ctx.stroke();

        renderCanvas();
        setHasDrawn(true);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = maskCanvasRef.current?.getContext('2d');
        ctx?.closePath();


        if (onComplete) onComplete(100);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (canvas && maskCanvas) {
            const mCtx = maskCanvas.getContext('2d');
            mCtx?.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
            renderCanvas();
        }
        setHasDrawn(false);
    };

    return (
        <div className="flex flex-col items-center gap-6 w-full max-w-[320px] mx-auto">
            <div className="relative group w-full aspect-square">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 rounded-[2rem] opacity-30 blur group-hover:opacity-60 transition duration-500"></div>

                {/* Canvas with fixed INTERNAL resolution but Fluid CSS width */}
                <canvas
                    ref={canvasRef}
                    width={600}
                    height={600}
                    role="img"
                    aria-label={`Trace the letter ${char}. Use mouse or touch to draw. Press Enter to simulate completion.`}
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setIsDrawing(false);
                            if (onComplete) onComplete(100);
                        }
                    }}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="relative w-full h-full bg-white rounded-[1.8rem] cursor-crosshair touch-none shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-500"
                    style={{ touchAction: 'none' }} // Critical for preventing scroll
                />
            </div>

            <div className="flex gap-4">
                <button
                    onClick={clearCanvas}
                    className="px-6 py-3 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition-all hover:scale-105 flex items-center gap-2"
                >
                    <Eraser className="w-5 h-5" />
                    Clear
                </button>
            </div>
        </div>
    );
}
