import paper from 'paper/dist/paper-core';
import { CIA_VECTOR_ICONS, CiaSlideMotionSpec } from '../../data/ciaMotionCatalog';
import {
  extractCleanSvgGeometry,
  getLibrarySymbolIconSvg,
  getSlideSvgAsset,
  SvgFamilyFolder,
} from '../../data/ciaSvgLibrary';

export const PAPER_W = 1280;
export const PAPER_H = 720;
export const PAPER_CYCLE_DURATION = 16.0;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutBack = (x: number) => {
  const t = clamp01(x);
  const c = 1.5;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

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

interface ImportedIconNode {
  halo: paper.Path.Circle;
  paths: paper.Path[];
  x: number;
  y: number;
  titleText: paper.PointText;
  subText: paper.PointText;
  baseY: number;
}

interface BlueprintController {
  animateBlueprint: (T: number) => void;
}

function sortPathsForFolder(paths: paper.Path[], folder: SvgFamilyFolder): paper.Path[] {
  return [...paths].sort((a, b) => {
    const ca = a.bounds.center;
    const cb = b.bounds.center;
    switch (folder) {
      case 'SVG-Pyramide':
        // Bottom-up hierarchical elevation
        return cb.y - ca.y || ca.x - cb.x;
      case 'SVG-Timeline':
      case 'SVG-Flux-Chevrons':
        // Left-to-right sequential sweep
        return ca.x - cb.x || ca.y - cb.y;
      case 'SVG-Arbre':
        // Top-to-bottom trunk-to-leaves reveal
        return ca.y - cb.y || ca.x - cb.x;
      case 'SVG-Hub':
      case 'SVG-Cycle': {
        // Radial distance from center (937, 326)
        const da = Math.hypot(ca.x - 937, ca.y - 326);
        const db = Math.hypot(cb.x - 937, cb.y - 326);
        return da - db;
      }
      case 'SVG-Grille':
      case 'SVG-Cartes':
        // Diagonal tile cascade
        return ca.x + ca.y - (cb.x + cb.y);
      case 'SVG-Comparaison':
      case 'SVG-Venn':
        // Symmetry around center X
        return Math.abs(ca.x - 937) - Math.abs(cb.x - 937);
      case 'SVG-Autre':
      default:
        return ca.x - cb.x;
    }
  });
}

export function buildPaperSceneForSlide(
  scope: paper.PaperScope,
  spec: CiaSlideMotionSpec
): (t: number) => void {
  const W = PAPER_W;
  const H = PAPER_H;
  const isLight = Boolean(spec.lightStage);
  const accent = new scope.Color(spec.accentHex);
  const secondary = new scope.Color(spec.secondaryHex);

  const primaryInk = isLight ? '#0f172a' : '#ffffff';
  const secondaryInk = isLight ? '#334155' : '#F78CA0';
  const mutedLine = isLight
    ? new scope.Color(0.06, 0.09, 0.16, 0.08)
    : new scope.Color(1, 1, 1, 0.05);
  const cardSurface = isLight
    ? new scope.Color(1, 1, 1, 0.85)
    : new scope.Color(0.08, 0.04, 0.07, 0.72);
  const cardBorder = isLight
    ? new scope.Color(0.09, 0.14, 0.24, 0.16)
    : new scope.Color(accent.red, accent.green, accent.blue, 0.28);

  const svgAsset = getSlideSvgAsset(spec.slideOrder);

  // Studio Background
  new scope.Path.Rectangle({
    rectangle: [0, 0, W, H],
    fillColor: isLight
      ? {
          gradient: { stops: ['#ffffff', spec.stageBgHex], radial: true },
          origin: [W * 0.4, H * 0.3],
          destination: [W, H],
        }
      : {
          gradient: { stops: [spec.stageBgHex, '#070709'], radial: true },
          origin: [W * 0.38, H * 0.32],
          destination: [W, H],
        },
  });

  // Architectural blueprint grid
  const gridGroup = new scope.Group();
  for (let gx = 80; gx < W; gx += 80) {
    gridGroup.addChild(
      new scope.Path.Line({
        from: [gx, 0],
        to: [gx, H],
        strokeColor: mutedLine,
        strokeWidth: 1,
      })
    );
  }
  for (let gy = 80; gy < H; gy += 80) {
    gridGroup.addChild(
      new scope.Path.Line({
        from: [0, gy],
        to: [W, gy],
        strokeColor: mutedLine,
        strokeWidth: 1,
      })
    );
  }

  // Header typography
  new scope.PointText({
    point: [56, 68],
    content: `Slide ${String(spec.slideOrder).padStart(2, '0')} · ${spec.itemCode} · ${spec.paperTitle}`,
    fillColor: primaryInk,
    fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
    fontWeight: 'bold',
    fontSize: 28,
  });
  new scope.PointText({
    point: [58, 100],
    content: `${spec.subtitle}  ·  Source SVG : ${svgAsset.folder} (${svgAsset.fileName})`,
    fillColor: secondaryInk,
    fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
    fontWeight: 'normal',
    fontSize: 16,
  });

  // Left Kinematic Frame (subtle guide box)
  new scope.Path.Rectangle({
    rectangle: [54, 128, 572, 344],
    radius: 16,
    fillColor: isLight ? new scope.Color(1, 1, 1, 0.48) : new scope.Color(1, 1, 1, 0.025),
    strokeColor: isLight ? new scope.Color(0.09, 0.14, 0.24, 0.1) : new scope.Color(1, 1, 1, 0.09),
    strokeWidth: 1.5,
  });

  new scope.PointText({
    point: [72, 152],
    content: 'MOTEUR CINÉMATIQUE PAPER.JS',
    fillColor: secondaryInk,
    fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
    fontWeight: 'bold',
    fontSize: 12,
  });

  // Right Live Multi-Folder SVG Blueprint Card
  const buildRightSvgBlueprint = (): BlueprintController => {
    const cardX = 648;
    const cardY = 128;
    const cardW = 578;
    const cardH = 344;
    const centerX = cardX + cardW / 2;
    const centerY = cardY + cardH / 2 + 12;

    new scope.Path.Rectangle({
      rectangle: [cardX, cardY, cardW, cardH],
      radius: 16,
      fillColor: cardSurface,
      strokeColor: cardBorder,
      strokeWidth: 2,
    });

    // Header badge inside right card
    new scope.Path.Rectangle({
      rectangle: [cardX + 16, cardY + 12, 230, 24],
      radius: 6,
      fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.18),
      strokeColor: new scope.Color(accent.red, accent.green, accent.blue, 0.45),
      strokeWidth: 1,
    });
    new scope.PointText({
      point: [cardX + 26, cardY + 28],
      content: `DOC SVG · ${svgAsset.folder.toUpperCase()}`,
      fillColor: isLight ? '#be185d' : '#F78CA0',
      fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
      fontWeight: 'bold',
      fontSize: 11,
    });

    new scope.PointText({
      point: [cardX + cardW - 18, cardY + 28],
      content: svgAsset.fileName,
      justification: 'right',
      fillColor: isLight ? '#64748b' : '#94a3b8',
      fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
      fontSize: 11,
    });

    const cleanedSvg = extractCleanSvgGeometry(svgAsset.rawSvg, spec.accentHex);
    const imported = scope.project.importSVG(cleanedSvg, {
      expandShapes: true,
      insert: false,
    });
    scope.project.activeLayer.addChild(imported);

    // Remove giant residual backdrops before computing bounds
    const prePaths = imported.getItems({ class: scope.Path }) as paper.Path[];
    prePaths.forEach((p) => {
      if (p.bounds.width > 740 && p.bounds.height > 400) {
        p.remove();
      }
    });

    const b = imported.bounds;
    const targetMaxW = cardW - 56;
    const targetMaxH = cardH - 76;
    const fitScale = Math.min(
      targetMaxW / Math.max(1, b.width),
      targetMaxH / Math.max(1, b.height)
    );
    imported.scale(fitScale, b.center);
    imported.position = new scope.Point(centerX, centerY);

    const allPaths = sortPathsForFolder(
      (imported.getItems({ class: scope.Path }) as paper.Path[]).filter(
        (p) => p.bounds.width > 2 || p.bounds.height > 2
      ),
      svgAsset.folder
    );

    allPaths.forEach((p, idx) => {
      const hasFill = Boolean(p.fillColor);
      const fillHex = p.fillColor ? p.fillColor.toCSS(true) : '';
      const isSoftFill = /#fff|#fde|#f8f|#f1f|#f3f|#fad|#fafafa/i.test(fillHex);
      const baseColor = idx % 2 === 0 ? accent : secondary;
      p.data.baseColor = baseColor;
      p.data.hasFill = hasFill;
      p.data.isSoftFill = isSoftFill;
      p.data.baseCenter = p.position.clone();
      p.data.totalLength = Math.max(1, p.length);

      p.strokeColor = idx % 3 === 2 ? (isLight ? new scope.Color('#334155') : new scope.Color('#e2e8f0')) : baseColor;
      p.strokeWidth = p.strokeWidth && p.strokeWidth > 1 ? Math.min(4.2, p.strokeWidth * 0.9) : 2.2;
      p.strokeCap = 'round';
      p.strokeJoin = 'round';

      if (hasFill) {
        p.fillColor = isSoftFill
          ? new scope.Color(baseColor.red, baseColor.green, baseColor.blue, isLight ? 0.14 : 0.1)
          : new scope.Color(baseColor.red, baseColor.green, baseColor.blue, isLight ? 0.28 : 0.24);
      }
    });

    // Pick longest path for traveling luminescence orb
    const heroPath =
      allPaths.reduce<paper.Path | null>(
        (best, curr) => (!best || curr.length > best.length ? curr : best),
        null
      ) ?? null;

    const sparkHalo = new scope.Path.Circle({
      center: [centerX, centerY],
      radius: 13,
      fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.35),
    });
    const sparkCore = new scope.Path.Circle({
      center: [centerX, centerY],
      radius: 5.5,
      fillColor: isLight ? accent : '#ffffff',
      strokeColor: accent,
      strokeWidth: 2,
    });

    let prevRot = 0;
    const totalCount = Math.max(1, allPaths.length);

    const animateBlueprint = (T: number) => {
      const drawWindow = Math.min(0.45, 3.6 / totalCount);
      allPaths.forEach((p, idx) => {
        const delay = (idx / totalCount) * 3.8;
        const uDraw = easeOutCubic((T - delay) / Math.max(0.55, drawWindow + 0.55));
        const len = p.data.totalLength as number;

        if (!(p.parent instanceof scope.CompoundPath)) {
          p.dashArray = uDraw < 0.99 ? [len, len] : [];
          p.dashOffset = len * (1 - uDraw);
        }

        const pulse = 0.85 + 0.15 * Math.sin(T * 2.2 + idx * 0.55);
        if (p.data.hasFill && p.fillColor) {
          const baseAlpha = p.data.isSoftFill ? (isLight ? 0.14 : 0.1) : isLight ? 0.28 : 0.24;
          p.fillColor.alpha = clamp01(uDraw * baseAlpha * (0.9 + 0.2 * pulse));
        }
        p.opacity = clamp01(0.12 + 0.88 * uDraw);

        // Folder-specific micro-motion after reveal
        if (svgAsset.folder === 'SVG-Pyramide') {
          const basePos = p.data.baseCenter as paper.Point;
          p.position = new scope.Point(basePos.x, basePos.y + (1 - uDraw) * 14 + Math.sin(T * 1.8 + idx) * 2.5);
        } else if (svgAsset.folder === 'SVG-Grille' || svgAsset.folder === 'SVG-Cartes') {
          const sc = 0.96 + 0.05 * Math.sin(T * 2.0 + idx * 0.65);
          p.scaling = new scope.Point(sc, sc);
        }
      });

      if (svgAsset.folder === 'SVG-Cycle' || svgAsset.folder === 'SVG-Hub') {
        const targetRot = Math.sin(T * 0.55) * 7;
        imported.rotate(targetRot - prevRot, new scope.Point(centerX, centerY));
        prevRot = targetRot;
      } else {
        const breath = 1 + 0.015 * Math.sin(T * 1.6);
        imported.scaling = new scope.Point(breath, breath);
      }

      if (heroPath && heroPath.length > 4) {
        const progress = (T * 0.22) % 1;
        const pt = heroPath.getPointAt(progress * heroPath.length);
        if (pt) {
          sparkHalo.position = pt;
          sparkCore.position = pt;
        }
      }
    };

    return { animateBlueprint };
  };

  const blueprint = buildRightSvgBlueprint();

  // Bottom Semantic Node Rail Bridge (connects Left + Right + Nodes, completely above y=646)
  new scope.Path.Line({
    from: [56, 488],
    to: [1224, 488],
    strokeColor: mutedLine,
    strokeWidth: 1.5,
    dashArray: [8, 8],
  });

  const importIconAt = (
    iconKey: keyof typeof CIA_VECTOR_ICONS,
    x: number,
    y: number,
    label: string,
    sub: string,
    scaleFactor = 2.0
  ): ImportedIconNode => {
    const halo = new scope.Path.Circle({
      center: [x, y],
      radius: 40,
      fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0),
    });

    const symbolId = SYMBOL_BY_ICON_KEY[iconKey];
    const rawSvg = getLibrarySymbolIconSvg(symbolId, spec.accentHex).replace(
      /\swidth="48"\sheight="48"/,
      ''
    );
    const imported = scope.project.importSVG(rawSvg, {
      expandShapes: true,
      insert: false,
    });
    scope.project.activeLayer.addChild(imported);

    const paths = imported.getItems({ class: scope.Path }) as paper.Path[];
    paths.forEach((p) => {
      p.data.isDot = p.length < 4;
      p.data.origFill = p.fillColor ? p.fillColor.clone() : null;
    });

    const b = imported.bounds;
    const maxDim = Math.max(1, b.width, b.height);
    const desiredPx = 22 * scaleFactor;
    imported.scale(desiredPx / maxDim, b.center);
    imported.position = new scope.Point(x, y);

    paths.forEach((p) => {
      if (!p.data.isDot) {
        p.strokeColor = accent;
        p.strokeWidth = 3.2;
        p.strokeCap = 'round';
        p.strokeJoin = 'round';
        p.data.totalLength = Math.max(1, p.length);
      }
    });

    const titleText = new scope.PointText({
      point: [x, y + 54],
      content: label,
      justification: 'center',
      fillColor: primaryInk,
      fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
      fontWeight: 'bold',
      fontSize: 17,
    });
    const subText = new scope.PointText({
      point: [x, y + 76],
      content: sub,
      justification: 'center',
      fillColor: secondaryInk,
      fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
      fontWeight: 'normal',
      fontSize: 13,
    });

    return { halo, paths, x, y, titleText, subText, baseY: y };
  };

  const buildBottomNodes = (): ImportedIconNode[] => {
    const list = spec.nodes.slice(0, 4);
    const count = list.length;
    const minX = 190;
    const maxX = 1090;
    return list.map((nd, idx) => {
      const nx = count === 1 ? 640 : minX + (idx * (maxX - minX)) / (count - 1);
      return importIconAt(nd.iconKey, nx, 544, nd.label, nd.sub, 2.05);
    });
  };

  const bottomNodes = buildBottomNodes();

  const animateNodes = (nodes: ImportedIconNode[], T: number, gap = 1.15, baseStart = 0.5) => {
    nodes.forEach((n, idx) => {
      const start = baseStart + idx * gap;
      const u1 = easeOutCubic((T - start) / 1.15);
      const u2 = clamp01((T - start - 0.35) / 0.55);
      n.paths.forEach((p) => {
        if (p.data.isDot) {
          p.fillColor = new scope.Color(accent.red, accent.green, accent.blue, u2);
        } else {
          p.dashArray = u1 < 1 ? [p.data.totalLength, p.data.totalLength] : [];
          p.dashOffset = p.data.totalLength * (1 - u1);
          if (p.data.origFill) {
            const c = (p.data.origFill as paper.Color).clone();
            c.alpha = u2;
            p.fillColor = c;
          }
        }
      });
      n.titleText.opacity = u2;
      n.subText.opacity = u2;
      n.titleText.point = new scope.Point(n.x, n.baseY + 54 + 8 * (1 - easeOutBack(u2)));
      n.subText.point = new scope.Point(n.x, n.baseY + 76 + 8 * (1 - easeOutBack(u2)));
      n.halo.fillColor = new scope.Color(accent.red, accent.green, accent.blue, 0.14 * u2);
    });
  };

  const makeGearPath = (
    cx: number,
    cy: number,
    rOut: number,
    rIn: number,
    teeth: number,
    color: paper.Color
  ) => {
    const p = new scope.Path({
      strokeColor: color,
      strokeWidth: 3.5,
      fillColor: new scope.Color(color.red, color.green, color.blue, 0.14),
      closed: true,
    });
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.38;
      const a3 = a0 + step * 0.62;
      const a4 = a0 + step * 0.75;
      p.add(new scope.Point(cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn));
      p.add(new scope.Point(cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn));
      p.add(new scope.Point(cx + Math.cos(a2) * rOut, cy + Math.sin(a2) * rOut));
      p.add(new scope.Point(cx + Math.cos(a3) * rOut, cy + Math.sin(a3) * rOut));
      p.add(new scope.Point(cx + Math.cos(a4) * rIn, cy + Math.sin(a4) * rIn));
    }
    return p;
  };

  // Left Kinematic Stage bounds: x in [60..620], y in [145..468], center (340, 315)
  const LCX = 340;
  const LCY = 315;

  let animateLeftEngine: (T: number) => void = () => {};

  switch (spec.slideOrder) {
    // 1 (A1.1): Elevation of 3 Architectural Columns + Parabolic Governance Arch
    case 1: {
      const cols = [170, 340, 510].map((cx, i) => {
        const h = 115 + i * 32;
        return new scope.Path.Rectangle({
          rectangle: [cx - 46, 445 - h, 92, h],
          radius: 12,
          fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.16 + i * 0.08),
          strokeColor: i === 1 ? accent : secondary,
          strokeWidth: 3,
        });
      });
      const arch = new scope.Path({
        strokeColor: accent,
        strokeWidth: 5,
        strokeCap: 'round',
      });
      arch.add(new scope.Point(120, 330));
      arch.quadraticCurveTo(new scope.Point(340, 155), new scope.Point(560, 265));
      const archLen = arch.length;

      animateLeftEngine = (T) => {
        cols.forEach((c, idx) => {
          const p = easeOutBack((T - idx * 0.8) / 1.2);
          c.opacity = clamp01(p);
          c.scaling = new scope.Point(1, clamp01(p) || 0.01);
        });
        const ap = easeOutCubic((T - 1.3) / 3.2);
        arch.dashArray = [archLen, archLen];
        arch.dashOffset = archLen * (1 - ap);
      };
      break;
    }

    // 2 (A1.2): Real Path .interpolate() Morphing (Rigid Hexagon 2013 -> Fluid Circle 2020)
    case 2: {
      const N = 24;
      const fromPoly = new scope.Path({ insert: false, closed: true });
      const toCircle = new scope.Path({ insert: false, closed: true });
      for (let i = 0; i < N; i++) {
        const a = (i * Math.PI * 2) / N;
        const sector = Math.floor((i / N) * 6);
        const a0 = (sector * Math.PI) / 3;
        const a1 = ((sector + 1) * Math.PI) / 3;
        const t = (a - a0) / (a1 - a0);
        const xHex = (1 - t) * Math.cos(a0) + t * Math.cos(a1);
        const yHex = (1 - t) * Math.sin(a0) + t * Math.sin(a1);
        fromPoly.add(new scope.Point(LCX + xHex * 112, LCY + yHex * 112));
        toCircle.add(new scope.Point(LCX + Math.cos(a) * 124, LCY + Math.sin(a) * 124));
      }

      const morphShape = new scope.Path({
        strokeColor: accent,
        strokeWidth: 6,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.18),
        closed: true,
      });
      for (let i = 0; i < N; i++) morphShape.add(fromPoly.segments[i].point.clone());

      const labelYear = new scope.PointText({
        point: [LCX, LCY + 8],
        content: '2013 · Défense',
        justification: 'center',
        fillColor: primaryInk,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 22,
      });

      animateLeftEngine = (T) => {
        const m = 0.5 - 0.5 * Math.cos((T / PAPER_CYCLE_DURATION) * Math.PI * 2);
        morphShape.interpolate(fromPoly, toCircle, m);
        morphShape.strokeColor = m > 0.5 ? secondary : accent;
        labelYear.content = m < 0.35 ? '2013 · Défense' : m < 0.65 ? 'Mutation...' : '2020 · Valeur';
      };
      break;
    }

    // 3 (A1.3): Concentric Target Bullseye + Value Trajectory Curve
    case 3: {
      const rings = [132, 90, 48].map(
        (r, i) =>
          new scope.Path.Circle({
            center: [LCX + 35, LCY],
            radius: r,
            strokeColor: i === 2 ? accent : secondary,
            strokeWidth: i === 2 ? 5 : 2.5,
            dashArray: i === 1 ? [10, 7] : [],
            fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.07 + i * 0.07),
          })
      );
      const curve = new scope.Path({
        strokeColor: secondary,
        strokeWidth: 5,
        strokeCap: 'round',
      });
      curve.add(new scope.Point(95, 435));
      curve.cubicCurveTo(new scope.Point(175, 420), new scope.Point(245, 360), new scope.Point(LCX + 35, LCY));
      const cLen = curve.length;
      const dot = new scope.Path.Circle({ center: [95, 435], radius: 9, fillColor: '#ffffff' });

      animateLeftEngine = (T) => {
        rings.forEach((r, i) => {
          const s = 1 + 0.05 * Math.sin(T * 2 + i);
          r.scaling = new scope.Point(s, s);
        });
        const u = easeOutCubic((T - 0.5) / 5.5);
        curve.dashArray = [cLen, cLen];
        curve.dashOffset = cLen * (1 - u);
        dot.position = curve.getPointAt(u * cLen) || new scope.Point(LCX + 35, LCY);
      };
      break;
    }

    // 4 (A1.4): Adaptive Vector Grid (2x2 <-> 4x4) Morphing Complexity
    case 4: {
      const cells: paper.Path.Rectangle[] = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const rect = new scope.Path.Rectangle({
            rectangle: [200 + c * 72, 185 + r * 66, 58, 52],
            radius: 9,
            fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.2),
            strokeColor: (r + c) % 2 === 0 ? accent : secondary,
            strokeWidth: 2.5,
          });
          cells.push(rect);
        }
      }
      animateLeftEngine = (T) => {
        const complex = 0.5 + 0.5 * Math.sin((T / PAPER_CYCLE_DURATION) * Math.PI * 2);
        cells.forEach((cell, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const isSmallGroup = r < 2 && c < 2;
          cell.opacity = isSmallGroup ? 0.95 : 0.15 + 0.8 * complex;
          const sc = isSmallGroup ? 1 + (1 - complex) * 0.2 : 0.68 + 0.32 * complex;
          cell.scaling = new scope.Point(sc, sc);
        });
      };
      break;
    }

    // 5 (A1.5): 5-Petal Rose of the 5 IIA 2025 Domains
    case 5: {
      const petals: paper.Path[] = [];
      const domainLabels = ['I. Objet', 'II. Éthique', 'III. Gouv.', 'IV. Gest.', 'V. Réal.'];
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const px = LCX + Math.cos(a) * 92;
        const py = LCY + Math.sin(a) * 92;
        const petal = new scope.Path.Circle({
          center: [px, py],
          radius: 52,
          strokeColor: i >= 1 && i <= 3 ? accent : secondary,
          strokeWidth: 3.5,
          fillColor: new scope.Color(accent.red, accent.green, accent.blue, i >= 1 && i <= 3 ? 0.24 : 0.09),
        });
        petals.push(petal);
        new scope.PointText({
          point: [px, py + 5],
          content: domainLabels[i],
          justification: 'center',
          fillColor: primaryInk,
          fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
          fontWeight: 'bold',
          fontSize: 13,
        });
      }
      const center = new scope.Path.Circle({
        center: [LCX, LCY],
        radius: 38,
        fillColor: accent,
        strokeColor: '#ffffff',
        strokeWidth: 2.5,
      });
      new scope.PointText({
        point: [LCX, LCY + 6],
        content: '2025',
        justification: 'center',
        fillColor: '#ffffff',
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 18,
      });
      animateLeftEngine = (T) => {
        petals.forEach((p, idx) => {
          const u = easeOutBack((T - idx * 0.7) / 1.1);
          p.opacity = clamp01(u);
          const sc = 0.94 + 0.08 * Math.sin(T * 1.8 + idx);
          p.scaling = new scope.Point(sc, sc);
        });
        const cs = 1 + 0.07 * Math.sin(T * 2.4);
        center.scaling = new scope.Point(cs, cs);
      };
      break;
    }

    // 6 (A2.1): Equilateral Triangle & Medians (Principles 1-3)
    case 6: {
      const pts = [new scope.Point(LCX, 185), new scope.Point(175, 430), new scope.Point(505, 430)];
      const tri = new scope.Path({
        segments: pts,
        closed: true,
        strokeColor: accent,
        strokeWidth: 5,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.12),
      });
      const triLen = tri.length;
      const gCenter = new scope.Point(LCX, 348);
      const medians = pts.map(
        (p) =>
          new scope.Path.Line({
            from: p,
            to: gCenter,
            strokeColor: secondary,
            strokeWidth: 3,
            dashArray: [8, 8],
          })
      );
      new scope.PointText({
        point: [LCX, 355],
        content: 'P1 · P2 · P3',
        justification: 'center',
        fillColor: primaryInk,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 18,
      });
      animateLeftEngine = (T) => {
        const p = easeOutCubic((T - 0.5) / 3.2);
        tri.dashArray = [triLen, triLen];
        tri.dashOffset = triLen * (1 - p);
        medians.forEach((m) => {
          m.dashOffset = -T * 35;
          m.opacity = clamp01((T - 1.8) / 1.1);
        });
      };
      break;
    }

    // 7 (A2.2): 3-Step Staircase Ascension P4 -> P5 -> P6
    case 7: {
      const labels = ['P4 · Intégrité', 'P5 · Compétence', 'P6 · Confidentialité'];
      const steps = [0, 1, 2].map((i) => {
        const x = 95 + i * 155;
        const y = 375 - i * 82;
        const rect = new scope.Path.Rectangle({
          rectangle: [x, y, 195, 68],
          radius: 12,
          fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.16 + i * 0.12),
          strokeColor: i === 2 ? secondary : accent,
          strokeWidth: 3.5,
        });
        new scope.PointText({
          point: [x + 97, y + 40],
          content: labels[i],
          justification: 'center',
          fillColor: primaryInk,
          fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
          fontWeight: 'bold',
          fontSize: 15,
        });
        return { rect, baseY: y + 34 };
      });
      animateLeftEngine = (T) => {
        steps.forEach((s, i) => {
          const p = easeOutBack((T - i * 1.2) / 1.0);
          s.rect.opacity = clamp01(p);
          s.rect.position.y = s.baseY + (1 - clamp01(p)) * 28;
        });
      };
      break;
    }

    // 8 (A2.3): Vector Elevation of Classical Temple P1
    case 8: {
      const base = new scope.Path.Rectangle({
        rectangle: [120, 415, 440, 32],
        radius: 6,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.25),
        strokeColor: accent,
        strokeWidth: 3,
      });
      const pillars = [195, 340, 485].map(
        (x) =>
          new scope.Path.Rectangle({
            rectangle: [x - 24, 255, 48, 160],
            radius: 6,
            fillColor: new scope.Color(1, 1, 1, 0.08),
            strokeColor: secondary,
            strokeWidth: 3,
          })
      );
      const roof = new scope.Path({
        segments: [new scope.Point(108, 255), new scope.Point(340, 175), new scope.Point(572, 255)],
        closed: true,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.22),
        strokeColor: accent,
        strokeWidth: 4.5,
      });
      const roofLen = roof.length;
      animateLeftEngine = (T) => {
        base.opacity = easeOutCubic(T / 1.0);
        pillars.forEach((pl, i) => {
          pl.opacity = easeOutCubic((T - 0.7 - i * 0.6) / 1.0);
        });
        const rp = easeOutCubic((T - 2.3) / 2.0);
        roof.dashArray = [roofLen, roofLen];
        roof.dashOffset = roofLen * (1 - rp);
      };
      break;
    }

    // 9 (A2.4): Optical Prism Refraction Converging into Value Ray
    case 9: {
      const prism = new scope.Path({
        segments: [new scope.Point(335, 200), new scope.Point(260, 425), new scope.Point(410, 425)],
        closed: true,
        fillColor: new scope.Color(1, 1, 1, 0.08),
        strokeColor: secondary,
        strokeWidth: 4.5,
      });
      const inRays = [235, 315, 395].map((y, idx) => {
        const r = new scope.Path.Line({
          from: [85, y],
          to: [295 - idx * 8, 285 + idx * 24],
          strokeColor: idx === 1 ? accent : secondary,
          strokeWidth: 5,
          strokeCap: 'round',
        });
        return { path: r, len: r.length };
      });
      const outRay = new scope.Path.Line({
        from: [372, 315],
        to: [590, 315],
        strokeColor: isLight ? accent : '#ffffff',
        strokeWidth: 8,
        strokeCap: 'round',
      });
      const outLen = outRay.length;
      animateLeftEngine = (T) => {
        prism.opacity = easeOutCubic(T / 1.2);
        inRays.forEach((ir, i) => {
          const u = easeOutCubic((T - (0.5 + i * 0.5)) / 1.8);
          ir.path.dashArray = [ir.len, ir.len];
          ir.path.dashOffset = ir.len * (1 - u);
        });
        const uOut = easeOutCubic((T - 2.6) / 2.0);
        outRay.dashArray = [outLen, outLen];
        outRay.dashOffset = outLen * (1 - uOut);
      };
      break;
    }

    // 10 (A2.5): 3 Interlocking Meshed Paper.js Cogwheels (Temps 1, 2, 3)
    case 10: {
      const g1 = makeGearPath(195, 330, 82, 62, 12, accent);
      const g2 = makeGearPath(338, 282, 66, 50, 9, secondary);
      const g3 = makeGearPath(485, 342, 82, 62, 12, accent);
      let prevAngle = 0;
      animateLeftEngine = (T) => {
        const a = T * 28;
        const da = a - prevAngle;
        prevAngle = a;
        g1.rotate(da, new scope.Point(195, 330));
        g2.rotate(-da * (12 / 9), new scope.Point(338, 282));
        g3.rotate(da, new scope.Point(485, 342));
      };
      break;
    }

    // 11 (A3.1): Golden Crown & Rays of Legitimacy
    case 11: {
      const crown = new scope.Path({
        segments: [
          new scope.Point(235, 290),
          new scope.Point(220, 200),
          new scope.Point(285, 250),
          new scope.Point(340, 180),
          new scope.Point(395, 250),
          new scope.Point(460, 200),
          new scope.Point(445, 290),
        ],
        closed: true,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.25),
        strokeColor: accent,
        strokeWidth: 4.5,
      });
      const cLen = crown.length;
      const rays = [150, 340, 530].map(
        (x) =>
          new scope.Path.Line({
            from: [340, 295],
            to: [x, 425],
            strokeColor: secondary,
            strokeWidth: 3.5,
            dashArray: [8, 7],
          })
      );
      animateLeftEngine = (T) => {
        const p = easeOutCubic((T - 0.5) / 2.2);
        crown.dashArray = [cLen, cLen];
        crown.dashOffset = cLen * (1 - p);
        rays.forEach((r) => {
          r.dashOffset = -T * 36;
          r.opacity = easeOutCubic((T - 2.0) / 1.0);
        });
      };
      break;
    }

    // 12 (A3.2): Figure-Eight Lemniscate Bidirectional Accountability Flow
    case 12: {
      const loopPath = new scope.Path({
        strokeColor: secondary,
        strokeWidth: 4.5,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.08),
        closed: true,
      });
      for (let i = 0; i < 64; i++) {
        const a = (i * Math.PI * 2) / 64;
        const denom = 1 + Math.sin(a) * Math.sin(a);
        const x = LCX + (210 * Math.cos(a)) / denom;
        const y = LCY + (130 * Math.sin(a) * Math.cos(a)) / denom;
        loopPath.add(new scope.Point(x, y));
      }
      loopPath.smooth({ type: 'continuous' });
      const lLen = loopPath.length;
      const dotA = new scope.Path.Circle({ center: [LCX, LCY], radius: 9, fillColor: accent });
      const dotB = new scope.Path.Circle({ center: [LCX, LCY], radius: 9, fillColor: '#ffffff' });

      animateLeftEngine = (T) => {
        const uA = (T * 0.14) % 1;
        const uB = (uA + 0.5) % 1;
        dotA.position = loopPath.getPointAt(uA * lLen) || new scope.Point(LCX, LCY);
        dotB.position = loopPath.getPointAt(uB * lLen) || new scope.Point(LCX, LCY);
      };
      break;
    }

    // 13 (A3.3): Balance of Integrity & Sweeping Transparency Lighthouse Beam
    case 13: {
      const pivot = new scope.Point(230, 260);
      new scope.Path.Line({ from: [230, 260], to: [230, 420], strokeColor: secondary, strokeWidth: 7 });
      const beam = new scope.Path.Line({
        from: [105, 260],
        to: [355, 260],
        strokeColor: accent,
        strokeWidth: 7,
        strokeCap: 'round',
      });
      const sweep = new scope.Path({
        segments: [new scope.Point(410, 315), new scope.Point(595, 215), new scope.Point(595, 415)],
        closed: true,
        fillColor: new scope.Color(secondary.red, secondary.green, secondary.blue, 0.22),
      });
      let prevBeamAngle = 0;
      let prevSweepAngle = 0;
      animateLeftEngine = (T) => {
        const targetBeam = Math.sin(T * 1.4) * 14 * Math.exp(-T * 0.08);
        beam.rotate(targetBeam - prevBeamAngle, pivot);
        prevBeamAngle = targetBeam;

        const targetSweep = Math.sin(T * 1.1) * 24;
        sweep.rotate(targetSweep - prevSweepAngle, new scope.Point(410, 315));
        prevSweepAngle = targetSweep;
      };
      break;
    }

    // 14 (A3.4): Cable-Stayed Bridge Standard 8.1 Over Management Block
    case 14: {
      new scope.Path.Line({ from: [140, 195], to: [140, 435], strokeColor: accent, strokeWidth: 8 });
      new scope.Path.Line({ from: [540, 195], to: [540, 435], strokeColor: secondary, strokeWidth: 8 });
      const deck = new scope.Path.Line({ from: [95, 310], to: [585, 310], strokeColor: primaryInk, strokeWidth: 6 });
      const cables = [205, 270, 340, 410, 475].map(
        (x) =>
          new scope.Path.Line({
            from: [x < 340 ? 140 : 540, 202],
            to: [x, 310],
            strokeColor: accent,
            strokeWidth: 2.2,
            opacity: 0.75,
          })
      );
      new scope.Path.Rectangle({
        rectangle: [240, 368, 200, 62],
        radius: 10,
        fillColor: new scope.Color(1, 1, 1, 0.06),
        strokeColor: new scope.Color(1, 1, 1, 0.25),
        strokeWidth: 2,
      });
      new scope.PointText({
        point: [340, 405],
        content: 'Direction (contournée)',
        justification: 'center',
        fillColor: secondaryInk,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontSize: 15,
      });
      animateLeftEngine = (T) => {
        deck.opacity = easeOutCubic(T / 1.4);
        cables.forEach((c, idx) => {
          c.opacity = easeOutCubic((T - (0.8 + idx * 0.25)) / 1.0) * 0.85;
        });
      };
      break;
    }

    // 15 (A3.5): Horizontal Laser Boundary — Supervise vs Manage
    case 15: {
      const barrier = new scope.Path.Line({
        from: [85, LCY],
        to: [595, LCY],
        strokeColor: accent,
        strokeWidth: 5,
        dashArray: [16, 10],
      });
      new scope.PointText({
        point: [LCX, 240],
        content: 'GOUVERNANCE · SUPERVISE & ORIENTE',
        justification: 'center',
        fillColor: primaryInk,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 18,
      });
      new scope.PointText({
        point: [LCX, 395],
        content: 'DIRECTION · GÈRE & EXÉCUTE AU QUOTIDIEN',
        justification: 'center',
        fillColor: secondary,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 16,
      });
      animateLeftEngine = (T) => {
        barrier.dashOffset = -T * 65;
      };
      break;
    }

    // 16 (A4.1): Studio Light Operational Production Conveyor Line -> Client
    case 16: {
      new scope.Path.Rectangle({
        rectangle: [90, 285, 500, 66],
        radius: 33,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.1),
        strokeColor: secondary,
        strokeWidth: 3.5,
      });
      const trackLine = new scope.Path.Line({
        from: [120, 318],
        to: [560, 318],
        strokeColor: accent,
        strokeWidth: 4,
        dashArray: [14, 12],
      });
      const pkgs = [0, 1, 2].map(
        () =>
          new scope.Path.Rectangle({
            rectangle: [0, 0, 34, 34],
            radius: 8,
            fillColor: accent,
            strokeColor: '#ffffff',
            strokeWidth: 2.5,
          })
      );
      animateLeftEngine = (T) => {
        trackLine.dashOffset = -T * 70;
        pkgs.forEach((p, idx) => {
          const u = (T * 0.2 + idx / 3) % 1;
          p.position = new scope.Point(120 + u * 440, 318);
        });
      };
      break;
    }

    // 17 (A4.2): Spinning 4-Quadrant Compass Dial
    case 17: {
      new scope.Path.Circle({
        center: [LCX, LCY],
        radius: 122,
        strokeColor: secondary,
        strokeWidth: 3.5,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.08),
      });
      const needle = new scope.Path({
        segments: [
          new scope.Point(LCX, LCY - 96),
          new scope.Point(LCX + 14, LCY),
          new scope.Point(LCX, LCY + 96),
          new scope.Point(LCX - 14, LCY),
        ],
        closed: true,
        fillColor: accent,
        strokeColor: '#ffffff',
        strokeWidth: 2,
      });
      let prevAngle = 0;
      animateLeftEngine = (T) => {
        const target = T * 35;
        needle.rotate(target - prevAngle, new scope.Point(LCX, LCY));
        prevAngle = target;
      };
      break;
    }

    // 18 (A4.3): 4-Hexagon Honeycomb of 1st Line Sectors
    case 18: {
      const centers = [
        [210, 265],
        [330, 360],
        [450, 265],
        [520, 380],
      ];
      const hexes = centers.map(
        ([x, y], i) =>
          new scope.Path.RegularPolygon({
            center: [x, y],
            sides: 6,
            radius: 72,
            strokeColor: i % 2 === 0 ? accent : secondary,
            strokeWidth: 3.5,
            fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.14),
          })
      );
      animateLeftEngine = (T) => {
        const activeIdx = Math.floor(T / 3.5) % 4;
        hexes.forEach((h, i) => {
          h.strokeWidth = i === activeIdx ? 6 : 2.5;
          h.fillColor = new scope.Color(accent.red, accent.green, accent.blue, i === activeIdx ? 0.32 : 0.1);
        });
      };
      break;
    }

    // 19 (A4.4): Multi-Harmonic Risk Wave Attenuated Across 3 Control Gates
    case 19: {
      new scope.Path.Rectangle({
        rectangle: [70, LCY - 30, 540, 60],
        fillColor: new scope.Color(0.13, 0.77, 0.37, 0.14),
      });
      [210, 340, 470].forEach((gx) => {
        new scope.Path.Line({
          from: [gx, 195],
          to: [gx, 435],
          strokeColor: secondary,
          strokeWidth: 2.5,
          dashArray: [8, 7],
        });
      });
      const N = 64;
      const wave = new scope.Path({ strokeColor: accent, strokeWidth: 5, strokeCap: 'round' });
      for (let i = 0; i <= N; i++) wave.add(new scope.Point(75 + (i * 530) / N, LCY));
      animateLeftEngine = (T) => {
        wave.segments.forEach((seg, i) => {
          const x = 75 + (i * 530) / N;
          const gateFactor = x < 210 ? 1.0 : x < 340 ? 0.62 : x < 470 ? 0.32 : 0.15;
          seg.point = new scope.Point(x, LCY + Math.sin(x * 0.032 + T * 3.5) * 90 * gateFactor);
        });
        wave.smooth({ type: 'continuous' });
      };
      break;
    }

    // 20 (A4.5): Vault Dial (1st Line Owner) & Scanning Audit Magnifier (3rd Line)
    case 20: {
      new scope.Path.Rectangle({
        rectangle: [110, 215, 200, 200],
        radius: 22,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.15),
        strokeColor: accent,
        strokeWidth: 4,
      });
      const dial = new scope.Path.Circle({
        center: [210, 315],
        radius: 56,
        strokeColor: '#ffffff',
        strokeWidth: 5,
        dashArray: [12, 8],
      });
      const lens = new scope.Path.Circle({
        center: [465, 315],
        radius: 64,
        strokeColor: secondary,
        strokeWidth: 6,
        fillColor: new scope.Color(secondary.red, secondary.green, secondary.blue, 0.14),
      });
      let prevRot = 0;
      animateLeftEngine = (T) => {
        const rot = T * 40;
        dial.rotate(rot - prevRot, new scope.Point(210, 315));
        prevRot = rot;
        lens.position = new scope.Point(465 + Math.sin(T * 1.4) * 26, 315 + Math.cos(T * 1.8) * 22);
      };
      break;
    }

    // 21 (A5.1): Circular Radar Sweep & Expertise Support Blips
    case 21: {
      [55, 95, 135].forEach((r) => {
        new scope.Path.Circle({
          center: [LCX, LCY],
          radius: r,
          strokeColor: new scope.Color(1, 1, 1, 0.24),
          strokeWidth: 2,
        });
      });
      const sweep = new scope.Path({
        segments: [
          new scope.Point(LCX, LCY),
          new scope.Point(LCX + 135, LCY - 38),
          new scope.Point(LCX + 135, LCY + 38),
        ],
        closed: true,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.3),
      });
      let prev = 0;
      animateLeftEngine = (T) => {
        const a = T * 55;
        sweep.rotate(a - prev, new scope.Point(LCX, LCY));
        prev = a;
      };
      break;
    }

    // 22 (A5.2): Organic Vector Mitosis (Merged <-> Split under DG)
    case 22: {
      const blobA = new scope.Path.Circle({
        center: [LCX, LCY],
        radius: 78,
        fillColor: new scope.Color(accent.red, accent.green, accent.blue, 0.26),
        strokeColor: accent,
        strokeWidth: 4.5,
      });
      const blobB = new scope.Path.Circle({
        center: [LCX, LCY],
        radius: 72,
        fillColor: new scope.Color(secondary.red, secondary.green, secondary.blue, 0.24),
        strokeColor: secondary,
        strokeWidth: 4.5,
      });
      animateLeftEngine = (T) => {
        const d = 24 + 98 * (0.5 + 0.5 * Math.sin((T / PAPER_CYCLE_DURATION) * Math.PI * 2));
        blobA.position = new scope.Point(LCX - d, LCY);
        blobB.position = new scope.Point(LCX + d, LCY);
      };
      break;
    }

    // 23 (A5.3): Live Vector KRI Bar Chart & Telemetry Sparkline
    case 23: {
      const baseLine = 425;
      const bars = [0, 1, 2, 3, 4].map((i) =>
        new scope.Path.Rectangle({
          rectangle: [120 + i * 92, baseLine - 125, 56, 125],
          radius: 8,
          fillColor: i % 2 === 0 ? accent : secondary,
        })
      );
      const spark = new scope.Path({ strokeColor: '#ffffff', strokeWidth: 4, strokeCap: 'round' });
      for (let i = 0; i < 6; i++) spark.add(new scope.Point(130 + i * 84, 235));
      animateLeftEngine = (T) => {
        bars.forEach((b, i) => {
          const sc = 0.55 + 0.5 * (0.5 + 0.5 * Math.sin(T * 2.2 + i * 1.1));
          b.scaling = new scope.Point(1, sc);
          b.position.y = baseLine - 62.5 * sc;
        });
        spark.segments.forEach((s, i) => {
          s.point = new scope.Point(130 + i * 84, 235 + Math.sin(T * 2.4 + i) * 32);
        });
        spark.smooth({ type: 'continuous' });
      };
      break;
    }

    // 24 (A5.4): Sweeping Speedometer Gauge of Objectivity (0 -> 100%)
    case 24: {
      const cy = 395;
      new scope.Path.Arc({
        from: [LCX - 165, cy],
        through: [LCX, cy - 165],
        to: [LCX + 165, cy],
        strokeColor: secondary,
        strokeWidth: 14,
        strokeCap: 'round',
      });
      const needle = new scope.Path.Line({
        from: [LCX, cy],
        to: [LCX - 125, cy],
        strokeColor: accent,
        strokeWidth: 6.5,
        strokeCap: 'round',
      });
      new scope.PointText({
        point: [LCX, cy - 42],
        content: 'Objectivité relative · ~65 %',
        justification: 'center',
        fillColor: primaryInk,
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 18,
      });
      let prevA = 0;
      animateLeftEngine = (T) => {
        const target = 65 + 45 * Math.sin(T * 1.1);
        needle.rotate(target - prevA, new scope.Point(LCX, cy));
        prevA = target;
      };
      break;
    }

    // 25 (A5.5): 4-Pod Star Constellation of 2nd Line Specialties
    case 25:
    default: {
      const pts = [
        [170, 225],
        [510, 225],
        [170, 405],
        [510, 405],
      ];
      const rays = pts.map(
        ([x, y]) =>
          new scope.Path.Line({
            from: [LCX, LCY],
            to: [x, y],
            strokeColor: secondary,
            strokeWidth: 3.5,
            dashArray: [8, 7],
          })
      );
      pts.forEach(([x, y], idx) => {
        new scope.Path.Circle({
          center: [x, y],
          radius: 26,
          fillColor: idx % 2 === 0 ? accent : secondary,
          strokeColor: '#ffffff',
          strokeWidth: 2,
        });
      });
      const core = new scope.Path.Circle({
        center: [LCX, LCY],
        radius: 44,
        fillColor: accent,
        strokeColor: '#ffffff',
        strokeWidth: 3.5,
      });
      new scope.PointText({
        point: [LCX, LCY + 6],
        content: '2e Ligne',
        justification: 'center',
        fillColor: '#ffffff',
        fontFamily: 'Plus Jakarta Sans, Segoe UI, Arial, sans-serif',
        fontWeight: 'bold',
        fontSize: 16,
      });
      animateLeftEngine = (T) => {
        rays.forEach((r) => {
          r.dashOffset = -T * 50;
        });
        const cs = 1 + 0.08 * Math.sin(T * 2.5);
        core.scaling = new scope.Point(cs, cs);
      };
      break;
    }
  }

  return (rawT) => {
    const T = rawT % PAPER_CYCLE_DURATION;
    animateLeftEngine(T);
    blueprint.animateBlueprint(T);
    animateNodes(bottomNodes, T, 1.15, 0.5);
  };
}
