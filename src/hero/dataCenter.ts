import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type BufferGeometry,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { racks } from "./rackData";

const RADIUS = 3.1;
const PACKETS_PER_RACK = 3;

interface RackParts {
  slug: string;
  group: Group;
  body: Group;
  leds: Mesh<BufferGeometry, MeshStandardMaterial>[];
  curve: CatmullRomCurve3;
  packets: Mesh<BufferGeometry, MeshStandardMaterial>[];
  slide: number;
}

function token(name: string): Color {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim());
}

function createLabel(slug: string, text: string, onHover: (slug: string | undefined) => void): HTMLAnchorElement {
  const link = document.createElement("a");
  link.className = "graph-label";
  link.href = `/work/${slug}/`;
  link.textContent = text;
  link.dataset.rack = slug;
  link.setAttribute("aria-label", `Open the ${text} case study`);
  link.addEventListener("pointerdown", (event) => event.stopPropagation());
  link.addEventListener("pointerenter", () => onHover(slug));
  link.addEventListener("pointerleave", () => onHover(undefined));
  link.addEventListener("focus", () => onHover(slug));
  link.addEventListener("blur", () => onHover(undefined));
  return link;
}

export function startDataCenter(container: HTMLElement): () => void {
  const colours = {
    ink: token("ink"),
    graphite: token("graphite"),
    cobalt: token("cobalt"),
    moss: token("moss"),
    amber: token("amber-bright"),
    paper: token("paper-deep"),
    surface: token("surface"),
  };
  const disposables: Array<BufferGeometry | Material> = [];
  const keep = <T extends BufferGeometry | Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const compact = container.clientWidth < 520;
  container.classList.toggle("is-compact", compact);
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 6.2, 12.8);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.domElement.className = "graph-labels";
  labels.domElement.setAttribute("role", "group");
  labels.domElement.setAttribute("aria-label", "Project racks");
  container.appendChild(labels.domElement);

  scene.add(new HemisphereLight(0xffffff, colours.paper, 1.5));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(3, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun);

  const world = new Group();
  scene.add(world);

  let active: string | undefined;
  const touchScreen = window.matchMedia("(pointer: coarse)").matches;
  let paused = touchScreen;
  const setActive = (slug: string | undefined) => {
    active = slug;
    if (slug) container.dataset.activeRack = slug;
    else delete container.dataset.activeRack;
    container.style.cursor = slug ? "pointer" : "";
  };

  const floorMaterial = keep(new MeshStandardMaterial({ color: colours.surface, roughness: 0.9 }));
  const floor = new Mesh(keep(new CylinderGeometry(4.1, 4.1, 0.2, 64)), floorMaterial);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  world.add(floor);

  const rackMaterial = keep(new MeshStandardMaterial({ color: colours.ink, roughness: 0.5, metalness: 0.2 }));
  const unitMaterial = keep(new MeshStandardMaterial({ color: colours.graphite, roughness: 0.6 }));
  const cableMaterial = keep(new MeshStandardMaterial({ color: colours.graphite, roughness: 0.7 }));
  const rackGeometry = keep(new RoundedBoxGeometry(1.0, 2.2, 0.9, 3, 0.06));
  const unitGeometry = keep(new RoundedBoxGeometry(0.82, 0.22, 0.04, 2, 0.02));
  const ledGeometry = keep(new SphereGeometry(0.035, 10, 8));
  const packetGeometry = keep(new SphereGeometry(0.07, 14, 10));

  const core = new Mesh(keep(new RoundedBoxGeometry(1.0, 0.7, 1.0, 3, 0.1)), keep(new MeshStandardMaterial({ color: colours.cobalt, roughness: 0.35, metalness: 0.2 })));
  core.position.set(0, 0.35, 0.6);
  core.castShadow = true;
  world.add(core);
  const coreTop = new Vector3(0, 0.55, 0.6);

  const parts: RackParts[] = racks.map((rack, rackIndex) => {
    const angle = (rack.angle * Math.PI) / 180;
    const group = new Group();
    group.position.set(Math.sin(angle) * RADIUS, 0, -Math.cos(angle) * RADIUS + 0.6);
    group.rotation.y = -angle;
    world.add(group);

    const body = new Group();
    group.add(body);
    const cabinet = new Mesh(rackGeometry, rackMaterial);
    cabinet.position.y = 1.1;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    cabinet.userData.slug = rack.slug;
    body.add(cabinet);

    const leds: RackParts["leds"] = [];
    for (let unit = 0; unit < 6; unit += 1) {
      const panel = new Mesh(unitGeometry, unitMaterial);
      panel.position.set(0, 0.35 + unit * 0.32, 0.46);
      panel.userData.slug = rack.slug;
      body.add(panel);
      for (let light = 0; light < 3; light += 1) {
        const colour = [colours.moss, colours.cobalt, colours.amber].at((unit + light + rackIndex) % 3) ?? colours.moss;
        const material = keep(new MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 1 }));
        const led = new Mesh(ledGeometry, material);
        led.position.set(0.22 + light * 0.1, 0.35 + unit * 0.32, 0.49);
        body.add(led);
        leds.push(led);
      }
    }

    const label = new CSS2DObject(createLabel(rack.slug, rack.label, (slug) => setActive(slug)));
    const labelHeights = compact ? [2.4, 4.3] : [2.5, 3.2];
    label.position.set(0, labelHeights.at(rackIndex % 2) ?? 2.5, 0);
    body.add(label);

    const end = group.position.clone().add(new Vector3(0, 0.08, 0));
    const middle = coreTop.clone().lerp(end, 0.5).add(new Vector3(0, 0.6, 0));
    const curve = new CatmullRomCurve3([coreTop.clone(), middle, end]);
    const cable = new Mesh(keep(new TubeGeometry(curve, 40, 0.025, 8)), cableMaterial);
    world.add(cable);

    const packets = Array.from({ length: PACKETS_PER_RACK }, () => {
      const material = keep(new MeshStandardMaterial({ color: colours.cobalt, emissive: colours.cobalt, emissiveIntensity: 1.6 }));
      const packet = new Mesh(packetGeometry, material);
      world.add(packet);
      return packet;
    });

    return { slug: rack.slug, group, body, leds, curve, packets, slide: 0 };
  });

  const controls = new OrbitControls(camera, labels.domElement);
  labels.domElement.style.touchAction = "pan-y";
  labels.domElement.style.overflow = "visible";
  controls.target.set(0, 1.1, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minAzimuthAngle = -Math.PI / 4;
  controls.maxAzimuthAngle = Math.PI / 4;
  controls.minPolarAngle = Math.PI / 4;
  controls.maxPolarAngle = Math.PI / 2.3;


  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pickables: Object3D[] = parts.flatMap((part) => part.body.children.filter((child) => child.userData.slug));
  const pick = (event: PointerEvent): string | undefined => {
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(pickables, false).at(0)?.object.userData.slug;
  };

  const onMove = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest("a.graph-label")) return;
    setActive(pick(event));
  };
  let downAt = { x: 0, y: 0 };
  const onDown = (event: PointerEvent) => {
    downAt = { x: event.clientX, y: event.clientY };
  };
  const onUp = (event: PointerEvent) => {
    const moved = Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y);
    const slug = pick(event);
    if (moved < 6 && slug) window.location.href = `/work/${slug}/`;
  };
  const onEnter = () => {
    paused = true;
  };
  const onLeave = () => {
    paused = touchScreen || container.contains(document.activeElement);
    setActive(undefined);
  };

  labels.domElement.addEventListener("pointermove", onMove);
  labels.domElement.addEventListener("pointerdown", onDown);
  labels.domElement.addEventListener("pointerup", onUp);
  container.addEventListener("pointerenter", onEnter);
  container.addEventListener("pointerleave", onLeave);
  container.addEventListener("focusin", onEnter);
  container.addEventListener("focusout", onLeave);

  const resize = () => {
    const { clientWidth, clientHeight } = container;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    labels.setSize(clientWidth, clientHeight);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
  });
  visibility.observe(container);

  let time = 0;
  let sway = 0;
  let last = performance.now();
  const position = new Vector3();

  renderer.setAnimationLoop((now) => {
    if (!visible) {
      last = now;
      return;
    }
    const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += delta;
    if (!paused) sway += delta;
    world.rotation.y = Math.sin(sway * 0.3) * 0.22;

    parts.forEach((part, rackIndex) => {
      const isActive = part.slug === active;
      part.slide += ((isActive ? 0.8 : 0) - part.slide) * Math.min(1, delta * 10);
      part.body.position.z = part.slide;
      part.leds.forEach((led, ledIndex) => {
        const speed = isActive ? 9 : 2.5;
        led.material.emissiveIntensity = 0.4 + 0.9 * Math.max(0, Math.sin(time * speed + ledIndex * 1.7 + rackIndex));
      });
      part.packets.forEach((packet, packetIndex) => {
        const speed = isActive ? 0.9 : 0.28;
        const progress = (((time * speed + packetIndex / PACKETS_PER_RACK + rackIndex * 0.13) % 1) + 1) % 1;
        part.curve.getPointAt(progress, position);
        packet.position.copy(position);
        packet.material.color.copy(isActive ? colours.amber : colours.cobalt);
        packet.material.emissive.copy(isActive ? colours.amber : colours.cobalt);
      });
    });

    controls.update();
    renderer.render(scene, camera);
    labels.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    visibility.disconnect();
    labels.domElement.removeEventListener("pointermove", onMove);
    labels.domElement.removeEventListener("pointerdown", onDown);
    labels.domElement.removeEventListener("pointerup", onUp);
    container.removeEventListener("pointerenter", onEnter);
    container.removeEventListener("pointerleave", onLeave);
    container.removeEventListener("focusin", onEnter);
    container.removeEventListener("focusout", onLeave);
    controls.dispose();
    disposables.forEach((item) => item.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    labels.domElement.remove();
    container.classList.remove("is-compact");
    setActive(undefined);
  };
}
