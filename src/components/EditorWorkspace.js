import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Layers,
  Sliders,
  Type,
  Square,
  PenTool,
  Cpu,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Download,
  Save,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Sparkles,
  SlidersHorizontal,
  Check,
  Move,
  ChevronUp,
  ChevronDown,
  Maximize,
  RotateCw,
  RefreshCw,
} from "lucide-react";
import CanvasView from "./CanvasView";
import AiToolsModal from "./AiToolsModal";

// Default visual adjustments
const DEFAULT_ADJUSTMENTS = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  exposure: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  invert: 0,
};

export default function EditorWorkspace({
  template,
  onBackToLanding,
  onSaveProject,
}) {
  const [projectName, setProjectName] = useState("Untitled Project");
  const [layers, setLayers] = useState([]);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [activeTab, setActiveTab] = useState("adjustments"); // 'adjustments' | 'filters' | 'text' | 'shapes' | 'draw' | 'ai'
  const [zoom, setZoom] = useState(100);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [showBefore, setShowBefore] = useState(false);
  const [canvasColor, setCanvasColor] = useState("#1e293b");

  // Drawing tool specific states
  const [brushColor, setBrushColor] = useState("#ec4899");
  const [brushSize, setBrushSize] = useState(8);
  const [brushOpacity, setBrushOpacity] = useState(100);

  // Selected filter state
  const [activeFilter, setActiveFilter] = useState("none");

  const fileInputRef = useRef(null);

  // Push state to history
  const pushToHistory = (newLayers) => {
    const updatedHistory = history.slice(0, historyIndex + 1);
    updatedHistory.push(JSON.stringify(newLayers));
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setLayers(JSON.parse(history[prevIndex]));
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setLayers(JSON.parse(history[nextIndex]));
    }
  };

  // Initialize workspace templates or empty state
  useEffect(() => {
    if (template) {
      if (template.isProject) {
        // Load saved project
        const data = template.data;
        setProjectName(data.name || "Saved Project");
        setLayers(data.layers || []);
        pushToHistory(data.layers || []);
      } else {
        // Load pre-made templates
        setProjectName(template.name);
        const initialLayers = [
          {
            id: "layer-bg",
            type: "image",
            name: "Background Photo",
            src: template.image,
            visible: true,
            opacity: 100,
            x: 50,
            y: 50,
            width: 500,
            height: 400,
            rotation: 0,
            adjustments: { ...DEFAULT_ADJUSTMENTS },
          },
        ];

        if (template.id === "cyberpunk") {
          initialLayers[0].adjustments.hueRotate = 300;
          initialLayers[0].adjustments.contrast = 140;
          initialLayers.push({
            id: "layer-text-1",
            type: "text",
            name: "Neon Title",
            text: "NEON FUTURE",
            fontSize: 48,
            color: "#06b6d4",
            fontFamily: "Impact",
            align: "center",
            bold: true,
            italic: false,
            visible: true,
            opacity: 100,
            x: 100,
            y: 300,
            width: 400,
            height: 80,
            rotation: -5,
          });
        } else if (template.id === "minimalist") {
          initialLayers[0].adjustments.sepia = 40;
          initialLayers[0].adjustments.brightness = 95;
          initialLayers.push({
            id: "layer-text-1",
            type: "text",
            name: "Magazine Header",
            text: "V O G U E",
            fontSize: 64,
            color: "#ffffff",
            fontFamily: "Georgia",
            align: "center",
            bold: true,
            italic: true,
            visible: true,
            opacity: 90,
            x: 100,
            y: 50,
            width: 400,
            height: 100,
            rotation: 0,
          });
        }

        setLayers(initialLayers);
        pushToHistory(initialLayers);
      }
    } else {
      // Fresh template
      const baseLayers = [];
      setLayers(baseLayers);
      pushToHistory(baseLayers);
    }
  }, [template]);

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImgLayer = {
          id: `layer-${Date.now()}`,
          type: "image",
          name: file.name.substring(0, 15) || "Uploaded Image",
          src: event.target.result,
          visible: true,
          opacity: 100,
          x: 100,
          y: 100,
          width: 400,
          height: 300,
          rotation: 0,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        };
        const updated = [...layers, newImgLayer];
        setLayers(updated);
        setSelectedLayerId(newImgLayer.id);
        pushToHistory(updated);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Text Layer
  const addTextLayer = () => {
    const newTextLayer = {
      id: `layer-${Date.now()}`,
      type: "text",
      name: "Text Layer",
      text: "Double click to edit",
      fontSize: 28,
      color: "#ffffff",
      fontFamily: "Arial",
      align: "center",
      bold: false,
      italic: false,
      visible: true,
      opacity: 100,
      x: 150,
      y: 150,
      width: 300,
      height: 60,
      rotation: 0,
    };
    const updated = [...layers, newTextLayer];
    setLayers(updated);
    setSelectedLayerId(newTextLayer.id);
    pushToHistory(updated);
  };

  // Add Shape Layer
  const addShapeLayer = (shapeType) => {
    const newShapeLayer = {
      id: `layer-${Date.now()}`,
      type: "shape",
      name: `${shapeType.toUpperCase()} Shape`,
      shapeType: shapeType, // 'rect', 'circle', 'triangle', 'arrow'
      fill: "#3b82f6",
      stroke: "#ffffff",
      strokeWidth: 2,
      visible: true,
      opacity: 100,
      x: 200,
      y: 200,
      width: 150,
      height: 150,
      rotation: 0,
    };
    const updated = [...layers, newShapeLayer];
    setLayers(updated);
    setSelectedLayerId(newShapeLayer.id);
    pushToHistory(updated);
  };

  // Update Layer Property
  const updateLayerProperty = (layerId, prop, value) => {
    const updated = layers.map((layer) => {
      if (layer.id === layerId) {
        return { ...layer, [prop]: value };
      }
      return layer;
    });
    setLayers(updated);
  };

  // Trigger history push on slider release or general change
  const commitLayerChanges = () => {
    pushToHistory(layers);
  };

  // Update adjustments for specific image layer
  const updateAdjustment = (layerId, key, val) => {
    const updated = layers.map((layer) => {
      if (layer.id === layerId && layer.type === "image") {
        return {
          ...layer,
          adjustments: {
            ...layer.adjustments,
            [key]: val,
          },
        };
      }
      return layer;
    });
    setLayers(updated);
  };

  // Apply Global Filter Presets to selected image layer
  const applyFilterPreset = (filterName) => {
    setActiveFilter(filterName);
    const selected = layers.find((l) => l.id === selectedLayerId);
    if (!selected || selected.type !== "image") return;

    let base = { ...DEFAULT_ADJUSTMENTS };

    switch (filterName) {
      case "vintage":
        base.sepia = 50;
        base.contrast = 90;
        base.brightness = 105;
        base.saturation = 85;
        break;
      case "cinematic":
        base.contrast = 130;
        base.saturation = 110;
        base.exposure = 95;
        base.hueRotate = 10;
        break;
      case "noir":
        base.grayscale = 100;
        base.contrast = 140;
        base.brightness = 90;
        break;
      case "cyberpunk":
        base.hueRotate = 290;
        base.saturation = 150;
        base.contrast = 120;
        break;
      case "warm":
        base.sepia = 25;
        base.saturation = 120;
        base.brightness = 105;
        break;
      case "cool":
        base.hueRotate = 190;
        base.saturation = 110;
        base.brightness = 95;
        break;
      case "sunset":
        base.sepia = 30;
        base.hueRotate = 340;
        base.contrast = 115;
        base.saturation = 130;
        break;
      default:
        break;
    }

    const updated = layers.map((layer) => {
      if (layer.id === selectedLayerId) {
        return { ...layer, adjustments: base };
      }
      return layer;
    });
    setLayers(updated);
    pushToHistory(updated);
  };

  // Delete Layer
  const deleteLayer = (id) => {
    const filtered = layers.filter((l) => l.id !== id);
    setLayers(filtered);
    if (selectedLayerId === id) {
      setSelectedLayerId(filtered[0]?.id || null);
    }
    pushToHistory(filtered);
  };

  // Re-order Layers
  const moveLayerOrder = (index, direction) => {
    if (direction === "up" && index < layers.length - 1) {
      const copy = [...layers];
      const temp = copy[index];
      copy[index] = copy[index + 1];
      copy[index + 1] = temp;
      setLayers(copy);
      pushToHistory(copy);
    } else if (direction === "down" && index > 0) {
      const copy = [...layers];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      setLayers(copy);
      pushToHistory(copy);
    }
  };

  // Trigger simulated AI enhancements
  const handleAiAction = (actionType) => {
    setIsAiModalOpen(false);
    const selected = layers.find((l) => l.id === selectedLayerId);
    if (!selected) return;

    let updatedLayers = [...layers];

    if (actionType === "bg-remover") {
      // Simulate background removal by masking or applying custom alpha border
      updatedLayers = layers.map((l) => {
        if (l.id === selectedLayerId) {
          return {
            ...l,
            name: `AI Cutout - ${l.name}`,
            isAiBgRemoved: true,
          };
        }
        return l;
      });
    } else if (actionType === "enhancer") {
      // Dynamic exposure & levels balance
      updatedLayers = layers.map((l) => {
        if (l.id === selectedLayerId && l.type === "image") {
          return {
            ...l,
            adjustments: {
              ...l.adjustments,
              brightness: 110,
              contrast: 125,
              saturation: 115,
              exposure: 105,
            },
          };
        }
        return l;
      });
    } else if (actionType === "upscale") {
      // Upscale visual size
      updatedLayers = layers.map((l) => {
        if (l.id === selectedLayerId) {
          return {
            ...l,
            width: Math.round(l.width * 1.5),
            height: Math.round(l.height * 1.5),
          };
        }
        return l;
      });
    } else if (actionType === "style-transfer") {
      // Apply gorgeous artistic hue curves
      updatedLayers = layers.map((l) => {
        if (l.id === selectedLayerId && l.type === "image") {
          return {
            ...l,
            adjustments: {
              ...l.adjustments,
              hueRotate: 140,
              saturation: 160,
              contrast: 130,
            },
          };
        }
        return l;
      });
    }

    setLayers(updatedLayers);
    pushToHistory(updatedLayers);
  };

  // Save project to LocalStorage
  const handleSave = () => {
    const project = {
      id: template?.data?.id || `proj-${Date.now()}`,
      name: projectName,
      layers: layers,
      updatedAt: new Date().toISOString(),
    };
    onSaveProject(project);
    alert("Project auto-saved successfully to local storage!");
  };

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 select-none">
      {/* Top Header Bar */}
      <header className="min-h-14 border-b border-slate-900 bg-slate-950 px-3 sm:px-4 flex items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onBackToLanding}
            className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="h-5 w-px bg-slate-800 hidden sm:block"></div>

          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="bg-transparent font-semibold text-sm text-slate-200 max-w-[120px] sm:max-w-xs focus:outline-none"
          />

          <span className="hidden xs:block text-xs bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
            Draft
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={handleUndo}
            className="p-2 hover:bg-slate-900 rounded-lg text-slate-400">
            <Undo2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleRedo}
            className="p-2 hover:bg-slate-900 rounded-lg text-slate-400">
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            onClick={handleSave}
            className="hidden sm:flex items-center gap-1 bg-slate-900 px-3 py-1.5 rounded-lg text-xs">
            <Save className="w-3.5 h-3.5" />
            Save
          </button>

          <button
            onClick={() => window.triggerCanvasDownload?.()}
            className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white px-3 py-1.5 rounded-lg text-xs">
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline ml-1">Export</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative flex-col lg:flex-row">
        {/* Left Toolbar (Tool Switcher) */}
        <aside
          className="
w-full h-14 
lg:w-16 lg:h-auto
border-r border-slate-900 
bg-slate-950/80 
flex lg:flex-col 
items-center 
justify-center
lg:justify-start
py-2 lg:py-4 
gap-2
">
          <button
            onClick={() => setActiveTab("adjustments")}
            className={`p-3 rounded-xl transition-all ${activeTab === "adjustments" ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
            title="Adjustments & Levels">
            <Sliders className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab("filters")}
            className={`p-3 rounded-xl transition-all ${activeTab === "filters" ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
            title="Aesthetic Filters">
            <SlidersHorizontal className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab("text")}
            className={`p-3 rounded-xl transition-all ${activeTab === "text" ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
            title="Typography Layers">
            <Type className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab("shapes")}
            className={`p-3 rounded-xl transition-all ${activeTab === "shapes" ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
            title="Vector Geometric Shapes">
            <Square className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActiveTab("draw")}
            className={`p-3 rounded-xl transition-all ${activeTab === "draw" ? "bg-violet-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white"}`}
            title="Freehand Painter">
            <PenTool className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsAiModalOpen(true)}
            className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-violet-500 text-cyan-400 hover:text-cyan-300 transition-all mt-auto"
            title="AI Creative Suite">
            <Cpu className="w-5 h-5 animate-pulse" />
          </button>
        </aside>

        {/* Center Canvas Stage */}
        <main
          className="
flex-1 
bg-slate-900 
relative 
flex 
items-center 
justify-center 
overflow-hidden 
p-3 sm:p-6
">
          {/* Canvas Color Customizer */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-lg p-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 px-1">
              Stage BG:
            </span>
            <input
              type="color"
              value={canvasColor}
              onChange={(e) => setCanvasColor(e.target.value)}
              className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
            />
          </div>

          {/* Canvas Wrapper */}
          <div
            className="relative flex items-center justify-center"
            style={{
              transform: `scale(${zoom / 100})`,
              transition: "transform 0.15s ease-out",
            }}>
            {layers.length === 0 ?
              <div className="border-2 border-dashed border-slate-700 bg-slate-950 p-12 rounded-3xl text-center max-w-md">
                <div className="w-16 h-16 bg-violet-600/10 text-violet-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-white mb-2">
                  Your Canvas is Empty
                </h3>
                <p className="text-sm text-slate-400 mb-6">
                  Upload an image, apply gorgeous templates, or add dynamic
                  shapes/text to get started.
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-all">
                  Upload Image
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            : <CanvasView
                layers={layers}
                setLayers={setLayers}
                selectedLayerId={selectedLayerId}
                setSelectedLayerId={setSelectedLayerId}
                showBefore={showBefore}
                canvasColor={canvasColor}
                drawColor={brushColor}
                drawSize={brushSize}
                drawOpacity={brushOpacity}
                isDrawingMode={activeTab === "draw"}
                onCommitChanges={commitLayerChanges}
              />
            }
          </div>
        </main>

        {/* Right Sidebar (Dynamic Inspector + Layer Stack) */}
        <aside
          className="
w-full 
lg:w-80
max-h-[45vh]
lg:max-h-none
border-l 
border-slate-900 
bg-slate-950/95 
flex 
flex-col 
overflow-y-auto
">
          {/* Top Inspector Panel */}
          <div className="p-5 border-b border-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm tracking-wide text-slate-300 uppercase">
                Properties
              </h3>
              {selectedLayer && (
                <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded capitalize">
                  {selectedLayer.type}
                </span>
              )}
            </div>

            {!selectedLayer ?
              <div className="text-center py-8 text-slate-500 border border-dashed border-slate-900 rounded-xl">
                <p className="text-xs">Select a layer to adjust properties</p>
              </div>
            : <div className="space-y-6">
                {/* Shared Properties: Opacity, Scale */}
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Layer Opacity</span>
                    <span>{selectedLayer.opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={selectedLayer.opacity}
                    onChange={(e) =>
                      updateLayerProperty(
                        selectedLayer.id,
                        "opacity",
                        parseInt(e.target.value),
                      )
                    }
                    onMouseUp={commitLayerChanges}
                    className="w-full accent-violet-500"
                  />
                </div>

                {/* TAB CONTENT: ADJUSTMENTS (Image Layers) */}
                {activeTab === "adjustments" &&
                  selectedLayer.type === "image" && (
                    <div className="space-y-4">
                      <div className="text-xs font-semibold text-violet-400 mb-3">
                        Color Adjustments
                      </div>
                      {Object.keys(DEFAULT_ADJUSTMENTS).map((adj) => (
                        <div key={adj}>
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span className="capitalize">
                              {adj.replace(/([A-Z])/g, " $1")}
                            </span>
                            <span>
                              {selectedLayer.adjustments?.[adj] ??
                                DEFAULT_ADJUSTMENTS[adj]}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={
                              adj === "blur" ? 0
                              : adj === "hueRotate" ?
                                0
                              : 0
                            }
                            max={
                              adj === "blur" ? 20
                              : adj === "hueRotate" ?
                                360
                              : (
                                adj === "brightness" ||
                                adj === "contrast" ||
                                adj === "saturation" ||
                                adj === "exposure"
                              ) ?
                                200
                              : 100
                            }
                            value={
                              selectedLayer.adjustments?.[adj] ??
                              DEFAULT_ADJUSTMENTS[adj]
                            }
                            onChange={(e) =>
                              updateAdjustment(
                                selectedLayer.id,
                                adj,
                                parseInt(e.target.value),
                              )
                            }
                            onMouseUp={commitLayerChanges}
                            className="w-full accent-violet-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                {/* TAB CONTENT: FILTERS */}
                {activeTab === "filters" && selectedLayer.type === "image" && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-violet-400 mb-2">
                      Filter Presets
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "none", label: "None" },
                        { id: "vintage", label: "Vintage Sepia" },
                        { id: "cinematic", label: "Cinematic" },
                        { id: "noir", label: "Noir B&W" },
                        { id: "cyberpunk", label: "Cyberpunk" },
                        { id: "warm", label: "Warm Glow" },
                        { id: "cool", label: "Cool Frost" },
                        { id: "sunset", label: "Sunset" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => applyFilterPreset(f.id)}
                          className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-all ${activeFilter === f.id ? "bg-violet-600/20 border-violet-500 text-white" : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"}`}>
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB CONTENT: TEXT OPTIONS */}
                {selectedLayer.type === "text" && (
                  <div className="space-y-4">
                    <div className="text-xs font-semibold text-violet-400">
                      Text Properties
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Edit Content
                      </label>
                      <textarea
                        value={selectedLayer.text}
                        onChange={(e) =>
                          updateLayerProperty(
                            selectedLayer.id,
                            "text",
                            e.target.value,
                          )
                        }
                        onBlur={commitLayerChanges}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-violet-500"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">
                          Font Family
                        </label>
                        <select
                          value={selectedLayer.fontFamily}
                          onChange={(e) => {
                            updateLayerProperty(
                              selectedLayer.id,
                              "fontFamily",
                              e.target.value,
                            );
                            commitLayerChanges();
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none">
                          <option value="Arial">Arial</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Courier New">Courier New</option>
                          <option value="Impact">Impact</option>
                          <option value="Comic Sans MS">Comic Sans MS</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 block mb-1">
                          Font Size ({selectedLayer.fontSize}px)
                        </label>
                        <input
                          type="number"
                          value={selectedLayer.fontSize}
                          onChange={(e) =>
                            updateLayerProperty(
                              selectedLayer.id,
                              "fontSize",
                              parseInt(e.target.value) || 12,
                            )
                          }
                          onBlur={commitLayerChanges}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Text Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={selectedLayer.color}
                          onChange={(e) =>
                            updateLayerProperty(
                              selectedLayer.id,
                              "color",
                              e.target.value,
                            )
                          }
                          onBlur={commitLayerChanges}
                          className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                        />
                        <span className="text-xs text-slate-300 font-mono">
                          {selectedLayer.color}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          updateLayerProperty(
                            selectedLayer.id,
                            "bold",
                            !selectedLayer.bold,
                          );
                          commitLayerChanges();
                        }}
                        className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${selectedLayer.bold ? "bg-violet-600/20 border-violet-500 text-white" : "bg-slate-900 border-slate-800 text-slate-400"}`}>
                        Bold
                      </button>
                      <button
                        onClick={() => {
                          updateLayerProperty(
                            selectedLayer.id,
                            "italic",
                            !selectedLayer.italic,
                          );
                          commitLayerChanges();
                        }}
                        className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${selectedLayer.italic ? "bg-violet-600/20 border-violet-500 text-white" : "bg-slate-900 border-slate-800 text-slate-400"}`}>
                        Italic
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT: SHAPE OPTIONS */}
                {selectedLayer.type === "shape" && (
                  <div className="space-y-4">
                    <div className="text-xs font-semibold text-violet-400">
                      Shape Style
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Fill Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={selectedLayer.fill}
                          onChange={(e) =>
                            updateLayerProperty(
                              selectedLayer.id,
                              "fill",
                              e.target.value,
                            )
                          }
                          onBlur={commitLayerChanges}
                          className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                        />
                        <span className="text-xs text-slate-300 font-mono">
                          {selectedLayer.fill}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Stroke Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={selectedLayer.stroke}
                          onChange={(e) =>
                            updateLayerProperty(
                              selectedLayer.id,
                              "stroke",
                              e.target.value,
                            )
                          }
                          onBlur={commitLayerChanges}
                          className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                        />
                        <span className="text-xs text-slate-300 font-mono">
                          {selectedLayer.stroke}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Stroke Width</span>
                        <span>{selectedLayer.strokeWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={selectedLayer.strokeWidth}
                        onChange={(e) =>
                          updateLayerProperty(
                            selectedLayer.id,
                            "strokeWidth",
                            parseInt(e.target.value),
                          )
                        }
                        onMouseUp={commitLayerChanges}
                        className="w-full accent-violet-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            }
          </div>

          {/* Quick Creator Triggers for Text & Shapes in Left Tabs */}
          <div className="p-5 border-t border-slate-900 bg-slate-950/40">
            {activeTab === "text" && (
              <div className="space-y-2">
                <button
                  onClick={addTextLayer}
                  className="w-full bg-violet-600 hover:bg-violet-500 text-white py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span>Add Text Layer</span>
                </button>
              </div>
            )}

            {activeTab === "shapes" && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  Choose Vector Shape
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "rect", label: "Rectangle" },
                    { id: "circle", label: "Circle" },
                    { id: "triangle", label: "Triangle" },
                    { id: "arrow", label: "Arrow" },
                  ].map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => addShapeLayer(sh.id)}
                      className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg text-xs font-medium text-center transition-all">
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "draw" && (
              <div className="space-y-4">
                <div className="text-xs font-semibold text-pink-400">
                  Brush Settings
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">
                    Brush Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={brushColor}
                      onChange={(e) => setBrushColor(e.target.value)}
                      className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-xs text-slate-300 font-mono">
                      {brushColor}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Brush Size</span>
                    <span>{brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-full accent-pink-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Brush Opacity</span>
                    <span>{brushOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={brushOpacity}
                    onChange={(e) => setBrushOpacity(parseInt(e.target.value))}
                    className="w-full accent-pink-500"
                  />
                </div>
                <div className="text-[10px] text-slate-500 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60 leading-relaxed">
                  💡 Click and drag directly on the canvas to draw freehand.
                  Switch to other tabs to select or transform elements.
                </div>
              </div>
            )}
          </div>

          {/* Layers List Stack Manager */}
          <div className="p-5 border-t border-slate-900 flex-1 min-h-[220px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-violet-400" />
                  <h4 className="font-bold text-xs tracking-wider text-slate-400 uppercase">
                    Layers ({layers.length})
                  </h4>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 font-semibold"
                  title="Add Image Layer">
                  <Plus className="w-3 h-3" />
                  <span>Add Image</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                {layers.map((layer, index) => (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedLayerId(layer.id)}
                    className={`group flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer ${selectedLayerId === layer.id ? "bg-violet-600/10 border-violet-500/80" : "bg-slate-900/50 border-slate-900 hover:border-slate-800"}`}>
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-[10px] text-slate-500 font-mono w-4">
                        #{index + 1}
                      </span>
                      <span className="text-xs text-slate-200 truncate font-medium">
                        {layer.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      {/* Visibility Toggle */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateLayerProperty(
                            layer.id,
                            "visible",
                            !layer.visible,
                          );
                        }}
                        className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded">
                        {layer.visible ?
                          <Eye className="w-3 h-3" />
                        : <EyeOff className="w-3 h-3 text-red-400" />}
                      </button>
                      {/* Order buttons */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveLayerOrder(index, "up");
                        }}
                        disabled={index === layers.length - 1}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-20 disabled:pointer-events-none">
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          moveLayerOrder(index, "down");
                        }}
                        disabled={index === 0}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-20 disabled:pointer-events-none">
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteLayer(layer.id);
                        }}
                        className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-900/80 text-center">
              <p className="text-[10px] text-slate-500">
                Ctrl+Z / Ctrl+Y to Undo/Redo edits anytime
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* AI Tools Simulation Dialog Modal */}
      {isAiModalOpen && (
        <AiToolsModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          onApply={handleAiAction}
          hasSelectedLayer={!!selectedLayer}
        />
      )}
    </div>
  );
}
