import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Flag,
  GitBranch,
  HelpCircle,
  Layers,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COSMOS_EDGES, DECK_DEFINITIONS, SAMPRADAYA_LENSES } from '../data/cosmos';
import { CosmosCharacter, DeckId, SampradayaLens, UiLanguageCode } from '../types/scripture';
import { isTanpuraPlaying, stopTanpuraDrone, toggleTanpuraDrone } from '../utils/ambientAudio';
import {
  computeCosmosLayout,
  CosmosLayoutNode,
  getCharacterById,
  getEdgesForCharacter,
  StoryPathResult,
} from '../utils/cosmosEngine';
import { getLocalizedCharacterName, t } from '../utils/i18n';
import { CharacterCardTile } from './CharacterCardTile';
import { FeedbackModal } from './FeedbackModal';
import { Universe3DCanvas, Universe3DHandle } from './Universe3DCanvas';

interface UniverseViewProps {
  theme: 'light' | 'dark';
  uiLanguage: UiLanguageCode;
  selectedCharacterId: string | null;
  onSelectCharacter: (id: string | null) => void;
  onReadCharacter: (id: string) => void;
  onConnectCharacter: (id: string) => void;
  highlightedThread: StoryPathResult | null;
  onClearHighlightedThread: () => void;
  onReturnToThread: () => void;
}

const STARTER_IDS = ['krishna', 'shiva', 'durga', 'hanuman', 'ganesha', 'narada', 'karna', 'dhruva'];

const LENS_DESCRIPTIONS: Record<SampradayaLens, string> = {
  All: 'All 20 sacred constellations open simultaneously—from Vedic Devas and Upaniṣadic seers to Nāgas, Tīrthas, and Bhakti poet-saints.',
  Vaiṣṇava: 'Centers Viṣṇu at the origin (0,0,0) and organizes Avatāras, Lakṣmī, Ādi Śeṣa, and devotees in step-distance rings.',
  Śaiva: 'Centers Śiva atop Kailāsa at the cosmic core with Pārvatī, Gaṇeśa, Bhairava, Tantra Siddhas, and Rudra threads radiating outward.',
  Śākta: 'Centers Ādi Parāśakti at the heart of the cosmos, illuminating Durgā, Kālī, Lakṣmī, Sarasvatī, and Tīrtha lineages.',
  Smārta: 'Centers Ādi Śaṅkarācārya’s unifying Vedānta synthesis bridging Pañcāyatana worship with the Upaniṣads.',
  'Yoga & Darśana': 'Centers Maharṣi Patañjali’s inward psychology connecting Vyāsa, Ādi Śeṣa, Rājarṣi Janaka, and Nātha Siddhas.',
  'Vedic & Ṛṣi': 'Centers Ṛgveda 1.1.1’s Sacred Fire Agni at the altar origin with Indra, Varuṇa, Gāyatrī, and the ancient Ṛṣi gotras.',
  Gāṇapatya: 'Centers First-Worshipped Gaṇeśa at the cosmic threshold linking Pārvatī, Śiva, Śani, Vyāsa, and the Mahābhārata.',
};

export const UniverseView: React.FC<UniverseViewProps> = ({
  theme,
  uiLanguage,
  selectedCharacterId,
  onSelectCharacter,
  onReadCharacter,
  onConnectCharacter,
  highlightedThread,
  onClearHighlightedThread,
  onReturnToThread,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvas2dRef = useRef<HTMLCanvasElement>(null);
  const threeRef = useRef<Universe3DHandle>(null);

  const [renderMode, setRenderMode] = useState<'3d' | '2d'>('3d');
  const [activeLens, setActiveLens] = useState<SampradayaLens>('All');
  const [visibleDecks, setVisibleDecks] = useState<Set<DeckId>>(
    () => new Set(DECK_DEFINITIONS.map((d) => d.id))
  );
  const [showNames, setShowNames] = useState(true);
  const [orbitOn, setOrbitOn] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // 2D fallback camera state
  const camera2dRef = useRef({
    panX: 0,
    panY: 12,
    zoom: 0.6,
    targetPanX: 0,
    targetPanY: 12,
    targetZoom: 0.6,
  });
  const rotationRef = useRef(0);
  const scheduleRender2dRef = useRef<() => void>(() => {});
  const drag2dRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
    moved: false,
  });

  const layout = useMemo(() => computeCosmosLayout(activeLens), [activeLens]);

  const highlightedNodeIds = useMemo(() => {
    if (!highlightedThread) return new Set<string>();
    const ids = new Set<string>([highlightedThread.from.id, highlightedThread.to.id]);
    for (const step of highlightedThread.steps) {
      ids.add(step.fromChar.id);
      ids.add(step.toChar.id);
    }
    return ids;
  }, [highlightedThread]);

  const highlightedEdgeIds = useMemo(() => {
    if (!highlightedThread) return new Set<string>();
    return new Set(highlightedThread.steps.map((s) => s.edge.id));
  }, [highlightedThread]);

  const selectedCharacter = useMemo(
    () => (selectedCharacterId ? getCharacterById(selectedCharacterId) ?? null : null),
    [selectedCharacterId]
  );

  const selectedConnections = useMemo(() => {
    if (!selectedCharacterId) return [];
    return getEdgesForCharacter(selectedCharacterId)
      .map((edge) => {
        const partnerId = edge.from === selectedCharacterId ? edge.to : edge.from;
        return {
          edge,
          partner: getCharacterById(partnerId),
        };
      })
      .filter((item): item is { edge: (typeof COSMOS_EDGES)[number]; partner: CosmosCharacter } =>
        Boolean(item.partner)
      );
  }, [selectedCharacterId]);

  // Clean up ambient sound if component unmounts
  useEffect(() => {
    setSoundOn(isTanpuraPlaying());
    return () => {
      stopTanpuraDrone();
    };
  }, []);

  const focusNode = useCallback(
    (charId: string, zoomLevel = 1.2) => {
      const node = layout.nodeMap.get(charId);
      if (!node) return;
      if (renderMode === '3d') {
        threeRef.current?.flyToPoint(node.x, node.y, node.z, 420);
      } else {
        const cos = Math.cos(rotationRef.current);
        const sin = Math.sin(rotationRef.current);
        const rx = node.x * cos - node.y * sin;
        const ry = node.x * sin + node.y * cos;
        camera2dRef.current.targetPanX = -rx;
        camera2dRef.current.targetPanY = -ry;
        camera2dRef.current.targetZoom = zoomLevel;
        scheduleRender2dRef.current();
      }
    },
    [layout, renderMode]
  );

  // Re-center camera cleanly whenever Sampradaya Lens re-clusters the cosmos
  const handleSelectLens = (lens: SampradayaLens) => {
    setActiveLens(lens);
    if (renderMode === '3d') {
      threeRef.current?.reset();
    } else {
      camera2dRef.current.targetPanX = 0;
      camera2dRef.current.targetPanY = 0;
      camera2dRef.current.targetZoom = lens === 'All' ? 0.58 : 0.72;
      scheduleRender2dRef.current();
    }
  };

  useEffect(() => {
    if (highlightedThread) {
      if (renderMode === '3d') {
        threeRef.current?.fitAll();
      } else {
        camera2dRef.current.targetPanX = 0;
        camera2dRef.current.targetPanY = 12;
        camera2dRef.current.targetZoom = 0.72;
        scheduleRender2dRef.current();
      }
    }
  }, [highlightedThread, renderMode]);

  useEffect(() => {
    if (selectedCharacterId) {
      focusNode(selectedCharacterId, Math.max(camera2dRef.current.targetZoom, 1.05));
    }
  }, [selectedCharacterId, focusNode]);

  const handleZoomBy = useCallback(
    (factor: number) => {
      if (renderMode === '3d') {
        threeRef.current?.zoomBy(factor);
      } else {
        camera2dRef.current.targetZoom = Math.min(
          2.8,
          Math.max(0.36, camera2dRef.current.targetZoom * factor)
        );
        scheduleRender2dRef.current();
      }
    },
    [renderMode]
  );

  const handleFitAll = useCallback(() => {
    if (renderMode === '3d') {
      threeRef.current?.fitAll();
    } else {
      camera2dRef.current.targetPanX = 0;
      camera2dRef.current.targetPanY = 12;
      camera2dRef.current.targetZoom = 0.56;
      scheduleRender2dRef.current();
    }
  }, [renderMode]);

  const handleResetView = useCallback(() => {
    onSelectCharacter(null);
    onClearHighlightedThread();
    rotationRef.current = 0;
    if (renderMode === '3d') {
      threeRef.current?.reset();
    } else {
      camera2dRef.current.targetPanX = 0;
      camera2dRef.current.targetPanY = 12;
      camera2dRef.current.targetZoom = 0.6;
      scheduleRender2dRef.current();
    }
  }, [onClearHighlightedThread, onSelectCharacter, renderMode]);

  const handleToggleSound = useCallback(() => {
    const next = toggleTanpuraDrone();
    setSoundOn(next);
  }, []);

  // Keyboard shortcuts: +, -, 0, R, Arrow keys, D, M, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomBy(1.22);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleZoomBy(0.82);
      } else if (e.key === '0') {
        e.preventDefault();
        handleFitAll();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetView();
      } else if (e.key === 'ArrowLeft') {
        if (renderMode === '3d') threeRef.current?.panBy(-65, 0);
        else {
          camera2dRef.current.targetPanX += 65;
          scheduleRender2dRef.current();
        }
      } else if (e.key === 'ArrowRight') {
        if (renderMode === '3d') threeRef.current?.panBy(65, 0);
        else {
          camera2dRef.current.targetPanX -= 65;
          scheduleRender2dRef.current();
        }
      } else if (e.key === 'ArrowUp') {
        if (renderMode === '3d') threeRef.current?.panBy(0, 65);
        else {
          camera2dRef.current.targetPanY += 65;
          scheduleRender2dRef.current();
        }
      } else if (e.key === 'ArrowDown') {
        if (renderMode === '3d') threeRef.current?.panBy(0, -65);
        else {
          camera2dRef.current.targetPanY -= 65;
          scheduleRender2dRef.current();
        }
      } else if (e.key === 'd' || e.key === 'D') {
        setOrbitOn((v) => !v);
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleSound();
      } else if (e.key === 'Escape') {
        if (feedbackOpen) setFeedbackOpen(false);
        else if (guideOpen) setGuideOpen(false);
        else if (legendOpen) setLegendOpen(false);
        else if (selectedCharacterId) onSelectCharacter(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    feedbackOpen,
    guideOpen,
    handleFitAll,
    handleResetView,
    handleToggleSound,
    handleZoomBy,
    legendOpen,
    onSelectCharacter,
    renderMode,
    selectedCharacterId,
  ]);

  // 2D Canvas Render Loop (active only when renderMode === '2d')
  useEffect(() => {
    if (renderMode !== '2d') return;
    const canvas = canvas2dRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = container.clientWidth;
    let height = container.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      scheduleRender();
    };

    const dustStars = Array.from({ length: 140 }, (_, idx) => {
      const a = ((idx * 97 + 13) % 1000) / 1000;
      const b = ((idx * 233 + 71) % 1000) / 1000;
      const s = 0.6 + ((idx * 37) % 12) / 10;
      return { x: (a - 0.5) * 2600, y: (b - 0.5) * 1800, r: s };
    });

    const isDark = theme === 'dark';

    const drawFrame = () => {
      animId = 0;
      if (orbitOn) {
        rotationRef.current += 0.0008;
      }

      const cam = camera2dRef.current;
      const dx = cam.targetPanX - cam.panX;
      const dy = cam.targetPanY - cam.panY;
      const dz = cam.targetZoom - cam.zoom;
      const settling = Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(dz) > 0.002;

      if (settling) {
        cam.panX += dx * 0.22;
        cam.panY += dy * 0.22;
        cam.zoom += dz * 0.22;
      } else {
        cam.panX = cam.targetPanX;
        cam.panY = cam.targetPanY;
        cam.zoom = cam.targetZoom;
      }

      const cos = Math.cos(rotationRef.current);
      const sin = Math.sin(rotationRef.current);
      const toScreen = (wx: number, wy: number) => {
        const rx = wx * cos - wy * sin;
        const ry = wx * sin + wy * cos;
        return {
          sx: width / 2 + (rx + cam.panX) * cam.zoom,
          sy: height / 2 + (ry + cam.panY) * cam.zoom,
        };
      };

      ctx.save();
      ctx.scale(dpr, dpr);

      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      if (isDark) {
        grad.addColorStop(0, '#18130F');
        grad.addColorStop(1, '#090807');
      } else {
        grad.addColorStop(0, '#FAF7F1');
        grad.addColorStop(1, '#ECE3D3');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = isDark ? 'rgba(212, 175, 55, 0.08)' : 'rgba(139, 98, 43, 0.13)';
      ctx.lineWidth = 1;
      for (const r of layout.rings) {
        const center = toScreen(0, 0);
        ctx.beginPath();
        ctx.ellipse(
          center.sx,
          center.sy,
          r * cam.zoom,
          r * (layout.centerAnchorId ? 0.84 : 0.78) * cam.zoom,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      for (const star of dustStars) {
        const p = toScreen(star.x, star.y);
        if (p.sx < -20 || p.sx > width + 20 || p.sy < -20 || p.sy > height + 20) continue;
        ctx.fillStyle = isDark ? 'rgba(242, 236, 225, 0.22)' : 'rgba(140, 108, 66, 0.18)';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const activeFocusId = selectedCharacterId || hoveredId;
      const activeNeighborSet = new Set<string>();
      if (activeFocusId) {
        activeNeighborSet.add(activeFocusId);
        for (const e of getEdgesForCharacter(activeFocusId)) {
          activeNeighborSet.add(e.from);
          activeNeighborSet.add(e.to);
        }
      }

      const normalSegments: Array<[number, number, number, number]> = [];
      const focusSegments: Array<[number, number, number, number]> = [];
      const threadSegments: Array<[number, number, number, number]> = [];

      for (const edge of COSMOS_EDGES) {
        const n1 = layout.nodeMap.get(edge.from);
        const n2 = layout.nodeMap.get(edge.to);
        if (!n1 || !n2) continue;
        if (!visibleDecks.has(n1.deck.id) || !visibleDecks.has(n2.deck.id)) continue;

        const p1 = toScreen(n1.x, n1.y);
        const p2 = toScreen(n2.x, n2.y);

        const isThreadEdge = highlightedEdgeIds.has(edge.id);
        const isFocusEdge =
          Boolean(activeFocusId) && (edge.from === activeFocusId || edge.to === activeFocusId);

        if (isThreadEdge) {
          threadSegments.push([p1.sx, p1.sy, p2.sx, p2.sy]);
        } else if (isFocusEdge) {
          focusSegments.push([p1.sx, p1.sy, p2.sx, p2.sy]);
        } else {
          if (
            (p1.sx < -40 && p2.sx < -40) ||
            (p1.sx > width + 40 && p2.sx > width + 40) ||
            (p1.sy < -40 && p2.sy < -40) ||
            (p1.sy > height + 40 && p2.sy > height + 40)
          ) {
            continue;
          }
          normalSegments.push([p1.sx, p1.sy, p2.sx, p2.sy]);
        }
      }

      if (normalSegments.length > 0) {
        const dimmed = Boolean(activeFocusId) || highlightedEdgeIds.size > 0;
        ctx.strokeStyle = isDark
          ? dimmed
            ? 'rgba(255, 255, 255, 0.035)'
            : 'rgba(242, 236, 225, 0.11)'
          : dimmed
            ? 'rgba(35, 23, 15, 0.045)'
            : 'rgba(35, 23, 15, 0.13)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of normalSegments) {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      if (focusSegments.length > 0) {
        ctx.strokeStyle = isDark ? 'rgba(229, 154, 60, 0.65)' : 'rgba(200, 90, 23, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of focusSegments) {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      if (threadSegments.length > 0) {
        ctx.strokeStyle = isDark ? '#F6B84B' : '#C85A17';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (const [x1, y1, x2, y2] of threadSegments) {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      }

      if (!layout.centerAnchorId) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const cluster of layout.clusters) {
          if (!visibleDecks.has(cluster.deck.id)) continue;
          const pos = toScreen(cluster.x, cluster.y - 10);
          const alpha =
            activeFocusId || highlightedEdgeIds.size > 0
              ? isDark
                ? 0.3
                : 0.38
              : isDark
                ? 0.78
                : 0.85;
          ctx.fillStyle = isDark
            ? `rgba(218, 188, 128, ${alpha})`
            : `rgba(110, 62, 24, ${alpha})`;
          ctx.font = `600 ${Math.max(11.5, Math.min(16, 13.5 * cam.zoom + 3))}px "Cormorant Garamond", Georgia, serif`;
          ctx.fillText(cluster.deck.name, pos.sx, pos.sy);
        }
      }

      const labelBoxes2d: Array<{ x: number; y: number }> = [];
      let ambientCount2d = 0;

      for (const node of layout.nodes) {
        if (!visibleDecks.has(node.deck.id)) continue;
        const pos = toScreen(node.x, node.y);
        if (pos.sx < -80 || pos.sx > width + 80 || pos.sy < -80 || pos.sy > height + 80) continue;

        const isSelected = node.character.id === selectedCharacterId;
        const isHovered = node.character.id === hoveredId;
        const isInThread = highlightedNodeIds.has(node.character.id);
        const isNeighbor = activeNeighborSet.has(node.character.id);
        const isCenterAnchor = node.character.id === layout.centerAnchorId;

        const baseColor = isDark ? node.deck.darkColor : node.deck.lightColor;
        const dimmedByFilter = !node.matchesLens && !isSelected && !isInThread;
        const dimmedByFocus =
          ((Boolean(activeFocusId) && !isNeighbor) ||
            (highlightedNodeIds.size > 0 && !isInThread)) &&
          !isHovered;

        const nodeAlpha = dimmedByFilter ? 0.18 : dimmedByFocus ? 0.28 : 1;
        const r = Math.max(3.5, node.radius * Math.min(1.35, Math.max(0.7, cam.zoom)));

        ctx.save();
        ctx.globalAlpha = nodeAlpha;
        ctx.fillStyle =
          isSelected || isInThread || isCenterAnchor
            ? isDark
              ? '#FFF2D6'
              : '#C85A17'
            : baseColor;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, isSelected || isCenterAnchor ? r * 1.35 : r, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected || isInThread || isHovered || isCenterAnchor) {
          ctx.strokeStyle = isDark ? '#F6B84B' : '#23170F';
          ctx.lineWidth = isSelected || isCenterAnchor ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.arc(pos.sx, pos.sy, r * 1.85, 0, Math.PI * 2);
          ctx.stroke();
        }

        const isFocusTier = isSelected || isHovered || isInThread || isNeighbor || isCenterAnchor;
        let shouldShowLabel =
          isFocusTier ||
          (showNames && (cam.zoom >= 0.85 || node.character.featured || node.linkCount >= 4));

        if (shouldShowLabel && !isFocusTier) {
          if (
            ambientCount2d >= 48 ||
            labelBoxes2d.some((b) => Math.abs(b.x - pos.sx) < 74 && Math.abs(b.y - pos.sy) < 20)
          ) {
            shouldShowLabel = false;
          } else {
            ambientCount2d++;
            labelBoxes2d.push({ x: pos.sx, y: pos.sy });
          }
        }

        if (shouldShowLabel) {
          ctx.font =
            isSelected || isInThread || isCenterAnchor
              ? '600 13px "Plus Jakarta Sans", sans-serif'
              : '500 11.5px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillStyle = isDark ? '#F2ECE1' : '#23170F';
          ctx.fillText(getLocalizedCharacterName(node.character, uiLanguage), pos.sx, pos.sy + r + 5);
        }

        ctx.restore();
      }

      ctx.restore();
      if (orbitOn || settling) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleRender = () => {
      if (!animId) {
        animId = requestAnimationFrame(drawFrame);
      }
    };
    scheduleRender2dRef.current = scheduleRender;

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    drawFrame();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [
    renderMode,
    theme,
    layout,
    visibleDecks,
    orbitOn,
    showNames,
    selectedCharacterId,
    hoveredId,
    highlightedEdgeIds,
    highlightedNodeIds,
    uiLanguage,
  ]);

  const hitTestNode2D = (clientX: number, clientY: number): CosmosLayoutNode | null => {
    const canvas = canvas2dRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const cam = camera2dRef.current;
    const cos = Math.cos(rotationRef.current);
    const sin = Math.sin(rotationRef.current);

    let closest: CosmosLayoutNode | null = null;
    let bestDist = 24;

    for (const node of layout.nodes) {
      if (!visibleDecks.has(node.deck.id)) continue;
      const rx = node.x * cos - node.y * sin;
      const ry = node.x * sin + node.y * cos;
      const sx = rect.width / 2 + (rx + cam.panX) * cam.zoom;
      const sy = rect.height / 2 + (ry + cam.panY) * cam.zoom;
      const dist = Math.hypot(px - sx, py - sy);
      if (dist < bestDist) {
        bestDist = dist;
        closest = node;
      }
    }
    return closest;
  };

  const toggleDeckVisibility = (deckId: DeckId) => {
    setVisibleDecks((prev) => {
      const next = new Set(prev);
      if (next.has(deckId)) {
        if (next.size > 1) next.delete(deckId);
      } else {
        next.add(deckId);
      }
      return next;
    });
  };

  const flyToDeck = (deckId: DeckId) => {
    setVisibleDecks((prev) => new Set(prev).add(deckId));
    const cluster = layout.clusters.find((c) => c.deck.id === deckId);
    if (!cluster) return;
    if (renderMode === '3d') {
      threeRef.current?.flyToPoint(cluster.x, cluster.y + 30, cluster.z, 540);
    } else {
      camera2dRef.current.targetPanX = -cluster.x;
      camera2dRef.current.targetPanY = -(cluster.y + 30);
      camera2dRef.current.targetZoom = 1.0;
      scheduleRender2dRef.current();
    }
  };

  const centerAnchorChar = layout.centerAnchorId ? getCharacterById(layout.centerAnchorId) : null;

  return (
    <section
      aria-label="Living Cosmos Interactive Universe"
      className="relative w-full h-[calc(100vh-112px)] min-h-[600px] overflow-hidden border-b border-[#D4AF37]/25 select-none"
      ref={containerRef}
    >
      {renderMode === '3d' ? (
        <Universe3DCanvas
          ref={threeRef}
          theme={theme}
          layout={layout}
          visibleDeckIds={visibleDecks}
          selectedCharacterId={selectedCharacterId}
          hoveredId={hoveredId}
          highlightedEdgeIds={highlightedEdgeIds}
          highlightedNodeIds={highlightedNodeIds}
          showNames={showNames}
          orbitOn={orbitOn}
          uiLanguage={uiLanguage}
          onHoverCharacter={setHoveredId}
          onSelectCharacter={onSelectCharacter}
          onWebGLUnavailable={() => setRenderMode('2d')}
        />
      ) : (
        <canvas
          ref={canvas2dRef}
          onPointerDown={(e) => {
            drag2dRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              origPanX: camera2dRef.current.targetPanX,
              origPanY: camera2dRef.current.targetPanY,
              moved: false,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag2dRef.current.active) {
              const dx = e.clientX - drag2dRef.current.startX;
              const dy = e.clientY - drag2dRef.current.startY;
              if (Math.hypot(dx, dy) > 5) drag2dRef.current.moved = true;
              const zoom = camera2dRef.current.zoom;
              camera2dRef.current.targetPanX = drag2dRef.current.origPanX + dx / zoom;
              camera2dRef.current.targetPanY = drag2dRef.current.origPanY + dy / zoom;
              scheduleRender2dRef.current();
              return;
            }
            const hit = hitTestNode2D(e.clientX, e.clientY);
            setHoveredId(hit ? hit.character.id : null);
          }}
          onPointerUp={(e) => {
            const wasDrag = drag2dRef.current.moved;
            drag2dRef.current.active = false;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            if (!wasDrag) {
              const hit = hitTestNode2D(e.clientX, e.clientY);
              onSelectCharacter(hit ? hit.character.id : null);
            }
          }}
          onWheel={(e) => {
            e.preventDefault();
            handleZoomBy(e.deltaY < 0 ? 1.12 : 0.89);
          }}
          aria-label="2D constellation fallback map of Sanatan Dharma characters and stories"
          className={`block w-full h-full touch-none ${
            hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        />
      )}

      {/* Top Sampradaya Lens Bar + Decks Drawer + About Guide (Note: solid opaque/translucent surfaces without backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 inset-x-3 sm:inset-x-4 z-20 flex flex-col items-center gap-2">
        <div className="pointer-events-auto max-w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#FAF7F2]/95 dark:bg-[#161210]/95 shadow-lg overflow-x-auto no-scrollbar">
          <div role="radiogroup" aria-label="Choose a Sampradaya lens" className="flex items-center gap-1 shrink-0">
            {SAMPRADAYA_LENSES.map((lens) => {
              const active = activeLens === lens;
              return (
                <button
                  key={lens}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectLens(lens)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                      : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {lens}
                </button>
              );
            })}
          </div>

          <span aria-hidden="true" className="text-[#D4AF37]/40 px-1 shrink-0">
            |
          </span>

          <button
            type="button"
            onClick={() => {
              setGuideOpen(false);
              setLegendOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              legendOpen
                ? 'border-[#C85A17] dark:border-[#E59A3C] text-[#C85A17] dark:text-[#E59A3C]'
                : 'border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{t(uiLanguage, 'decks_and_colours')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLegendOpen(false);
              setGuideOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              guideOpen
                ? 'border-[#C85A17] dark:border-[#E59A3C] text-[#C85A17] dark:text-[#E59A3C]'
                : 'border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t(uiLanguage, 'about_where_you_are')}</span>
          </button>
        </div>

        {/* Centered Lens Callout when a Sampradaya re-centers the cosmos */}
        {centerAnchorChar && !highlightedThread && (
          <div className="pointer-events-auto px-3.5 py-1 rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2]/95 dark:bg-[#1B1613]/95 text-[11px] text-[#665649] dark:text-[#B0A394] shadow">
            <span className="font-semibold text-[#C85A17] dark:text-[#E59A3C]">
              {activeLens} Center:
            </span>{' '}
            <button
              type="button"
              onClick={() => onSelectCharacter(centerAnchorChar.id)}
              className="underline font-medium text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
            >
              {getLocalizedCharacterName(centerAnchorChar, uiLanguage)}
            </button>{' '}
            at origin · concentric rings show 1, 2, 3+ steps outward
          </div>
        )}

        {/* Highlighted Thread Banner (when launched from Connect Two) */}
        {highlightedThread && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3.5 py-1.5 rounded-xl border border-[#C85A17]/50 dark:border-[#E59A3C]/50 bg-[#FAF7F2]/96 dark:bg-[#1B1613]/96 text-xs shadow-lg">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#C85A17] dark:text-[#E59A3C]">
              <GitBranch className="w-3.5 h-3.5" />
              <span>
                Active Thread: {highlightedThread.from.name} → {highlightedThread.to.name} ({highlightedThread.stepCount} steps)
              </span>
            </span>
            <button
              type="button"
              onClick={onReturnToThread}
              className="underline font-medium text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
            >
              Read full story
            </button>
            <button
              type="button"
              onClick={onClearHighlightedThread}
              className="text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* About Where You Are Contextual Guide Popover */}
        {guideOpen && (
          <div className="pointer-events-auto w-full max-w-xl rounded-xl border border-[#D4AF37]/35 bg-[#FAF7F2]/97 dark:bg-[#1B1613]/97 p-4 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
              <h2 className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                {t(uiLanguage, 'about_where_you_are')} · {activeLens}
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Close guide"
                className="p-1 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[#23170F]/90 dark:text-[#F2ECE1]/90 leading-relaxed">
              {LENS_DESCRIPTIONS[activeLens]}
            </p>
            <div className="grid sm:grid-cols-2 gap-2 pt-1 text-[11px] text-[#665649] dark:text-[#B0A394]">
              <p>
                <strong className="text-[#23170F] dark:text-[#F2ECE1]">Camera Controls:</strong> Drag to orbit, right-drag or arrow keys to pan, scroll or <code className="font-mono-tabular">+/-</code> to zoom.
              </p>
              <p>
                <strong className="text-[#23170F] dark:text-[#F2ECE1]">Shortcuts:</strong> <code className="font-mono-tabular">0</code> fit all · <code className="font-mono-tabular">R</code> reset · <code className="font-mono-tabular">D</code> rotate · <code className="font-mono-tabular">M</code> tanpura audio.
              </p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#D4AF37]/20">
              <span>Seeing an error or missing link in this cluster?</span>
              <button
                type="button"
                onClick={() => {
                  setGuideOpen(false);
                  setFeedbackOpen(true);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
              >
                <Flag className="w-3 h-3" />
                <span>{t(uiLanguage, 'spotted_error')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Interactive 20-Deck Visibility & Fly-To Drawer */}
        {legendOpen && (
          <div className="pointer-events-auto w-full max-w-3xl rounded-xl border border-[#D4AF37]/35 bg-[#FAF7F2]/97 dark:bg-[#1B1613]/97 p-4 shadow-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  {DECK_DEFINITIONS.length} Cosmic Constellations (Decks)
                </h2>
                <p className="text-[11px] text-[#665649] dark:text-[#B0A394]">
                  Check or uncheck decks to filter the map, or click a deck name to fly the camera there.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleDecks(new Set(DECK_DEFINITIONS.map((d) => d.id)))}
                  className="px-2 py-1 text-[11px] rounded border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
                >
                  Show All ({DECK_DEFINITIONS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLegendOpen(false)}
                  aria-label="Close Decks legend"
                  className="p-1 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-[46vh] overflow-y-auto pr-1 text-xs">
              {DECK_DEFINITIONS.map((deck) => {
                const enabled = visibleDecks.has(deck.id);
                return (
                  <div
                    key={deck.id}
                    className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border transition-colors ${
                      enabled
                        ? 'border-[#D4AF37]/30 bg-white/80 dark:bg-[#110E0C]/75 text-[#23170F] dark:text-[#F2ECE1]'
                        : 'border-[#D4AF37]/15 opacity-55 text-[#665649] dark:text-[#B0A394]'
                    }`}
                  >
                    <label className="flex items-center gap-1.5 min-w-0 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleDeckVisibility(deck.id)}
                        className="accent-[#C85A17] shrink-0"
                      />
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme === 'dark' ? deck.darkColor : deck.lightColor }}
                      />
                      <span className="truncate text-[11px] font-medium">{deck.name}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => flyToDeck(deck.id)}
                      title={`Fly to ${deck.name}`}
                      className="text-[10px] font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline shrink-0 cursor-pointer"
                    >
                      Fly
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Vertical Universe Controls Toolbar */}
      <div
        role="toolbar"
        aria-label="Universe controls"
        className="absolute right-4 bottom-24 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-20 flex flex-col gap-1 p-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#FAF7F2]/94 dark:bg-[#1B1613]/94 shadow-lg"
      >
        <button
          type="button"
          onClick={() => handleZoomBy(1.25)}
          aria-label="Zoom in (+)"
          title="Zoom in (+)"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#23170F] dark:text-[#F2ECE1] hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.8)}
          aria-label="Zoom out (-)"
          title="Zoom out (-)"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#23170F] dark:text-[#F2ECE1] hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleFitAll}
          aria-label="See the whole universe (0)"
          title="See the whole universe (0)"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#23170F] dark:text-[#F2ECE1] hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Back to the start (R)"
          title="Back to the start (R)"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#23170F] dark:text-[#F2ECE1] hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowNames((v) => !v)}
          aria-pressed={showNames}
          aria-label="Show names"
          title="Toggle star names (Aa)"
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer ${
            showNames
              ? 'text-[#C85A17] dark:text-[#E59A3C] bg-[#C85A17]/10 dark:bg-[#E59A3C]/15'
              : 'text-[#665649] dark:text-[#B0A394]'
          }`}
        >
          Aa
        </button>
        <button
          type="button"
          onClick={() => setOrbitOn((v) => !v)}
          aria-pressed={orbitOn}
          aria-label={orbitOn ? 'Rotation on (D)' : 'Rotation off (D)'}
          title="Toggle gentle rotation (D)"
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg cursor-pointer ${
            orbitOn
              ? 'text-[#C85A17] dark:text-[#E59A3C] bg-[#C85A17]/10 dark:bg-[#E59A3C]/15'
              : 'text-[#665649] dark:text-[#B0A394]'
          }`}
        >
          {orbitOn ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setRenderMode((m) => (m === '3d' ? '2d' : '3d'))}
          aria-label={`Switch to ${renderMode === '3d' ? '2D map' : '3D cosmos'}`}
          title={`View mode: ${renderMode.toUpperCase()} (click to switch)`}
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[11px] font-mono-tabular font-semibold text-[#23170F] dark:text-[#F2ECE1] hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 cursor-pointer"
        >
          {renderMode.toUpperCase()}
        </button>
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Mute ambient tanpura drone (M)' : 'Play ambient tanpura drone (M)'}
          title="Ambient Tanpura Drone (M)"
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg cursor-pointer ${
            soundOn
              ? 'text-[#C85A17] dark:text-[#E59A3C] bg-[#C85A17]/10 dark:bg-[#E59A3C]/15'
              : 'text-[#665649] dark:text-[#B0A394]'
          }`}
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Floating Selected Character Card Preview */}
      {selectedCharacter && (
        <aside
          aria-label={`${selectedCharacter.name} preview card`}
          className={`absolute z-30 overflow-y-auto rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2]/96 dark:bg-[#161210]/96 p-3 shadow-2xl space-y-3 left-3 right-16 bottom-3 max-h-[54vh] sm:right-auto sm:bottom-auto sm:left-4 sm:w-[292px] sm:max-h-[calc(100%-7.5rem)] ${
            highlightedThread || centerAnchorChar ? 'sm:top-28' : 'sm:top-20'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#665649] dark:text-[#B0A394]">
              Selected Star · {selectedConnections.length} threads lit
            </span>
            <button
              type="button"
              onClick={() => onSelectCharacter(null)}
              aria-label="Close character preview"
              className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <CharacterCardTile
            character={selectedCharacter}
            compact
            onClick={() => onReadCharacter(selectedCharacter.id)}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onReadCharacter(selectedCharacter.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:opacity-95 whitespace-nowrap cursor-pointer"
            >
              <span>Read card</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onConnectCharacter(selectedCharacter.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4AF37]/40 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] text-xs font-medium hover:border-[#C85A17] dark:hover:border-[#E59A3C] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>Connect</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectCharacter(null)}
              className="px-2.5 py-2 rounded-lg border border-[#D4AF37]/25 text-xs text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              Clear
            </button>
          </div>

          {selectedConnections.length > 0 && (
            <div className="pt-2 border-t border-[#D4AF37]/20 space-y-1.5">
              <p className="text-[11px] text-[#665649] dark:text-[#B0A394]">
                Tap a connected star to hop across:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedConnections.slice(0, 8).map(({ partner }) => (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => onSelectCharacter(partner.id)}
                    className="px-2 py-1 text-[11px] rounded-md border border-[#D4AF37]/30 bg-white/70 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors cursor-pointer"
                  >
                    {getLocalizedCharacterName(partner, uiLanguage)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Bottom-Left Quick Entry Chips */}
      {!selectedCharacter && (
        <div className="absolute left-3 right-[68px] bottom-3 sm:left-4 sm:right-auto sm:bottom-4 z-20 sm:max-w-md rounded-xl border border-[#D4AF37]/30 bg-[#FAF7F2]/94 dark:bg-[#161210]/94 p-2.5 sm:p-3.5 shadow-lg space-y-2">
          <p className="text-xs italic text-[#665649] dark:text-[#B0A394] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C] shrink-0" />
            <span>{t(uiLanguage, 'not_sure_where')}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {STARTER_IDS.map((id) => {
              const char = getCharacterById(id);
              if (!char) return null;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => onSelectCharacter(char.id)}
                  className="px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors cursor-pointer"
                >
                  {getLocalizedCharacterName(char, uiLanguage)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom-Right Subtle Interaction Hint + Spotted an error trigger */}
      <div className="hidden lg:flex absolute right-4 bottom-4 z-10 items-center gap-3 text-[11px] text-[#665649] dark:text-[#B0A394] bg-[#FAF7F2]/90 dark:bg-[#161210]/90 px-3 py-1.5 rounded-lg border border-[#D4AF37]/20">
        <span>{renderMode === '3d' ? '3D Orbit · Scroll zoom · + / - / 0 / R' : '2D Pan · Scroll zoom'}</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => setFeedbackOpen(true)}
          className="inline-flex items-center gap-1 hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
        >
          <Flag className="w-3 h-3" />
          <span>{t(uiLanguage, 'spotted_error')}</span>
        </button>
      </div>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        targetType={selectedCharacter ? 'character' : 'universe'}
        targetId={selectedCharacter?.id ?? `lens:${activeLens}`}
        targetLabel={selectedCharacter?.name ?? `Universe (${activeLens} lens)`}
      />
    </section>
  );
};
