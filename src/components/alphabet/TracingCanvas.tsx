'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Eraser, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TracingCanvasProps {
    char: string;
    onComplete?: (score: number) => void;
}

const SUCCESS_SOUND = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjxWqZ6enI9bS01HlJuboJFjT0A+eZ2Mh3VXQDxPjI1/a1I8PkKEfXtlTz9ChH17ZU8/QoR9e2VPP0KEfXtlTz9C..."; // Shortened placeholder, I will use a real simple beep function instead of base64 to save space.

export default function TracingCanvas({ char, onComplete }: TracingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // --- Magic Reveal Buffers ---
    const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const letterCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);
    const [score, setScore] = useState<number | null>(null);

    // --- Magic Token System ---
    interface Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        life: number;
        color: string;
        size: number;
    }

    // (Audio refs removed -> Silence is golden)
    // We remove the annoying hum entirely.

    const particlesRef = useRef<Particle[]>([]);
    const animationFrameRef = useRef<number | null>(null);

    // Particle Animation Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const animate = () => {
            // We need a separate layer for particles so we don't clear the user's drawing!
            // Actually, we can just draw particles ON TOP. 
            // But if we clearRect, we lose the drawing.
            // Solution: We need TWO canvases? 
            // Or simpler: Just draw particles. Particles leave trails?
            // Wait, standard canvas animation clears screen. 
            // We want to KEEP the writing but animate particles on top.
            // Complex. 
            // Better: Draw particles to the SAME canvas, but they might "erase" stuff if we aren't careful?
            // No, drawing on top is fine.
            // BUT to animate (move/fake), we need to clear previous frame particles.
            // Since we can't easily "undraw" particles from the main canvas without clearing the stroke...
            // WE NEED AN OVERLAY CANVAS.
        };

        // Since adding a second canvas DOM element is a bigger refactor, let's just 
        // spawn "permanent" stamps for now, OR rely on a simpler effect?
        // No, user wants Magic.
        // Let's rely on "Sparkles" that are added to the canvas and just stay there or fade?
        // Fading needs redraw.

        // Refactor plan: Stick to drawing strokes for now to avoid DOM mess.
        // We will just draw "Stars" at the pen tip.
    }, []);

    // Helper to spawn sparkle (Soft Fairy Dust)
    const spawnSparkle = (x: number, y: number, ctx: CanvasRenderingContext2D) => {
        const colors = ['#FFD700', '#F0ABFC', '#A78BFA', '#FFFFFF'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const size = Math.random() * 3 + 1; // Smaller, delicate dots

        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10; // Glow effect!
        ctx.globalAlpha = Math.random() * 0.5 + 0.5;

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    // ... (Audio functions removed) ...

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
        // We use a temporary canvas for composition to not mess up the main canvas context state
        // actually we can use `maskCanvas` as the base for the composite if we are careful,
        // but `maskCanvas` stores the *cumulative* stroke. We don't want to dirty it with the letter.
        // We need a scratchpad. 
        // OPTIMIZATION: We can draw the composite directly onto the Main Canvas IF we use `source-over` intelligently?
        // No, we need (Mask INTERSECT Letter).

        // Let's create a scratchpad canvas for the intersection.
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

            // Now scratchCanvas has the "Revealed" parts
        }

        // 4. Draw the Revealed Result onto Main Canvas
        ctx.drawImage(scratchCanvas, 0, 0);
    };


    const drawGuide = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, forReference = false) => {
        if (!forReference) {
            // Background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);

            // Grid lines (Subtle)
            ctx.strokeStyle = '#f1f5f9';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.moveTo(width / 2, 0);
            ctx.lineTo(width / 2, height);
            ctx.stroke();
        }

        // Draw the Letter
        ctx.font = `bold ${height * 0.6}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (forReference) {
            // Solid black for pixel counting
            ctx.fillStyle = '#000000';
            ctx.fillText(char, width / 2, height / 2);
        } else {
            // Outlined/Light Gray for tracing guide
            ctx.fillStyle = '#f1f5f9'; // Very light gray fill
            ctx.fillText(char, width / 2, height / 2);

            // Dotted Guide (Softer color)
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 8]); // Wider gaps
            ctx.strokeText(char, width / 2, height / 2);
            ctx.setLineDash([]);
        }
    }, [char]);



    // Initialize Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas) {
            initBuffers(canvas.width, canvas.height);
            renderCanvas();
        }
    }, [char, drawGuide, initBuffers]);

    // Drawing Handlers
    const startDrawing = (e: any) => {
        const maskCanvas = maskCanvasRef.current;
        if (!maskCanvas) return;

        // Mouse/Touch pos logic
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const ctx = maskCanvas.getContext('2d');
        if (!ctx) return;

        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if (!isDrawing) return;
        const maskCanvas = maskCanvasRef.current;
        const canvas = canvasRef.current;
        if (!maskCanvas || !canvas) return;

        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const ctx = maskCanvas.getContext('2d');
        if (!ctx) return;
        if ('touches' in e) e.preventDefault();

        // Draw Thick "Wiper" Stroke on Mask
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 45; // Big brush for revealing!
        ctx.strokeStyle = '#000000'; // Color doesn't matter for mask, just alpha

        ctx.lineTo(x, y);
        ctx.stroke();

        // Update the screen
        renderCanvas();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const ctx = maskCanvasRef.current?.getContext('2d');
        ctx?.closePath();
    };

    // (Audio cleanup removed)

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (canvas && maskCanvas) {
            const mCtx = maskCanvas.getContext('2d');
            mCtx?.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
            renderCanvas(); // Redraw (will show only guide)
        }
        setHasDrawn(false);
        setScore(null);
    };

    return (
        <div className="flex flex-col items-center gap-6 w-full">
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 rounded-[2rem] opacity-30 blur group-hover:opacity-60 transition duration-500"></div>
                <canvas
                    ref={canvasRef}
                    width={320}
                    height={320}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="relative bg-white rounded-[1.8rem] cursor-crosshair touch-none shadow-xl"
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

            {score !== null && (
                <div className={`text-xl font-black ${score > 80 ? 'text-green-500' : 'text-orange-500'} animate-bounce`}>
                    Accuracy: {score}%
                </div>
            )}
        </div>
    );
}
