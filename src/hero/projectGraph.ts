import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from "three";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { graphEdges, graphNodes } from "./graphData";

function tokenColour(name: string): Color {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim());
}

function createLabel(id: string, text: string, isProject: boolean): HTMLElement {
  if (!isProject) {
    const span = document.createElement("span");
    span.className = "graph-tech";
    span.textContent = text;
    return span;
  }
  const link = document.createElement("a");
  link.className = "graph-label";
  link.href = `#project-${id}`;
  link.textContent = text;
  link.addEventListener("pointerdown", (event) => event.stopPropagation());
  return link;
}

export function startProjectGraph(container: HTMLElement): () => void {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.4, 7.2);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.domElement.className = "graph-labels";
  labels.domElement.setAttribute("role", "group");
  labels.domElement.setAttribute("aria-label", "Projects in the graph");
  container.appendChild(labels.domElement);

  const graph = new Group();
  scene.add(graph);

  const projectMaterial = new MeshBasicMaterial({ color: tokenColour("cobalt") });
  const techMaterial = new MeshBasicMaterial({ color: tokenColour("ink") });
  const edgeMaterial = new LineBasicMaterial({ color: tokenColour("graphite"), transparent: true, opacity: 0.55 });
  const projectGeometry = new SphereGeometry(0.17, 24, 16);
  const techGeometry = new SphereGeometry(0.1, 16, 12);
  const positions = new Map(graphNodes.map((node) => [node.id, node.position]));

  for (const node of graphNodes) {
    const isProject = node.kind === "project";
    const mesh = new Mesh(isProject ? projectGeometry : techGeometry, isProject ? projectMaterial : techMaterial);
    mesh.position.set(...node.position);
    const label = new CSS2DObject(createLabel(node.id, node.label, isProject));
    label.position.set(0, isProject ? -0.42 : -0.3, 0);
    mesh.add(label);
    graph.add(mesh);
  }

  const edgePoints = graphEdges.flatMap(([from, to]) => [...(positions.get(from) ?? []), ...(positions.get(to) ?? [])]);
  const edgeGeometry = new BufferGeometry();
  edgeGeometry.setAttribute("position", new Float32BufferAttribute(edgePoints, 3));
  graph.add(new LineSegments(edgeGeometry, edgeMaterial));

  const controls = new OrbitControls(camera, labels.domElement);
  labels.domElement.style.touchAction = "pan-y";
  labels.domElement.style.overflow = "visible";
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;
  controls.minPolarAngle = Math.PI / 3;
  controls.maxPolarAngle = (2 * Math.PI) / 3;

  let dragging = false;
  let settleFrames = 0;
  let needsRender = true;
  controls.addEventListener("start", () => {
    dragging = true;
  });
  controls.addEventListener("end", () => {
    dragging = false;
    settleFrames = 60;
  });

  const pause = () => {
    controls.autoRotate = false;
  };
  const resume = () => {
    controls.autoRotate = !container.contains(document.activeElement);
  };
  container.addEventListener("pointerenter", pause);
  container.addEventListener("pointerleave", resume);
  container.addEventListener("focusin", pause);
  container.addEventListener("focusout", resume);

  const resize = () => {
    const { clientWidth, clientHeight } = container;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    labels.setSize(clientWidth, clientHeight);
    needsRender = true;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
  });
  visibility.observe(container);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const moving = controls.autoRotate || dragging || settleFrames > 0;
    if (!moving && !needsRender) return;
    settleFrames = Math.max(0, settleFrames - 1);
    controls.update();
    renderer.render(scene, camera);
    labels.render(scene, camera);
    needsRender = false;
  });

  return () => {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    visibility.disconnect();
    container.removeEventListener("pointerenter", pause);
    container.removeEventListener("pointerleave", resume);
    container.removeEventListener("focusin", pause);
    container.removeEventListener("focusout", resume);
    controls.dispose();
    [projectGeometry, techGeometry, edgeGeometry].forEach((geometry) => geometry.dispose());
    [projectMaterial, techMaterial, edgeMaterial].forEach((material) => material.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    labels.domElement.remove();
  };
}
