import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { CiaSlideMotionSpec } from '../../data/ciaMotionCatalog';
import { getSlideSvgAsset } from '../../data/ciaSvgLibrary';
import { buildThreeModelForSlide } from './threeBuilders';

interface CiaThreeStageProps {
  spec: CiaSlideMotionSpec;
  compact?: boolean;
}

const _vec3 = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _lookAt = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGlowTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const col = new THREE.Color(accentHex);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
    grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.32)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(isLight: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
    grad.addColorStop(0, isLight ? 'rgba(15, 23, 42, 0.25)' : 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.65, isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(0, 0, 0, 0.18)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

function createSvgBoardTexture(
  svgMarkup: string,
  maxAnisotropy: number,
  onReady?: () => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const normalizedSvg = svgMarkup.includes('xmlns=')
    ? svgMarkup
    : svgMarkup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const img = new Image();
  img.onload = () => {
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const pad = 20;
      ctx.drawImage(img, pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);
      tex.needsUpdate = true;
      onReady?.();
    }
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalizedSvg)}`;
  return tex;
}

function toSvgDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function CiaThreeStage({ spec, compact = false }: CiaThreeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [playing, setPlaying] = useState(true);
  const [focusMode, setFocusMode] = useState<'scene' | 'board'>('scene');
  const [webglError, setWebglError] = useState(false);

  const playingRef = useRef(playing);
  const focusModeRef = useRef(focusMode);
  const timeRef = useRef(0);

  const isLightStage = Boolean(spec.lightStage);
  const svgAsset = getSlideSvgAsset(spec.slideOrder);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    focusModeRef.current = focusMode;
  }, [focusMode]);

  useEffect(() => {
    timeRef.current = 0;
    setFocusMode('scene');
  }, [spec.itemCode]);

  useEffect(() => {
    const mountEl = mountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isLightStage ? 1.05 : 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mountEl.innerHTML = '';
    mountEl.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(spec.stageBgHex);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgColor.getHex(), isLightStage ? 0.022 : 0.036);

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 100);
    camera.position.set(0, 2.1, 9.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(
      isLightStage ? 0xffffff : 0x93c5fd,
      isLightStage ? 0xcbd5e1 : 0x2a0c16,
      isLightStage ? 0.95 : 0.78
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, isLightStage ? 1.6 : 1.85);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const accentColor = new THREE.Color(spec.accentHex);
    const secondaryColor = new THREE.Color(spec.secondaryHex);

    const rimLight = new THREE.PointLight(accentColor, 3.0, 24, 1.5);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const fillPoint = new THREE.PointLight(secondaryColor, 2.2, 22, 1.5);
    fillPoint.position.set(4.5, 1.8, 3.5);
    scene.add(fillPoint);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const glowTex = trackTex(createGlowTexture(spec.accentHex));
    const shadowTex = trackTex(createContactShadowTexture(isLightStage));
    const svgBoardTex = trackTex(createSvgBoardTexture(spec.svgMarkup, maxAniso));

    const darkObsidianMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isLightStage ? 0x1e293b : 0x1e141c,
        roughness: 0.72,
        metalness: 0.16,
      })
    );
    const brushedMetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: isLightStage ? 0x94a3b8 : 0xe2e8f0,
        roughness: 0.22,
        metalness: 0.88,
        clearcoat: 0.4,
      })
    );
    const accentMetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: isLightStage ? 0.16 : 0.28,
        roughness: 0.26,
        metalness: 0.72,
        clearcoat: 0.7,
      })
    );
    const secondaryMetalMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: secondaryColor,
        emissive: secondaryColor,
        emissiveIntensity: isLightStage ? 0.14 : 0.22,
        roughness: 0.3,
        metalness: 0.68,
      })
    );
    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.08,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.78,
        transparent: true,
        opacity: isSoftwareGl ? 0.35 : 0.92,
        ior: 1.5,
        thickness: 0.4,
      })
    );

    const contactShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(11, 11)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: isLightStage ? 0.42 : 0.55,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.62;
    scene.add(contactShadow);

    const plinthGroup = new THREE.Group();
    const baseDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.8, 4.1, 0.2, 64)),
      isLightStage ? brushedMetalMat : darkObsidianMat
    );
    baseDisc.position.y = -1.5;
    baseDisc.receiveShadow = true;
    const trimRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.84, 0.035, 16, 120)),
      accentMetalMat
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -1.39;
    plinthGroup.add(baseDisc, trimRing);
    scene.add(plinthGroup);

    // Build bespoke 3D model for this exact slide
    const built = buildThreeModelForSlide(spec, {
      scene,
      isSoftwareGl,
      maxAniso,
      accentColor,
      secondaryColor,
      darkObsidianMat,
      brushedMetalMat,
      accentMetalMat,
      secondaryMetalMat,
      glassMat,
      glowTex,
      svgBoardTex,
      trackGeo,
      trackMat,
      trackTex,
    });
    scene.add(built.sculptureGroup);
    if (built.hidePlaque) {
      built.svgDioramaGroup.position.set(2.05, 0.24, 0.22);
    }
    scene.add(built.svgDioramaGroup);

    // Floating Volumetric 3D SVG Showcase Plaque (uses the slide's real SVG)
    const boardGroup = new THREE.Group();
    if (!built.hidePlaque) {
      const boardBack = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.06, 2.34, 0.08)),
        darkObsidianMat
      );
      boardBack.castShadow = !isSoftwareGl;
      const boardRim = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.14, 2.42, 0.04)),
        accentMetalMat
      );
      boardRim.position.z = -0.03;
      const boardFace = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(3.92, 2.2)),
        trackMat(new THREE.MeshBasicMaterial({ map: svgBoardTex }))
      );
      boardFace.position.z = 0.045;
      const boardGlass = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(3.96, 2.24)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.06,
            depthWrite: false,
          })
        )
      );
      boardGlass.position.z = 0.07;

      boardGroup.add(boardRim, boardBack, boardFace, boardGlass);
      boardGroup.position.set(1.75, 0.32, -0.35);
      boardGroup.rotation.y = -0.24;
      scene.add(boardGroup);
    }

    // Subtle ambient particles
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 6 + Math.random() * 7;
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(v) * Math.cos(u);
      positions[i * 3 + 1] = r * Math.cos(v) * 0.65;
      positions[i * 3 + 2] = r * Math.sin(v) * Math.sin(u) - 2;
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeo,
      trackMat(
        new THREE.PointsMaterial({
          color: spec.accentHex,
          size: 0.055,
          transparent: true,
          opacity: isLightStage ? 0.35 : 0.55,
        })
      )
    );
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;
    const onPointerMove = (ev: PointerEvent) => {
      const rect = containerEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMx = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMy = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
    };
    containerEl.addEventListener('pointermove', onPointerMove);
    containerEl.addEventListener('pointerleave', onPointerLeave);

    const syncSize = () => {
      const w = containerEl.clientWidth;
      const h = containerEl.clientHeight;
      if (!w || !h || !renderer) return { w: 0, h: 0 };
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      return { w, h };
    };
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(containerEl);

    let frameId = 0;
    let disposed = false;
    let lastTimestamp = performance.now();

    const afterDraw = (cb: () => void) => {
      if (!renderer) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const renderFrame = (now: number) => {
      if (disposed || !renderer) return;
      const rawDt = Math.min(0.1, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      if (playingRef.current && !prefersReducedMotion) {
        timeRef.current += rawDt;
      }
      const t = timeRef.current;

      const { w, h } = syncSize();
      if (w <= 0 || h <= 0) {
        if (isSoftwareGl) afterDraw(() => renderFrame(performance.now()));
        else frameId = requestAnimationFrame(renderFrame);
        return;
      }

      const dampDt = Math.max(0.008, rawDt);
      currentMx = THREE.MathUtils.damp(currentMx, targetMx, 5, dampDt);
      currentMy = THREE.MathUtils.damp(currentMy, targetMy, 5, dampDt);

      if (!built.hidePlaque && focusModeRef.current === 'board') {
        _targetCam.set(1.75 + currentMx * 0.45, 0.35 - currentMy * 0.35, 3.65);
        _lookAt.set(1.75, 0.32, -0.35);
      } else {
        _targetCam.set(
          built.defaultCamPos.x + Math.sin(t * 0.25) * 0.7 + currentMx * 1.15,
          built.defaultCamPos.y - currentMy * 0.55,
          built.defaultCamPos.z
        );
        _lookAt.copy(built.defaultLookAt);
      }
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 4.5, dampDt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 4.5, dampDt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 4.5, dampDt);
      camera.lookAt(_lookAt);

      if (!built.hidePlaque) {
        const isBoardFocus = focusModeRef.current === 'board';
        boardGroup.position.y = 0.32 + Math.sin(t * 1.1) * 0.08;
        boardGroup.rotation.y = isBoardFocus
          ? THREE.MathUtils.damp(boardGroup.rotation.y, 0, 5, dampDt)
          : -0.22 + Math.sin(t * 0.5) * 0.06;

        built.svgDioramaGroup.position.x = THREE.MathUtils.damp(
          built.svgDioramaGroup.position.x,
          isBoardFocus ? 4.8 : 1.86,
          5,
          dampDt
        );
        built.svgDioramaGroup.position.z = THREE.MathUtils.damp(
          built.svgDioramaGroup.position.z,
          isBoardFocus ? -1.8 : 0.24,
          5,
          dampDt
        );
        built.svgDioramaGroup.position.y = 0.34 + Math.sin(t * 1.1 + 0.6) * 0.08;
        built.svgDioramaGroup.rotation.y = -0.22 + Math.sin(t * 0.5) * 0.06;
        const nextScale = THREE.MathUtils.damp(
          built.svgDioramaGroup.scale.x,
          isBoardFocus ? 0.42 : 1.0,
          5,
          dampDt
        );
        built.svgDioramaGroup.scale.setScalar(nextScale);
      } else {
        built.svgDioramaGroup.position.y = 0.24 + Math.sin(t * 1.1) * 0.08;
        built.svgDioramaGroup.rotation.y = -0.26 + Math.sin(t * 0.45) * 0.07;
      }

      built.animate(t, rawDt);
      particles.rotation.y = t * 0.04;

      built.nodeAnchors.forEach((anchor, idx) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - idx * 1.25);
        anchor.obj.scale.setScalar(0.95 + 0.14 * pulse);
        anchor.halo.material.opacity = 0.25 + 0.55 * pulse;

        const labelEl = labelRefs.current[idx];
        if (!labelEl) return;
        if (!built.hidePlaque && focusModeRef.current === 'board') {
          labelEl.style.opacity = '0';
          return;
        }
        anchor.obj.getWorldPosition(_vec3);
        _vec3.y += 0.48;
        _vec3.project(camera);
        const visible = _vec3.z < 1 && _vec3.z > -1;
        if (!visible) {
          labelEl.style.opacity = '0';
          return;
        }
        const px = (_vec3.x * 0.5 + 0.5) * w;
        const py = (-_vec3.y * 0.5 + 0.5) * h;
        labelEl.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -100%)`;
        labelEl.style.opacity = (0.76 + 0.24 * pulse).toFixed(2);
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => renderFrame(performance.now()));
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    if (isSoftwareGl) {
      afterDraw(() => renderFrame(performance.now()));
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      containerEl.removeEventListener('pointermove', onPointerMove);
      containerEl.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer?.dispose();
    };
  }, [spec, isLightStage]);

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden rounded-xl border ${
          isLightStage ? 'border-slate-300' : 'border-[#2c2c2c]'
        } ${compact ? 'aspect-[16/9] max-h-[290px]' : 'aspect-[16/9] max-h-[440px]'}`}
        style={{ backgroundColor: spec.stageBgHex }}
      >
        {webglError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-white p-4 text-center">
            <img
              src={toSvgDataUri(spec.svgMarkup)}
              alt={spec.svgCaption}
              className="max-h-[75%] w-auto object-contain"
            />
            <p className="text-xs font-medium text-slate-600">
              WebGL indisponible — affichage de la planche SVG de secours ({spec.itemCode}).
            </p>
          </div>
        ) : (
          <>
            <div ref={mountRef} className="h-full w-full" />

            {/* Semantic DOM Title Overlay */}
            <div className="pointer-events-none absolute top-3 left-3.5 max-w-[74%]">
              <p
                className="text-[10px] font-bold tracking-wider uppercase tabular-nums"
                style={{ color: isLightStage ? '#be185d' : '#F78CA0' }}
              >
                Slide {String(spec.slideOrder).padStart(2, '0')} / 25 · Three.js 3D · {spec.itemCode} · {svgAsset.folder}
              </p>
              <h5
                className={`truncate text-sm font-bold sm:text-base ${
                  isLightStage ? 'text-slate-900' : 'text-white drop-shadow'
                }`}
              >
                {spec.threeTitle}
              </h5>
            </div>

            {/* 3D-Projected Semantic Node Labels */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {spec.nodes.map((nd, idx) => (
                <div
                  key={`${spec.itemCode}-3d-${nd.label}`}
                  ref={(el) => {
                    labelRefs.current[idx] = el;
                  }}
                  className={`absolute top-0 left-0 rounded-md border px-2 py-0.5 text-center transition-opacity duration-150 ${
                    isLightStage
                      ? 'border-slate-300 bg-white/95 shadow-sm'
                      : 'border-white/15 bg-[#12060a]/85'
                  }`}
                  style={{ opacity: 0 }}
                >
                  <span
                    className={`block text-[11px] font-bold whitespace-nowrap ${
                      isLightStage ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {nd.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Compact Bottom Dock Controls */}
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 ${
                  isLightStage
                    ? 'border-slate-300 bg-white/95 shadow-sm'
                    : 'border-white/15 bg-[#12060a]/90'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[#ec4899] hover:text-white whitespace-nowrap shrink-0 ${
                    isLightStage ? 'text-slate-800' : 'text-white'
                  }`}
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? 'Pause' : 'Lecture'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    timeRef.current = 0;
                    setPlaying(true);
                  }}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isLightStage
                      ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      : 'text-[#d4d4d4] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Rejouer</span>
                </button>
              </div>

              {spec.slideOrder !== 16 && (
                <button
                  type="button"
                  onClick={() => setFocusMode((m) => (m === 'scene' ? 'board' : 'scene'))}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0 ${
                    isLightStage
                      ? 'border-slate-300 bg-white/95 text-slate-900 shadow-sm'
                      : 'border-white/15 bg-[#12060a]/90 text-white'
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-[#ec4899]" />
                  <span>{focusMode === 'scene' ? 'Zoom plaque SVG' : 'Vue scène 3D'}</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <p className="text-[11px] leading-snug text-[#a8a8a8]">
        {spec.threeNote}
      </p>
    </div>
  );
}
