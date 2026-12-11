(function (global) {
  'use strict';

  const EMOTE_CATALOG = [
    { id: 0, name: 'Neutral', category: 'Core' },
    { id: 1, name: 'Happy', category: 'Positive' },
    { id: 2, name: 'Thinking', category: 'Focus' },
    { id: 3, name: 'Surprised', category: 'Reaction' },
    { id: 4, name: 'Sad', category: 'Negative' },
    { id: 5, name: 'Crying', category: 'Negative' },
    { id: 6, name: 'RollingEyes', category: 'Reaction' },
    { id: 7, name: 'Celebrate', category: 'Positive' },
    { id: 8, name: 'Typing', category: 'Focus' },
    { id: 9, name: 'Yawning', category: 'LowEnergy' },
    { id: 10, name: 'Sleepy', category: 'LowEnergy' },
    { id: 11, name: 'Excited', category: 'Positive' },
    { id: 12, name: 'Confused', category: 'Focus' },
    { id: 13, name: 'Love', category: 'Positive' },
    { id: 14, name: 'Nervous', category: 'Negative' },
    { id: 15, name: 'Proud', category: 'Positive' },
    { id: 16, name: 'Smirk', category: 'Reaction' },
    { id: 17, name: 'Shocked', category: 'Reaction' },
    { id: 18, name: 'Vibing', category: 'Positive' },
    { id: 19, name: 'Idea', category: 'Focus' },
    { id: 20, name: 'Bored', category: 'LowEnergy' },
    { id: 21, name: 'Curious', category: 'Focus' },
    { id: 22, name: 'Grateful', category: 'Positive' },
    { id: 23, name: 'Stressed', category: 'Negative' },
    { id: 24, name: 'Cheering', category: 'Positive' },
    { id: 25, name: 'LookLeft', category: 'Gaze' },
    { id: 26, name: 'LookRight', category: 'Gaze' },
    { id: 27, name: 'LookUp', category: 'Gaze' },
    { id: 28, name: 'LookDown', category: 'Gaze' },
    { id: 29, name: 'Daydreaming', category: 'LowEnergy' },
    { id: 30, name: 'Focused', category: 'Focus' },
    { id: 31, name: 'Skeptical', category: 'Reaction' },
    { id: 32, name: 'Amazed', category: 'Positive' },
    { id: 33, name: 'Dizzy', category: 'Reaction' },
    { id: 34, name: 'Shy', category: 'Reaction' },
    { id: 35, name: 'Singing', category: 'Positive' },
    { id: 36, name: 'Worry', category: 'Negative' },
    { id: 37, name: 'LevelUp', category: 'Positive' },
    { id: 38, name: 'Pondering', category: 'Focus' },
    { id: 39, name: 'Loading', category: 'Focus' },
    { id: 40, name: 'Victory', category: 'Positive' },
    { id: 41, name: 'Exhausted', category: 'LowEnergy' },
    { id: 42, name: 'LookUpRight', category: 'Gaze' },
    { id: 43, name: 'LookDownLeft', category: 'Gaze' },
    { id: 44, name: 'LookUpLeft', category: 'Gaze' },
    { id: 45, name: 'LookDownRight', category: 'Gaze' },
    { id: 46, name: 'Wink', category: 'Reaction' },
    { id: 47, name: 'CodeFlow', category: 'Focus' },
    { id: 48, name: 'MindBlown', category: 'Reaction' },
    { id: 49, name: 'HeartEyes', category: 'Positive' },
    { id: 50, name: 'Facepalm', category: 'Negative' },
    { id: 51, name: 'SleepyNod', category: 'LowEnergy' },
    { id: 52, name: 'StreakFire', category: 'Positive' },
    { id: 53, name: 'BugFound', category: 'Reaction' }
  ];

  const INK = '#141111';
  const INK_SOFT = '#413F40';
  const PAPER = '#EDEDEC';

  function numAttr(el, name, fallback) {
    const raw = el.getAttribute(name);
    if (raw === null || raw === '') return fallback;
    const val = parseFloat(raw);
    return Number.isFinite(val) ? val : fallback;
  }

  function parseArgbColor(hex) {
    if (!hex || hex.length !== 8) return INK;
    const a = parseInt(hex.slice(0, 2), 16) / 255;
    const r = parseInt(hex.slice(2, 4), 16);
    const g = parseInt(hex.slice(4, 6), 16);
    const b = parseInt(hex.slice(6, 8), 16);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeInCubic(t) {
    return t * t * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function subWindow(t, start, end) {
    return clamp((t - start) / Math.max(0.001, end - start), 0, 1);
  }

  function parseVertices(pointsPathEl) {
    const verts = [];
    for (let i = 0; i < pointsPathEl.children.length; i++) {
      const vEl = pointsPathEl.children[i];
      const tag = vEl.tagName;
      const x = numAttr(vEl, 'x', 0);
      const y = numAttr(vEl, 'y', 0);
      let inX = x;
      let inY = y;
      let outX = x;
      let outY = y;

      if (tag === 'CubicDetachedVertex') {
        const inRot = numAttr(vEl, 'inRotation', 0);
        const inDist = numAttr(vEl, 'inDistance', 0);
        const outRot = numAttr(vEl, 'outRotation', 0);
        const outDist = numAttr(vEl, 'outDistance', 0);
        if (inDist > 0) {
          inX = x + Math.cos(inRot) * inDist;
          inY = y + Math.sin(inRot) * inDist;
        }
        if (outDist > 0) {
          outX = x + Math.cos(outRot) * outDist;
          outY = y + Math.sin(outRot) * outDist;
        }
      } else if (tag === 'CubicMirroredVertex') {
        const rot = numAttr(vEl, 'rotation', 0);
        const dist = numAttr(vEl, 'distance', 0);
        const dx = Math.cos(rot) * dist;
        const dy = Math.sin(rot) * dist;
        outX = x + dx;
        outY = y + dy;
        inX = x - dx;
        inY = y - dy;
      } else if (tag === 'CubicAsymmetricVertex') {
        const rot = numAttr(vEl, 'rotation', 0);
        const inDist = numAttr(vEl, 'inDistance', 0);
        const outDist = numAttr(vEl, 'outDistance', 0);
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        outX = x + c * outDist;
        outY = y + s * outDist;
        inX = x - c * inDist;
        inY = y - s * inDist;
      }

      verts.push({ x, y, inX, inY, outX, outY });
    }
    return verts;
  }

  function parseSceneNode(el) {
    const tag = el.tagName;
    const node = {
      type: tag,
      id: el.getAttribute('id') || null,
      name: el.getAttribute('name') || '',
      x: numAttr(el, 'x', 0),
      y: numAttr(el, 'y', 0),
      rotation: numAttr(el, 'rotation', 0),
      scaleX: numAttr(el, 'scaleX', 1),
      scaleY: numAttr(el, 'scaleY', 1),
      opacity: numAttr(el, 'opacity', 1),
      children: [],
      paths: [],
      fill: null,
      stroke: null
    };

    for (let i = 0; i < el.children.length; i++) {
      const ch = el.children[i];
      const chTag = ch.tagName;
      if (chTag === 'Node' || chTag === 'Shape') {
        node.children.push(parseSceneNode(ch));
      } else if (chTag === 'PointsPath') {
        const isClosedAttr = ch.getAttribute('isClosed');
        node.paths.push({
          kind: 'points',
          isClosed: isClosedAttr !== 'false',
          verts: parseVertices(ch)
        });
      } else if (chTag === 'Ellipse') {
        const width = numAttr(ch, 'width', 0);
        const height = numAttr(ch, 'height', 0);
        const originX = numAttr(ch, 'originX', 0.5);
        const originY = numAttr(ch, 'originY', 0.5);
        node.paths.push({
          kind: 'ellipse',
          cx: (0.5 - originX) * width,
          cy: (0.5 - originY) * height,
          rx: width / 2,
          ry: height / 2
        });
      } else if (chTag === 'Fill') {
        const sc = ch.querySelector('SolidColor');
        if (sc) node.fill = parseArgbColor(sc.getAttribute('colorValue'));
      } else if (chTag === 'Stroke') {
        const sc = ch.querySelector('SolidColor');
        const capVal = parseInt(ch.getAttribute('cap') || '0', 10);
        const joinVal = parseInt(ch.getAttribute('join') || '0', 10);
        const caps = ['butt', 'round', 'square'];
        const joins = ['miter', 'round', 'bevel'];
        if (sc) {
          node.stroke = {
            color: parseArgbColor(sc.getAttribute('colorValue')),
            thickness: numAttr(ch, 'thickness', 1),
            cap: caps[capVal] || 'butt',
            join: joins[joinVal] || 'miter'
          };
        }
      }
    }

    return node;
  }

  function findByName(node, name) {
    if (!node) return null;
    if (node.name === name) return node;
    for (let i = 0; i < node.children.length; i++) {
      const found = findByName(node.children[i], name);
      if (found) return found;
    }
    return null;
  }

  function traceNodePaths(ctx, node) {
    ctx.beginPath();
    for (let i = 0; i < node.paths.length; i++) {
      const p = node.paths[i];
      if (p.kind === 'ellipse') {
        ctx.moveTo(p.cx + p.rx, p.cy);
        ctx.ellipse(p.cx, p.cy, p.rx, p.ry, 0, 0, Math.PI * 2);
      } else if (p.kind === 'points' && p.verts.length > 0) {
        const vs = p.verts;
        ctx.moveTo(vs[0].x, vs[0].y);
        for (let v = 1; v < vs.length; v++) {
          const prev = vs[v - 1];
          const curr = vs[v];
          if (
            prev.outX === prev.x && prev.outY === prev.y &&
            curr.inX === curr.x && curr.inY === curr.y
          ) {
            ctx.lineTo(curr.x, curr.y);
          } else {
            ctx.bezierCurveTo(prev.outX, prev.outY, curr.inX, curr.inY, curr.x, curr.y);
          }
        }
        if (p.isClosed && vs.length > 2) {
          const last = vs[vs.length - 1];
          const first = vs[0];
          if (
            last.outX !== last.x || last.outY !== last.y ||
            first.inX !== first.x || first.inY !== first.y
          ) {
            ctx.bezierCurveTo(last.outX, last.outY, first.inX, first.inY, first.x, first.y);
          }
          ctx.closePath();
        }
      }
    }
  }

  function drawStaticShape(ctx, node, alpha) {
    if (!node || node.paths.length === 0) return;
    ctx.save();
    if (node.x !== 0 || node.y !== 0) ctx.translate(node.x, node.y);
    if (node.rotation !== 0) ctx.rotate(node.rotation);
    if (node.scaleX !== 1 || node.scaleY !== 1) ctx.scale(node.scaleX, node.scaleY);
    traceNodePaths(ctx, node);
    ctx.globalAlpha = alpha * node.opacity;
    if (node.fill) {
      ctx.fillStyle = node.fill;
      ctx.fill();
    }
    if (node.stroke) {
      ctx.strokeStyle = node.stroke.color;
      ctx.lineWidth = node.stroke.thickness;
      ctx.lineCap = node.stroke.cap;
      ctx.lineJoin = node.stroke.join;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStaticNodeReverse(ctx, node, alpha) {
    if (!node) return;
    const op = alpha * node.opacity;
    if (op <= 0.001) return;
    ctx.save();
    if (node.x !== 0 || node.y !== 0) ctx.translate(node.x, node.y);
    if (node.rotation !== 0) ctx.rotate(node.rotation);
    if (node.scaleX !== 1 || node.scaleY !== 1) ctx.scale(node.scaleX, node.scaleY);
    if (node.type === 'Shape' && node.paths.length > 0) {
      traceNodePaths(ctx, node);
      ctx.globalAlpha = op;
      if (node.fill) {
        ctx.fillStyle = node.fill;
        ctx.fill();
      }
      if (node.stroke) {
        ctx.strokeStyle = node.stroke.color;
        ctx.lineWidth = node.stroke.thickness;
        ctx.lineCap = node.stroke.cap;
        ctx.lineJoin = node.stroke.join;
        ctx.stroke();
      }
    }
    for (let i = node.children.length - 1; i >= 0; i--) {
      drawStaticNodeReverse(ctx, node.children[i], op);
    }
    ctx.restore();
  }

  // --- Artisanal Expression Pose Specification ---
  // Neutral reference pose:
  //   headX: 0, headY: 0, headRot: 0, headSX: 1, headSY: 1
  //   gazeX: 0 (-1..1), gazeY: 0 (-1..1), pupilScale: 1
  //   topLidL/R: 0 (open) .. 1 (fully closed), botLidL/R: 0 .. 1
  //   browLY/RY: 0 (-up, +down), browLRot/RRot: 0 (rad)
  //   eyeModeL/R: 'normal' | 'happyArc' | 'closed' | 'wince' | 'spiral' | 'star' | 'heart' | 'code'
  //   mouth: 'neutral' | 'happy' | 'bigSmile' | 'smirk' | 'sad' | 'wobbly' | 'surprised' | 'shocked' | 'flat' | 'yawn' | 'singing' | 'gritted' | 'catSmile'
  //   blush: 0..1, gleam: 0..1, tears: 0..1, sweat: 0..1
  //   prop: null | 'thinking' | 'confetti' | 'typing' | 'zzz' | 'sparkles' | 'exclamation' | 'question' | 'hearts' | 'music' | 'lightbulb' | 'trophy' | 'dizzy' | 'stress' | 'code' | 'levelup' | 'flame' | 'loading'
  function basePose() {
    return {
      headX: 0,
      headY: 0,
      headRot: 0,
      headSX: 1,
      headSY: 1,
      gazeX: 0,
      gazeY: 0,
      pupilScale: 1,
      topLidL: 0,
      topLidR: 0,
      botLidL: 0,
      botLidR: 0,
      browLY: 0,
      browRY: 0,
      browLRot: 0,
      browRRot: 0,
      eyeModeL: 'normal',
      eyeModeR: 'normal',
      mouth: 'neutral',
      mouthScale: 1,
      blush: 0,
      gleam: 0,
      tears: 0,
      sweat: 0,
      facepalm: 0,
      headphones: 0,
      chinHand: 0,
      prop: null
    };
  }

  function evalPose(id, t, motionScale, fullTimeSec) {
    const p = basePose();
    const s1 = Math.sin(t * Math.PI * 2);
    const s2 = Math.sin(t * Math.PI * 4);
    const c1 = Math.cos(t * Math.PI * 2);
    const ms = motionScale;
    const ft = typeof fullTimeSec === 'number' ? fullTimeSec : t;

    switch (id) {
      case 0: // Neutral
        p.headY = s1 * 4 * ms;
        p.headRot = s1 * 0.014 * ms;
        break;

      case 1: // Happy
        p.headY = -Math.abs(s1) * 14 * ms;
        p.headRot = s1 * 0.045 * ms;
        p.headSX = 1 + Math.abs(s1) * 0.02 * ms;
        p.headSY = 1 - Math.abs(s1) * 0.015 * ms;
        p.eyeModeL = 'happyArc';
        p.eyeModeR = 'happyArc';
        p.browLY = -12;
        p.browRY = -12;
        p.mouth = 'happy';
        p.blush = 0.7;
        p.gleam = 0.5;
        p.prop = 'sparkles';
        break;

      case 2: // Thinking
        p.headRot = -0.055 + s1 * 0.018 * ms;
        p.headY = s1 * 3.5 * ms;
        p.gazeX = 0.54 + Math.sin(ft * 1.4) * 0.1 * ms;
        p.gazeY = -0.56 + Math.cos(ft * 1.4) * 0.06 * ms;
        p.topLidL = 0.14;
        p.topLidR = 0.14;
        p.botLidL = 0.25;
        p.botLidR = 0.25;
        p.browLY = -10;
        p.browRY = 10;
        p.browLRot = -0.15;
        p.browRRot = 0.1;
        p.mouth = 'flat';
        p.chinHand = 1;
        p.prop = 'thinking';
        break;

      case 3: // Surprised
        p.headY = -12 + s2 * 4 * ms;
        p.headSX = 0.97;
        p.headSY = 1.04;
        p.pupilScale = 0.68;
        p.browLY = -22;
        p.browRY = -22;
        p.browLRot = -0.1;
        p.browRRot = 0.1;
        p.mouth = 'surprised';
        p.prop = 'exclamation';
        break;

      case 4: // Sad
        p.headY = 14 + s1 * 4 * ms;
        p.headRot = -0.05;
        p.gazeX = -0.2;
        p.gazeY = 0.55;
        p.topLidL = 0.34;
        p.topLidR = 0.34;
        p.browLY = 8;
        p.browRY = 8;
        p.browLRot = -0.24;
        p.browRRot = 0.24;
        p.mouth = 'sad';
        p.tears = 0.35;
        break;

      case 5: // Crying
        p.headY = 16 + s2 * 6 * ms;
        p.headX = Math.sin(t * Math.PI * 10) * 5 * ms;
        p.headRot = -0.04 + s1 * 0.03 * ms;
        p.eyeModeL = 'wince';
        p.eyeModeR = 'wince';
        p.browLY = 12;
        p.browRY = 12;
        p.browLRot = -0.28;
        p.browRRot = 0.28;
        p.mouth = 'wobbly';
        p.tears = 1;
        p.blush = 0.5;
        break;

      case 6: // RollingEyes
        p.headRot = -0.04 + s1 * 0.025 * ms;
        p.gazeX = Math.sin(t * Math.PI * 2) * 0.8;
        p.gazeY = -0.45 - Math.cos(t * Math.PI * 2) * 0.4;
        p.topLidL = 0.32;
        p.topLidR = 0.32;
        p.browLY = -10;
        p.browRY = -4;
        p.mouth = 'flat';
        break;

      case 7: // Celebrate
        {
          // Buoyant squash-and-stretch celebration jump
          const jump = Math.abs(Math.sin(ft * Math.PI * 2.2));
          const sq = jump < 0.2 ? (0.2 - jump) / 0.2 : 0;
          p.headY = (-jump * 30 + sq * 8) * ms;
          p.headRot = Math.sin(ft * Math.PI * 2.2) * 0.085 * ms;
          p.headSX = 1 + (sq * 0.055 - jump * 0.03) * ms;
          p.headSY = 1 + (jump * 0.045 - sq * 0.05) * ms;
          p.eyeModeL = 'happyArc';
          p.eyeModeR = 'happyArc';
          p.browLY = -18 - jump * 4 * ms;
          p.browRY = -18 - jump * 4 * ms;
          p.mouth = 'bigSmile';
          p.blush = 0.9;
          p.prop = 'confetti';
        }
        break;

      case 8: // Typing
        {
          // Line-by-line code scan + quick carriage return + rhythmic finger bounce
          const scanT = (ft * 0.9) % 1;
          const scanX = scanT < 0.82 ? lerp(-0.52, 0.55, scanT / 0.82) : lerp(0.55, -0.52, (scanT - 0.82) / 0.18);
          p.headY = Math.abs(Math.sin(ft * Math.PI * 6)) * 5.5 * ms + 5;
          p.headRot = 0.025 + Math.sin(ft * Math.PI * 6) * 0.018 * ms;
          p.gazeX = scanX * ms;
          p.gazeY = 0.36;
          p.topLidL = 0.2;
          p.topLidR = 0.2;
          p.botLidL = 0.15;
          p.botLidR = 0.15;
          p.browLY = 5;
          p.browRY = 5;
          p.browLRot = 0.12;
          p.browRRot = -0.12;
          p.mouth = 'catSmile';
          p.prop = 'typing';
        }
        break;

      case 9: // Yawning
        {
          const yawnPhase = 0.5 - 0.5 * Math.cos(ft * Math.PI * 1.1);
          p.headY = 8 - yawnPhase * 12 * ms;
          p.headRot = -0.06 * yawnPhase;
          p.headSY = 1 + yawnPhase * 0.04 * ms;
          p.eyeModeL = 'closed';
          p.eyeModeR = 'closed';
          p.browLY = -6 * yawnPhase;
          p.browRY = -6 * yawnPhase;
          p.mouth = 'yawn';
          p.mouthScale = 0.72 + yawnPhase * 0.45;
          p.tears = 0.25 * yawnPhase;
        }
        break;

      case 10: // Sleepy
        p.headY = 16 + s1 * 6 * ms;
        p.headRot = -0.08 + s1 * 0.03 * ms;
        p.eyeModeL = 'closed';
        p.eyeModeR = 'closed';
        p.browLY = 6;
        p.browRY = 6;
        p.mouth = 'flat';
        p.mouthScale = 0.7;
        p.prop = 'zzz';
        break;

      case 11: // Excited
        p.headY = -Math.abs(Math.sin(t * Math.PI * 4)) * 20 * ms;
        p.headRot = Math.sin(t * Math.PI * 4) * 0.06 * ms;
        p.eyeModeL = 'star';
        p.eyeModeR = 'star';
        p.pupilScale = 1.15;
        p.browLY = -20;
        p.browRY = -20;
        p.mouth = 'bigSmile';
        p.blush = 0.75;
        p.prop = 'sparkles';
        break;

      case 12: // Confused
        p.headRot = 0.09 + s1 * 0.025 * ms;
        p.headY = s1 * 3 * ms;
        p.gazeX = -0.35;
        p.gazeY = -0.25;
        p.topLidL = 0.22;
        p.topLidR = 0.0;
        p.browLY = -16;
        p.browRY = 10;
        p.browLRot = -0.18;
        p.browRRot = -0.18;
        p.mouth = 'wobbly';
        p.prop = 'question';
        break;

      case 13: // Love
        p.headY = s1 * 7 * ms;
        p.headRot = 0.05 + s1 * 0.04 * ms;
        p.eyeModeL = 'happyArc';
        p.eyeModeR = 'happyArc';
        p.browLY = -12;
        p.browRY = -12;
        p.mouth = 'catSmile';
        p.blush = 1;
        p.prop = 'hearts';
        break;

      case 14: // Nervous
        p.headX = Math.sin(t * Math.PI * 14) * 3.5 * ms;
        p.headY = 5 + s2 * 3 * ms;
        p.gazeX = -0.55 + s1 * 0.25 * ms;
        p.gazeY = 0.18;
        p.pupilScale = 0.78;
        p.botLidL = 0.22;
        p.botLidR = 0.22;
        p.browLY = 4;
        p.browRY = 4;
        p.browLRot = -0.22;
        p.browRRot = 0.22;
        p.mouth = 'wobbly';
        p.sweat = 1;
        p.prop = 'sweat';
        break;

      case 15: // Proud
        p.headY = -12 + s1 * 4 * ms;
        p.headRot = -0.05;
        p.eyeModeL = 'happyArc';
        p.eyeModeR = 'happyArc';
        p.browLY = -14;
        p.browRY = -10;
        p.mouth = 'smirk';
        p.blush = 0.55;
        p.gleam = 0.65;
        p.prop = 'sparkles';
        break;

      case 16: // Smirk
        p.headRot = 0.05 + s1 * 0.02 * ms;
        p.gazeX = 0.42;
        p.gazeY = 0.08;
        p.topLidL = 0.28;
        p.topLidR = 0.42;
        p.browLY = 4;
        p.browRY = -14;
        p.browRRot = 0.14;
        p.mouth = 'smirk';
        break;

      case 17: // Shocked
        p.headX = Math.sin(t * Math.PI * 18) * 5 * ms;
        p.headY = -10;
        p.headSX = 0.94;
        p.headSY = 1.07;
        p.pupilScale = 0.52;
        p.browLY = -26;
        p.browRY = -26;
        p.browLRot = -0.15;
        p.browRRot = 0.15;
        p.mouth = 'shocked';
        p.prop = 'exclamation';
        break;

      case 18: // Vibing
        {
          // Smooth figure-8 groove with studio headphones & beat bob
          const groove = Math.sin(ft * Math.PI * 4);
          const sway = Math.sin(ft * Math.PI * 2);
          p.headY = (1 - Math.abs(groove)) * 16 * ms;
          p.headX = sway * 16 * ms;
          p.headRot = sway * 0.11 * ms;
          p.headSX = 1 + (groove > 0 ? 0.025 : -0.015) * ms;
          p.headSY = 1 - (groove > 0 ? 0.02 : -0.02) * ms;
          p.eyeModeL = 'happyArc';
          p.eyeModeR = 'happyArc';
          p.browLY = -10 + groove * 7 * ms;
          p.browRY = -10 - groove * 7 * ms;
          p.mouth = 'catSmile';
          p.blush = 0.65;
          p.headphones = 1;
          p.prop = 'vibing';
        }
        break;

      case 19: // Idea
        p.headY = -16 + Math.abs(s1) * -6 * ms;
        p.headRot = -0.05;
        p.gazeX = 0.28;
        p.gazeY = -0.35;
        p.pupilScale = 1.1;
        p.browLY = -20;
        p.browRY = -16;
        p.mouth = 'happy';
        p.prop = 'lightbulb';
        break;

      case 20: // Bored
        p.headY = 12 + s1 * 3 * ms;
        p.headRot = -0.06;
        p.gazeX = 0.28;
        p.gazeY = 0.35;
        p.topLidL = 0.56;
        p.topLidR = 0.56;
        p.browLY = 6;
        p.browRY = 6;
        p.mouth = 'flat';
        break;

      case 21: // Curious
        p.headRot = 0.11 + s1 * 0.02 * ms;
        p.headY = -4 + s1 * 4 * ms;
        p.gazeX = 0.45;
        p.gazeY = -0.12;
        p.pupilScale = 1.12;
        p.browLY = -16;
        p.browRY = -6;
        p.browLRot = -0.12;
        p.mouth = 'catSmile';
        p.prop = 'question';
        break;

      case 22: // Grateful
        p.headY = 4 + s1 * 6 * ms;
        p.headRot = 0.04 * s1 * ms;
        p.eyeModeL = 'happyArc';
        p.eyeModeR = 'happyArc';
        p.browLY = -8;
        p.browRY = -8;
        p.browLRot = -0.12;
        p.browRRot = 0.12;
        p.mouth = 'happy';
        p.blush = 0.95;
        p.prop = 'hearts';
        break;

      case 23: // Stressed
        p.headX = Math.sin(t * Math.PI * 16) * 5 * ms;
        p.headY = 8 + Math.cos(t * Math.PI * 12) * 3 * ms;
        p.eyeModeL = 'wince';
        p.eyeModeR = 'wince';
        p.browLY = 14;
        p.browRY = 14;
        p.browLRot = 0.28;
        p.browRRot = -0.28;
        p.mouth = 'gritted';
        p.sweat = 0.9;
        p.prop = 'stress';
        break;

      case 24: // Cheering
        {
          const bounce = Math.abs(Math.sin(ft * Math.PI * 3.5));
          p.headY = -bounce * 24 * ms;
          p.headRot = Math.sin(ft * Math.PI * 3.5) * 0.09 * ms;
          p.headSX = 1 + (1 - bounce) * 0.03 * ms;
          p.headSY = 1 + bounce * 0.035 * ms;
          p.eyeModeL = 'happyArc';
          p.eyeModeR = 'happyArc';
          p.browLY = -18;
          p.browRY = -18;
          p.mouth = 'bigSmile';
          p.blush = 0.85;
          p.prop = 'confetti';
        }
        break;

      case 25: // LookLeft
        p.gazeX = -0.82;
        p.gazeY = 0;
        p.headRot = -0.05;
        p.headX = -6;
        p.mouth = 'neutral';
        break;

      case 26: // LookRight
        p.gazeX = 0.82;
        p.gazeY = 0;
        p.headRot = 0.05;
        p.headX = 6;
        p.mouth = 'neutral';
        break;

      case 27: // LookUp
        p.gazeX = 0;
        p.gazeY = -0.78;
        p.headY = -8;
        p.browLY = -14;
        p.browRY = -14;
        p.mouth = 'neutral';
        break;

      case 28: // LookDown
        p.gazeX = 0;
        p.gazeY = 0.78;
        p.headY = 10;
        p.topLidL = 0.22;
        p.topLidR = 0.22;
        p.mouth = 'neutral';
        break;

      case 29: // Daydreaming
        p.headY = s1 * 7 * ms;
        p.headRot = -0.08 + s1 * 0.03 * ms;
        p.gazeX = 0.48;
        p.gazeY = -0.58;
        p.topLidL = 0.35;
        p.topLidR = 0.35;
        p.browLY = -10;
        p.browRY = -10;
        p.mouth = 'catSmile';
        p.blush = 0.45;
        p.prop = 'thinking';
        break;

      case 30: // Focused
        p.headY = 3 + s1 * 2 * ms;
        p.headRot = 0.02;
        p.gazeX = 0;
        p.gazeY = 0.08;
        p.pupilScale = 0.92;
        p.topLidL = 0.24;
        p.topLidR = 0.24;
        p.botLidL = 0.2;
        p.botLidR = 0.2;
        p.browLY = 8;
        p.browRY = 8;
        p.browLRot = 0.2;
        p.browRRot = -0.2;
        p.mouth = 'flat';
        break;

      case 31: // Skeptical
        p.headRot = -0.05;
        p.gazeX = -0.45;
        p.gazeY = -0.08;
        p.topLidL = 0.42;
        p.topLidR = 0.14;
        p.browLY = 10;
        p.browRY = -16;
        p.browLRot = 0.14;
        p.browRRot = 0.12;
        p.mouth = 'smirk';
        break;

      case 32: // Amazed
        p.headY = -10 + s1 * 5 * ms;
        p.headSX = 1.03;
        p.headSY = 1.04;
        p.eyeModeL = 'star';
        p.eyeModeR = 'star';
        p.browLY = -22;
        p.browRY = -22;
        p.mouth = 'surprised';
        p.blush = 0.6;
        p.prop = 'sparkles';
        break;

      case 33: // Dizzy
        p.headX = Math.cos(t * Math.PI * 2) * 14 * ms;
        p.headY = Math.sin(t * Math.PI * 2) * 8 * ms;
        p.headRot = s1 * 0.13 * ms;
        p.eyeModeL = 'spiral';
        p.eyeModeR = 'spiral';
        p.browLY = -6;
        p.browRY = 8;
        p.browLRot = -0.18;
        p.browRRot = 0.18;
        p.mouth = 'wobbly';
        p.prop = 'dizzy';
        break;

      case 34: // Shy
        p.headY = 8 + s1 * 4 * ms;
        p.headRot = 0.07;
        p.gazeX = -0.58;
        p.gazeY = 0.42;
        p.topLidL = 0.25;
        p.topLidR = 0.25;
        p.browLY = 4;
        p.browRY = 4;
        p.browLRot = -0.18;
        p.browRRot = 0.18;
        p.mouth = 'catSmile';
        p.blush = 1;
        p.sweat = 0.45;
        break;

      case 35: // Singing
        {
          const sway = Math.sin(ft * Math.PI * 2);
          const beat = Math.abs(Math.sin(ft * Math.PI * 4));
          p.headY = -beat * 12 * ms;
          p.headX = sway * 6 * ms;
          p.headRot = sway * 0.09 * ms;
          p.eyeModeL = 'happyArc';
          p.eyeModeR = 'happyArc';
          p.browLY = -12 - beat * 4 * ms;
          p.browRY = -12 - beat * 4 * ms;
          p.mouth = 'singing';
          p.mouthScale = 0.86 + beat * 0.34 * ms;
          p.blush = 0.6;
          p.prop = 'music';
        }
        break;

      case 36: // Worry
        p.headY = 8 + s1 * 4 * ms;
        p.headRot = -0.05 + s2 * 0.02 * ms;
        p.gazeX = -0.3;
        p.gazeY = 0.3;
        p.pupilScale = 0.85;
        p.browLY = 6;
        p.browRY = 6;
        p.browLRot = -0.26;
        p.browRRot = 0.26;
        p.mouth = 'sad';
        p.sweat = 0.8;
        p.prop = 'sweat';
        break;

      case 37: // LevelUp
        {
          const pop = Math.abs(Math.sin(t * Math.PI * 2));
          p.headY = -pop * 22 * ms;
          p.headSX = 1 + (1 - pop) * 0.03 * ms;
          p.headSY = 1 + pop * 0.04 * ms;
          p.eyeModeL = 'star';
          p.eyeModeR = 'star';
          p.browLY = -18;
          p.browRY = -18;
          p.mouth = 'bigSmile';
          p.gleam = 1;
          p.prop = 'levelup';
        }
        break;

      case 38: // Pondering
        p.headRot = -0.08 + s1 * 0.02 * ms;
        p.gazeX = 0.52;
        p.gazeY = -0.45;
        p.topLidL = 0.28;
        p.topLidR = 0.28;
        p.botLidL = 0.22;
        p.botLidR = 0.22;
        p.browLY = 4;
        p.browRY = -10;
        p.mouth = 'neutral';
        p.chinHand = 0.85;
        p.prop = 'question';
        break;

      case 39: // Loading
        p.headY = s1 * 4 * ms;
        p.gazeX = Math.cos(t * Math.PI * 2) * 0.65;
        p.gazeY = Math.sin(t * Math.PI * 2) * 0.55;
        p.topLidL = 0.14;
        p.topLidR = 0.14;
        p.mouth = 'flat';
        p.prop = 'loading';
        break;

      case 40: // Victory
        p.headY = -Math.abs(s1) * 18 * ms;
        p.headRot = s1 * 0.05 * ms;
        p.eyeModeL = 'happyArc';
        p.eyeModeR = 'happyArc';
        p.browLY = -16;
        p.browRY = -16;
        p.mouth = 'bigSmile';
        p.blush = 0.8;
        p.gleam = 0.9;
        p.prop = 'trophy';
        break;

      case 41: // Exhausted
        p.headY = 20 + s1 * 6 * ms;
        p.headRot = -0.07;
        p.headSX = 1.03;
        p.headSY = 0.96;
        p.eyeModeL = 'closed';
        p.eyeModeR = 'closed';
        p.browLY = 12;
        p.browRY = 12;
        p.browLRot = -0.22;
        p.browRRot = 0.22;
        p.mouth = 'wobbly';
        p.sweat = 0.8;
        p.prop = 'stress';
        break;

      case 42: // LookUpRight
        p.gazeX = 0.72;
        p.gazeY = -0.66;
        p.headRot = 0.05;
        p.headY = -6;
        p.browRY = -10;
        break;

      case 43: // LookDownLeft
        p.gazeX = -0.72;
        p.gazeY = 0.66;
        p.headRot = -0.05;
        p.headY = 8;
        p.topLidL = 0.18;
        p.topLidR = 0.18;
        break;

      case 44: // LookUpLeft
        p.gazeX = -0.72;
        p.gazeY = -0.66;
        p.headRot = -0.05;
        p.headY = -6;
        p.browLY = -10;
        break;

      case 45: // LookDownRight
        p.gazeX = 0.72;
        p.gazeY = 0.66;
        p.headRot = 0.05;
        p.headY = 8;
        p.topLidL = 0.18;
        p.topLidR = 0.18;
        break;

      case 46: // Wink
        p.headRot = 0.06 + s1 * 0.02 * ms;
        p.headY = -4 + s1 * 4 * ms;
        p.gazeX = 0.12;
        p.eyeModeL = 'normal';
        p.eyeModeR = 'wince';
        p.browLY = -14;
        p.browRY = 6;
        p.mouth = 'smirk';
        p.blush = 0.65;
        p.prop = 'sparkles';
        break;

      case 47: // CodeFlow
        p.headY = Math.sin(t * Math.PI * 4) * 5 * ms;
        p.headRot = 0.02 * s1 * ms;
        p.eyeModeL = 'code';
        p.eyeModeR = 'code';
        p.topLidL = 0.18;
        p.topLidR = 0.18;
        p.browLY = 6;
        p.browRY = 6;
        p.browLRot = 0.16;
        p.browRRot = -0.16;
        p.mouth = 'smirk';
        p.prop = 'code';
        break;

      case 48: // MindBlown
        p.headY = -18 + Math.sin(t * Math.PI * 10) * 4 * ms;
        p.headRot = Math.sin(t * Math.PI * 6) * 0.07 * ms;
        p.headSX = 0.96;
        p.headSY = 1.06;
        p.eyeModeL = 'spiral';
        p.eyeModeR = 'spiral';
        p.browLY = -26;
        p.browRY = -26;
        p.mouth = 'shocked';
        p.prop = 'mindblown';
        break;

      case 49: // HeartEyes
        p.headY = -4 + s1 * 8 * ms;
        p.headRot = s1 * 0.06 * ms;
        p.eyeModeL = 'heart';
        p.eyeModeR = 'heart';
        p.browLY = -16;
        p.browRY = -16;
        p.mouth = 'bigSmile';
        p.blush = 1;
        p.prop = 'hearts';
        break;

      case 50: // Facepalm
        p.headY = 16 + s1 * 3 * ms;
        p.headRot = -0.1;
        p.eyeModeL = 'wince';
        p.eyeModeR = 'wince';
        p.browLY = 10;
        p.browRY = 10;
        p.browLRot = -0.2;
        p.browRRot = 0.2;
        p.mouth = 'wobbly';
        p.sweat = 0.8;
        p.facepalm = 1;
        p.prop = 'stress';
        break;

      case 51: // SleepyNod
        {
          const slowT = (ft * 0.42) % 1;
          const nod = slowT < 0.78 ? easeInOutCubic(slowT / 0.78) : Math.max(0, 1 - (slowT - 0.78) / 0.14);
          p.headY = nod * 28 * ms;
          p.headRot = -0.11 * nod * ms;
          if (slowT < 0.78) {
            p.eyeModeL = 'closed';
            p.eyeModeR = 'closed';
            p.prop = 'zzz';
          } else {
            p.pupilScale = 0.72;
            p.browLY = -18;
            p.browRY = -18;
            p.prop = 'exclamation';
          }
          p.mouth = slowT < 0.78 ? 'flat' : 'surprised';
        }
        break;

      case 52: // StreakFire
        p.headY = -10 + Math.sin(t * Math.PI * 4) * 8 * ms;
        p.headRot = Math.sin(t * Math.PI * 2) * 0.04 * ms;
        p.eyeModeL = 'star';
        p.eyeModeR = 'star';
        p.browLY = -12;
        p.browRY = -12;
        p.browLRot = 0.16;
        p.browRRot = -0.16;
        p.mouth = 'bigSmile';
        p.gleam = 1;
        p.prop = 'flame';
        break;

      case 53: // BugFound
        p.headRot = 0.12 + Math.sin(t * Math.PI * 8) * 0.02 * ms;
        p.headY = -8;
        p.gazeX = 0.35;
        p.gazeY = 0.2;
        p.pupilScale = 0.62;
        p.browLY = -20;
        p.browRY = 6;
        p.browLRot = -0.15;
        p.browRRot = -0.22;
        p.mouth = 'gritted';
        p.sweat = 0.6;
        p.prop = 'bug';
        break;
    }

    return p;
  }

  const NUMERIC_POSE_KEYS = [
    'headX', 'headY', 'headRot', 'headSX', 'headSY',
    'gazeX', 'gazeY', 'pupilScale',
    'topLidL', 'topLidR', 'botLidL', 'botLidR',
    'browLY', 'browRY', 'browLRot', 'browRRot',
    'mouthScale', 'blush', 'gleam', 'tears', 'sweat', 'facepalm',
    'headphones', 'chinHand'
  ];

  // --- Artisanal Hand-Inked Feature Drawing Helpers ---

  function drawBrow(ctx, cx, cy, baseRot, dy, dRot, isRight) {
    ctx.save();
    ctx.translate(cx, cy + dy);
    ctx.rotate(baseRot + dRot);
    const dir = isRight ? 1 : -1;

    // Crisp paper knockout so brow stays legible near glasses rim & bangs
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-54 * dir, 6);
    ctx.quadraticCurveTo(0, -14, 54 * dir, 8);
    ctx.stroke();

    // Tapered organic ink brush stroke
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(-56 * dir, 4);
    ctx.quadraticCurveTo(0, -20, 56 * dir, 6);
    ctx.quadraticCurveTo(60 * dir, 13, 52 * dir, 16);
    ctx.quadraticCurveTo(0, -4, -50 * dir, 14);
    ctx.quadraticCurveTo(-59 * dir, 12, -56 * dir, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCheekBlush(ctx, cx, cy, rot, intensity) {
    if (intensity <= 0.02) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha *= intensity * 0.78;
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const ox = i * 20;
      ctx.beginPath();
      ctx.moveTo(ox - 10, 15);
      ctx.lineTo(ox + 12, -15);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEyeInterior(ctx, eye, pose, timeSec, blinkAmt) {
    const { cx, cy, baseRot, pupilBaseX, pupilBaseY, scleraNode, isRight } = eye;
    const mode = isRight ? pose.eyeModeR : pose.eyeModeL;
    const topLid = Math.max(isRight ? pose.topLidR : pose.topLidL, blinkAmt);
    const botLid = isRight ? pose.botLidR : pose.botLidL;
    const isClosedStyle = mode === 'happyArc' || mode === 'closed' || mode === 'wince';

    // When eyes are closed/happy-arc/wince, cleanly erase the open-eye black outline so the
    // hand-inked ^ ^, U U, or > < expression reads crisply inside the glasses!
    if (isClosedStyle && scleraNode && scleraNode.paths.length > 0) {
      ctx.save();
      traceNodePaths(ctx, scleraNode);
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = isRight ? 22 : 44;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (!isClosedStyle && scleraNode && scleraNode.paths.length > 0) {
      traceNodePaths(ctx, scleraNode);
      ctx.clip();
    }

    // Subtle lens gleam strictly for happy / proud / victory states (drawn under eye ink strokes)
    if (pose.gleam > 0.02) {
      ctx.save();
      if (scleraNode && scleraNode.paths.length > 0) {
        traceNodePaths(ctx, scleraNode);
        ctx.clip();
      }
      ctx.globalAlpha *= pose.gleam * 0.42;
      ctx.translate(cx, cy);
      ctx.rotate(-0.55);
      const sweep = Math.sin(timeSec * 2.2) * 32;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-34 + sweep, -120, 22, 240);
      ctx.fillRect(-2 + sweep, -120, 9, 240);
      ctx.restore();
    }

    if (mode === 'normal' || mode === 'star' || mode === 'heart' || mode === 'code') {
      const centered = mode === 'heart' || mode === 'code' || mode === 'star';
      const px = centered ? cx + pose.gazeX * 18 : pupilBaseX + pose.gazeX * 36;
      const py = centered ? cy + pose.gazeY * 12 + (mode === 'heart' ? 2 : 0) : pupilBaseY + pose.gazeY * 22;
      const ps = pose.pupilScale;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(baseRot);
      ctx.scale(ps, ps);

      if (mode === 'heart') {
        ctx.fillStyle = INK;
        const beat = 1.06 + Math.sin(timeSec * 8) * 0.07;
        ctx.scale(beat, beat);
        ctx.beginPath();
        ctx.moveTo(0, 32);
        ctx.bezierCurveTo(-44, 4, -48, -28, -20, -30);
        ctx.bezierCurveTo(-6, -30, 0, -16, 0, -11);
        ctx.bezierCurveTo(0, -16, 6, -30, 20, -30);
        ctx.bezierCurveTo(48, -28, 44, 4, 0, 32);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.ellipse(-16, -12, 7.5, 5.5, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, mode === 'code' ? 54 : 50, mode === 'code' ? 43 : 42, 0, 0, Math.PI * 2);
        ctx.fill();

        if (mode === 'star') {
          ctx.fillStyle = PAPER;
          ctx.save();
          ctx.rotate(timeSec * 1.4);
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const r = i % 2 === 0 ? 32 : 11;
            if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.beginPath();
          ctx.arc(17, 14, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === 'code') {
          ctx.strokeStyle = PAPER;
          ctx.lineWidth = 10.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(-10, -14);
          ctx.lineTo(-28, 0);
          ctx.lineTo(-10, 14);
          ctx.moveTo(10, -14);
          ctx.lineTo(28, 0);
          ctx.lineTo(10, 14);
          ctx.stroke();
        } else {
          ctx.fillStyle = PAPER;
          ctx.beginPath();
          ctx.ellipse(-15, -13, 12, 10, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(15, 13, 5, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else if (mode === 'spiral') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((isRight ? -1 : 1) * timeSec * 7);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.4; a += 0.2) {
        const r = a * 4.3;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    } else if (mode === 'happyArc') {
      ctx.save();
      ctx.translate(cx, cy + 14);
      ctx.rotate(baseRot * 0.45);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-72, 16);
      ctx.quadraticCurveTo(0, -48, 72, 16);
      ctx.stroke();
      ctx.restore();
    } else if (mode === 'closed') {
      ctx.save();
      ctx.translate(cx, cy + 4);
      ctx.rotate(baseRot * 0.45);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-72, -6);
      ctx.quadraticCurveTo(0, 34, 72, -6);
      ctx.stroke();
      ctx.restore();
    } else if (mode === 'wince') {
      ctx.save();
      ctx.translate(cx, cy + 2);
      ctx.rotate(baseRot * 0.45);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const dir = isRight ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(-58 * dir, -28);
      ctx.lineTo(48 * dir, 0);
      ctx.lineTo(-58 * dir, 28);
      ctx.stroke();
      ctx.restore();
    }

    // Upper Eyelid Curtain (clipped cleanly to Sclera!)
    if ((mode === 'normal' || mode === 'star' || mode === 'heart' || mode === 'code') && topLid > 0.01) {
      const lidY = cy - 78 + topLid * 144;
      ctx.save();
      ctx.translate(cx, lidY);
      ctx.rotate(baseRot * 0.45);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.rect(-150, -160, 300, 160);
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-115, 0);
      ctx.quadraticCurveTo(0, 18 - topLid * 12, 115, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Lower Eyelid Curtain
    if ((mode === 'normal' || mode === 'star' || mode === 'code') && botLid > 0.01) {
      const lidY = cy + 74 - botLid * 68;
      ctx.save();
      ctx.translate(cx, lidY);
      ctx.rotate(baseRot * 0.45);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.rect(-150, 0, 300, 140);
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-110, 0);
      ctx.quadraticCurveTo(0, -10, 110, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Subtle crisp outer rim on right eye when open
    if (!isClosedStyle && isRight && scleraNode) {
      ctx.save();
      traceNodePaths(ctx, scleraNode);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 16;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawTears(ctx, amt, timeSec) {
    if (amt <= 0.02) return;
    ctx.save();
    ctx.globalAlpha *= amt;
    const dropOffset = (timeSec * 160) % 64;

    const streams = [
      { x: 582, y: 1432 },
      { x: 1054, y: 1392 }
    ];
    streams.forEach((st, idx) => {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.fillStyle = PAPER;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.bezierCurveTo(-22, 55, -24, 115, 0, 142);
      ctx.bezierCurveTo(24, 115, 22, 55, 14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner ink flow line
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 24);
      ctx.lineTo(-4, 96);
      ctx.stroke();

      if (amt > 0.6) {
        const dy = (dropOffset + idx * 32) % 64;
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(0, 162 + dy, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function drawMouth(ctx, type, scale, mouthNeutralNode) {
    ctx.save();
    if (type === 'neutral' && mouthNeutralNode) {
      drawStaticShape(ctx, mouthNeutralNode, ctx.globalAlpha);
      ctx.restore();
      return;
    }

    ctx.translate(914, 1528);
    ctx.rotate(-0.08);
    ctx.scale(scale * 1.28, scale * 1.28);
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (type) {
      case 'happy':
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(-46, -10);
        ctx.bezierCurveTo(-20, 24, 20, 24, 46, -12);
        ctx.stroke();
        break;

      case 'bigSmile':
        ctx.beginPath();
        ctx.moveTo(-58, -14);
        ctx.quadraticCurveTo(0, -5, 58, -14);
        ctx.bezierCurveTo(60, 44, -60, 44, -58, -14);
        ctx.closePath();
        ctx.fill();
        // Cute upper teeth & subtle tongue contour
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.moveTo(-44, -9);
        ctx.quadraticCurveTo(0, -2, 44, -9);
        ctx.quadraticCurveTo(36, 5, 0, 6);
        ctx.quadraticCurveTo(-36, 5, -44, -9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = INK_SOFT;
        ctx.beginPath();
        ctx.ellipse(0, 24, 24, 9, 0, Math.PI, 0);
        ctx.fill();
        break;

      case 'smirk':
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(-40, 8);
        ctx.bezierCurveTo(-4, 13, 26, 2, 48, -20);
        ctx.stroke();
        break;

      case 'sad':
        ctx.lineWidth = 12.5;
        ctx.beginPath();
        ctx.moveTo(-38, 16);
        ctx.bezierCurveTo(-14, -12, 14, -12, 38, 16);
        ctx.stroke();
        break;

      case 'wobbly':
        ctx.lineWidth = 11.5;
        ctx.beginPath();
        ctx.moveTo(-46, 4);
        ctx.bezierCurveTo(-26, -13, -12, 15, 0, 2);
        ctx.bezierCurveTo(12, -11, 26, 15, 46, 0);
        ctx.stroke();
        break;

      case 'surprised':
        ctx.beginPath();
        ctx.ellipse(0, 4, 24, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'shocked':
        ctx.beginPath();
        ctx.ellipse(0, 8, 32, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.ellipse(-6, -12, 10, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'flat':
        ctx.lineWidth = 12.5;
        ctx.beginPath();
        ctx.moveTo(-38, 2);
        ctx.quadraticCurveTo(0, -2, 38, 2);
        ctx.stroke();
        break;

      case 'yawn':
        ctx.beginPath();
        ctx.ellipse(0, 6, 36, 44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = INK_SOFT;
        ctx.beginPath();
        ctx.ellipse(0, 22, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'singing':
        ctx.beginPath();
        ctx.ellipse(0, 4, 28, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.ellipse(0, -11, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'gritted':
        ctx.lineWidth = 9.5;
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.roundRect(-44, -13, 88, 28, 12);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-42, 1);
        ctx.lineTo(42, 1);
        ctx.moveTo(-18, -12);
        ctx.lineTo(-18, 14);
        ctx.moveTo(0, -12);
        ctx.lineTo(0, 14);
        ctx.moveTo(18, -12);
        ctx.lineTo(18, 14);
        ctx.stroke();
        break;

      case 'catSmile':
        ctx.lineWidth = 11.5;
        ctx.beginPath();
        ctx.moveTo(-38, -4);
        ctx.quadraticCurveTo(-19, 15, 0, -2);
        ctx.quadraticCurveTo(19, 15, 38, -4);
        ctx.stroke();
        break;

      default:
        if (mouthNeutralNode) {
          ctx.restore();
          drawStaticShape(ctx, mouthNeutralNode, ctx.globalAlpha);
          return;
        }
    }
    ctx.restore();
  }

  function drawSweat(ctx, amt, timeSec) {
    if (amt <= 0.02) return;
    ctx.save();
    ctx.globalAlpha *= amt;
    const slide = (timeSec * 30) % 36;
    ctx.translate(1268, 1085 + slide);
    ctx.rotate(-0.1);
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.bezierCurveTo(22, -4, 30, 18, 22, 34);
    ctx.arc(0, 26, 23, 0.25, Math.PI - 0.25);
    ctx.bezierCurveTo(-30, 18, -22, -4, 0, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawFacepalmHand(ctx, amt) {
    if (amt <= 0.02) return;
    ctx.save();
    ctx.globalAlpha *= amt;
    ctx.translate(1038, 1418);
    ctx.rotate(-0.18);
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Artisanal hand-inked palm & 4 fingers pressing face/forehead
    ctx.beginPath();
    ctx.moveTo(-78, 130);
    ctx.lineTo(-82, -85);
    ctx.bezierCurveTo(-82, -122, -44, -122, -44, -85);
    ctx.lineTo(-42, -18);
    ctx.lineTo(-40, -110);
    ctx.bezierCurveTo(-40, -148, 0, -148, 0, -110);
    ctx.lineTo(2, -18);
    ctx.lineTo(6, -104);
    ctx.bezierCurveTo(6, -142, 46, -142, 46, -104);
    ctx.lineTo(44, -12);
    ctx.lineTo(52, -74);
    ctx.bezierCurveTo(52, -106, 86, -104, 86, -70);
    ctx.lineTo(74, 130);
    ctx.quadraticCurveTo(0, 165, -78, 130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Finger crease lines
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-42, -18);
    ctx.lineTo(-42, 22);
    ctx.moveTo(2, -18);
    ctx.lineTo(2, 26);
    ctx.moveTo(44, -12);
    ctx.lineTo(44, 24);
    ctx.stroke();
    ctx.restore();
  }

  function drawHeadphones(ctx, amt, timeSec, reducedMotion) {
    if (amt <= 0.02) return;
    const spd = reducedMotion ? 0.25 : 1;
    const beat = 1 + Math.abs(Math.sin(timeSec * Math.PI * 4 * spd)) * 0.06;
    ctx.save();
    ctx.globalAlpha *= amt;

    // Curved headband arcing cleanly above spiky hair from ear to ear with tactile top pad
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 54;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(315, 1300);
    ctx.bezierCurveTo(280, 440, 1360, 380, 1355, 1215);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 38;
    ctx.beginPath();
    ctx.moveTo(315, 1300);
    ctx.bezierCurveTo(280, 440, 1360, 380, 1355, 1215);
    ctx.stroke();

    // Inner bright band highlight
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(322, 1278);
    ctx.bezierCurveTo(298, 468, 1342, 408, 1348, 1192);
    ctx.stroke();

    // Left & Right studio ear-cups with beat thump
    const cups = [
      { x: 300, y: 1320, rot: -0.18, flip: -1 },
      { x: 1355, y: 1235, rot: 0.14, flip: 1 }
    ];
    cups.forEach((cup) => {
      ctx.save();
      ctx.translate(cup.x, cup.y);
      ctx.rotate(cup.rot);
      ctx.scale(beat, beat);
      // Outer shell
      ctx.fillStyle = PAPER;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.roundRect(-55, -105, 110, 210, 48);
      ctx.fill();
      ctx.stroke();
      // Cushion ring
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.roundRect(cup.flip < 0 ? 12 : -44, -84, 34, 168, 16);
      ctx.fill();
      // Speaker emblem detail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cup.flip < 0 ? -12 : 12, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawChinHand(ctx, amt, timeSec, reducedMotion) {
    if (amt <= 0.02) return;
    const spd = reducedMotion ? 0.25 : 1;
    const tap = Math.sin(timeSec * 3 * spd) * 6;
    ctx.save();
    ctx.globalAlpha *= amt;
    ctx.translate(685, 1660 + (1 - amt) * 86 + tap);
    ctx.rotate(0.24);
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Hand-inked pondering hand: thumb resting along jaw, curled fingers under chin
    ctx.beginPath();
    ctx.moveTo(-64, 110);
    ctx.lineTo(-56, -42);
    ctx.bezierCurveTo(-56, -86, -16, -88, -14, -44);
    ctx.lineTo(-10, -2);
    ctx.bezierCurveTo(18, -28, 62, -16, 56, 22);
    ctx.bezierCurveTo(86, 26, 86, 68, 52, 74);
    ctx.bezierCurveTo(68, 92, 54, 122, 24, 122);
    ctx.lineTo(-64, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Knuckle crease lines
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(2, 28);
    ctx.lineTo(44, 34);
    ctx.moveTo(2, 68);
    ctx.lineTo(42, 74);
    ctx.stroke();
    ctx.restore();
  }

  // --- Artisanal Props (Drawn in Artboard 480x600 Space outside Head Bounds) ---
  function drawStar(ctx, x, y, rOuter, rInner, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rOuter : rInner;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(ctx, x, y, size, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-18, 0, -20, -16, -9, -17);
    ctx.bezierCurveTo(-3, -17, 0, -10, 0, -7);
    ctx.bezierCurveTo(0, -10, 3, -17, 9, -17);
    ctx.bezierCurveTo(20, -16, 18, 0, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function propItemEnvelope(enterT, exitT, inStart, inEnd, outStart, outEnd) {
    const inRaw = subWindow(enterT, inStart, inEnd);
    const inScale = inRaw <= 0 ? 0 : easeOutBack(inRaw);
    const inAlpha = easeOutCubic(inRaw);
    if (exitT <= 0) {
      return { rawIn: inRaw, scale: inScale, alpha: inAlpha, exitP: 0 };
    }
    const oS = outStart !== undefined ? outStart : inStart;
    const oE = outEnd !== undefined ? outEnd : inEnd;
    const outRaw = subWindow(exitT, oS, oE);
    const outRem = clamp(1 - easeInCubic(outRaw), 0, 1);
    return {
      rawIn: inRaw,
      scale: inScale * outRem,
      alpha: inAlpha * outRem,
      exitP: outRaw
    };
  }

  function drawTypingForeground(ctx, timeSec, reducedMotion, enterT, exitT) {
    const env = propItemEnvelope(enterT, exitT, 0.05, 0.78, 0.0, 0.72);
    if (env.alpha <= 0.01) return;

    const spd = reducedMotion ? 0.25 : 1;
    const t = timeSec * spd;
    const slideY = (1 - easeOutCubic(env.rawIn)) * 56 + easeInCubic(env.exitP) * 58;
    const tapL = Math.max(0, Math.sin(t * 15)) * 7;
    const tapR = Math.max(0, Math.sin(t * 15 + Math.PI * 0.92)) * 7;
    const thumbL = Math.max(0, Math.sin(t * 9.5 + 0.6)) * 4;
    const thumbR = Math.max(0, Math.sin(t * 9.5 + 2.4)) * 4;

    ctx.save();
    ctx.globalAlpha *= env.alpha;
    ctx.translate(0, slideY);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Sleek monochrome laptop top rim cleanly below chin (Artboard y: 504..590)
    ctx.save();
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(148, 594);
    ctx.lineTo(160, 514);
    ctx.quadraticCurveTo(162, 504, 174, 504);
    ctx.lineTo(306, 504);
    ctx.quadraticCurveTo(318, 504, 320, 514);
    ctx.lineTo(332, 594);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bevel & subtle backlit screen glow band
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(172, 515, 136, 70, 8);
    ctx.fill();

    // Crisp monochrome emblem on laptop lid back
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(240, 548, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(222, 548);
    ctx.lineTo(227, 543);
    ctx.moveTo(222, 548);
    ctx.lineTo(227, 553);
    ctx.moveTo(258, 548);
    ctx.lineTo(253, 543);
    ctx.moveTo(258, 548);
    ctx.lineTo(253, 553);
    ctx.stroke();
    ctx.restore();

    // Left & Right stylized hand-inked tapping hands peeking on keyboard edges
    [
      { x: 158, y: 518 + tapL, alt: thumbL, dir: 1 },
      { x: 322, y: 518 + tapR, alt: thumbR, dir: -1 }
    ].forEach((hand) => {
      ctx.save();
      ctx.translate(hand.x, hand.y);
      ctx.scale(hand.dir, 1);
      ctx.fillStyle = PAPER;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      // Palm & wrist
      ctx.beginPath();
      ctx.moveTo(-22, 34);
      ctx.bezierCurveTo(-24, 6, -12, -8, 6, -8);
      ctx.bezierCurveTo(22, -8, 28, 8, 22, 26);
      ctx.lineTo(14, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Foreground index & middle typing fingers
      ctx.beginPath();
      ctx.ellipse(-2, -10 - hand.alt * 0.5, 6.5, 9.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(11, -7 + hand.alt * 0.4, 6.5, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawProp(ctx, propName, timeSec, reducedMotion, enterT = 1, exitT = 0) {
    if (!propName) return;
    const spd = reducedMotion ? 0.25 : 1;
    const t = timeSec * spd;
    const bob = Math.sin(t * 3.2) * 6;
    const overall = propItemEnvelope(enterT, exitT, 0.0, 0.65, 0.0, 0.85);
    if (overall.alpha <= 0.01 && propName !== 'thinking') return;

    ctx.save();
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (propName) {
      case 'sparkles': {
        const stars = [
          { x: 385, y: 92 + bob * 0.5, rO: 22, rI: 6, rot: 0.1 + t * 0.35, ph: 0, inS: 0.0, inE: 0.52, outS: 0.15, outE: 0.9 },
          { x: 96, y: 118 - bob * 0.5, rO: 16, rI: 4.5, rot: -0.2 - t * 0.4, ph: 1.4, inS: 0.16, inE: 0.68, outS: 0.0, outE: 0.72 },
          { x: 414, y: 152 + bob * 0.3, rO: 10.5, rI: 3.2, rot: 0.3 + t * 0.5, ph: 2.5, inS: 0.3, inE: 0.85, outS: 0.05, outE: 0.65 }
        ];
        stars.forEach((st) => {
          const env = propItemEnvelope(enterT, exitT, st.inS, st.inE, st.outS, st.outE);
          if (env.alpha <= 0.01) return;
          const tw = 0.82 + Math.sin(t * 5.2 + st.ph) * 0.24;
          const sc = Math.max(0.05, env.scale * tw);
          ctx.save();
          ctx.globalAlpha *= env.alpha;
          drawStar(ctx, st.x, st.y, st.rO * sc, st.rI * sc, st.rot);
          ctx.restore();
        });
        break;
      }

      case 'confetti': {
        // Dual hand-inked party poppers + arcing curling ribbons & burst stars
        const burstIn = easeOutCubic(subWindow(enterT, 0.0, 0.82));
        const popperEnv = propItemEnvelope(enterT, exitT, 0.0, 0.48, 0.18, 0.95);
        const burstEnv = propItemEnvelope(enterT, exitT, 0.08, 0.68, 0.0, 0.78);

        if (popperEnv.alpha > 0.01) {
          const poppers = [
            { x: 70, y: 186, rot: -0.68, flip: 1 },
            { x: 410, y: 180, rot: 0.68, flip: -1 }
          ];
          poppers.forEach((pop) => {
            const recoil = Math.sin(subWindow(enterT, 0.0, 0.5) * Math.PI) * 8;
            ctx.save();
            ctx.globalAlpha *= popperEnv.alpha;
            ctx.translate(pop.x - pop.flip * recoil * 0.5, pop.y + recoil + easeInCubic(popperEnv.exitP) * 24);
            ctx.rotate(pop.rot);
            const sc = Math.max(0.05, popperEnv.scale);
            ctx.scale(sc, sc);
            // Striped hand-inked cone
            ctx.fillStyle = PAPER;
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3.8;
            ctx.beginPath();
            ctx.moveTo(0, 22);
            ctx.lineTo(-14, -18);
            ctx.quadraticCurveTo(0, -24, 14, -18);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Ink bands on cone
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-10, -6);
            ctx.lineTo(10, -10);
            ctx.moveTo(-6, 6);
            ctx.lineTo(6, 3);
            ctx.stroke();
            // Cone lip rim
            ctx.fillStyle = INK;
            ctx.beginPath();
            ctx.ellipse(0, -19, 14, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        }

        if (burstEnv.alpha > 0.01) {
          const pieces = [
            { ox: 82, oy: 168, x: 76, y: 74, kind: 'star', s: 13, ph: 0.0 },
            { ox: 96, oy: 162, x: 146, y: 52, kind: 'ribbon', s: 1.0, ph: 1.1 },
            { ox: 120, oy: 148, x: 242, y: 42, kind: 'star', s: 14, ph: 2.2 },
            { ox: 384, oy: 162, x: 338, y: 56, kind: 'ribbon', s: 1.0, ph: 0.7 },
            { ox: 398, oy: 166, x: 408, y: 92, kind: 'star', s: 13, ph: 1.8 },
            { ox: 74, oy: 170, x: 52, y: 120, kind: 'diamond', s: 7, ph: 2.7 },
            { ox: 404, oy: 168, x: 428, y: 132, kind: 'diamond', s: 7, ph: 0.4 },
            { ox: 105, oy: 158, x: 192, y: 66, kind: 'dot', s: 4.5, ph: 1.5 },
            { ox: 375, oy: 156, x: 294, y: 64, kind: 'dot', s: 4.5, ph: 2.9 }
          ];
          pieces.forEach((it) => {
            const cx = lerp(it.ox, it.x, burstIn) + Math.sin(t * 2.4 + it.ph) * 5;
            const cy = lerp(it.oy, it.y, burstIn) + Math.sin(t * 3.6 + it.ph) * 9 + easeInCubic(burstEnv.exitP) * 26;
            const rot = Math.sin(t * 2.8 + it.ph) * 0.55 + t * (it.kind === 'star' ? 0.5 : 0);
            ctx.save();
            ctx.globalAlpha *= burstEnv.alpha;
            if (it.kind === 'star') {
              drawStar(ctx, cx, cy, it.s * Math.min(1.15, burstEnv.scale), it.s * 0.32 * burstEnv.scale, rot);
            } else if (it.kind === 'ribbon') {
              ctx.translate(cx, cy);
              ctx.rotate(rot);
              ctx.scale(burstEnv.scale, burstEnv.scale);
              ctx.lineWidth = 4.2;
              ctx.beginPath();
              ctx.moveTo(-12, -10);
              ctx.bezierCurveTo(2, -6, -6, 4, 8, 2);
              ctx.bezierCurveTo(14, 0, 2, 10, -4, 14);
              ctx.stroke();
            } else if (it.kind === 'diamond') {
              ctx.translate(cx, cy);
              ctx.rotate(rot + t);
              ctx.scale(burstEnv.scale, burstEnv.scale);
              ctx.beginPath();
              ctx.moveTo(0, -it.s);
              ctx.lineTo(it.s * 0.72, 0);
              ctx.lineTo(0, it.s);
              ctx.lineTo(-it.s * 0.72, 0);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.arc(cx, cy, it.s * burstEnv.scale, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });
        }
        break;
      }

      case 'thinking': {
        // Staggered emergence: small bubble -> medium bubble -> scalloped thought cloud (reverse on exit!)
        const b1 = propItemEnvelope(enterT, exitT, 0.0, 0.34, 0.54, 1.0);
        const b2 = propItemEnvelope(enterT, exitT, 0.2, 0.58, 0.28, 0.80);
        const cloud = propItemEnvelope(enterT, exitT, 0.42, 1.0, 0.0, 0.52);

        // Bubble 1 (nearest temple)
        if (b1.alpha > 0.01) {
          const rise1 = (1 - easeOutCubic(b1.rawIn)) * 18 + easeInCubic(b1.exitP) * 18;
          ctx.save();
          ctx.globalAlpha *= b1.alpha;
          ctx.translate(334, 144 + bob * 0.22 + rise1);
          ctx.scale(Math.max(0.05, b1.scale), Math.max(0.05, b1.scale));
          ctx.fillStyle = PAPER;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Bubble 2 (mid trail)
        if (b2.alpha > 0.01) {
          const rise2 = (1 - easeOutCubic(b2.rawIn)) * 18 + easeInCubic(b2.exitP) * 18;
          ctx.save();
          ctx.globalAlpha *= b2.alpha;
          ctx.translate(352, 119 + bob * 0.34 + rise2);
          ctx.scale(Math.max(0.05, b2.scale), Math.max(0.05, b2.scale));
          ctx.fillStyle = PAPER;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.arc(0, 0, 9.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Main scalloped hand-inked thought cloud
        if (cloud.alpha > 0.01) {
          const riseC = (1 - easeOutCubic(cloud.rawIn)) * 20 + easeInCubic(cloud.exitP) * 20;
          ctx.save();
          ctx.globalAlpha *= cloud.alpha;
          ctx.translate(398, 76 + bob * 0.45 + riseC);
          ctx.scale(Math.max(0.05, cloud.scale), Math.max(0.05, cloud.scale));

          // Scalloped cloud contour using smooth scalloped lobes
          ctx.fillStyle = PAPER;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 4.4;
          ctx.beginPath();
          ctx.moveTo(-36, 12);
          ctx.bezierCurveTo(-48, 8, -46, -12, -32, -16);
          ctx.bezierCurveTo(-28, -32, -6, -34, 4, -22);
          ctx.bezierCurveTo(18, -32, 38, -22, 36, -6);
          ctx.bezierCurveTo(48, -2, 46, 18, 30, 20);
          ctx.bezierCurveTo(22, 30, 2, 28, -4, 22);
          ctx.bezierCurveTo(-18, 28, -34, 22, -36, 12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Subtle inner ink rim curve for crisp hand-inked weight
          ctx.strokeStyle = INK_SOFT;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(10, 14, 18, 0.2, 1.3);
          ctx.stroke();

          // Hopping ... dots inside cloud
          ctx.fillStyle = INK;
          for (let i = 0; i < 3; i++) {
            const wave = Math.max(0, Math.sin(t * 5.2 - i * 0.95));
            const dotY = 1 - easeOutCubic(wave) * 5.5;
            ctx.beginPath();
            ctx.arc(-16 + i * 16, dotY, 3.3 + wave * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        break;
      }

      case 'typing': {
        // Floating hand-inked code terminal window with live sequential cursor typing
        if (overall.alpha <= 0.01) break;
        const slideY = (1 - easeOutCubic(overall.rawIn)) * 16 + easeInCubic(overall.exitP) * 16;
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(390, 82 + bob * 0.35 + slideY);
        ctx.scale(Math.max(0.05, overall.scale), Math.max(0.05, overall.scale));

        // Window box
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.roundRect(-44, -26, 88, 52, 12);
        ctx.fill();
        ctx.stroke();

        // Top window bar divider & 3 header dots
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-43, -12);
        ctx.lineTo(43, -12);
        ctx.stroke();
        ctx.fillStyle = INK;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-32 + i * 8, -19, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated code glyphs typing inside terminal
        const cycle = (t * 2.2) % 3;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        // Line 1 prompt ">"
        ctx.beginPath();
        ctx.moveTo(-33, -3);
        ctx.lineTo(-27, 1);
        ctx.lineTo(-33, 5);
        ctx.stroke();

        // Sequential typed code segments
        const seg1 = clamp(cycle, 0, 1);
        const seg2 = clamp(cycle - 0.85, 0, 1);
        if (seg1 > 0.05) {
          ctx.beginPath();
          ctx.moveTo(-20, 1);
          ctx.lineTo(-20 + seg1 * 32, 1);
          ctx.stroke();
        }
        if (seg2 > 0.05) {
          ctx.beginPath();
          ctx.moveTo(-31, 13);
          ctx.lineTo(-31 + seg2 * 44, 13);
          ctx.stroke();
        }
        // Blinking block cursor
        if (Math.sin(t * 9) > -0.25) {
          const curX = seg2 > 0.05 ? -27 + seg2 * 44 : -16 + seg1 * 32;
          const curY = seg2 > 0.05 ? 9 : -3;
          ctx.fillRect(curX, curY, 6, 8);
        }
        ctx.restore();
        break;
      }

      case 'vibing': {
        // Equalizer audio capsule top-right + floating beamed eighth-note top-left
        const eqEnv = propItemEnvelope(enterT, exitT, 0.0, 0.55, 0.0, 0.78);
        const noteEnv = propItemEnvelope(enterT, exitT, 0.14, 0.7, 0.12, 0.9);
        const beatPulse = Math.abs(Math.sin(t * Math.PI * 2));

        if (eqEnv.alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha *= eqEnv.alpha;
          ctx.translate(394, 88 + bob * 0.4);
          ctx.scale(Math.max(0.05, eqEnv.scale), Math.max(0.05, eqEnv.scale));
          ctx.fillStyle = PAPER;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.roundRect(-38, -22, 76, 44, 15);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = INK;
          for (let i = 0; i < 5; i++) {
            const barWave = 0.25 + 0.75 * Math.abs(Math.sin(t * 7.2 + i * 1.15));
            const h = 8 + barWave * 20;
            ctx.beginPath();
            ctx.roundRect(-24 + i * 10.5, 13 - h, 6, h, 3);
            ctx.fill();
          }
          ctx.restore();
        }

        if (noteEnv.alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha *= noteEnv.alpha;
          ctx.translate(90, 114 - beatPulse * 10);
          ctx.rotate(-0.14 + Math.sin(t * 3) * 0.08);
          ctx.scale(Math.max(0.05, noteEnv.scale), Math.max(0.05, noteEnv.scale));
          ctx.beginPath();
          ctx.ellipse(-10, 14, 8, 6, -0.35, 0, Math.PI * 2);
          ctx.ellipse(12, 8, 8, 6, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-4, 12);
          ctx.lineTo(-4, -15);
          ctx.lineTo(18, -21);
          ctx.lineTo(18, 6);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'music': {
        // Flowing hand-inked curved musical staff + rising melodic notes
        if (overall.alpha <= 0.01) break;
        const b1 = Math.sin(t * 6) * 6;
        const b2 = Math.cos(t * 6) * 6;
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(390, 92 + bob * 0.35);
        ctx.scale(Math.max(0.05, overall.scale), Math.max(0.05, overall.scale));
        // Flowing double stave waves
        ctx.strokeStyle = INK_SOFT;
        ctx.lineWidth = 2.2;
        for (let s = 0; s < 2; s++) {
          const sy = -6 + s * 10;
          ctx.beginPath();
          ctx.moveTo(-36, sy + Math.sin(t * 4) * 3);
          ctx.bezierCurveTo(-12, sy - 8, 12, sy + 8, 36, sy - Math.sin(t * 4) * 3);
          ctx.stroke();
        }
        // Beamed eighth note riding the stave
        ctx.save();
        ctx.translate(0, b1 * 0.6);
        ctx.rotate(0.1);
        ctx.fillStyle = INK;
        ctx.strokeStyle = INK;
        ctx.beginPath();
        ctx.ellipse(-12, 16, 8.5, 6.2, -0.35, 0, Math.PI * 2);
        ctx.ellipse(14, 10, 8.5, 6.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(-5, 14);
        ctx.lineTo(-5, -18);
        ctx.lineTo(21, -24);
        ctx.lineTo(21, 8);
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Single note + stave swirl top-left
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(94, 118 + b2 * 0.7);
        ctx.rotate(-0.14);
        ctx.scale(Math.max(0.05, overall.scale), Math.max(0.05, overall.scale));
        ctx.beginPath();
        ctx.ellipse(-4, 12, 7.5, 5.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(2, 10);
        ctx.lineTo(2, -16);
        ctx.quadraticCurveTo(15, -12, 12, -2);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'trophy': {
        // Sculpted championship chalice + twin laurel sprigs + victory rays
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(392, 96 + bob * 0.4);
        ctx.rotate(0.06);
        ctx.scale(sc, sc);

        // Victory burst rays behind cup
        const rayPulse = 1 + Math.sin(t * 5) * 0.14;
        ctx.strokeStyle = INK_SOFT;
        ctx.lineWidth = 2.8;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI * 0.9 + (i * Math.PI * 0.8) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 28, -8 + Math.sin(a) * 28);
          ctx.lineTo(Math.cos(a) * (28 + 8 * rayPulse), -8 + Math.sin(a) * (28 + 8 * rayPulse));
          ctx.stroke();
        }

        // Flanking laurel twigs
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(22, 18);
          ctx.quadraticCurveTo(36, 4, 34, -14);
          ctx.stroke();
          ctx.fillStyle = INK;
          for (let l = 0; l < 3; l++) {
            const lx = 26 + l * 3.5;
            const ly = 11 - l * 9;
            ctx.beginPath();
            ctx.ellipse(lx + 4, ly, 4.5, 2.2, 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });

        // Cup silhouette + stepped pedestal
        ctx.fillStyle = INK;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-18, -22);
        ctx.lineTo(18, -22);
        ctx.quadraticCurveTo(16, 4, 4.5, 9);
        ctx.lineTo(4.5, 19);
        ctx.lineTo(15, 25);
        ctx.lineTo(-15, 25);
        ctx.lineTo(-4.5, 19);
        ctx.lineTo(-4.5, 9);
        ctx.quadraticCurveTo(-16, 4, -18, -22);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-12, 26, 24, 4);

        // Handles
        ctx.beginPath();
        ctx.moveTo(-18, -16);
        ctx.bezierCurveTo(-30, -16, -30, 0, -14, 2);
        ctx.moveTo(18, -16);
        ctx.bezierCurveTo(30, -16, 30, 0, 14, 2);
        ctx.stroke();

        // Engraved paper star
        ctx.fillStyle = PAPER;
        drawStar(ctx, 0, -9, 7.5, 2.6, 0);
        ctx.restore();

        // Secondary victory star top-left
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        drawStar(ctx, 94, 108 - bob * 0.5, 14 * sc, 4 * sc, t * 0.5);
        ctx.restore();
        break;
      }

      case 'levelup': {
        // Double-layered rising power chevrons + halo burst star
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        const rise = (t * 26) % 20;
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(390, 96);
        ctx.scale(sc, sc);
        // Halo ring
        ctx.strokeStyle = INK_SOFT;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.stroke();
        // Rising triple chevrons clipped visually via alpha fade
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5.2;
        for (let i = 0; i < 3; i++) {
          const cy = ((i * 14 - rise + 42) % 42) - 21;
          const fade = Math.sin(clamp((cy + 21) / 42, 0, 1) * Math.PI);
          ctx.save();
          ctx.globalAlpha *= fade;
          ctx.beginPath();
          ctx.moveTo(-14, cy + 8);
          ctx.lineTo(0, cy - 5);
          ctx.lineTo(14, cy + 8);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        drawStar(ctx, 94, 104 + bob * 0.5, 15 * sc, 4.5 * sc, 0.1 + t * 0.4);
        ctx.restore();
        break;
      }

      case 'mindblown': {
        // Comic explosion burst ring + twin lightning bolts + popping sparks
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        const shake = Math.sin(t * 20) * 2.5;
        // Top-right jagged explosion cloud + lightning
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(396 + shake, 86);
        ctx.scale(sc, sc);
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI * 2) / 12;
          const r = i % 2 === 0 ? 30 : 18;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lightning bolt inside explosion
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(4, -14);
        ctx.lineTo(-7, 2);
        ctx.lineTo(0, 2);
        ctx.lineTo(-4, 15);
        ctx.lineTo(8, -2);
        ctx.lineTo(1, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Top-left secondary bolt & spark
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(92 - shake, 110);
        ctx.rotate(-0.2);
        ctx.scale(sc * 0.9, sc * 0.9);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(5, -18);
        ctx.lineTo(-9, 1);
        ctx.lineTo(-1, 1);
        ctx.lineTo(-6, 18);
        ctx.lineTo(10, -2);
        ctx.lineTo(2, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'lightbulb': {
        // Vintage coiled-filament lightbulb with flash burst ring on enter
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(390, 92 + bob * 0.4);
        ctx.scale(sc, sc);
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        // Bulb glass
        ctx.beginPath();
        ctx.arc(0, -6, 19, Math.PI * 0.72, Math.PI * 0.28);
        ctx.lineTo(9, 16);
        ctx.lineTo(-9, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing zig-zag filament
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6, 14);
        ctx.lineTo(-6, -1);
        ctx.lineTo(-2, -6);
        ctx.lineTo(2, -1);
        ctx.lineTo(6, -6);
        ctx.lineTo(6, 14);
        ctx.stroke();
        // Base screw threads
        ctx.fillStyle = INK;
        ctx.fillRect(-8, 19, 16, 4.5);
        ctx.fillRect(-6, 25.5, 12, 3.8);
        // Radiating comic rays
        const rayPulse = 1 + Math.sin(t * 6) * 0.16;
        ctx.lineWidth = 3.4;
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * 1.15 + (i * Math.PI * 1.3) / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 26, -6 + Math.sin(a) * 26);
          ctx.lineTo(Math.cos(a) * (26 + 9 * rayPulse), -6 + Math.sin(a) * (26 + 9 * rayPulse));
          ctx.stroke();
        }
        // Entrance flash halo ring
        if (enterT < 0.75) {
          const fp = easeOutCubic(subWindow(enterT, 0.0, 0.75));
          ctx.save();
          ctx.globalAlpha *= 1 - fp;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, -6, 22 + fp * 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        break;
      }

      case 'bug': {
        // Scurrying animated 6-legged beetle + sharp alert spark
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale) * (1 + Math.sin(t * 8) * 0.05);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(390, 96 + bob * 0.45);
        ctx.rotate(0.18 + Math.sin(t * 14) * 0.07);
        ctx.scale(sc, sc);
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 4, 13, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(0, -11, 7.5, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(0, 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-5.5, 2, 2.2, 0, Math.PI * 2);
        ctx.arc(5.5, 7, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-4, -15);
        ctx.quadraticCurveTo(-10, -24, -14, -21);
        ctx.moveTo(4, -15);
        ctx.quadraticCurveTo(10, -24, 14, -21);
        // Scurrying alternating legs
        for (let i = -1; i <= 1; i++) {
          const scurryL = Math.sin(t * 18 + i * 2) * 3.5;
          const scurryR = Math.cos(t * 18 + i * 2) * 3.5;
          const ly = i * 8 + 4;
          ctx.moveTo(-12, ly);
          ctx.lineTo(-22, ly + i * 3 + scurryL);
          ctx.moveTo(12, ly);
          ctx.lineTo(22, ly + i * 3 + scurryR);
        }
        ctx.stroke();
        ctx.restore();

        // Comic alert spark beside bug
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(352, 68 + bob * 0.2);
        ctx.rotate(-0.2);
        ctx.scale(overall.scale, overall.scale);
        ctx.fillRect(-2.5, -12, 5, 13);
        ctx.beginPath();
        ctx.arc(0, 7, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'zzz': {
        if (overall.alpha <= 0.01) break;
        const slow = t * 0.72;
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        [0, 0.33, 0.66].forEach((off, idx) => {
          const p = (slow + off) % 1;
          const x = 358 + idx * 20 + Math.sin(p * Math.PI * 2) * 5;
          const y = 136 - p * 68;
          const sz = (11 + idx * 4) * Math.min(1.05, overall.scale);
          ctx.save();
          ctx.globalAlpha *= Math.sin(p * Math.PI);
          ctx.lineWidth = 3.5 + idx * 0.6;
          ctx.beginPath();
          ctx.moveTo(x - sz * 0.5, y - sz * 0.5);
          ctx.lineTo(x + sz * 0.5, y - sz * 0.5);
          ctx.lineTo(x - sz * 0.5, y + sz * 0.5);
          ctx.lineTo(x + sz * 0.5, y + sz * 0.5);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
        break;
      }

      case 'exclamation': {
        if (overall.alpha <= 0.01) break;
        const s = Math.max(0.05, overall.scale) * (1 + Math.sin(t * 9) * 0.08);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(388, 92 + bob * 0.3);
        ctx.rotate(0.14);
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(-7, -30);
        ctx.lineTo(7, -30);
        ctx.lineTo(4, 6);
        ctx.lineTo(-4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 20, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'question': {
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(388, 92 + bob * 0.5);
        ctx.rotate(0.12 + Math.sin(t * 2.5) * 0.08);
        ctx.scale(sc, sc);
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.arc(0, -14, 14, Math.PI * 1.05, Math.PI * 0.25);
        ctx.quadraticCurveTo(2, 2, 0, 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 24, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'hearts': {
        const h1 = propItemEnvelope(enterT, exitT, 0.0, 0.58, 0.0, 0.8);
        const h2 = propItemEnvelope(enterT, exitT, 0.18, 0.78, 0.14, 0.94);
        const pulse = 1 + Math.sin(t * 5) * 0.12;
        if (h1.alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha *= h1.alpha;
          drawHeart(ctx, 386, 94 + bob * 0.6 + (1 - h1.rawIn) * 14, 1.35 * pulse * h1.scale, 0.18);
          ctx.restore();
        }
        if (h2.alpha > 0.01) {
          ctx.save();
          ctx.globalAlpha *= h2.alpha;
          drawHeart(ctx, 96, 118 - bob * 0.5 + (1 - h2.rawIn) * 14, 0.92 * pulse * h2.scale, -0.2);
          ctx.restore();
        }
        break;
      }

      case 'dizzy': {
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(240, 68);
        ctx.scale(sc, sc);
        const angle = t * 3.2;
        ctx.strokeStyle = INK_SOFT;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 74, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = INK;
        for (let i = 0; i < 3; i++) {
          const a = angle + (i * Math.PI * 2) / 3;
          const sx = Math.cos(a) * 74;
          const sy = Math.sin(a) * 15;
          drawStar(ctx, sx, sy, 10 + Math.sin(a) * 2.5, 3.5, a);
        }
        ctx.restore();
        break;
      }

      case 'stress': {
        if (overall.alpha <= 0.01) break;
        const p = Math.max(0.05, overall.scale) * (1 + Math.sin(t * 12) * 0.12);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(384, 100);
        ctx.scale(p, p);
        ctx.lineWidth = 4.5;
        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((a) => {
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.moveTo(6, -16);
          ctx.quadraticCurveTo(8, -8, 16, -6);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
        break;
      }

      case 'code': {
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(388, 92 + bob * 0.4);
        ctx.scale(sc, sc);
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-14, -12);
        ctx.lineTo(-28, 0);
        ctx.lineTo(-14, 12);
        ctx.moveTo(14, -12);
        ctx.lineTo(28, 0);
        ctx.lineTo(14, 12);
        ctx.moveTo(5, -16);
        ctx.lineTo(-5, 16);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        drawStar(ctx, 98, 114 - bob * 0.4, 10 * sc, 3 * sc, 0.2 + t * 0.4);
        ctx.restore();
        break;
      }

      case 'flame': {
        if (overall.alpha <= 0.01) break;
        const flicker = 1 + Math.sin(t * 10) * 0.12;
        const sc = Math.max(0.05, overall.scale);
        [
          { x: 386, y: 102, s: 1.1 },
          { x: 96, y: 120, s: 0.8 }
        ].forEach((fl) => {
          ctx.save();
          ctx.globalAlpha *= overall.alpha;
          ctx.translate(fl.x, fl.y);
          ctx.scale(fl.s * sc, fl.s * flicker * sc);
          ctx.beginPath();
          ctx.moveTo(0, -28);
          ctx.bezierCurveTo(18, -10, 22, 10, 0, 22);
          ctx.bezierCurveTo(-22, 10, -18, -10, 0, -28);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = PAPER;
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.bezierCurveTo(8, 6, 8, 14, 0, 18);
          ctx.bezierCurveTo(-8, 14, -8, 6, 0, -4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
        break;
      }

      case 'loading': {
        if (overall.alpha <= 0.01) break;
        const sc = Math.max(0.05, overall.scale);
        ctx.save();
        ctx.globalAlpha *= overall.alpha;
        ctx.translate(388, 94);
        ctx.scale(sc, sc);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const phase = ((t * 8 - i) % 8 + 8) % 8;
          const alpha = Math.max(0.18, 1 - phase * 0.12);
          ctx.save();
          ctx.globalAlpha *= alpha;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        break;
      }

      case 'sweat':
        break;
    }

    ctx.restore();
  }

  class RmlMascotPlayer {
    constructor(opts) {
      this.src = opts.src || 'scene.rml';
      this.canvas = opts.canvas;
      this.ctx = this.canvas.getContext('2d');
      this.onLoad = opts.onLoad || function () {};
      this.onError = opts.onError || function () {};
      this.onEmotionChange = opts.onEmotionChange || function () {};

      this.artboard = { width: 480, height: 600 };
      this.contentNode = null;
      this.parts = {};

      this.currentEmotion = 0;
      this.animTime = 0;
      this.lastTimestamp = null;

      // Exact state machine blending + independent prop enter/exit lifecycle
      this.fromPose = null;
      this.transitionElapsed = 0;
      this.transitionDuration = 0.36;
      this.activePose = basePose();
      this.activeProp = { name: null, enterT: 1, localTime: 0 };
      this.exitingProps = [];

      // Natural autonomous blinking
      this.nextBlinkAt = 2.6;
      this.blinkProgress = -1;

      // Interactive pointer micro-reactions
      this.pointerGazeX = 0;
      this.pointerGazeY = 0;
      this.pointerActive = false;
      this.pokeTimer = 0;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.emotionInput = { name: 'emotion' };
      const self = this;
      Object.defineProperty(this.emotionInput, 'value', {
        get() { return self.currentEmotion; },
        set(v) { self.setEmotion(v); }
      });

      this._rafId = null;
      this._bindCanvasInteractions();
      this._load();
    }

    _bindCanvasInteractions() {
      if (!this.canvas) return;
      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
        this.pointerGazeX = nx;
        this.pointerGazeY = ny;
        this.pointerActive = true;
      });
      this.canvas.addEventListener('pointerleave', () => {
        this.pointerActive = false;
      });
      this.canvas.addEventListener('click', () => {
        this.triggerPoke();
      });
    }

    triggerPoke() {
      this.pokeTimer = 0.35;
      this.blinkProgress = 0;
    }

    setReducedMotion(val) {
      this.reducedMotion = !!val;
    }

    setExternalGaze(nx, ny, active) {
      this.pointerGazeX = clamp(nx, -1, 1);
      this.pointerGazeY = clamp(ny, -1, 1);
      this.pointerActive = !!active;
    }

    async _load() {
      try {
        const res = await fetch(this.src);
        if (!res.ok) throw new Error(`Failed to fetch ${this.src}: ${res.status}`);
        const xmlText = await res.text();
        const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
        if (doc.querySelector('parsererror')) throw new Error('Invalid RML XML');

        const abEl = doc.querySelector('Artboard');
        if (!abEl) throw new Error('No Artboard found in RML');

        this.artboard = {
          width: numAttr(abEl, 'width', 480),
          height: numAttr(abEl, 'height', 600)
        };

        for (let i = 0; i < abEl.children.length; i++) {
          const ch = abEl.children[i];
          if (ch.tagName === 'Node' && ch.getAttribute('name') === 'Content') {
            this.contentNode = parseSceneNode(ch);
            break;
          }
        }

        if (!this.contentNode) throw new Error('No Content rig found in RML');

        this.parts = {
          headRig: findByName(this.contentNode, 'HeadRig'),
          headOffset: findByName(this.contentNode, 'HeadOffset'),
          headAndGlassesBase: findByName(this.contentNode, 'HeadAndGlassesBase'),
          hairGroup: findByName(this.contentNode, 'HairGroup'),
          earsGroup: findByName(this.contentNode, 'EarsGroup'),
          nose: findByName(this.contentNode, 'Nose'),
          mouthNeutral: findByName(this.contentNode, 'MouthNeutral'),
          leftSclera: findByName(this.contentNode, 'LeftSclera'),
          rightSclera: findByName(this.contentNode, 'RightSclera'),
          leftEyeOutline: findByName(this.contentNode, 'LeftEyeOutline')
        };

        this.resizeDrawingSurfaceToCanvas();
        this.activePose = evalPose(0, 0, this.reducedMotion ? 0.2 : 1);
        this.onLoad();
        this._startLoop();
      } catch (err) {
        console.error(err);
        this.onError(err);
      }
    }

    resizeDrawingSurfaceToCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.artboard.width * dpr);
      this.canvas.height = Math.round(this.artboard.height * dpr);
      this._dpr = dpr;
    }

    stateMachineInputs() {
      return [this.emotionInput];
    }

    setEmotion(id) {
      const nextId = clamp(Number(id) | 0, 0, EMOTE_CATALOG.length - 1);
      if (nextId === this.currentEmotion) return;

      this.fromPose = { ...this.activePose };
      const isGazeState = EMOTE_CATALOG[nextId]?.category === 'Gaze' || nextId === 0;
      this.transitionDuration = isGazeState ? 0.22 : 0.36;
      this.transitionElapsed = 0;
      this.blinkProgress = -1;
      this.currentEmotion = nextId;
      this.onEmotionChange(nextId, EMOTE_CATALOG[nextId]);
    }

    _blendPoses(a, b, rawT) {
      const t = easeInOutCubic(clamp(rawT, 0, 1));
      const out = { ...b };
      for (let i = 0; i < NUMERIC_POSE_KEYS.length; i++) {
        const k = NUMERIC_POSE_KEYS[i];
        out[k] = lerp(a[k], b[k], t);
      }
      out.eyeModeL = t < 0.45 ? a.eyeModeL : b.eyeModeL;
      out.eyeModeR = t < 0.45 ? a.eyeModeR : b.eyeModeR;
      out.mouth = t < 0.45 ? a.mouth : b.mouth;
      out.prop = b.prop;
      return out;
    }

    _tick(timestamp) {
      if (this.lastTimestamp === null) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
      this.lastTimestamp = timestamp;
      this.animTime += dt;

      const ms = this.reducedMotion ? 0.2 : 1;
      const loopT = this.animTime % 1;
      const targetPose = evalPose(this.currentEmotion, loopT, ms, this.animTime);

      // Update prop enter / exit lifecycle independently so exit always unrolls gracefully
      const desiredProp = targetPose.prop || null;
      if (desiredProp !== this.activeProp.name) {
        if (this.activeProp.name) {
          this.exitingProps.push({
            name: this.activeProp.name,
            enterT: this.activeProp.enterT,
            exitT: 0,
            localTime: this.activeProp.localTime
          });
        }
        this.activeProp = {
          name: desiredProp,
          enterT: this.reducedMotion ? 1 : 0,
          localTime: 0
        };
      }

      const enterDur = this.reducedMotion ? 0.14 : 0.42;
      const exitDur = this.reducedMotion ? 0.12 : 0.44;
      if (this.activeProp.name) {
        this.activeProp.localTime += dt;
        this.activeProp.enterT = clamp(this.activeProp.enterT + dt / enterDur, 0, 1);
      }
      if (this.exitingProps.length > 0) {
        for (let i = this.exitingProps.length - 1; i >= 0; i--) {
          const ep = this.exitingProps[i];
          ep.localTime += dt;
          ep.exitT += dt / exitDur;
          if (ep.exitT >= 1) this.exitingProps.splice(i, 1);
        }
      }

      let pose = targetPose;
      if (this.fromPose) {
        this.transitionElapsed += dt;
        const rawT = this.transitionElapsed / Math.max(0.001, this.transitionDuration);
        pose = this._blendPoses(this.fromPose, targetPose, rawT);
        if (rawT >= 1) this.fromPose = null;
      }

      // Autonomous natural blink
      let blinkAmt = 0;
      if (!this.reducedMotion) {
        if (this.blinkProgress >= 0) {
          this.blinkProgress += dt / 0.14;
          if (this.blinkProgress >= 1) {
            this.blinkProgress = -1;
            this.nextBlinkAt = this.animTime + 2.6 + Math.random() * 2.6;
          } else {
            blinkAmt = Math.sin(this.blinkProgress * Math.PI);
          }
        } else if (this.animTime >= this.nextBlinkAt) {
          if (pose.eyeModeL === 'normal' && pose.eyeModeR === 'normal') {
            this.blinkProgress = 0;
          } else {
            this.nextBlinkAt = this.animTime + 1.5;
          }
        }
      }

      // Subtle pointer hover micro-parallax + click poke spring
      let finalPose = { ...pose };
      if (this.pointerActive && EMOTE_CATALOG[this.currentEmotion]?.category !== 'Gaze') {
        finalPose.gazeX = clamp(finalPose.gazeX + this.pointerGazeX * 0.28, -0.95, 0.95);
        finalPose.gazeY = clamp(finalPose.gazeY + this.pointerGazeY * 0.22, -0.85, 0.85);
      }
      if (this.pokeTimer > 0) {
        this.pokeTimer = Math.max(0, this.pokeTimer - dt);
        const pt = 1 - this.pokeTimer / 0.35;
        const bounce = Math.sin(pt * Math.PI) * 10 * ms;
        finalPose.headY -= bounce;
        finalPose.headSX += Math.sin(pt * Math.PI) * 0.04 * ms;
        finalPose.headSY -= Math.sin(pt * Math.PI) * 0.04 * ms;
      }

      this.activePose = finalPose;
      this._render(finalPose, blinkAmt);

      this._rafId = requestAnimationFrame((ts) => this._tick(ts));
    }

    _render(pose, blinkAmt) {
      const ctx = this.ctx;
      const dpr = this._dpr || 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Soft grounding shadow under head
      const shadowScale = clamp(1 - (-pose.headY) * 0.004, 0.82, 1.12);
      ctx.save();
      ctx.globalAlpha = 0.09;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(240 + pose.headX * 0.25, 496, 76 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const c = this.contentNode;
      const hr = this.parts.headRig;
      const ho = this.parts.headOffset;
      if (!c || !hr || !ho) return;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scaleX, c.scaleY);

      ctx.translate(hr.x + pose.headX, hr.y + pose.headY);
      ctx.rotate(pose.headRot);
      ctx.scale(pose.headSX, pose.headSY);

      ctx.translate(ho.x, ho.y);

      // 1. Head & Glasses base + Hair + Ears + Studio Headphones
      drawStaticNodeReverse(ctx, this.parts.headAndGlassesBase, 1);
      drawStaticNodeReverse(ctx, this.parts.hairGroup, 1);
      drawStaticNodeReverse(ctx, this.parts.earsGroup, 1);
      drawHeadphones(ctx, pose.headphones, this.animTime, this.reducedMotion);

      // 2. Cheek Blush ink hatching
      drawCheekBlush(ctx, 562, 1525, -0.09, pose.blush);
      drawCheekBlush(ctx, 1152, 1482, -0.09, pose.blush);

      // 3. Tears, Nose, Expressive Mouth
      drawTears(ctx, pose.tears, this.animTime);
      drawStaticShape(ctx, this.parts.nose, 1);
      drawMouth(ctx, pose.mouth, pose.mouthScale, this.parts.mouthNeutral);

      // 4. Eyes: LeftEyeOutline MUST draw BEHIND LeftSclera so sclera carves white inside the black ink rim!
      drawStaticShape(ctx, this.parts.leftEyeOutline, 1);
      drawStaticShape(ctx, this.parts.leftSclera, 1);
      drawStaticShape(ctx, this.parts.rightSclera, 1);

      drawEyeInterior(
        ctx,
        {
          cx: 645,
          cy: 1371,
          baseRot: 0.22,
          pupilBaseX: 640,
          pupilBaseY: 1376,
          scleraNode: this.parts.leftSclera,
          isRight: false
        },
        pose,
        this.animTime,
        blinkAmt
      );
      drawEyeInterior(
        ctx,
        {
          cx: 1071,
          cy: 1333,
          baseRot: -0.22,
          pupilBaseX: 1070,
          pupilBaseY: 1338,
          scleraNode: this.parts.rightSclera,
          isRight: true
        },
        pose,
        this.animTime,
        blinkAmt
      );

      // 5. Eyebrows, Temple Sweat Drop, Facepalm Hand & Chin Hand
      drawBrow(ctx, 628, 1218, -0.10, pose.browLY, pose.browLRot, false);
      drawBrow(ctx, 1066, 1180, -0.08, pose.browRY, pose.browRRot, true);
      drawSweat(ctx, pose.sweat, this.animTime);
      drawFacepalmHand(ctx, pose.facepalm);
      drawChinHand(ctx, pose.chinHand, this.animTime, this.reducedMotion);

      ctx.restore();

      // 6. Floating Artisanal Props + Foreground Elements (exiting props smoothly unroll!)
      for (let i = 0; i < this.exitingProps.length; i++) {
        const ep = this.exitingProps[i];
        drawProp(ctx, ep.name, ep.localTime, this.reducedMotion, ep.enterT, ep.exitT);
        if (ep.name === 'typing') {
          drawTypingForeground(ctx, ep.localTime, this.reducedMotion, ep.enterT, ep.exitT);
        }
      }
      if (this.activeProp.name) {
        drawProp(ctx, this.activeProp.name, this.activeProp.localTime, this.reducedMotion, this.activeProp.enterT, 0);
        if (this.activeProp.name === 'typing') {
          drawTypingForeground(ctx, this.activeProp.localTime, this.reducedMotion, this.activeProp.enterT, 0);
        }
      }
    }

    _startLoop() {
      if (this._rafId !== null) cancelAnimationFrame(this._rafId);
      this._rafId = requestAnimationFrame((ts) => this._tick(ts));
    }

    destroy() {
      if (this._rafId !== null) cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  global.EMOTE_CATALOG = EMOTE_CATALOG;
  global.RmlMascotPlayer = RmlMascotPlayer;
})(window);
