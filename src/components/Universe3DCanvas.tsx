import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { COSMOS_EDGES } from '../data/cosmos';
import { DeckId, UiLanguageCode } from '../types/scripture';
import { CosmosLayoutData, CosmosLayoutNode, getEdgesForCharacter } from '../utils/cosmosEngine';
import { getLocalizedCharacterName } from '../utils/i18n';

export interface Universe3DHandle {
  zoomBy: (factor: number) => void;
  panBy: (dx: number, dy: number) => void;
  fitAll: () => void;
  reset: () => void;
  flyToPoint: (x: number, y: number, z: number, distance?: number) => void;
}

interface Universe3DCanvasProps {
  theme: 'light' | 'dark';
  layout: CosmosLayoutData;
  visibleDeckIds: Set<DeckId>;
  selectedCharacterId: string | null;
  hoveredId: string | null;
  highlightedEdgeIds: Set<string>;
  highlightedNodeIds: Set<string>;
  showNames: boolean;
  orbitOn: boolean;
  uiLanguage: UiLanguageCode;
  onHoverCharacter: (id: string | null) => void;
  onSelectCharacter: (id: string | null) => void;
  onWebGLUnavailable: () => void;
}

function getStarDisplayName(node: CosmosLayoutNode, uiLanguage: UiLanguageCode): string {
  return getLocalizedCharacterName(node.character, uiLanguage);
}

export const Universe3DCanvas = forwardRef<Universe3DHandle, Universe3DCanvasProps>(
  (
    {
      theme,
      layout,
      visibleDeckIds,
      selectedCharacterId,
      hoveredId,
      highlightedEdgeIds,
      highlightedNodeIds,
      showNames,
      orbitOn,
      uiLanguage,
      onHoverCharacter,
      onSelectCharacter,
      onWebGLUnavailable,
    },
    ref
  ) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const glMountRef = useRef<HTMLDivElement>(null);
    const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const nodeMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
    const ringGroupRef = useRef<THREE.Group | null>(null);
    const edgeGroupRef = useRef<THREE.Group | null>(null);
    const starGroupRef = useRef<THREE.Group | null>(null);
    const isSoftwareGlRef = useRef(false);

    // Smooth camera fly-to target state
    const flyTargetRef = useRef<{
      active: boolean;
      pos: THREE.Vector3;
      target: THREE.Vector3;
    }>({
      active: false,
      pos: new THREE.Vector3(0, 0, 1080),
      target: new THREE.Vector3(0, 0, 0),
    });

    const requestRenderRef = useRef<() => void>(() => {});
    const renderNowRef = useRef<() => void>(() => {});
    const onWebGLUnavailableRef = useRef(onWebGLUnavailable);
    onWebGLUnavailableRef.current = onWebGLUnavailable;
    const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
    const latestPropsRef = useRef({
      theme,
      layout,
      visibleDeckIds,
      selectedCharacterId,
      hoveredId,
      highlightedEdgeIds,
      highlightedNodeIds,
      showNames,
      orbitOn,
      uiLanguage,
    });
    latestPropsRef.current = {
      theme,
      layout,
      visibleDeckIds,
      selectedCharacterId,
      hoveredId,
      highlightedEdgeIds,
      highlightedNodeIds,
      showNames,
      orbitOn,
      uiLanguage,
    };

    const drawLabelsOverlay = useCallback(() => {
      const overlay = overlayCanvasRef.current;
      const camera = cameraRef.current;
      const wrapper = wrapperRef.current;
      if (!overlay || !camera || !wrapper) return;

      const ctx = overlay.getContext('2d');
      if (!ctx) return;

      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      const dpr = isSoftwareGlRef.current ? 1 : Math.min(window.devicePixelRatio || 1, 2);

      if (overlay.width !== Math.floor(width * dpr) || overlay.height !== Math.floor(height * dpr)) {
        overlay.width = Math.max(1, Math.floor(width * dpr));
        overlay.height = Math.max(1, Math.floor(height * dpr));
      }

      const props = latestPropsRef.current;
      const isDark = props.theme === 'dark';

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const activeFocusId = props.selectedCharacterId || props.hoveredId;
      const activeNeighborSet = new Set<string>();
      if (activeFocusId) {
        activeNeighborSet.add(activeFocusId);
        for (const e of getEdgesForCharacter(activeFocusId)) {
          activeNeighborSet.add(e.from);
          activeNeighborSet.add(e.to);
        }
      }

      const camDist = camera.position.length();
      const projVec = new THREE.Vector3();

      // Cluster Deck labels in galaxy mode
      if (!props.layout.centerAnchorId) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const cluster of props.layout.clusters) {
          if (!props.visibleDeckIds.has(cluster.deck.id)) continue;
          projVec.set(cluster.x, -cluster.y + 18, cluster.z).project(camera);
          if (projVec.z > 1) continue;
          const sx = (projVec.x * 0.5 + 0.5) * width;
          const sy = (-projVec.y * 0.5 + 0.5) * height;
          if (sx < -120 || sx > width + 120 || sy < -60 || sy > height + 60) continue;

          const alpha =
            activeFocusId || props.highlightedEdgeIds.size > 0
              ? isDark
                ? 0.28
                : 0.36
              : isDark
                ? 0.78
                : 0.88;
          ctx.fillStyle = isDark
            ? `rgba(218, 188, 128, ${alpha})`
            : `rgba(110, 62, 24, ${alpha})`;
          ctx.font = '600 12.5px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(cluster.deck.name, sx, sy);
        }
      } else {
        // Concentric step-distance guide labels in Lens Re-Center mode
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isDark ? 'rgba(218, 188, 128, 0.55)' : 'rgba(130, 74, 24, 0.65)';
        props.layout.rings.slice(0, 3).forEach((r, idx) => {
          projVec.set(0, r + 14, 0).project(camera);
          if (projVec.z <= 1) {
            const sx = (projVec.x * 0.5 + 0.5) * width;
            const sy = (-projVec.y * 0.5 + 0.5) * height;
            if (sx > 20 && sx < width - 20 && sy > 20 && sy < height - 20) {
              ctx.fillText(`${idx + 1} step${idx === 0 ? '' : 's'} away`, sx, sy);
            }
          }
        });
      }

      // Draw crisp character star labels & focus rings (prioritized + collision-decluttered for 1,176 stars)
      const labelCandidates: Array<{
        node: CosmosLayoutNode;
        sx: number;
        sy: number;
        depth: number;
        priority: number;
        isFocusTier: boolean;
        isSelected: boolean;
        isHovered: boolean;
        isInThread: boolean;
        isNeighbor: boolean;
        isCenterAnchor: boolean;
      }> = [];

      for (const node of props.layout.nodes) {
        if (!props.visibleDeckIds.has(node.deck.id)) continue;

        projVec.set(node.x, -node.y, node.z).project(camera);
        if (projVec.z > 1 || projVec.z < -1) continue;
        const sx = (projVec.x * 0.5 + 0.5) * width;
        const sy = (-projVec.y * 0.5 + 0.5) * height;
        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

        const isSelected = node.character.id === props.selectedCharacterId;
        const isHovered = node.character.id === props.hoveredId;
        const isInThread = props.highlightedNodeIds.has(node.character.id);
        const isNeighbor = activeNeighborSet.has(node.character.id);
        const isCenterAnchor = node.character.id === props.layout.centerAnchorId;

        if (isSelected || isHovered || isInThread || isCenterAnchor) {
          ctx.strokeStyle = isDark ? '#F6B84B' : '#C85A17';
          ctx.lineWidth = isSelected || isCenterAnchor ? 2 : 1.4;
          ctx.beginPath();
          ctx.arc(sx, sy, isSelected || isCenterAnchor ? 15 : 12, 0, Math.PI * 2);
          ctx.stroke();
        }

        const isFocusTier = isSelected || isHovered || isInThread || isNeighbor || isCenterAnchor;
        const qualifiesAmbient =
          props.showNames &&
          (camDist < 720 || node.character.featured || node.linkCount >= 4 || node.hopDistance === 1);

        if (isFocusTier || qualifiesAmbient) {
          const priority =
            (isSelected ? 1000 : 0) +
            (isHovered ? 900 : 0) +
            (isCenterAnchor ? 800 : 0) +
            (isInThread ? 700 : 0) +
            (isNeighbor ? 400 : 0) +
            (node.character.featured ? 150 : 0) +
            node.linkCount * 8 -
            projVec.z * 20;

          labelCandidates.push({
            node,
            sx,
            sy,
            depth: projVec.z,
            priority,
            isFocusTier,
            isSelected,
            isHovered,
            isInThread,
            isNeighbor,
            isCenterAnchor,
          });
        }
      }

      labelCandidates.sort((a, b) => b.priority - a.priority);
      const placedBoxes: Array<{ x: number; y: number }> = [];
      let ambientDrawn = 0;

      for (const item of labelCandidates) {
        if (!item.isFocusTier) {
          if (ambientDrawn >= 48) continue;
          const overlaps = placedBoxes.some(
            (b) => Math.abs(b.x - item.sx) < 74 && Math.abs(b.y - item.sy) < 20
          );
          if (overlaps) continue;
          ambientDrawn++;
        }

        placedBoxes.push({ x: item.sx, y: item.sy });
        const dimmed =
          (!item.node.matchesLens && !item.isSelected && !item.isInThread) ||
          ((Boolean(activeFocusId) && !item.isNeighbor) ||
            (props.highlightedNodeIds.size > 0 && !item.isInThread));

        ctx.globalAlpha = dimmed && !item.isHovered ? 0.34 : 1;
        ctx.font =
          item.isSelected || item.isInThread || item.isCenterAnchor
            ? '600 12.5px "Plus Jakarta Sans", sans-serif'
            : '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isDark ? '#F2ECE1' : '#23170F';
        if (isDark) {
          ctx.shadowColor = 'rgba(0,0,0,0.92)';
          ctx.shadowBlur = 4;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fillText(getStarDisplayName(item.node, props.uiLanguage), item.sx, item.sy + 11);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }, []);

    // Initialize WebGLRenderer, Scene, Camera, OrbitControls once
    useEffect(() => {
      const wrapper = wrapperRef.current;
      const mount = glMountRef.current;
      if (!wrapper || !mount) return;

      // Probe WebGL availability safely before creating THREE renderer
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');

      if (!gl) {
        onWebGLUnavailableRef.current();
        return;
      }

      let rendererString = '';
      try {
        const dbg = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
        rendererString = dbg
          ? String((gl as WebGLRenderingContext).getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
          : String((gl as WebGLRenderingContext).getParameter((gl as WebGLRenderingContext).RENDERER) || '');
      } catch {
        rendererString = '';
      }
      const isSoftwareGl = /SwiftShader|llvmpipe|Software|ANGLE \(Google, Vulkan/i.test(rendererString);
      isSoftwareGlRef.current = isSoftwareGl;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
          preserveDrawingBuffer: true,
        });
      } catch {
        onWebGLUnavailableRef.current();
        return;
      }

      let prevW = wrapper.clientWidth || 960;
      let prevH = wrapper.clientHeight || 600;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(prevW, prevH);
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      const scene = new THREE.Scene();
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(48, prevW / prevH, 20, 4800);
      camera.position.set(0, -140, 1080);
      cameraRef.current = camera;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.enablePan = true;
      controls.enableZoom = true;
      controls.enableRotate = true;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.9;
      controls.minDistance = 140;
      controls.maxDistance = 1850;
      controls.target.set(0, 0, 0);
      controlsRef.current = controls;

      // Ambient 3D starfield background
      const dustCount = isSoftwareGl ? 320 : 650;
      const dustPositions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        const rx = (((i * 97 + 13) % 1000) / 1000 - 0.5) * 2800;
        const ry = (((i * 233 + 71) % 1000) / 1000 - 0.5) * 2000;
        const rz = (((i * 149 + 37) % 1000) / 1000 - 0.5) * 1400 - 150;
        dustPositions[i * 3] = rx;
        dustPositions[i * 3 + 1] = ry;
        dustPositions[i * 3 + 2] = rz;
      }
      const dustGeom = new THREE.BufferGeometry();
      dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dustMat = new THREE.PointsMaterial({
        size: 3.2,
        transparent: true,
        opacity: 0.45,
        color: 0xd4af37,
      });
      const dustPoints = new THREE.Points(dustGeom, dustMat);
      scene.add(dustPoints);

      const ringGroup = new THREE.Group();
      const edgeGroup = new THREE.Group();
      const starGroup = new THREE.Group();
      scene.add(ringGroup);
      scene.add(edgeGroup);
      scene.add(starGroup);
      ringGroupRef.current = ringGroup;
      edgeGroupRef.current = edgeGroup;
      starGroupRef.current = starGroup;

      let rafId = 0;
      let renderPending = false;
      let destroyed = false;

      const renderFrame = (): boolean => {
        if (destroyed) return false;
        let needsMoreFrames = false;

        if (latestPropsRef.current.orbitOn) {
          starGroup.rotation.z += 0.0012;
          edgeGroup.rotation.z += 0.0012;
          needsMoreFrames = true;
        } else if (starGroup.rotation.z !== 0) {
          edgeGroup.rotation.z = starGroup.rotation.z;
        }

        if (flyTargetRef.current.active) {
          const alpha = isSoftwareGl ? 0.4 : 0.16;
          camera.position.lerp(flyTargetRef.current.pos, alpha);
          controls.target.lerp(flyTargetRef.current.target, alpha);
          if (
            camera.position.distanceTo(flyTargetRef.current.pos) < 1.5 &&
            controls.target.distanceTo(flyTargetRef.current.target) < 1.5
          ) {
            camera.position.copy(flyTargetRef.current.pos);
            controls.target.copy(flyTargetRef.current.target);
            flyTargetRef.current.active = false;
          } else {
            needsMoreFrames = true;
          }
        }

        const changed = controls.update();
        if (changed && controls.enableDamping) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);
        drawLabelsOverlay();
        return needsMoreFrames;
      };

      const scheduleRender = () => {
        if (destroyed || renderPending) return;
        renderPending = true;
        rafId = requestAnimationFrame(() => {
          renderPending = false;
          if (destroyed) return;
          if (renderFrame()) {
            scheduleRender();
          }
        });
      };

      renderNowRef.current = () => {
        if (destroyed) return;
        if (renderFrame()) {
          scheduleRender();
        }
      };
      requestRenderRef.current = scheduleRender;
      controls.addEventListener('change', scheduleRender);

      const resizeObserver = new ResizeObserver(() => {
        if (destroyed) return;
        const w = wrapper.clientWidth || 960;
        const h = wrapper.clientHeight || 600;
        if (w === prevW && h === prevH) return;
        prevW = w;
        prevH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderNowRef.current();
      });
      resizeObserver.observe(wrapper);

      // Expose read-only test verification hook for software-GL inspection
      (window as unknown as { __ARSA_COSMOS_3D__?: unknown }).__ARSA_COSMOS_3D__ = {
        getRendererType: () => (isSoftwareGl ? 'software-webgl' : 'hardware-webgl'),
        getCameraPosition: () => camera.position.toArray(),
      };

      scheduleRender();

      return () => {
        destroyed = true;
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        controls.removeEventListener('change', scheduleRender);
        controls.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
            obj.geometry?.dispose();
            const mat = obj.material;
            if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
            else mat?.dispose();
          }
        });
        renderer.dispose();
        mount.innerHTML = '';
        delete (window as unknown as { __ARSA_COSMOS_3D__?: unknown }).__ARSA_COSMOS_3D__;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Sync scene background, nodes, edges & concentric step rings when layout/filters/theme change
    useEffect(() => {
      const scene = sceneRef.current;
      const ringGroup = ringGroupRef.current;
      const edgeGroup = edgeGroupRef.current;
      const starGroup = starGroupRef.current;
      if (!scene || !ringGroup || !edgeGroup || !starGroup) return;

      const isDark = theme === 'dark';
      scene.background = new THREE.Color(isDark ? '#0B0908' : '#F4EFE5');

      const disposeGroupChildren = (group: THREE.Group) => {
        for (const child of group.children) {
          if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.LineSegments) {
            child.geometry?.dispose();
            const mat = child.material;
            if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
            else mat?.dispose();
          }
        }
        group.clear();
      };

      disposeGroupChildren(ringGroup);
      disposeGroupChildren(edgeGroup);
      disposeGroupChildren(starGroup);
      nodeMeshesRef.current.clear();

      // Concentric orbital rings (tighter & brighter when centered on a Sampradaya Supreme)
      const ringColor = isDark ? 0xd4af37 : 0x8b622b;
      const ringOpacity = layout.centerAnchorId ? (isDark ? 0.34 : 0.38) : isDark ? 0.16 : 0.2;
      layout.rings.forEach((r) => {
        const pts: THREE.Vector3[] = [];
        const segments = 72;
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(theta) * r, Math.sin(theta) * r * (layout.centerAnchorId ? 0.84 : 0.78), 0));
        }
        const geom = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({
          color: ringColor,
          transparent: true,
          opacity: ringOpacity,
        });
        ringGroup.add(new THREE.Line(geom, mat));
      });

      const activeFocusId = selectedCharacterId || hoveredId;
      const activeNeighborSet = new Set<string>();
      if (activeFocusId) {
        activeNeighborSet.add(activeFocusId);
        for (const e of getEdgesForCharacter(activeFocusId)) {
          activeNeighborSet.add(e.from);
          activeNeighborSet.add(e.to);
        }
      }

      // Batch regular edges into one LineSegments buffer for ultra-fast WebGL drawing
      const normalPositions: number[] = [];
      const focusPositions: number[] = [];
      const threadPositions: number[] = [];

      for (const edge of COSMOS_EDGES) {
        const n1 = layout.nodeMap.get(edge.from);
        const n2 = layout.nodeMap.get(edge.to);
        if (!n1 || !n2) continue;
        if (!visibleDeckIds.has(n1.deck.id) || !visibleDeckIds.has(n2.deck.id)) continue;

        const isThread = highlightedEdgeIds.has(edge.id);
        const isFocus = Boolean(activeFocusId) && (edge.from === activeFocusId || edge.to === activeFocusId);

        const targetArr = isThread ? threadPositions : isFocus ? focusPositions : normalPositions;
        targetArr.push(n1.x, -n1.y, n1.z, n2.x, -n2.y, n2.z);
      }

      const addSegmentBatch = (coords: number[], colorHex: number, opacity: number) => {
        if (coords.length === 0) return;
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
        const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity });
        edgeGroup.add(new THREE.LineSegments(geom, mat));
      };

      const hasFocus = Boolean(activeFocusId) || highlightedEdgeIds.size > 0;
      addSegmentBatch(
        normalPositions,
        isDark ? 0xd8cbb8 : 0x5c4128,
        hasFocus ? (isDark ? 0.08 : 0.1) : isDark ? 0.24 : 0.28
      );
      addSegmentBatch(focusPositions, isDark ? 0xe59a3c : 0xc85a17, 0.84);
      addSegmentBatch(threadPositions, isDark ? 0xf6b84b : 0xc85a17, 0.98);

      // InstancedMesh batching for up to 1,176 3D star orbs + soft coronas (3 draw calls total)
      const segs = isSoftwareGlRef.current ? 10 : 12;
      const sphereGeom = new THREE.SphereGeometry(1, segs, segs);

      interface StarInstanceEntry {
        x: number;
        y: number;
        z: number;
        scale: number;
        color: THREE.Color;
      }

      const brightStars: StarInstanceEntry[] = [];
      const dimStars: StarInstanceEntry[] = [];
      const halos: StarInstanceEntry[] = [];

      for (const node of layout.nodes) {
        if (!visibleDeckIds.has(node.deck.id)) continue;

        const isSelected = node.character.id === selectedCharacterId;
        const isHovered = node.character.id === hoveredId;
        const isInThread = highlightedNodeIds.has(node.character.id);
        const isCenterAnchor = node.character.id === layout.centerAnchorId;
        const isNeighbor = activeNeighborSet.has(node.character.id);

        const colorStr =
          isSelected || isInThread || isCenterAnchor
            ? isDark
              ? '#FFF1CC'
              : '#C85A17'
            : isDark
              ? node.deck.darkColor
              : node.deck.lightColor;

        const dimmedByFilter = !node.matchesLens && !isSelected && !isInThread;
        const dimmedByFocus =
          ((Boolean(activeFocusId) && !isNeighbor) ||
            (highlightedNodeIds.size > 0 && !isInThread)) &&
          !isHovered;

        const starColor = new THREE.Color(colorStr);
        const s = isSelected || isCenterAnchor ? node.radius * 1.45 : node.radius * 1.15;
        const entry: StarInstanceEntry = {
          x: node.x,
          y: -node.y,
          z: node.z,
          scale: s,
          color: starColor,
        };

        if (dimmedByFilter || dimmedByFocus) {
          dimStars.push(entry);
        } else {
          brightStars.push(entry);
          if (
            isSelected ||
            isHovered ||
            isInThread ||
            isCenterAnchor ||
            node.character.featured ||
            node.linkCount >= 4
          ) {
            halos.push({
              x: node.x,
              y: -node.y,
              z: node.z,
              scale: s * 2.1,
              color: starColor,
            });
          }
        }
      }

      const dummyObj = new THREE.Object3D();
      const buildInstancedBatch = (
        entries: StarInstanceEntry[],
        mat: THREE.MeshBasicMaterial
      ) => {
        if (entries.length === 0) return;
        const instMesh = new THREE.InstancedMesh(sphereGeom, mat, entries.length);
        entries.forEach((item, idx) => {
          dummyObj.position.set(item.x, item.y, item.z);
          dummyObj.scale.set(item.scale, item.scale, item.scale);
          dummyObj.updateMatrix();
          instMesh.setMatrixAt(idx, dummyObj.matrix);
          instMesh.setColorAt(idx, item.color);
        });
        instMesh.instanceMatrix.needsUpdate = true;
        if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
        starGroup.add(instMesh);
      };

      buildInstancedBatch(
        brightStars,
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      buildInstancedBatch(
        dimStars,
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.26 })
      );
      buildInstancedBatch(
        halos,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      );

      if (brightStars.length === 0 && dimStars.length === 0) {
        sphereGeom.dispose();
      }

      renderNowRef.current();
    }, [
      theme,
      layout,
      visibleDeckIds,
      selectedCharacterId,
      hoveredId,
      highlightedEdgeIds,
      highlightedNodeIds,
    ]);

    // Trigger redraw on UI-only overlay states
    useEffect(() => {
      renderNowRef.current();
    }, [showNames, orbitOn, uiLanguage]);

    useImperativeHandle(
      ref,
      () => ({
        zoomBy: (factor: number) => {
          const camera = cameraRef.current;
          const controls = controlsRef.current;
          if (!camera || !controls) return;
          const offset = camera.position.clone().sub(controls.target);
          offset.multiplyScalar(1 / factor);
          const dist = offset.length();
          if (dist < 140) offset.setLength(140);
          if (dist > 1850) offset.setLength(1850);
          flyTargetRef.current = {
            active: true,
            pos: controls.target.clone().add(offset),
            target: controls.target.clone(),
          };
          requestRenderRef.current();
        },
        panBy: (dx: number, dy: number) => {
          const camera = cameraRef.current;
          const controls = controlsRef.current;
          if (!camera || !controls) return;
          const nextTarget = controls.target.clone().add(new THREE.Vector3(dx, dy, 0));
          const nextPos = camera.position.clone().add(new THREE.Vector3(dx, dy, 0));
          flyTargetRef.current = {
            active: true,
            pos: nextPos,
            target: nextTarget,
          };
          requestRenderRef.current();
        },
        fitAll: () => {
          flyTargetRef.current = {
            active: true,
            pos: new THREE.Vector3(0, -160, 1180),
            target: new THREE.Vector3(0, 0, 0),
          };
          requestRenderRef.current();
        },
        reset: () => {
          if (starGroupRef.current) starGroupRef.current.rotation.z = 0;
          if (edgeGroupRef.current) edgeGroupRef.current.rotation.z = 0;
          flyTargetRef.current = {
            active: true,
            pos: new THREE.Vector3(0, -140, 1020),
            target: new THREE.Vector3(0, 0, 0),
          };
          requestRenderRef.current();
        },
        flyToPoint: (x: number, y: number, z: number, distance = 440) => {
          const target = new THREE.Vector3(x, -y, z);
          const pos = new THREE.Vector3(x, -y - distance * 0.16, z + distance);
          flyTargetRef.current = {
            active: true,
            pos,
            target,
          };
          requestRenderRef.current();
        },
      }),
      []
    );

    const pickCharacterAt = (clientX: number, clientY: number): string | null => {
      const wrapper = wrapperRef.current;
      const camera = cameraRef.current;
      if (!wrapper || !camera) return null;

      const rect = wrapper.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;

      // Screen-space projected nearest hit (tolerant & snappy even across 1,176 nodes)
      let closestId: string | null = null;
      let bestDist = 26;
      const v = new THREE.Vector3();
      const zAxis = new THREE.Vector3(0, 0, 1);
      const rotZ = starGroupRef.current ? starGroupRef.current.rotation.z : 0;

      for (const node of layout.nodes) {
        if (!visibleDeckIds.has(node.deck.id)) continue;
        v.set(node.x, -node.y, node.z);
        if (rotZ !== 0) {
          v.applyAxisAngle(zAxis, rotZ);
        }
        v.project(camera);
        if (v.z > 1 || v.z < -1) continue;
        const sx = (v.x * 0.5 + 0.5) * rect.width;
        const sy = (-v.y * 0.5 + 0.5) * rect.height;
        const d = Math.hypot(px - sx, py - sy);
        if (d < bestDist) {
          bestDist = d;
          closestId = node.character.id;
        }
      }
      return closestId;
    };

    return (
      <div
        ref={wrapperRef}
        className={`relative w-full h-full ${
          hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={(e) => {
          pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          const hitId = pickCharacterAt(e.clientX, e.clientY);
          if (hitId !== hoveredId) {
            onHoverCharacter(hitId);
          }
        }}
        onPointerUp={(e) => {
          const moved = Math.hypot(
            e.clientX - pointerDownPosRef.current.x,
            e.clientY - pointerDownPosRef.current.y
          );
          if (moved <= 6) {
            const hitId = pickCharacterAt(e.clientX, e.clientY);
            onSelectCharacter(hitId);
          }
        }}
      >
        <div
          ref={glMountRef}
          aria-label="Interactive 3D constellation starfield of Sanatan Dharma characters"
          className="w-full h-full"
        />
        <canvas
          ref={overlayCanvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
      </div>
    );
  }
);
