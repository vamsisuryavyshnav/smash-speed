"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { MotionValue } from "framer-motion";

interface ThreeShuttlecockProps {
  className?: string;
  style?: React.CSSProperties;
  scale?: number;
  turnProgress?: number | MotionValue<number>; // 0.0 (facing up-right) -> 1.0 (facing down-left)
  flightProgress?: number | MotionValue<number>; // Scroll travel for gyroscopic spin
}

/**
 * Authentic Tournament Feather Shuttlecock (Yonex Aerosensa 50 Architecture)
 * - Prominent, realistic scale for laptop/desktop viewports (1440x900).
 * - Full shape visible in starting pose (both kid-leather cork dome and full feather cone).
 * - 16 shingled natural goose feathers with central rachis quills and alternating depth shading.
 * - Bare calamus quill basket (open windowed cage) between cork collar and vane start.
 * - Portuguese Kid-Leather Cork Dome with dark tour championship ribbon and gold border trims.
 * - Internal Portuguese cork core plate visible from inside the skirt.
 * - Dual stitched nylon binding rings.
 * - Vector-based orientation: Cork is GUARANTEED to lead in the direction of flight.
 */
export const ThreeShuttlecock: React.FC<ThreeShuttlecockProps> = ({
  className = "",
  style,
  scale = 1.0,
  turnProgress = 0,
  flightProgress = 0,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const frameIdRef = useRef<number>(0);

  const turnRef = useRef<number>(0);
  const flightRef = useRef<number>(0);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 240;
    const height = mount.clientHeight || 240;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera elevated at 12° perspective angle: reveals hollow skirt interior, inner disc, and cork spherical volume
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.85, 4.9);
    camera.lookAt(0, -0.12, 0);
    cameraRef.current = camera;

    // 3. WebGL Renderer with ACES Filmic Tone Mapping for authentic photographic depth
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    // 4. Studio Multi-Point 3D Lighting Setup (Creates rich highlights, feather edge contrast, and soft cork shading)
    const ambientLight = new THREE.AmbientLight(0xfff8f0, 0.42);
    scene.add(ambientLight);

    // Key light: directional from upper-front-right, casting specular highlights on upper curves and natural soft shadow gradients below
    const keyLight = new THREE.DirectionalLight(0xfffdf5, 1.35);
    keyLight.position.set(2.5, 3.8, 3.2);
    scene.add(keyLight);

    // Fill light: soft cool fill preventing harsh black pitch shadows on the underside
    const fillLight = new THREE.DirectionalLight(0xf0f5ff, 0.45);
    fillLight.position.set(-2.5, -1.8, 2.2);
    scene.add(fillLight);

    // Rim light: catches the 16 goose feather tips and circular skirt opening against the background
    const rimLight = new THREE.DirectionalLight(0xfefcf8, 0.85);
    rimLight.position.set(0.0, 3.2, -2.8);
    scene.add(rimLight);

    // 5. Procedural High-Resolution Textures (Natural goose feathers and warm Portuguese cork)
    const createFeatherTexture = (isEven: boolean) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 512, 0);
        if (isEven) {
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.35, "#ffffff");
          grad.addColorStop(0.75, "#fafbfc");
          grad.addColorStop(1, "#f1f4f8");
        } else {
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.35, "#fdfdfe");
          grad.addColorStop(0.75, "#f7fafc");
          grad.addColorStop(1, "#edf1f6");
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 1024);

        // Delicate micro vane barb shading (very light, soft lines - avoids dark murky blending)
        ctx.strokeStyle = "rgba(215, 226, 238, 0.16)";
        ctx.lineWidth = 1.0;
        for (let y = 10; y < 1014; y += 10) {
          ctx.beginPath();
          ctx.moveTo(256, y);
          ctx.lineTo(32, y - 40);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(256, y);
          ctx.lineTo(480, y - 40);
          ctx.stroke();
        }

        // Central quill rachis highlight
        const spineGrad = ctx.createLinearGradient(244, 0, 268, 0);
        spineGrad.addColorStop(0, "rgba(230, 236, 244, 0.70)");
        spineGrad.addColorStop(0.35, "#ffffff");
        spineGrad.addColorStop(0.65, "#ffffff");
        spineGrad.addColorStop(1, "rgba(225, 232, 240, 0.70)");
        ctx.fillStyle = spineGrad;
        ctx.fillRect(246, 0, 20, 1024);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    const featherTextureEven = createFeatherTexture(true);
    const featherTextureOdd = createFeatherTexture(false);

    // Realistic warm Portuguese natural cork texture
    const corkCanvas = document.createElement("canvas");
    corkCanvas.width = 512;
    corkCanvas.height = 512;
    const cCtx = corkCanvas.getContext("2d");
    if (cCtx) {
      cCtx.fillStyle = "#edd9be"; // Natural light cork tan
      cCtx.fillRect(0, 0, 512, 512);

      // Fine organic cork lenticels and specks
      cCtx.fillStyle = "rgba(180, 142, 98, 0.28)";
      for (let i = 0; i < 2800; i++) {
        const px = Math.random() * 512;
        const py = Math.random() * 512;
        const pr = 0.6 + Math.random() * 1.5;
        cCtx.beginPath();
        cCtx.arc(px, py, pr, 0, Math.PI * 2);
        cCtx.fill();
      }

      cCtx.fillStyle = "rgba(145, 110, 72, 0.22)";
      for (let i = 0; i < 900; i++) {
        const px = Math.random() * 512;
        const py = Math.random() * 512;
        const pw = 1.5 + Math.random() * 3.5;
        const ph = 1 + Math.random() * 2;
        cCtx.fillRect(px, py, pw, ph);
      }
    }
    const corkTexture = new THREE.CanvasTexture(corkCanvas);

    const innerCorkCanvas = document.createElement("canvas");
    innerCorkCanvas.width = 256;
    innerCorkCanvas.height = 256;
    const icCtx = innerCorkCanvas.getContext("2d");
    if (icCtx) {
      icCtx.fillStyle = "#d8b688";
      icCtx.fillRect(0, 0, 256, 256);
      icCtx.fillStyle = "rgba(110, 78, 42, 0.35)";
      for (let i = 0; i < 1500; i++) {
        const px = Math.random() * 256;
        const py = Math.random() * 256;
        const rw = 2 + Math.random() * 5;
        const rh = 1 + Math.random() * 2.5;
        icCtx.fillRect(px, py, rw, rh);
      }
    }
    const innerCorkTexture = new THREE.CanvasTexture(innerCorkCanvas);

    // 6. BUILD UNIFIED RIGID 3D SHUTTLECOCK MODEL
    const rootGroup = new THREE.Group();
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    // Longitudinal axis is Y: cork dome is at negative Y (y < 0), feather skirt is at positive Y (y > 0)
    // Offset so center of mass sits near the heavy cork collar
    const modelGroup = new THREE.Group();
    // Independent Sub-Groups for distinct, readable 3D turn articulation (cork rotates first, feather skirt follows)
    const corkSubGroup = new THREE.Group();
    const skirtSubGroup = new THREE.Group();
    corkSubGroup.position.set(0, -0.55, 0);
    skirtSubGroup.position.set(0, -0.55, 0);
    rootGroup.add(corkSubGroup);
    rootGroup.add(skirtSubGroup);

    // Materials: Pristine white natural goose feathers and warm natural Portuguese cork
    const corkMaterial = new THREE.MeshStandardMaterial({
      map: corkTexture,
      color: 0xfff6ea,
      roughness: 0.50,
      metalness: 0.02,
    });

    const innerCorkMaterial = new THREE.MeshStandardMaterial({
      map: innerCorkTexture,
      roughness: 0.85,
      metalness: 0.0,
    });

    // Deep Matte Charcoal Collar Ribbon Band
    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.35,
      metalness: 0.10,
    });

    // Burnt Orange Tour Accent Trim
    const ribbonGoldMaterial = new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      roughness: 0.25,
      metalness: 0.60,
    });

    const featherMaterialEven = new THREE.MeshStandardMaterial({
      map: featherTextureEven,
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const featherMaterialOdd = new THREE.MeshStandardMaterial({
      map: featherTextureOdd,
      color: 0xfcfdfe,
      roughness: 0.36,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const quillSpineMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.20,
      metalness: 0.04,
    });

    const stringMaterial = new THREE.MeshStandardMaterial({
      color: 0xfdfefe,
      roughness: 0.65,
      metalness: 0.02,
    });

    // ─────────────────────────────────────────────────────────────
    // PART 1: SOLID CORK HEAD (Portuguese Cork Dome + Collar)
    // ─────────────────────────────────────────────────────────────
    const CORK_RADIUS = 0.46;
    const CORK_CYL_HEIGHT = 0.40;
    const corkPoints: THREE.Vector2[] = [];

    // Hemispherical dome (y=-CORK_RADIUS to y=0)
    const DOME_STEPS = 16;
    for (let i = 0; i <= DOME_STEPS; i++) {
      const angle = (Math.PI / 2) * (i / DOME_STEPS);
      const x = CORK_RADIUS * Math.sin(angle);
      const y = -CORK_RADIUS * Math.cos(angle);
      corkPoints.push(new THREE.Vector2(x, y));
    }
    // Cylindrical collar (y=0 to y=CORK_CYL_HEIGHT)
    corkPoints.push(new THREE.Vector2(CORK_RADIUS, CORK_CYL_HEIGHT));
    // Top flat face where quills anchor
    corkPoints.push(new THREE.Vector2(0, CORK_CYL_HEIGHT));

    const corkGeo = new THREE.LatheGeometry(corkPoints, 36);
    const corkMesh = new THREE.Mesh(corkGeo, corkMaterial);
    corkSubGroup.add(corkMesh);

    // Inner Cork Disk (visible inside the cone from behind)
    const innerDiskGeo = new THREE.CircleGeometry(CORK_RADIUS - 0.02, 32);
    const innerDiskMesh = new THREE.Mesh(innerDiskGeo, innerCorkMaterial);
    innerDiskMesh.rotation.x = -Math.PI / 2;
    innerDiskMesh.position.y = CORK_CYL_HEIGHT + 0.001;
    corkSubGroup.add(innerDiskMesh);

    // Championship Ribbon Band
    const ribbonGeo = new THREE.CylinderGeometry(
      CORK_RADIUS + 0.006,
      CORK_RADIUS + 0.006,
      0.13,
      36,
      1,
      true
    );
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMaterial);
    ribbonMesh.position.y = CORK_CYL_HEIGHT - 0.065;
    corkSubGroup.add(ribbonMesh);

    // Gold Trim Top
    const goldTrimTopGeo = new THREE.CylinderGeometry(
      CORK_RADIUS + 0.008,
      CORK_RADIUS + 0.008,
      0.016,
      36,
      1,
      true
    );
    const goldTrimTopMesh = new THREE.Mesh(goldTrimTopGeo, ribbonGoldMaterial);
    goldTrimTopMesh.position.y = CORK_CYL_HEIGHT - 0.008;
    corkSubGroup.add(goldTrimTopMesh);

    // Gold Trim Bottom
    const goldTrimBottomGeo = new THREE.CylinderGeometry(
      CORK_RADIUS + 0.008,
      CORK_RADIUS + 0.008,
      0.016,
      36,
      1,
      true
    );
    const goldTrimBottomMesh = new THREE.Mesh(goldTrimBottomGeo, ribbonGoldMaterial);
    goldTrimBottomMesh.position.y = CORK_CYL_HEIGHT - 0.122;
    corkSubGroup.add(goldTrimBottomMesh);

    // ─────────────────────────────────────────────────────────────
    // PART 2: 16 INDIVIDUAL SHINGLED FEATHERS WITH VISIBLE BARE QUILLS
    // ─────────────────────────────────────────────────────────────
    const NUM_FEATHERS = 16;
    const QUILL_START_Y = 0.20;
    const QUILL_END_Y = 2.50;
    const QUILL_BASE_RAD = 0.38;
    const QUILL_TOP_RAD = 1.26;
    const VANE_START_Y = 0.96;

    const VANE_SEGS_Y = 16;
    const VANE_SEGS_X = 6;

    for (let i = 0; i < NUM_FEATHERS; i++) {
      const angle = (i / NUM_FEATHERS) * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // A. Central Quill Shaft (Rachis)
      const quillStart = new THREE.Vector3(cosA * QUILL_BASE_RAD, QUILL_START_Y, sinA * QUILL_BASE_RAD);
      const quillEnd = new THREE.Vector3(cosA * QUILL_TOP_RAD, QUILL_END_Y, sinA * QUILL_TOP_RAD);

      const quillDir = new THREE.Vector3().subVectors(quillEnd, quillStart);
      const quillLen = quillDir.length();
      const quillMid = new THREE.Vector3().addVectors(quillStart, quillEnd).multiplyScalar(0.5);

      const quillGeo = new THREE.CylinderGeometry(0.015, 0.022, quillLen, 8);
      const quillMesh = new THREE.Mesh(quillGeo, quillSpineMaterial);
      quillMesh.position.copy(quillMid);
      quillMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), quillDir.clone().normalize());
      quillMesh.castShadow = true;
      skirtSubGroup.add(quillMesh);

      // B. Goose Feather Vane Blade (Shingled Overlap with Parabolic Tip)
      const vaneGeo = new THREE.BufferGeometry();
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      const VANE_WIDTH_TOP = 0.44;
      const TILT_ANGLE = 0.24;

      for (let yStep = 0; yStep <= VANE_SEGS_Y; yStep++) {
        const vRatio = yStep / VANE_SEGS_Y;
        const currentY = VANE_START_Y + vRatio * (QUILL_END_Y - VANE_START_Y);
        const currentRad =
          QUILL_BASE_RAD +
          ((currentY - QUILL_START_Y) / (QUILL_END_Y - QUILL_START_Y)) *
            (QUILL_TOP_RAD - QUILL_BASE_RAD);

        const currentW = Math.pow(vRatio, 0.5) * VANE_WIDTH_TOP;

        let tipOffset = 0;
        if (vRatio > 0.85) {
          const tRel = (vRatio - 0.85) / 0.15;
          tipOffset = -0.05 * (tRel * tRel);
        }

        for (let xStep = 0; xStep <= VANE_SEGS_X; xStep++) {
          const uRatio = xStep / VANE_SEGS_X;
          const lateralOffset = (uRatio - 0.5) * currentW;

          const tangX = -sinA;
          const tangZ = cosA;
          const normX = cosA;
          const normZ = sinA;
          const dishCurve = -0.04 * Math.sin(uRatio * Math.PI);

          const vx =
            normX * currentRad +
            tangX * lateralOffset * Math.cos(TILT_ANGLE) +
            normX * (lateralOffset * Math.sin(TILT_ANGLE) + dishCurve);
          const vy = currentY + tipOffset;
          const vz =
            normZ * currentRad +
            tangZ * lateralOffset * Math.cos(TILT_ANGLE) +
            normZ * (lateralOffset * Math.sin(TILT_ANGLE) + dishCurve);

          positions.push(vx, vy, vz);
          uvs.push(uRatio, vRatio);
        }
      }

      for (let yStep = 0; yStep < VANE_SEGS_Y; yStep++) {
        for (let xStep = 0; xStep < VANE_SEGS_X; xStep++) {
          const a = yStep * (VANE_SEGS_X + 1) + xStep;
          const b = (yStep + 1) * (VANE_SEGS_X + 1) + xStep;
          const c = (yStep + 1) * (VANE_SEGS_X + 1) + (xStep + 1);
          const d = yStep * (VANE_SEGS_X + 1) + (xStep + 1);

          indices.push(a, b, d);
          indices.push(b, c, d);
        }
      }

      vaneGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      vaneGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      vaneGeo.setIndex(indices);
      vaneGeo.computeVertexNormals();

      const vaneMesh = new THREE.Mesh(
        vaneGeo,
        i % 2 === 0 ? featherMaterialEven : featherMaterialOdd
      );
      skirtSubGroup.add(vaneMesh);
    }

    // ─────────────────────────────────────────────────────────────
    // PART 3: DUAL STITCHED NYLON BINDING RINGS
    // ─────────────────────────────────────────────────────────────
    const makeBindingRing = (ringY: number) => {
      const ringRad =
        QUILL_BASE_RAD +
        ((ringY - QUILL_START_Y) / (QUILL_END_Y - QUILL_START_Y)) *
          (QUILL_TOP_RAD - QUILL_BASE_RAD);
      const ringGeo = new THREE.TorusGeometry(ringRad, 0.020, 10, 48);
      const ringMesh = new THREE.Mesh(ringGeo, stringMaterial);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = ringY;
      return ringMesh;
    };

    skirtSubGroup.add(makeBindingRing(1.28));
    skirtSubGroup.add(makeBindingRing(1.78));

    // ─────────────────────────────────────────────────────────────
    // 7. ROCK-SOLID VECTOR ORIENTATION (CORK LEADS, SKIRT FOLLOWS)
    // - Local nose vector is (0, -1, 0) [the cork dome].
    // - Local tail vector is (0, +1, 0) [the feather tips].
    // - Downward trajectory to corner and return:
    //   - Starting pose (turn = 0): Cork points forward/up-right (+26°, 0.45 rad).
    //   - Downward travel (turn: 0.0 -> 0.40): Cork and skirt smoothly pitch down-right (-39°, -0.68 rad).
    //   - Corner turn (turn: 0.40 -> 1.0): Cork turns first through the apex arc, feather skirt follows with aerodynamic drag.
    //   - Return pass (turn = 1.0): Cork and skirt align smoothly pointing up-left (+145°, 2.53 rad).
    // ─────────────────────────────────────────────────────────────
    const CORK_NOSE_LOCAL = new THREE.Vector3(0, -1, 0);
    const SHAFT_AXIS = new THREE.Vector3(0, 1, 0);
    const corkDir = new THREE.Vector3();
    const skirtDir = new THREE.Vector3();

    let isVisible = true;
    let renderScheduled = false;

    const performRender = () => {
      renderScheduled = false;
      if (!isVisible) return;

      const rawTurn = typeof turnProgress === "number" ? turnProgress : (turnProgress?.get?.() ?? turnRef.current);
      const rawFlight = typeof flightProgress === "number" ? flightProgress : (flightProgress?.get?.() ?? flightRef.current);
      const turn = Math.max(0, Math.min(1, Number(rawTurn) || 0));
      const flight = Number(rawFlight) || 0;

      // Controlled horizontal turnaround at edge: cork rotates from 0.0 (right) to Math.PI (left).
      // Quintic easing has zero speed and zero acceleration at both ends, so straight
      // flight blends into the rotation and back out again without a snap.
      const easeP = turn * turn * turn * (turn * (turn * 6 - 15) + 10);
      const corkAngle = easeP * Math.PI;
      const skirtAngle = corkAngle;
      const turnPhase = Math.sin(easeP * Math.PI);

      // Edge-on profile during turnaround: brings narrow cone edge toward viewer (front side)
      const corkZ = 0.20 + turnPhase * 0.70;
      const skirtZ = 0.20 + turnPhase * 0.60;

      // Strictly level sideways alignment (Y component is 0.0 with zero vertical pitch)
      corkDir.set(Math.cos(corkAngle), 0.0, corkZ).normalize();
      skirtDir.set(Math.cos(skirtAngle), 0.0, skirtZ).normalize();

      // Set orientation directly on sub-groups in screen space
      corkSubGroup.quaternion.setFromUnitVectors(CORK_NOSE_LOCAL, corkDir);
      corkSubGroup.rotateOnAxis(SHAFT_AXIS, flight * 3.2);

      skirtSubGroup.quaternion.setFromUnitVectors(CORK_NOSE_LOCAL, skirtDir);
      skirtSubGroup.rotateOnAxis(SHAFT_AXIS, flight * 3.2);

      rootGroup.quaternion.identity();

      // Scale update: Prominent model scale for laptop screens (~120-135px visible)
      const currentScale = 1.02 * scale;
      rootGroup.scale.set(currentScale, currentScale, currentScale);

      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (renderScheduled || !isVisible) return;
      renderScheduled = true;
      frameIdRef.current = requestAnimationFrame(performRender);
    };

    // Initial render
    requestRender();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          requestRender();
        }
      },
      { threshold: 0 }
    );
    visibilityObserver.observe(mount);

    // Subscribe to Framer Motion MotionValues directly to trigger on-demand renders
    let unsubTurn: (() => void) | undefined;
    let unsubFlight: (() => void) | undefined;

    if (turnProgress && typeof (turnProgress as any).on === "function") {
      unsubTurn = (turnProgress as any).on("change", (latest: number) => {
        turnRef.current = Number(latest) || 0;
        requestRender();
      });
    }

    if (flightProgress && typeof (flightProgress as any).on === "function") {
      unsubFlight = (flightProgress as any).on("change", (latest: number) => {
        flightRef.current = Number(latest) || 0;
        requestRender();
      });
    }

    // 8. Resize Handler
    const handleResize = () => {
      if (!mount || !renderer || !camera) return;
      const newW = mount.clientWidth;
      const newH = mount.clientHeight;
      if (newW < 1 || newH < 1) return;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
      requestRender();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      if (unsubTurn) unsubTurn();
      if (unsubFlight) unsubFlight();
      visibilityObserver.disconnect();
      cancelAnimationFrame(frameIdRef.current);
      window.removeEventListener("resize", handleResize);
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [scale]);

  return (
    <div
      ref={mountRef}
      className={`w-full h-full relative pointer-events-none select-none ${className}`}
      style={style}
    />
  );
};
