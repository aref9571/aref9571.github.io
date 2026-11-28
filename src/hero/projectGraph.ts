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

const colours = {
  project: new Color("#2b55d9"),
  tech: new Color("#18202b"),
  edge: new Color("#4f5966"),
};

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
  container.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.domElement.className = "graph-labels";
  container.appendChild(labels.domElement);

  const graph = new Group();
  scene.add(graph);

  const positions = new Map(graphNodes.map((node) => [node.id, node.position]));
  const projectGeometry = new SphereGeometry(0.17, 24, 16);
  const techGeometry = new SphereGeometry(0.1, 16, 12);

  for (const node of graphNodes) {
    const isProject = node.kind === "project";
    const mesh = new Mesh(
      isProject ? projectGeometry : techGeometry,
      new MeshBasicMaterial({ color: isProject ? colours.project : colours.tech }),
    );
    mesh.position.set(...node.position);
    const label = new CSS2DObject(createLabel(node.id, node.label, isProject));
    label.position.set(0, isProject ? -0.38 : -0.3, 0);
    mesh.add(label);
    graph.add(mesh);
  }

  const edgePoints = graphEdges.flatMap(([from, to]) => [...(positions.get(from) ?? []), ...(positions.get(to) ?? [])]);
  const edgeGeometry = new BufferGeometry();
  edgeGeometry.setAttribute("position", new Float32BufferAttribute(edgePoints, 3));
  graph.add(new LineSegments(edgeGeometry, new LineBasicMaterial({ color: colours.edge, transparent: true, opacity: 0.55 })));

  const controls = new OrbitControls(camera, labels.domElement);
  labels.domElement.style.touchAction = "pan-y";
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;
  controls.minPolarAngle = Math.PI / 3;
  controls.maxPolarAngle = (2 * Math.PI) / 3;

  let dragging = false;
  let settleFrames = 0;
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
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
  });
  visibility.observe(container);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    if (controls.autoRotate || dragging || settleFrames > 0) {
      settleFrames = Math.max(0, settleFrames - 1);
      controls.update();
    }
    renderer.render(scene, camera);
    labels.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    visibility.disconnect();
    container.removeEventListener("pointerenter", pause);
    container.removeEventListener("pointerleave", resume);
    container.removeEventListener("focusin", pause);
    container.removeEventListener("focusout", resume);
    controls.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    labels.domElement.remove();
  };
}
