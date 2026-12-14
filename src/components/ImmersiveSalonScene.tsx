import { useEffect, useRef, type MutableRefObject, type RefObject } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Images } from "lucide-react";
import * as THREE from "three";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Rig = { yaw: number; visible: boolean };

function makeMarbleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#11100f";
  ctx.fillRect(0, 0, 512, 512);
  let seed = 93;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let vein = 0; vein < 15; vein++) {
    ctx.beginPath();
    let x = random() * 512;
    ctx.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 42) {
      x += (random() - 0.5) * 55;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = vein % 4 === 0 ? "rgba(197,151,87,.3)" : "rgba(224,216,198,.13)";
    ctx.lineWidth = vein % 4 === 0 ? 1.4 : 0.8;
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function makeSignTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#d2ad78"; g.font = "italic 220px Georgia"; g.fillText("SV", 512, 185);
  g.strokeStyle = "rgba(210,173,120,.62)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(300, 322); g.lineTo(724, 322); g.stroke();
  g.font = "500 47px sans-serif"; g.letterSpacing = "17px"; g.fillText("STUDIO VLNKA", 512, 382);
  g.font = "24px sans-serif"; g.letterSpacing = "12px"; g.fillText("K A D E Ř N I C T V Í", 512, 435);
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

function addRoom(scene: THREE.Scene) {
  const gold = new THREE.MeshStandardMaterial({ color: 0xb48b52, metalness: 0.72, roughness: 0.27, emissive: 0x3b1b06, emissiveIntensity: .34 });
  const black = new THREE.MeshStandardMaterial({ color: 0x11100f, metalness: 0.26, roughness: 0.37 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x171312, metalness: 0.04, roughness: 0.72 });
  const marbleMap = makeMarbleTexture();
  const marble = new THREE.MeshStandardMaterial({ map: marbleMap, color: 0x8c8173, metalness: 0.12, roughness: 0.42 });
  const mirror = new THREE.MeshPhysicalMaterial({ color: 0x554b40, metalness: 0.9, roughness: 0.12, clearcoat: 1 });
  const floorMaterial = new THREE.MeshStandardMaterial({ map: marbleMap, color: 0x47413a, metalness: 0.25, roughness: 0.24 });
  const addBox = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const room = new THREE.Group(); scene.add(room);
  // A single, closed interior shell: floor, ceiling, and four connected walls.
  addBox(12, .22, 14, floorMaterial, 0, -.12, 0, room);
  addBox(12, .18, 14, black, 0, 5.25, 0, room);
  addBox(.2, 5.3, 14, black, -6, 2.55, 0, room);
  addBox(.2, 5.3, 14, black, 6, 2.55, 0, room);
  addBox(12, 5.3, .22, black, 0, 2.55, -7, room);
  addBox(12, 5.3, .22, black, 0, 2.55, 7, room);

  // Marble wainscoting and fine brass seams carry the reference palette through the room.
  for (const z of [-6.87, 6.87]) {
    for (const x of [-4.25, -1.42, 1.42, 4.25]) addBox(2.72, 2.18, .045, marble, x, 1.25, z, room);
    addBox(11.9, .045, .05, gold, 0, 2.38, z, room);
  }
  const signTexture = makeSignTexture();
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: signTexture, transparent: true, toneMapped: false }));
  sign.position.set(0, 3.78, -6.84); room.add(sign);
  // Glazed entrance and brass frame on the opposite wall, revealed by the 180° turn.
  const entryGlass = new THREE.Mesh(new THREE.BoxGeometry(2.75, 4.1, .06), new THREE.MeshPhysicalMaterial({ color: 0x171719, metalness: .48, roughness: .18, transmission: .1, transparent: true, opacity: .8 }));
  entryGlass.position.set(0, 2.18, 6.83); room.add(entryGlass);
  for (const x of [-1.42, 1.42]) addBox(.065, 4.35, .08, gold, x, 2.16, 6.77, room);
  addBox(2.9, .07, .08, gold, 0, 4.35, 6.77, room);
  const entryArch = new THREE.Mesh(new THREE.TorusGeometry(1.37, .045, 8, 48, Math.PI), gold);
  entryArch.position.set(0, 4.3, 6.77); entryArch.rotation.z = Math.PI; room.add(entryArch);
  for (const x of [-5.87, 5.87]) {
    for (const z of [-4.8, -1.6, 1.6, 4.8]) addBox(.045, 2.18, 3.08, marble, x, 1.25, z, room);
    addBox(.05, .045, 13.9, gold, x, 2.38, 0, room);
  }

  // Tall arched mirrors and continuous barber counters on both long walls.
  const addStation = (side: -1 | 1, z: number) => {
    const x = side * 5.58;
    const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(.13, 2.55, 1.58), gold);
    mirrorFrame.position.set(x, 3.63, z); room.add(mirrorFrame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.38, 1.42), mirror);
    glass.position.set(x - side * .025, 3.65, z); room.add(glass);
    // Arched crown, crafted from a torus half-circle.
    const arch = new THREE.Mesh(new THREE.TorusGeometry(.71, .055, 8, 48, Math.PI), gold);
    arch.rotation.y = Math.PI / 2; arch.rotation.z = Math.PI; arch.position.set(x - side * .11, 4.88, z); room.add(arch);
    addBox(.5, .15, 2.35, black, side * 5.2, 1.45, z, room);
    addBox(.05, .12, 2.32, gold, side * 5.2, 1.36, z, room);
    // A compact, upholstered barber chair in front of every station.
    const chair = new THREE.Group(); chair.position.set(side * 4.15, 0, z + .7); room.add(chair);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .92, 24), gold); leg.position.y = .57; chair.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.48, .54, .09, 32), gold); foot.position.y = .1; chair.add(foot);
    addBox(.92, .42, .94, leather, 0, 1.17, 0, chair);
    addBox(.95, 1.28, .34, leather, 0, 1.88, -.34, chair);
    addBox(.76, .25, .48, leather, 0, 2.68, -.42, chair);
    for (const armX of [-.57, .57]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.1, .12, .72), gold); arm.position.set(armX, 1.76, .15); chair.add(arm);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(.24, .12, .55), leather); pad.position.set(armX, 1.82, .13); chair.add(pad);
    }
  };
  for (const z of [-4.3, -.2, 3.9]) { addStation(-1, z); addStation(1, z); }

  // Reception desk on the logo wall, deliberately off the camera's starting axis.
  addBox(2.6, 1.28, .85, marble, 0, .68, -5.95, room);
  addBox(2.72, .07, .96, gold, 0, 1.36, -5.95, room);
  addBox(.04, 1.02, .04, gold, 0, .7, -5.48, room);
  // Suspended warm ring pendants, repeated in depth for parallax on the turn.
  for (const z of [-4.4, 0, 4.3]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, .035, 10, 64), gold);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 4.72, z); room.add(ring);
    for (const x of [-.78, .78]) addBox(.018, .8, .018, gold, x, 5, z, room);
  }
  // Floor inlay lines and warm practical lighting.
  const floorInlay = new THREE.MeshStandardMaterial({ color: 0x746047, metalness: .48, roughness: .32, transparent: true, opacity: .43 });
  for (const x of [-5, -2.5, 0, 2.5, 5]) addBox(.012, .009, 13.8, floorInlay, x, .01, 0, room);
  for (const z of [-5.5, -2.75, 0, 2.75, 5.5]) addBox(11.8, .009, .012, floorInlay, 0, .012, z, room);

  const ambient = new THREE.AmbientLight(0xffdfb0, .68); scene.add(ambient);
  const chandelier = new THREE.PointLight(0xffc477, 54, 18, 1.45); chandelier.position.set(0, 4.45, -1); scene.add(chandelier);
  for (const x of [-4.5, 4.5]) {
    const light = new THREE.PointLight(0xffbe70, 38, 10, 1.7); light.position.set(x, 3.9, -4.5); scene.add(light);
  }
  const fill = new THREE.DirectionalLight(0xffead1, .92);
  fill.position.set(-2, 4, 5); fill.castShadow = true;
  fill.shadow.mapSize.set(1024, 1024); fill.shadow.camera.left = -8; fill.shadow.camera.right = 8;
  fill.shadow.camera.top = 7; fill.shadow.camera.bottom = -2; fill.shadow.camera.near = .1; fill.shadow.camera.far = 22;
  fill.shadow.camera.updateProjectionMatrix(); fill.shadow.bias = -.00035; scene.add(fill);
  return { room, marbleMap, signTexture };
}

function SalonRoom({ rig, canvasRef }: { rig: MutableRefObject<Rig>; canvasRef: RefObject<HTMLCanvasElement | null> }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    const contextOptions: WebGLContextAttributes = { antialias: true, alpha: false, powerPreference: "low-power" };
    const context = canvas.getContext("webgl2", contextOptions) ?? canvas.getContext("webgl", contextOptions);
    if (!context) { canvas.dataset.fallback = "true"; canvas.dataset.failure = "WebGL unavailable"; return; }
    try { renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: false, powerPreference: "low-power" }); }
    catch (error) { canvas.dataset.fallback = "true"; canvas.dataset.failure = error instanceof Error ? error.message : String(error); return; }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#090706");
    const camera = new THREE.PerspectiveCamera(52, 1, .1, 80);
    camera.position.set(0, 1.62, 0.45);
    const { room, marbleMap, signTexture } = addRoom(scene);
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.65));
      renderer.setSize(w, h, false);
    };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    let raf = 0;
    const render = () => {
      raf = requestAnimationFrame(render);
      if (!rig.current.visible) return;
      camera.rotation.order = "YXZ";
      camera.rotation.y = rig.current.yaw;
      renderer.render(scene, camera);
    };
    render();
    const visibility = new IntersectionObserver(([entry]) => { rig.current.visible = entry.isIntersecting; });
    visibility.observe(canvas);
    return () => {
      cancelAnimationFrame(raf); observer.disconnect(); visibility.disconnect();
      room.traverse((obj) => {
        if (obj instanceof THREE.Mesh) { obj.geometry.dispose(); const materials = Array.isArray(obj.material) ? obj.material : [obj.material]; materials.forEach((m) => m.dispose()); }
      });
      marbleMap.dispose(); signTexture.dispose(); renderer.dispose();
    };
  }, [canvasRef, rig]);
  return null;
}

export default function ImmersiveSalonScene({ lang }: { lang: "cs" | "en" }) {
  const root = useRef<HTMLElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const rig = useRef<Rig>({ yaw: 0, visible: true });
  const en = lang === "en";

  useGSAP(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>(".immersive-stage");
    const front = section?.querySelector<HTMLElement>(".immersive-copy-front");
    const side = section?.querySelector<HTMLElement>(".immersive-copy-right");
    const progress = section?.querySelector<HTMLElement>(".immersive-progress span");
    const cue = section?.querySelector<HTMLElement>(".immersive-scroll-cue");
    if (!section || !stage || !front || !side || !progress || !cue) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    gsap.fromTo(front.querySelectorAll(".immersive-enter"), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: .1, ease: "power3.out" });
    const rigProxy = { yaw: 0 };
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: section, pin: stage, start: "top top", end: "+=320%", scrub: .6, anticipatePin: 1, invalidateOnRefresh: true },
    });
    timeline.to(rigProxy, { yaw: -Math.PI, ease: "none", onUpdate: () => { rig.current.yaw = rigProxy.yaw; } }, 0)
      .to(front, { autoAlpha: 0, y: -18, ease: "none" }, .13)
      .fromTo(side, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, ease: "none" }, .38)
      .to(cue, { autoAlpha: 0, ease: "none" }, .1)
      .fromTo(progress, { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: "none" }, 0);
    return () => { rig.current.yaw = 0; };
  }, { scope: root });

  return <section className="immersive-scene" id="home" ref={root} aria-label={en ? "A 3D look inside Studio Vlnka" : "Prostorová prohlídka Studia Vlnka"}>
    <div className="immersive-stage">
      <canvas className="immersive-room-canvas" ref={canvas} aria-hidden="true" />
      <SalonRoom rig={rig} canvasRef={canvas} />
      <img className="immersive-fallback-image" src="/images/studio-interior-gold.webp" alt="" aria-hidden="true" fetchPriority="high" decoding="async" />
      <div className="immersive-stage-shade" aria-hidden="true" />
      <div className="immersive-copy immersive-copy-front">
        <p className="eyebrow immersive-enter">{en ? "Premium hair studio · Brno" : "Prémiové kadeřnictví · Brno"}</p>
        <h1 className="display immersive-title immersive-enter">{en ? <>Style that<br /><i>lets you shine.</i></> : <>Styl, který<br /><i>podtrhne Vás.</i></>}</h1>
        <p className="immersive-lead immersive-enter">{en ? "Professional hair and barber services in a considered, modern interior." : "Profesionální kadeřnictví a barber služby v promyšleném moderním interiéru."}</p>
        <div className="immersive-actions immersive-enter">
          <Link className="btn btn-gold" to="/booking">{en ? "Reserve your visit" : "Rezervovat termín"}<ArrowRight size={16} /></Link>
          <Link className="text-link" to="/gallery"><span className="video-play"><Images size={15} /></span>{en ? "View the gallery" : "Prohlédnout galerii"}</Link>
        </div>
        <p className="immersive-photo-note immersive-enter">{en ? "Illustrative 3D interior concept, not a photograph of the premises" : "Prostorový návrh interiéru · nejde o fotografii provozovny"}</p>
      </div>
      <div className="immersive-copy immersive-copy-right">
        <p className="eyebrow">{en ? "A space made for you" : "Místo vytvořené pro vás"}</p>
        <h2 className="display">{en ? <>Take a breath.<br /><i>Take your time.</i></> : <>Zpomalte.<br /><i>Jste tu pro sebe.</i></>}</h2>
        <p>{en ? "Turn through the studio and discover a calmer kind of salon visit." : "Rozhlédněte se po studiu a objevte klidnější podobu návštěvy salonu."}</p>
      </div>
      <div className="immersive-scroll-cue" aria-hidden="true"><span>{en ? "Scroll to turn around" : "Scrollujte a rozhlédněte se"}<i className="scroll-mouse" /></span><i /></div>
      <div className="immersive-progress" aria-hidden="true"><span /></div>
    </div>
    <div className="immersive-static-journey"><img src="/images/studio-interior-gold.webp" alt={en ? "Illustrative view of a warm barber studio" : "Ilustrační pohled do teplého interiéru barber studia"} loading="lazy" /><div><p className="eyebrow">{en ? "A space made for you" : "Místo vytvořené pro vás"}</p><h2 className="display">{en ? <>Take a breath.<br /><i>Take your time.</i></> : <>Zpomalte.<br /><i>Jste tu pro sebe.</i></>}</h2><p>{en ? "Turn through the studio and discover a calmer kind of salon visit." : "Rozhlédněte se po studiu a objevte klidnější podobu návštěvy salonu."}</p></div></div>
  </section>;
}
