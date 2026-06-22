import React, { useRef, useState, useEffect } from 'react';
import { Maximize, RotateCw } from 'lucide-react';

export default function CanvasView({
  layers,
  setLayers,
  selectedLayerId,
  setSelectedLayerId,
  showBefore,
  canvasColor,
  drawColor,
  drawSize,
  drawOpacity,
  isDrawingMode,
  onCommitChanges
}) {
  const workspaceRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPoints, setDrawPoints] = useState([]);

  // Ref for the draw overlay canvas
  const drawCanvasRef = useRef(null);

  // Handle mouse down inside canvas element
  const handleMouseDown = (e, layer) => {
    if (isDrawingMode) return;
    setSelectedLayerId(layer.id);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - layer.x,
      y: e.clientY - layer.y
    });
  };

  // Handle global mouse move for dragging layers
  const handleMouseMove = (e) => {
    if (isDragging && selectedLayerId && !isDrawingMode) {
      const updated = layers.map((layer) => {
        if (layer.id === selectedLayerId) {
          return {
            ...layer,
            x: e.clientX - dragOffset.x,
            y: e.clientY - dragOffset.y
          };
        }
        return layer;
      });
      setLayers(updated);
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      onCommitChanges();
    }
  };

  // Draw freehand functionality inside drawing tab
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw active dynamic points
    if (drawPoints.length > 0) {
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = drawSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = drawOpacity / 100;
      ctx.beginPath();
      ctx.moveTo(drawPoints[0].x, drawPoints[0].y);
      for (let i = 1; i < drawPoints.length; i++) {
        ctx.lineTo(drawPoints[i].x, drawPoints[i].y);
      }
      ctx.stroke();
    }
  }, [drawPoints, drawColor, drawSize, drawOpacity]);

  const handleDrawStart = (e) => {
    if (!isDrawingMode) return;
    setIsDrawing(true);
    const rect = drawCanvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDrawPoints([{ x, y }]);
  };

  const handleDrawMove = (e) => {
    if (!isDrawing || !isDrawingMode) return;
    const rect = drawCanvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDrawPoints((prev) => [...prev, { x, y }]);
  };

  const handleDrawEnd = () => {
    if (isDrawing) {
      setIsDrawing(false);
      // Create drawing as a persistent layer
      const newDrawLayer = {
        id: `layer-${Date.now()}`,
        type: 'drawing',
        name: 'Brush Sketch',
        points: drawPoints,
        color: drawColor,
        size: drawSize,
        opacity: drawOpacity,
        visible: true,
        x: 0,
        y: 0,
        width: 600,
        height: 500,
        rotation: 0
      };
      setLayers([...layers, newDrawLayer]);
      setDrawPoints([]);
      onCommitChanges();
    }
  };

  // Export/Download Logic (rendered into full canvas dynamically)
  useEffect(() => {
    window.triggerCanvasDownload = () => {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = 1200;
      exportCanvas.height = 900;
      const ctx = exportCanvas.getContext('2d');

      // Fill background
      ctx.fillStyle = canvasColor;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw each visible layer
      const visibleLayers = layers.filter(l => l.visible);
      let loadedImagesCount = 0;
      const imagesToLoad = visibleLayers.filter(l => l.type === 'image');

      const renderAllToCanvas = () => {
        visibleLayers.forEach((layer) => {
          ctx.save();
          ctx.globalAlpha = (layer.opacity || 100) / 100;

          // Convert coordinates scaled to export resolution (1200x900)
          const scaleX = 1200 / 600;
          const scaleY = 900 / 500;
          const x = layer.x * scaleX;
          const y = layer.y * scaleY;
          const w = layer.width * scaleX;
          const h = layer.height * scaleY;

          // Rotate around layer center
          ctx.translate(x + w / 2, y + h / 2);
          ctx.rotate((layer.rotation || 0) * Math.PI / 180);
          ctx.translate(-(x + w / 2), -(y + h / 2));

          if (layer.type === 'image') {
            const img = new Image();
            img.src = layer.src;
            
            // Apply filter context if any
            if (layer.adjustments) {
              const adj = layer.adjustments;
              ctx.filter = `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%) blur(${adj.blur}px) grayscale(${adj.grayscale}%) sepia(${adj.sepia}%) hue-rotate(${adj.hueRotate}deg) invert(${adj.invert}%)`;
            }
            
            ctx.drawImage(img, x, y, w, h);
          } else if (layer.type === 'text') {
            ctx.fillStyle = layer.color || '#ffffff';
            ctx.font = `${layer.bold ? 'bold' : ''} ${layer.italic ? 'italic' : ''} ${layer.fontSize * 1.8}px ${layer.fontFamily || 'Arial'}`;
            ctx.textAlign = layer.align || 'left';
            ctx.fillText(layer.text, x + w / 2, y + h / 2);
          } else if (layer.type === 'shape') {
            ctx.fillStyle = layer.fill || '#3b82f6';
            ctx.strokeStyle = layer.stroke || '#ffffff';
            ctx.lineWidth = (layer.strokeWidth || 2) * 2;
            
            if (layer.shapeType === 'rect') {
              ctx.fillRect(x, y, w, h);
              ctx.strokeRect(x, y, w, h);
            } else if (layer.shapeType === 'circle') {
              ctx.beginPath();
              ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, 2 * Math.PI);
              ctx.fill();
              ctx.stroke();
            } else if (layer.shapeType === 'triangle') {
              ctx.beginPath();
              ctx.moveTo(x + w / 2, y);
              ctx.lineTo(x, y + h);
              ctx.lineTo(x + w, y + h);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else if (layer.shapeType === 'arrow') {
              ctx.beginPath();
              ctx.moveTo(x, y + h / 2);
              ctx.lineTo(x + w * 0.7, y + h / 2);
              ctx.lineTo(x + w * 0.7, y);
              ctx.lineTo(x + w, y + h / 2);
              ctx.lineTo(x + w * 0.7, y + h);
              ctx.lineTo(x + w * 0.7, y + h / 2);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          } else if (layer.type === 'drawing' && layer.points) {
            ctx.strokeStyle = layer.color;
            ctx.lineWidth = layer.size * 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            const pts = layer.points;
            if (pts.length > 0) {
              ctx.moveTo(pts[0].x * scaleX, pts[0].y * scaleY);
              for (let i = 1; i < pts.length; i++) {
                ctx.lineTo(pts[i].x * scaleX, pts[i].y * scaleY);
              }
              ctx.stroke();
            }
          }
          ctx.restore();
        });

        // Download Link Trigger
        const link = document.createElement('a');
        link.download = 'pixelcraft-masterpiece.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
      };

      if (imagesToLoad.length === 0) {
        renderAllToCanvas();
      } else {
        // Ensure all images are ready before exporting
        imagesToLoad.forEach((imgLayer) => {
          const testImg = new Image();
          testImg.src = imgLayer.src;
          testImg.onload = () => {
            loadedImagesCount++;
            if (loadedImagesCount === imagesToLoad.length) {
              renderAllToCanvas();
            }
          };
        });
      }
    };
  }, [layers, canvasColor]);

  // Generate standard dynamic CSS filter string
  const getCssFilter = (layer) => {
    if (showBefore) return 'none';
    if (layer.type !== 'image' || !layer.adjustments) return 'none';
    const adj = layer.adjustments;
    return `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%) blur(${adj.blur}px) grayscale(${adj.grayscale}%) sepia(${adj.sepia}%) hue-rotate(${adj.hueRotate}deg) invert(${adj.invert}%)`;
  };

  return (
    <div 
      ref={workspaceRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="relative select-none shadow-2xl overflow-hidden rounded-lg transition-colors border border-slate-800"
      style={{
        width: '600px',
        height: '500px',
        backgroundColor: canvasColor,
        cursor: isDrawingMode ? 'crosshair' : 'default'
      }}
    >
      {/* Live Canvas Layers Stack */}
      {layers.map((layer) => {
        if (!layer.visible) return null;

        const isSelected = selectedLayerId === layer.id;
        const style = {
          position: 'absolute',
          left: `${layer.x}px`,
          top: `${layer.y}px`,
          width: `${layer.width}px`,
          height: `${layer.height}px`,
          opacity: (layer.opacity || 100) / 100,
          transform: `rotate(${layer.rotation || 0}deg)`,
          transition: isDragging && isSelected ? 'none' : 'transform 0.1s ease',
          zIndex: isSelected ? 30 : 10
        };

        return (
          <div
            key={layer.id}
            style={style}
            onMouseDown={(e) => handleMouseDown(e, layer)}
            className={`relative group ${isSelected ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-slate-900' : 'hover:ring-1 hover:ring-slate-400'}`}
          >
            {/* Image Layer Type */}
            {layer.type === 'image' && (
              <img 
                src={layer.src} 
                alt={layer.name} 
                draggable={false}
                style={{
                  filter: getCssFilter(layer),
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  clipPath: layer.isAiBgRemoved ? 'ellipse(42% 48% at 50% 50%)' : 'none'
                }}
                className="rounded-md"
              />
            )}

            {/* Text Layer Type */}
            {layer.type === 'text' && (
              <div 
                style={{
                  color: layer.color,
                  fontSize: `${layer.fontSize}px`,
                  fontFamily: layer.fontFamily,
                  textAlign: layer.align,
                  fontWeight: layer.bold ? 'bold' : 'normal',
                  fontStyle: layer.italic ? 'italic' : 'normal',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                className="break-words p-2"
              >
                {layer.text}
              </div>
            )}

            {/* Shape Layer Type */}
            {layer.type === 'shape' && (
              <div className="w-full h-full">
                {layer.shapeType === 'rect' && (
                  <div 
                    className="w-full h-full rounded" 
                    style={{ backgroundColor: layer.fill, border: `${layer.strokeWidth}px solid ${layer.stroke}` }}
                  />
                )}
                {layer.shapeType === 'circle' && (
                  <div 
                    className="w-full h-full rounded-full" 
                    style={{ backgroundColor: layer.fill, border: `${layer.strokeWidth}px solid ${layer.stroke}` }}
                  />
                )}
                {layer.shapeType === 'triangle' && (
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon 
                      points="50,5 95,95 5,95" 
                      fill={layer.fill} 
                      stroke={layer.stroke} 
                      strokeWidth={layer.strokeWidth}
                    />
                  </svg>
                )}
                {layer.shapeType === 'arrow' && (
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon 
                      points="10,40 70,40 70,15 95,50 70,85 70,60 10,60" 
                      fill={layer.fill} 
                      stroke={layer.stroke} 
                      strokeWidth={layer.strokeWidth}
                    />
                  </svg>
                )}
              </div>
            )}

            {/* Individual Layer Transformation Handles */}
            {isSelected && (
              <div className="absolute -bottom-6 right-0 bg-slate-950 text-[10px] text-slate-300 px-1.5 py-0.5 rounded-md border border-slate-800 flex items-center gap-1 shadow-lg pointer-events-auto">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const rot = ((layer.rotation || 0) + 45) % 360;
                    const updated = layers.map(l => l.id === layer.id ? { ...l, rotation: rot } : l);
                    setLayers(updated);
                    onCommitChanges();
                  }}
                  className="hover:text-cyan-400 p-0.5"
                  title="Rotate 45°"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const sz = Math.round(layer.width * 1.1);
                    const sh = Math.round(layer.height * 1.1);
                    const updated = layers.map(l => l.id === layer.id ? { ...l, width: sz, height: sh } : l);
                    setLayers(updated);
                    onCommitChanges();
                  }}
                  className="hover:text-cyan-400 p-0.5"
                  title="Scale Up"
                >
                  <Maximize className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Persistent Drawing Layer Renderer */}
      {layers.filter(l => l.type === 'drawing' && l.visible).map((drawLayer) => (
        <svg 
          key={drawLayer.id}
          className="absolute inset-0 pointer-events-none w-full h-full" 
          style={{ zIndex: 15, opacity: (drawLayer.opacity || 100) / 100 }}
        >
          <polyline
            fill="none"
            stroke={drawLayer.color}
            strokeWidth={drawLayer.size}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={drawLayer.points.map(p => `${p.x},${p.y}`).join(' ')}
          />
        </svg>
      ))}

      {/* Active Freehand Draw Canvas Layer Overlay */}
      <canvas
        ref={drawCanvasRef}
        width={600}
        height={500}
        onMouseDown={handleDrawStart}
        onMouseMove={handleDrawMove}
        onMouseUp={handleDrawEnd}
        onMouseLeave={handleDrawEnd}
        className={`absolute inset-0 z-40 ${isDrawingMode ? 'block pointer-events-auto' : 'hidden pointer-events-none'}`}
      />
    </div>
  );
}