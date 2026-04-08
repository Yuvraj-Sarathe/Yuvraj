import { useRef, useState, useEffect, useCallback } from 'react';

const COLORS = [
  '#FF6B8A', '#FF8FA3', '#FFB6C1',
  '#C084FC', '#A78BFA', '#818CF8',
  '#60A5FA', '#38BDF8', '#22D3EE',
  '#34D399', '#FBBF24', '#FB923C',
  '#F472B6', '#E879F9', '#1E293B',
];

export function DrawingPad() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#FF6B8A');
  const [brushSize, setBrushSize] = useState(6);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = rect.width;
    const height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    setCanvasSize({ width, height });

    ctx.fillStyle = '#FFFBF5';
    ctx.fillRect(0, 0, width, height);

    // Draw cute border
    ctx.strokeStyle = '#E8D5F5';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.setLineDash([]);
  }, []);

  useEffect(() => {
    initCanvas();

    const handleResize = () => {
      initCanvas();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initCanvas]);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const pos = getPos(e);
    setIsDrawing(true);
    setLastPos(pos);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing || !lastPos) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e);

    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    setLastPos(pos);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFBF5';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
    ctx.strokeStyle = '#E8D5F5';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.strokeRect(10, 10, canvasSize.width - 20, canvasSize.height - 20);
    ctx.setLineDash([]);
  };

  return (
    <div className="glass-card rounded-2xl sm:rounded-3xl p-3 sm:p-5 md:p-6 w-full">
      {/* Canvas */}
      <div ref={containerRef} className="relative rounded-xl sm:rounded-2xl overflow-hidden border-2 border-pink-200/50" style={{ height: 'clamp(200px, 50vw, 350px)' }}>
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none cursor-crosshair rounded-xl sm:rounded-2xl"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
      </div>

      {/* Color palette */}
      <div className="mt-3 sm:mt-4">
        <p className="text-xs sm:text-sm text-gray-500 mb-1.5 sm:mb-2 font-medium">🎨 Colors</p>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 transition-transform hover:scale-110 active:scale-90 touch-manipulation ${
                color === c ? 'border-gray-800 scale-110 shadow-lg' : 'border-white'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
        </div>
      </div>

      {/* Brush size */}
      <div className="mt-3 sm:mt-4">
        <p className="text-xs sm:text-sm text-gray-500 mb-1.5 sm:mb-2 font-medium">
          🖌️ Brush Size: {brushSize}px
        </p>
        <input
          type="range"
          min="2"
          max="20"
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-full accent-pink-400 h-6"
        />
      </div>

      {/* Clear button */}
      <div className="mt-3 sm:mt-4 flex justify-center">
        <button
          onClick={clearCanvas}
          className="bg-pink-100 hover:bg-pink-200 active:bg-pink-300 text-pink-600 px-5 sm:px-6 py-2 sm:py-2.5 rounded-full 
                     font-semibold transition-colors text-xs sm:text-sm touch-manipulation min-h-[44px]"
        >
          🗑️ Clear Canvas
        </button>
      </div>
    </div>
  );
}
