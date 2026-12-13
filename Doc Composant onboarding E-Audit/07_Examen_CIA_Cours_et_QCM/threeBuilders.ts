import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { CIA_VECTOR_ICONS, CiaSlideMotionSpec } from '../../data/ciaMotionCatalog';
import {
  extractCleanSvgGeometry,
  getLibrarySymbolIconSvg,
  getSlideSvgAsset,
  SvgFamilyFolder,
} from '../../data/ciaSvgLibrary';

export interface ThreeNodeAnchor {
  obj: THREE.Object3D;
  halo: THREE.Sprite;
}

export interface ThreeBuildContext {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
  maxAniso: number;
  accentColor: THREE.Color;
  secondaryColor: THREE.Color;
  darkObsidianMat: THREE.MeshStandardMaterial;
  brushedMetalMat: THREE.MeshPhysicalMaterial;
  accentMetalMat: THREE.MeshPhysicalMaterial;
  secondaryMetalMat: THREE.MeshPhysicalMaterial;
  glassMat: THREE.MeshPhysicalMaterial;
  glowTex: THREE.Texture;
  svgBoardTex: THREE.Texture;
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
}

export interface BuiltThreeScene {
  sculptureGroup: THREE.Group;
  svgDioramaGroup: THREE.Group;
  nodeAnchors: ThreeNodeAnchor[];
  defaultCamPos: THREE.Vector3;
  defaultLookAt: THREE.Vector3;
  hidePlaque?: boolean;
  svgSourceFolder: SvgFamilyFolder;
  svgSourceFile: string;
  animate: (t: number, dt: number) => void;
}

const SYMBOL_BY_ICON_KEY: Record<keyof typeof CIA_VECTOR_ICONS, string> = {
  gouvernance: 'cia-gouvernance',
  strategie: 'cia-objectivite',
  risque: 'cia-risque',
  controle: 'cia-controle',
  programme: 'cia-programme',
  preuves: 'cia-preuve',
  balance: 'cia-ethique',
  norme: 'cia-mandat',
};

function createIconSpriteTexture(
  svgMarkup: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const sized = svgMarkup.replace('width="48" height="48"', 'width="224" height="224"');
  const img = new Image();
  img.onload = () => {
    if (ctx) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.drawImage(img, 16, 16, 224, 224);
      tex.needsUpdate = true;
    }
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`;
  return tex;
}

function createGearShape(outerR: number, innerR: number, teeth: number, holeR: number): THREE.Shape {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function createHexGateShape(outerR: number, innerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

interface ExtrudedLayerItem {
  mesh: THREE.Mesh;
  baseZ: number;
  idx: number;
}

function buildExtrudedSvgDiorama(
  rawSvg: string,
  folder: SvgFamilyFolder,
  spec: CiaSlideMotionSpec,
  ctx: ThreeBuildContext
): { group: THREE.Group; animateDiorama: (t: number) => void } {
  const {
    accentColor,
    secondaryColor,
    brushedMetalMat,
    accentMetalMat,
    secondaryMetalMat,
    glassMat,
    trackGeo,
    trackMat,
  } = ctx;

  const wrapper = new THREE.Group();
  const scaleRoot = new THREE.Group();
  scaleRoot.scale.set(0.0052, -0.0052, 0.0052);
  scaleRoot.position.set(-400 * 0.0052, 225 * 0.0052, 0);
  wrapper.add(scaleRoot);

  const cleaned = extractCleanSvgGeometry(rawSvg, spec.accentHex);
  const loader = new SVGLoader();
  const parsed = loader.parse(cleaned);

  const layers: ExtrudedLayerItem[] = [];
  const paletteMats = [
    accentMetalMat,
    secondaryMetalMat,
    brushedMetalMat,
    glassMat,
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: accentColor.clone().lerp(new THREE.Color(0xffffff), 0.35),
        roughness: 0.28,
        metalness: 0.55,
        clearcoat: 0.5,
        side: THREE.DoubleSide,
      })
    ),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: secondaryColor.clone().lerp(accentColor, 0.4),
        roughness: 0.3,
        metalness: 0.62,
        side: THREE.DoubleSide,
      })
    ),
  ];

  let shapeCounter = 0;
  parsed.paths.forEach((shapePath) => {
    const style = (shapePath.userData?.style ?? {}) as {
      fill?: string;
      stroke?: string;
      strokeWidth?: number | string;
    };
    const fill = style.fill;
    const stroke = style.stroke;

    if (fill && fill !== 'none') {
      const shapes = SVGLoader.createShapes(shapePath);
      shapes.forEach((sh) => {
        const pts = sh.getPoints();
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        pts.forEach((p) => {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        });
        const w = maxX - minX;
        const h = maxY - minY;
        // Skip oversized backdrop slabs
        if (w > 760 && h > 410) return;
        if (w < 1 || h < 1) return;

        const depth = 16 + (shapeCounter % 4) * 9;
        const geo = trackGeo(
          new THREE.ExtrudeGeometry(sh, {
            depth,
            bevelEnabled: true,
            bevelThickness: 2.2,
            bevelSize: 1.8,
            bevelSegments: 2,
          })
        );
        const isSoftBg = /FDECEF|FFF5F6|F8FAFC|F1F5F9|F3F4F6|FADADD|FFFFFF/i.test(fill);
        const mat = isSoftBg
          ? paletteMats[3]
          : paletteMats[shapeCounter % 3];
        if (!mat.side || mat.side !== THREE.DoubleSide) {
          mat.side = THREE.DoubleSide;
        }
        const mesh = new THREE.Mesh(geo, mat);
        const baseZ = (shapeCounter % 6) * 8;
        mesh.position.z = baseZ;
        scaleRoot.add(mesh);
        layers.push({ mesh, baseZ, idx: shapeCounter });
        shapeCounter++;
      });
    }

    if (stroke && stroke !== 'none') {
      shapePath.subPaths.forEach((subPath) => {
        const points = subPath.getPoints();
        if (points.length < 2) return;
        const strokeStyle = SVGLoader.getStrokeStyle(
          Math.max(3, Number(style.strokeWidth) || 3),
          stroke,
          'round',
          'round',
          4
        );
        const strokeGeo = trackGeo(SVGLoader.pointsToStroke(points, strokeStyle));
        if (!strokeGeo) return;
        const strokeMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: secondaryColor,
            emissive: accentColor,
            emissiveIntensity: 0.25,
            roughness: 0.35,
            metalness: 0.7,
            side: THREE.DoubleSide,
          })
        );
        const mesh = new THREE.Mesh(strokeGeo, strokeMat);
        const baseZ = 22 + (shapeCounter % 3) * 6;
        mesh.position.z = baseZ;
        scaleRoot.add(mesh);
        layers.push({ mesh, baseZ, idx: shapeCounter });
        shapeCounter++;
      });
    }
  });

  const animateDiorama = (t: number) => {
    if (folder === 'SVG-Cycle' || folder === 'SVG-Hub') {
      wrapper.rotation.z = Math.sin(t * 0.45) * 0.08;
    }
    layers.forEach((item) => {
      const wave = Math.sin(t * 1.9 + item.idx * 0.65);
      item.mesh.position.z = item.baseZ + wave * 14;
    });
  };

  return { group: wrapper, animateDiorama };
}

export function buildThreeModelForSlide(
  spec: CiaSlideMotionSpec,
  ctx: ThreeBuildContext
): BuiltThreeScene {
  const root = new THREE.Group();
  root.position.set(-1.95, 0, 0.25);

  const nodeAnchors: ThreeNodeAnchor[] = [];
  const defaultCamPos = new THREE.Vector3(0, 1.45, 8.65);
  const defaultLookAt = new THREE.Vector3(-0.15, 0.12, 0);

  const {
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
  } = ctx;

  const goldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.6,
    })
  );

  const wireMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: secondaryColor,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    })
  );

  const addBeacon = (
    parent: THREE.Object3D,
    pos: THREE.Vector3,
    iconKey: keyof typeof CIA_VECTOR_ICONS,
    idx: number,
    scale = 1
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.copy(pos);
    g.scale.setScalar(scale);

    const orb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.21, 24, 24)),
      idx % 2 === 0 ? accentMetalMat : secondaryMetalMat
    );
    orb.castShadow = !isSoftwareGl;

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.31, 0.018, 12, 40)),
      brushedMetalMat
    );
    ring.rotation.x = Math.PI / 2;

    const symbolId = SYMBOL_BY_ICON_KEY[iconKey];
    const iconSvg = getLibrarySymbolIconSvg(symbolId, spec.accentHex);
    const iconTex = trackTex(createIconSpriteTexture(iconSvg, maxAniso));
    const sprite = new THREE.Sprite(
      trackMat(new THREE.SpriteMaterial({ map: iconTex, transparent: true, depthWrite: false }))
    );
    sprite.scale.set(0.42, 0.42, 1);
    sprite.position.set(0, 0.02, 0.24);

    const halo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          opacity: 0.5,
        })
      )
    );
    halo.scale.set(1.15, 1.15, 1);

    g.add(orb, ring, sprite, halo);
    parent.add(g);
    nodeAnchors.push({ obj: g, halo });
    return g;
  };

  // Build real 3D extruded SVG diorama from "Doc Modelisation svg/SVG-*"
  const svgAsset = getSlideSvgAsset(spec.slideOrder);
  const { group: svgDioramaGroup, animateDiorama } = buildExtrudedSvgDiorama(
    svgAsset.rawSvg,
    svgAsset.folder,
    spec,
    ctx
  );
  svgDioramaGroup.position.set(1.78, 0.34, 0.12);
  svgDioramaGroup.rotation.y = -0.22;

  let animateFn: (t: number, dt: number) => void = () => {};
  let hidePlaque = false;

  switch (spec.slideOrder) {
    case 1: {
      const towers: THREE.Group[] = [];
      const heights = [1.35, 1.85, 2.35];
      const xs = [-1.25, 0, 1.25];
      xs.forEach((x, idx) => {
        const tg = new THREE.Group();
        tg.position.set(x, -1.25, idx === 1 ? 0.25 : -0.15);
        const h = heights[idx];
        const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.16, 0.62)), darkObsidianMat);
        base.position.y = 0.08;
        const shaft = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.42, h, 0.42)),
          idx === 1 ? accentMetalMat : idx === 2 ? secondaryMetalMat : brushedMetalMat
        );
        shaft.position.y = 0.16 + h / 2;
        shaft.castShadow = !isSoftwareGl;
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.12, 0.54)), brushedMetalMat);
        cap.position.y = 0.16 + h + 0.06;
        tg.add(base, shaft, cap);
        root.add(tg);
        towers.push(tg);
      });

      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, 0.28, -0.15),
        new THREE.Vector3(-0.65, 1.45, 0.12),
        new THREE.Vector3(0, 1.82, 0.25),
        new THREE.Vector3(0.65, 1.55, 0.12),
        new THREE.Vector3(1.35, 1.25, -0.15),
      ]);
      const archMesh = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(archCurve, 48, 0.055, 14, false)),
        accentMetalMat
      );
      root.add(archMesh);

      const spark = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 20, 20)), brushedMetalMat);
      root.add(spark);

      const bPos = [
        new THREE.Vector3(0, 1.95, 0.25),
        new THREE.Vector3(-1.25, 0.45, -0.15),
        new THREE.Vector3(0, 0.95, 0.25),
        new THREE.Vector3(1.25, 1.45, -0.15),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.35) * 0.28;
        towers.forEach((tg, i) => {
          tg.position.y = -1.25 + Math.sin(t * 1.4 + i * 1.1) * 0.06;
        });
        archCurve.getPointAt((t * 0.25) % 1, spark.position);
      };
      break;
    }

    case 2: {
      const fortress = new THREE.Group();
      fortress.position.set(-1.15, 0, 0.2);
      const wall = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.78, 1.5, 6)), darkObsidianMat);
      const crown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.74, 0.74, 0.18, 6)), brushedMetalMat);
      crown.position.y = 0.8;
      const coreLock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.45, 0.45)), secondaryMetalMat);
      coreLock.position.y = 1.15;
      fortress.add(wall, crown, coreLock);

      const helixPts: THREE.Vector3[] = [];
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        const a = u * Math.PI * 5;
        helixPts.push(new THREE.Vector3(Math.cos(a) * 0.62, -1.0 + u * 2.3, Math.sin(a) * 0.62));
      }
      const helixCurve = new THREE.CatmullRomCurve3(helixPts);
      const helixGroup = new THREE.Group();
      helixGroup.position.set(1.05, 0, -0.1);
      const helixTube = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(helixCurve, 72, 0.065, 14, false)),
        accentMetalMat
      );
      const topGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), glassMat);
      topGem.position.y = 1.45;
      helixGroup.add(helixTube, topGem);

      const bridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.65, 0.1, 0.2),
        new THREE.Vector3(0, 0.75, 0.45),
        new THREE.Vector3(0.65, 0.2, -0.1),
      ]);
      const bridgeMesh = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(bridgeCurve, 32, 0.03, 10, false)),
        brushedMetalMat
      );

      root.add(fortress, helixGroup, bridgeMesh);
      const bPos = [
        new THREE.Vector3(-1.15, 1.35, 0.2),
        new THREE.Vector3(0, 0.85, 0.45),
        new THREE.Vector3(1.05, 1.65, -0.1),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.92));

      animateFn = (t) => {
        fortress.rotation.y = Math.sin(t * 0.6) * 0.12;
        helixGroup.rotation.y = t * 1.1;
        topGem.rotation.y = -t * 1.4;
        root.rotation.y = Math.sin(t * 0.3) * 0.2;
      };
      break;
    }

    case 3: {
      const rings: THREE.Mesh[] = [];
      [1.55, 1.18, 0.82].forEach((r, idx) => {
        const ring = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(r, 0.042, 16, 96)),
          idx === 0 ? accentMetalMat : idx === 1 ? secondaryMetalMat : brushedMetalMat
        );
        ring.rotation.set(idx * 0.6, idx * 0.4, 0);
        root.add(ring);
        rings.push(ring);
      });

      const crystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.46, 0)), glassMat);
      const innerGem = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.24, 0)), accentMetalMat);
      root.add(crystal, innerGem);

      spec.nodes.forEach((nd, i) => {
        const a = (i * Math.PI * 2) / spec.nodes.length;
        addBeacon(root, new THREE.Vector3(Math.cos(a) * 1.65, Math.sin(a) * 1.05, Math.sin(a) * 0.6), nd.iconKey, i);
      });

      animateFn = (t) => {
        rings[0].rotation.x = t * 0.55;
        rings[0].rotation.y = t * 0.35;
        rings[1].rotation.y = -t * 0.72;
        rings[1].rotation.z = t * 0.4;
        rings[2].rotation.x = -t * 0.95;
        crystal.rotation.y = t * 0.8;
        innerGem.rotation.y = -t * 1.2;
      };
      break;
    }

    case 4: {
      const cubes: { mesh: THREE.Mesh; gx: number; gz: number }[] = [];
      const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.12, 2.6)), darkObsidianMat);
      plate.position.y = -1.2;
      root.add(plate);

      for (let ix = -1; ix <= 1; ix++) {
        for (let iz = -1; iz <= 1; iz++) {
          const isCenter = ix === 0 && iz === 0;
          const mesh = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.56, 0.56, 0.56)),
            isCenter ? accentMetalMat : (ix + iz) % 2 === 0 ? glassMat : brushedMetalMat
          );
          mesh.castShadow = !isSoftwareGl;
          mesh.position.set(ix * 0.86, 0, iz * 0.86);
          root.add(mesh);
          cubes.push({ mesh, gx: ix, gz: iz });
        }
      }

      spec.nodes.forEach((nd, i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        addBeacon(root, new THREE.Vector3(Math.cos(a) * 1.75, 0.75 + (i % 2) * 0.35, Math.sin(a) * 1.75), nd.iconKey, i, 0.88);
      });

      animateFn = (t) => {
        const spread = 1 + 0.18 * Math.sin(t * 1.1);
        root.rotation.y = t * 0.25;
        cubes.forEach((c, idx) => {
          c.mesh.position.x = c.gx * 0.86 * spread;
          c.mesh.position.z = c.gz * 0.86 * spread;
          c.mesh.position.y = Math.sin(t * 2.1 + idx * 0.55) * 0.48;
          c.mesh.rotation.y = t * 0.5 + idx * 0.2;
        });
      };
      break;
    }

    case 5: {
      const bookGroup = new THREE.Group();
      bookGroup.position.y = -0.82;
      const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.16, 1.95)), goldMat);
      const leftPage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.1, 1.85)), brushedMetalMat);
      leftPage.position.set(-0.75, 0.14, 0);
      leftPage.rotation.z = -0.18;
      const rightPage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.1, 1.85)), brushedMetalMat);
      rightPage.position.set(0.75, 0.14, 0);
      rightPage.rotation.z = 0.18;
      bookGroup.add(spine, leftPage, rightPage);
      root.add(bookGroup);

      const domainRings: THREE.Mesh[] = [];
      for (let i = 0; i < 5; i++) {
        const rx = -1.1 + i * 0.55;
        const ry = i % 2 === 0 ? 0.55 : 0.25;
        const ring = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.42, 0.045, 16, 64)),
          i === 2 ? accentMetalMat : i % 2 === 0 ? secondaryMetalMat : goldMat
        );
        ring.position.set(rx, ry, (i % 2) * 0.16);
        ring.rotation.y = (i - 2) * 0.18;
        root.add(ring);
        domainRings.push(ring);
      }

      spec.nodes.forEach((nd, i) => {
        const x = -1.25 + i * 1.25;
        addBeacon(root, new THREE.Vector3(x, 1.38 - Math.abs(i - 1) * 0.25, 0.25), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.36) * 0.24;
        domainRings.forEach((r, i) => {
          r.position.y = (i % 2 === 0 ? 0.55 : 0.25) + Math.sin(t * 1.8 + i * 0.7) * 0.1;
          r.rotation.z = Math.sin(t * 1.1 + i) * 0.2;
        });
      };
      break;
    }

    case 6: {
      const vertices = [
        new THREE.Vector3(0, 1.35, 0),
        new THREE.Vector3(-1.35, -0.85, 0.8),
        new THREE.Vector3(1.35, -0.85, 0.8),
        new THREE.Vector3(0, -0.85, -1.25),
      ];
      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          const curve = new THREE.LineCurve3(vertices[i], vertices[j]);
          const tube = new THREE.Mesh(
            trackGeo(new THREE.TubeGeometry(curve, 8, 0.035, 10, false)),
            i === 0 ? accentMetalMat : brushedMetalMat
          );
          root.add(tube);
        }
      }
      const prisms: THREE.Mesh[] = [];
      [vertices[1], vertices[2], vertices[3]].forEach((v, idx) => {
        const prism = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.28, 0.36, 0.7, 3)),
          idx === 0 ? accentMetalMat : secondaryMetalMat
        );
        prism.position.copy(v);
        root.add(prism);
        prisms.push(prism);
      });

      const heart = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.42, 0)), glassMat);
      heart.position.set(0, -0.1, 0.1);
      root.add(heart);

      spec.nodes.forEach((nd, i) => addBeacon(root, vertices[i].clone().multiplyScalar(1.06), nd.iconKey, i, 0.9));

      animateFn = (t) => {
        root.rotation.y = t * 0.32;
        heart.rotation.y = -t * 1.1;
        heart.rotation.x = t * 0.6;
        prisms.forEach((p, idx) => {
          p.rotation.y = t * 0.9 + idx;
        });
      };
      break;
    }

    case 7: {
      const steps: THREE.Group[] = [];
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const a = -Math.PI * 0.75 + u * Math.PI * 1.3;
        const sg = new THREE.Group();
        const step = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.85, 0.1, 0.42)),
          i >= 4 ? accentMetalMat : glassMat
        );
        step.position.set(Math.cos(a) * 1.05, -1.05 + i * 0.42, Math.sin(a) * 1.05);
        step.rotation.y = -a;
        sg.add(step);
        root.add(sg);
        steps.push(sg);
      }

      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.7, 20)), brushedMetalMat);
      pole.position.y = 0.05;
      const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.38, 0)), secondaryMetalMat);
      star.position.y = 1.6;
      root.add(pole, star);

      const stepPos = [
        new THREE.Vector3(-1.1, -0.85, 0.7),
        new THREE.Vector3(0.4, 0.25, 1.05),
        new THREE.Vector3(0.95, 1.35, -0.55),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, stepPos[i % stepPos.length], nd.iconKey, i, 0.92));

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.35) * 0.32;
        star.rotation.y = t * 1.3;
        star.position.y = 1.6 + Math.sin(t * 2.2) * 0.1;
        steps.forEach((s, idx) => {
          s.position.y = Math.sin(t * 2 + idx * 0.45) * 0.04;
        });
      };
      break;
    }

    case 8: {
      const dais1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.2, 1.5)), darkObsidianMat);
      dais1.position.y = -1.25;
      const dais2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.16, 1.2)), brushedMetalMat);
      dais2.position.y = -1.07;
      root.add(dais1, dais2);

      const cols: THREE.Mesh[] = [];
      [-0.85, 0, 0.85].forEach((cx, idx) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 1.5, 16)),
          idx === 1 ? accentMetalMat : brushedMetalMat
        );
        col.position.set(cx, -0.24, 0);
        col.castShadow = !isSoftwareGl;
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.1, 0.38)), goldMat);
        cap.position.set(cx, 0.56, 0);
        root.add(col, cap);
        cols.push(col);
      });

      const roofShape = new THREE.Shape();
      roofShape.moveTo(-1.35, 0);
      roofShape.lineTo(1.35, 0);
      roofShape.lineTo(0, 0.72);
      roofShape.closePath();
      const pedimentGeo = trackGeo(
        new THREE.ExtrudeGeometry(roofShape, {
          depth: 0.95,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.04,
          bevelSegments: 2,
        })
      );
      pedimentGeo.center();
      const pediment = new THREE.Mesh(pedimentGeo, accentMetalMat);
      pediment.position.set(0, 1.02, 0);
      root.add(pediment);

      spec.nodes.forEach((nd, i) => {
        const x = (i - 1) * 1.15;
        addBeacon(root, new THREE.Vector3(x, i === 1 ? 1.65 : -0.1, 0.58), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.34) * 0.28;
        pediment.position.y = 1.02 + Math.sin(t * 1.5) * 0.05;
        cols.forEach((c, idx) => {
          c.rotation.y = t * 0.4 + idx;
        });
      };
      break;
    }

    case 9: {
      const prism = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.95, 1.7, 3)), glassMat);
      prism.position.set(0.25, 0.15, 0);
      const innerCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), accentMetalMat);
      innerCore.position.set(0.25, 0.05, 0);
      root.add(prism, innerCore);

      const beams: THREE.Mesh[] = [];
      [-0.65, 0.05, 0.75].forEach((y, idx) => {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.85, y, (idx - 1) * 0.45),
          new THREE.Vector3(-0.75, y * 0.45, (idx - 1) * 0.2),
          new THREE.Vector3(0.1, 0.05, 0),
        ]);
        const beam = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(c, 28, 0.038, 12, false)),
          idx === 1 ? accentMetalMat : secondaryMetalMat
        );
        root.add(beam);
        beams.push(beam);
      });

      const outRay = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.05, 0.18, 1.55, 20)),
        brushedMetalMat
      );
      outRay.rotation.z = -Math.PI / 2;
      outRay.position.set(1.15, 0.05, 0);
      root.add(outRay);

      spec.nodes.forEach((nd, i) => {
        const pos =
          i < 3
            ? new THREE.Vector3(-1.75, -0.65 + i * 0.7, (i - 1) * 0.4)
            : new THREE.Vector3(1.55, 0.1, 0);
        addBeacon(root, pos, nd.iconKey, i, 0.86);
      });

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.35) * 0.22;
        prism.rotation.y = t * 0.75;
        innerCore.rotation.y = -t * 1.3;
        beams.forEach((b, idx) => {
          b.scale.setScalar(0.94 + 0.06 * Math.sin(t * 3 + idx));
        });
      };
      break;
    }

    case 10: {
      const g1Geo = trackGeo(
        new THREE.ExtrudeGeometry(createGearShape(0.82, 0.64, 12, 0.22), {
          depth: 0.2,
          bevelEnabled: true,
          bevelSize: 0.02,
          bevelThickness: 0.02,
        })
      );
      g1Geo.center();
      const g2Geo = trackGeo(
        new THREE.ExtrudeGeometry(createGearShape(0.62, 0.46, 9, 0.16), {
          depth: 0.2,
          bevelEnabled: true,
          bevelSize: 0.02,
          bevelThickness: 0.02,
        })
      );
      g2Geo.center();

      const gearA = new THREE.Mesh(g1Geo, accentMetalMat);
      gearA.position.set(-0.78, 0.32, 0);
      const gearB = new THREE.Mesh(g2Geo, secondaryMetalMat);
      gearB.position.set(0.54, 0.62, 0);
      const gearC = new THREE.Mesh(g1Geo, brushedMetalMat);
      gearC.position.set(0.48, -0.78, 0);
      root.add(gearA, gearB, gearC);

      const posList = [
        new THREE.Vector3(-0.78, 1.38, 0.15),
        new THREE.Vector3(0.54, 1.42, 0.15),
        new THREE.Vector3(0.48, -1.05, 0.45),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, posList[i % posList.length], nd.iconKey, i, 0.88));

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.3) * 0.22;
        gearA.rotation.z = t * 0.85;
        gearB.rotation.z = -t * (0.85 * (12 / 9)) + 0.18;
        gearC.rotation.z = -t * 0.85 + 0.25;
      };
      break;
    }

    case 11: {
      const crownPts = [
        new THREE.Vector2(0.55, -0.35),
        new THREE.Vector2(0.95, -0.35),
        new THREE.Vector2(1.08, 0.1),
        new THREE.Vector2(0.88, 0.32),
        new THREE.Vector2(0.75, 0.18),
      ];
      const crownBody = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(crownPts, 36)), goldMat);
      crownBody.position.y = 0.68;
      const crownGroup = new THREE.Group();
      crownGroup.add(crownBody);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.48, 8)), accentMetalMat);
        spire.position.set(Math.cos(a) * 0.88, 1.15, Math.sin(a) * 0.88);
        const pearl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 14, 14)), brushedMetalMat);
        pearl.position.set(Math.cos(a) * 0.88, 1.42, Math.sin(a) * 0.88);
        crownGroup.add(spire, pearl);
      }
      root.add(crownGroup);

      const moonsGroup = new THREE.Group();
      moonsGroup.position.y = -0.65;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const moon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 20, 20)), secondaryMetalMat);
        moon.position.set(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45);
        moonsGroup.add(moon);
      }
      root.add(moonsGroup);

      const bPos = [
        new THREE.Vector3(-1.45, -0.65, 0.4),
        new THREE.Vector3(0, 1.7, 0),
        new THREE.Vector3(1.45, -0.65, 0.4),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        crownGroup.rotation.y = t * 0.55;
        crownGroup.position.y = Math.sin(t * 1.4) * 0.08;
        moonsGroup.rotation.y = -t * 0.4;
      };
      break;
    }

    case 12: {
      const ptsA: THREE.Vector3[] = [];
      const ptsB: THREE.Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const y = -1.25 + u * 2.55;
        const a = u * Math.PI * 3.5;
        ptsA.push(new THREE.Vector3(Math.cos(a) * 0.78, y, Math.sin(a) * 0.78));
        ptsB.push(new THREE.Vector3(Math.cos(a + Math.PI) * 0.78, y, Math.sin(a + Math.PI) * 0.78));
      }
      const curveA = new THREE.CatmullRomCurve3(ptsA);
      const curveB = new THREE.CatmullRomCurve3(ptsB);
      const tubeA = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curveA, 64, 0.055, 12, false)), accentMetalMat);
      const tubeB = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curveB, 64, 0.055, 12, false)), secondaryMetalMat);
      root.add(tubeA, tubeB);

      const capDown = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 18, 18)), brushedMetalMat);
      const capUp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 18, 18)), goldMat);
      root.add(capDown, capUp);

      spec.nodes.forEach((nd, i) => {
        const y = 1.2 - i * 0.8;
        addBeacon(root, new THREE.Vector3(i % 2 === 0 ? -1.25 : 1.25, y, 0.25), nd.iconKey, i, 0.86);
      });

      animateFn = (t) => {
        root.rotation.y = t * 0.35;
        curveA.getPointAt(1 - ((t * 0.28) % 1), capDown.position);
        curveB.getPointAt((t * 0.28) % 1, capUp.position);
      };
      break;
    }

    case 13: {
      const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 2.2, 20)), brushedMetalMat);
      stand.position.y = -0.15;
      root.add(stand);

      const beamGroup = new THREE.Group();
      beamGroup.position.y = 0.75;
      const crossBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.09, 0.09)), goldMat);
      const leftPan = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.32, 0.14, 24)), accentMetalMat);
      leftPan.position.set(-1.05, -0.55, 0);
      const rightPan = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.32, 0.14, 24)), secondaryMetalMat);
      rightPan.position.set(1.05, -0.55, 0);
      beamGroup.add(crossBeam, leftPan, rightPan);
      root.add(beamGroup);

      const beaconLantern = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), glassMat);
      beaconLantern.position.y = 1.25;
      const beamCone = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.45, 1.9, 20, 1, true)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: secondaryColor,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        )
      );
      beamCone.rotation.z = Math.PI / 2;
      beamCone.position.set(0.95, 1.25, 0);
      const lighthouseGroup = new THREE.Group();
      lighthouseGroup.add(beaconLantern, beamCone);
      root.add(lighthouseGroup);

      const bPos = [
        new THREE.Vector3(-1.15, 0.15, 0.45),
        new THREE.Vector3(0, 1.65, 0),
        new THREE.Vector3(1.15, 0.15, 0.45),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        const tilt = Math.sin(t * 1.4) * 0.18;
        beamGroup.rotation.z = tilt;
        leftPan.rotation.z = -tilt;
        rightPan.rotation.z = -tilt;
        lighthouseGroup.rotation.y = t * 1.1;
        root.rotation.y = Math.sin(t * 0.25) * 0.2;
      };
      break;
    }

    case 14: {
      const pylonL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 2.25, 0.24)), accentMetalMat);
      pylonL.position.set(-1.35, -0.1, 0);
      const pylonR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 2.25, 0.24)), secondaryMetalMat);
      pylonR.position.set(1.35, -0.1, 0);
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.1, 0.55)), brushedMetalMat);
      deck.position.y = 0.55;
      const mgmtBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.55, 0.7)), darkObsidianMat);
      mgmtBlock.position.y = -0.85;
      root.add(pylonL, pylonR, deck, mgmtBlock);

      const catenary = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, 1.02, 0),
        new THREE.Vector3(-0.65, 0.68, 0),
        new THREE.Vector3(0, 0.58, 0),
        new THREE.Vector3(0.65, 0.68, 0),
        new THREE.Vector3(1.35, 1.02, 0),
      ]);
      const cableMesh = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(catenary, 40, 0.032, 10, false)),
        goldMat
      );
      root.add(cableMesh);

      const traveler = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 18, 18)), accentMetalMat);
      root.add(traveler);

      const bPos = [
        new THREE.Vector3(-1.35, 1.35, 0.2),
        new THREE.Vector3(0, 1.05, 0.25),
        new THREE.Vector3(1.35, 1.35, 0.2),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.35) * 0.24;
        const u = 0.5 + 0.5 * Math.sin(t * 1.1);
        traveler.position.set(-1.3 + u * 2.6, 0.72, 0);
      };
      break;
    }

    case 15: {
      const govSphere = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.58, 1)), goldMat);
      govSphere.position.y = 1.05;
      const barrierDisc = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.65, 1.65, 0.04, 48)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: secondaryColor,
            transparent: true,
            opacity: 0.28,
          })
        )
      );
      barrierDisc.position.y = 0.05;
      const barrierRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.65, 0.035, 12, 80)), accentMetalMat);
      barrierRing.rotation.x = Math.PI / 2;
      barrierRing.position.y = 0.05;
      const mgmtBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.82, 0.95, 0.85, 24)), darkObsidianMat);
      mgmtBase.position.y = -0.82;
      root.add(govSphere, barrierDisc, barrierRing, mgmtBase);

      const bPos = [
        new THREE.Vector3(0, 1.85, 0),
        new THREE.Vector3(1.45, 0.15, 0.45),
        new THREE.Vector3(0, -0.82, 1.0),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        govSphere.rotation.y = t * 0.8;
        govSphere.position.y = 1.05 + Math.sin(t * 1.6) * 0.08;
        barrierRing.rotation.z = t * 0.6;
        mgmtBase.rotation.y = -t * 0.45;
      };
      break;
    }

    case 16: {
      hidePlaque = true;
      root.position.set(-1.35, -0.25, 0);
      defaultCamPos.set(0, 1.85, 7.6);
      defaultLookAt.set(0.3, 0.25, 0);

      const laptopBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.14, 1.9)), darkObsidianMat);
      laptopBase.position.y = -0.65;
      const kbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.2 }));
      const keyboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.04, 1.05)), kbMat);
      keyboard.position.set(0, -0.56, -0.18);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, -0.58, -0.92);
      const lidShell = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 1.82, 0.08)), darkObsidianMat);
      lidShell.position.set(0, 0.91, 0);
      const screenFace = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(2.6, 1.6)),
        trackMat(new THREE.MeshBasicMaterial({ map: svgBoardTex }))
      );
      screenFace.position.set(0, 0.91, 0.05);
      lidPivot.add(lidShell, screenFace);
      root.add(laptopBase, keyboard, lidPivot);

      const clientCubes: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const cube = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.4, 0.4, 0.4)),
          i === 1 ? accentMetalMat : secondaryMetalMat
        );
        cube.position.set((i - 1) * 1.2, 0.35, 1.2);
        root.add(cube);
        clientCubes.push(cube);
      }

      const bPos = [
        new THREE.Vector3(-1.55, 0.75, 0.55),
        new THREE.Vector3(0, 1.55, -0.4),
        new THREE.Vector3(1.55, 0.75, 0.55),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        lidPivot.rotation.x = -0.28 + Math.sin(t * 0.7) * 0.08;
        root.rotation.y = Math.sin(t * 0.35) * 0.2;
        clientCubes.forEach((c, idx) => {
          c.position.y = 0.25 + Math.sin(t * 1.9 + idx * 1.2) * 0.16;
          c.rotation.y = t * 0.7 + idx;
        });
      };
      break;
    }

    case 17: {
      const compassGroup = new THREE.Group();
      compassGroup.rotation.x = 0.42;
      const bezel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.48, 0.1, 16, 72)), brushedMetalMat);
      const dial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.42, 1.42, 0.08, 48)), darkObsidianMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.z = -0.04;
      compassGroup.add(bezel, dial);

      const needlePivot = new THREE.Group();
      needlePivot.position.z = 0.08;
      const northPtr = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 1.05, 4)), accentMetalMat);
      northPtr.position.y = 0.52;
      const southPtr = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 1.05, 4)), secondaryMetalMat);
      southPtr.rotation.z = Math.PI;
      southPtr.position.y = -0.52;
      needlePivot.add(northPtr, southPtr);
      compassGroup.add(needlePivot);
      root.add(compassGroup);

      spec.nodes.forEach((nd, i) => {
        const a = Math.PI / 2 - (i * Math.PI) / 2;
        addBeacon(compassGroup, new THREE.Vector3(Math.cos(a) * 1.65, Math.sin(a) * 1.65, 0.14), nd.iconKey, i, 0.85);
      });

      animateFn = (t) => {
        needlePivot.rotation.z = -t * 0.85;
        compassGroup.rotation.y = Math.sin(t * 0.45) * 0.25;
      };
      break;
    }

    case 18: {
      const gallery = new THREE.Group();
      const totems: THREE.Group[] = [];
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI * 2) / 4;
        const tg = new THREE.Group();
        tg.position.set(Math.sin(a) * 1.38, 0, Math.cos(a) * 1.38);
        tg.lookAt(0, 0, 0);
        const panel = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.86, 1.42, 0.08)),
          i % 2 === 0 ? accentMetalMat : secondaryMetalMat
        );
        const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.94, 1.5, 0.04)), darkObsidianMat);
        frame.position.z = -0.03;
        tg.add(frame, panel);
        gallery.add(tg);
        totems.push(tg);
      }
      const centerAxis = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 20)), brushedMetalMat);
      gallery.add(centerAxis);
      root.add(gallery);

      spec.nodes.forEach((nd, i) => {
        const a = (i * Math.PI * 2) / 4;
        addBeacon(gallery, new THREE.Vector3(Math.sin(a) * 1.55, 0.95, Math.cos(a) * 1.55), nd.iconKey, i, 0.86);
      });

      animateFn = (t) => {
        gallery.rotation.y = t * 0.45;
        totems.forEach((tg, i) => {
          tg.position.y = Math.sin(t * 1.7 + i * 1.4) * 0.1;
        });
      };
      break;
    }

    case 19: {
      const gateGeo = trackGeo(
        new THREE.ExtrudeGeometry(createHexGateShape(1.1, 0.72), {
          depth: 0.14,
          bevelEnabled: true,
          bevelSize: 0.02,
          bevelThickness: 0.02,
        })
      );
      gateGeo.center();

      const gates: THREE.Mesh[] = [];
      [-1.15, 0, 1.15].forEach((gx, idx) => {
        const gate = new THREE.Mesh(
          gateGeo,
          idx === 0 ? accentMetalMat : idx === 1 ? secondaryMetalMat : brushedMetalMat
        );
        gate.rotation.y = Math.PI / 2;
        gate.position.x = gx;
        root.add(gate);
        gates.push(gate);
      });

      const particles: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 16, 16)), goldMat);
        root.add(p);
        particles.push(p);
      }

      spec.nodes.forEach((nd, i) => {
        addBeacon(root, new THREE.Vector3((i - 1) * 1.15, 1.32, 0.15), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.3) * 0.25;
        gates.forEach((g, idx) => {
          g.rotation.x = t * (0.4 + idx * 0.15);
        });
        particles.forEach((p, idx) => {
          const u = ((t * 0.45 + idx / 6) % 1) * 3.4 - 1.7;
          p.position.set(u, Math.sin(u * 2 + idx) * (0.28 * (1 - (u + 1.7) / 4)), 0);
        });
      };
      break;
    }

    case 20: {
      const vaultBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 1.75, 1.45)), darkObsidianMat);
      vaultBody.position.x = -0.35;
      const doorPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 1.45, 0.12)), brushedMetalMat);
      doorPlate.position.set(-0.35, 0, 0.74);

      const dialWheel = new THREE.Group();
      dialWheel.position.set(-0.35, 0, 0.85);
      const wheelRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.055, 14, 40)), accentMetalMat);
      const spokeA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.07, 0.05)), brushedMetalMat);
      const spokeB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.82, 0.05)), brushedMetalMat);
      dialWheel.add(wheelRing, spokeA, spokeB);

      const magnifier = new THREE.Group();
      magnifier.position.set(1.25, 0.2, 0.8);
      const lensRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.05, 14, 48)), secondaryMetalMat);
      const lensGlass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 32)), glassMat);
      lensGlass.rotation.x = Math.PI / 2;
      const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.78, 16)), goldMat);
      handle.position.set(0.35, -0.58, 0);
      handle.rotation.z = 0.55;
      magnifier.add(lensRim, lensGlass, handle);

      root.add(vaultBody, doorPlate, dialWheel, magnifier);
      const bPos = [
        new THREE.Vector3(-0.35, 1.25, 0.75),
        new THREE.Vector3(1.35, 0.95, 0.8),
        new THREE.Vector3(0.45, -1.15, 0.75),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.88));

      animateFn = (t) => {
        dialWheel.rotation.z = t * 1.1;
        magnifier.position.x = 1.1 + Math.sin(t * 1.2) * 0.35;
        magnifier.position.y = 0.2 + Math.cos(t * 1.5) * 0.32;
        root.rotation.y = Math.sin(t * 0.28) * 0.22;
      };
      break;
    }

    case 21: {
      const centralCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 2.2, 24)), brushedMetalMat);
      centralCol.position.y = -0.15;
      root.add(centralCol);

      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const strut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.65, 0.14)), secondaryMetalMat);
        strut.position.set(Math.cos(a) * 0.72, -0.45, Math.sin(a) * 0.72);
        strut.rotation.z = Math.cos(a) * 0.55;
        strut.rotation.x = -Math.sin(a) * 0.55;
        root.add(strut);
      }

      const radarArm = new THREE.Group();
      radarArm.position.y = 1.05;
      const dish = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42)),
        accentMetalMat
      );
      dish.rotation.x = Math.PI / 2;
      const sweepCone = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.7, 1.9, 20, 1, true)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: accentColor,
            transparent: true,
            opacity: 0.18,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        )
      );
      sweepCone.rotation.x = -Math.PI / 2;
      sweepCone.position.z = 0.95;
      radarArm.add(dish, sweepCone);
      root.add(radarArm);

      spec.nodes.forEach((nd, i) => {
        const a = (i * Math.PI * 2) / 3;
        addBeacon(root, new THREE.Vector3(Math.cos(a) * 1.4, -0.35 + i * 0.45, Math.sin(a) * 1.4), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        radarArm.rotation.y = t * 1.35;
        root.rotation.y = Math.sin(t * 0.25) * 0.2;
      };
      break;
    }

    case 22: {
      const dgBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.14, 0.35)), goldMat);
      dgBeam.position.y = 1.25;
      const orbA = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.58, 32, 32)), accentMetalMat);
      const orbB = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.52, 32, 32)), secondaryMetalMat);
      const tether = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 16)), brushedMetalMat);
      tether.rotation.z = Math.PI / 2;
      root.add(dgBeam, orbA, orbB, tether);

      const bPos = [
        new THREE.Vector3(-1.35, -0.95, 0.3),
        new THREE.Vector3(1.35, -0.95, 0.3),
        new THREE.Vector3(0, 1.58, 0.2),
      ];
      spec.nodes.forEach((nd, i) => addBeacon(root, bPos[i % bPos.length], nd.iconKey, i, 0.9));

      animateFn = (t) => {
        const sep = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * 1.1));
        orbA.position.x = -sep;
        orbB.position.x = sep;
        tether.scale.y = sep;
        root.rotation.y = Math.sin(t * 0.32) * 0.24;
      };
      break;
    }

    case 23: {
      const consoleGroup = new THREE.Group();
      consoleGroup.rotation.x = 0.28;
      const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.22, 1.8)), darkObsidianMat);
      chassis.position.y = -0.85;
      consoleGroup.add(chassis);

      const bars: { mesh: THREE.Mesh; baseH: number; phase: number }[] = [];
      for (let i = 0; i < 6; i++) {
        const h = 0.8 + (i % 3) * 0.35;
        const bar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.32, 1, 0.32)),
          i % 2 === 0 ? accentMetalMat : secondaryMetalMat
        );
        bar.position.set(-1.12 + i * 0.45, -0.74 + h / 2, 0);
        consoleGroup.add(bar);
        bars.push({ mesh: bar, baseH: h, phase: i * 0.9 });
      }

      const alertRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.55, 0.03, 12, 80)), goldMat);
      alertRing.rotation.x = Math.PI / 2;
      alertRing.position.y = 0.75;
      consoleGroup.add(alertRing);
      root.add(consoleGroup);

      spec.nodes.forEach((nd, i) => {
        addBeacon(root, new THREE.Vector3((i - 1) * 1.2, 1.15, 0.45), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        root.rotation.y = Math.sin(t * 0.35) * 0.25;
        bars.forEach((b) => {
          const sc = 0.65 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + b.phase));
          b.mesh.scale.y = b.baseH * sc;
          b.mesh.position.y = -0.74 + (b.baseH * sc) / 2;
        });
        alertRing.rotation.z = t * 0.8;
      };
      break;
    }

    case 24: {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 0.22)), brushedMetalMat);
      rail.position.y = -0.25;
      root.add(rail);

      [-1.35, 0, 1.35].forEach((px, idx) => {
        const post = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 1.2 + idx * 0.25, 20)),
          idx === 0 ? darkObsidianMat : idx === 1 ? secondaryMetalMat : accentMetalMat
        );
        post.position.set(px, -0.55 + idx * 0.12, 0);
        root.add(post);
      });

      const slider = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.38, 0)), glassMat);
      const innerDiamond = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.18, 0)), goldMat);
      slider.add(innerDiamond);
      slider.position.y = 0.45;
      root.add(slider);

      spec.nodes.forEach((nd, i) => {
        addBeacon(root, new THREE.Vector3((i - 1) * 1.35, 1.05, 0.35), nd.iconKey, i, 0.9);
      });

      animateFn = (t) => {
        slider.position.x = Math.sin(t * 0.9) * 1.2;
        slider.rotation.y = t * 1.4;
        root.rotation.y = Math.sin(t * 0.28) * 0.2;
      };
      break;
    }

    case 25:
    default: {
      const hub = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.45, 0)), goldMat);
      hub.position.y = 0.65;
      const hubWire = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.7, 1)), wireMat);
      hubWire.position.y = 0.65;
      root.add(hub, hubWire);

      const pods: THREE.Group[] = [];
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        const px = Math.cos(a) * 1.45;
        const pz = Math.sin(a) * 1.45;
        const pg = new THREE.Group();
        pg.position.set(px, -0.75, pz);
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 0.18, 24)), darkObsidianMat);
        const dome = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.36, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
          i % 2 === 0 ? accentMetalMat : secondaryMetalMat
        );
        dome.position.y = 0.08;
        pg.add(base, dome);
        root.add(pg);
        pods.push(pg);

        const fiber = new THREE.CatmullRomCurve3([
          new THREE.Vector3(px, -0.55, pz),
          new THREE.Vector3(px * 0.5, 0.5, pz * 0.5),
          new THREE.Vector3(0, 0.65, 0),
        ]);
        const fiberTube = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(fiber, 24, 0.025, 8, false)),
          brushedMetalMat
        );
        root.add(fiberTube);
      }

      spec.nodes.forEach((nd, i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        addBeacon(root, new THREE.Vector3(Math.cos(a) * 1.45, -0.1, Math.sin(a) * 1.45), nd.iconKey, i, 0.88);
      });

      animateFn = (t) => {
        root.rotation.y = t * 0.3;
        hub.rotation.y = -t * 1.1;
        hubWire.rotation.y = t * 0.65;
        pods.forEach((p, idx) => {
          p.position.y = -0.75 + Math.sin(t * 1.8 + idx * 1.2) * 0.08;
        });
      };
      break;
    }
  }

  return {
    sculptureGroup: root,
    svgDioramaGroup,
    nodeAnchors,
    defaultCamPos,
    defaultLookAt,
    hidePlaque,
    svgSourceFolder: svgAsset.folder,
    svgSourceFile: svgAsset.fileName,
    animate: (t, dt) => {
      animateFn(t, dt);
      animateDiorama(t);
    },
  };
}
