import * as THREE from "three";

const RADIUS = 4;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// A point on the orbit; turn 0 is the far side, running clockwise.
const at = (turn, radius = RADIUS) =>
  new THREE.Vector3(Math.sin(turn * 2 * Math.PI) * radius, 0, -Math.cos(turn * 2 * Math.PI) * radius);

function label(text) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 128, height: 64 });
  const ctx = canvas.getContext("2d");
  Object.assign(ctx, { font: "34px sans-serif", fillStyle: "#fff", textAlign: "center", textBaseline: "middle" });
  ctx.fillText(text, 64, 32);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas) }));
  sprite.scale.set(1.3, 0.65, 1);
  return sprite;
}

const line = (points, opacity) =>
  new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity }));

const arc = (from, to) => Array.from({ length: 181 }, (_, i) => at(from + ((to - from) * i) / 180));

/** Draws only when something changes, so it costs nothing while idle. Throws if WebGL is unavailable. */
export function createOrbit(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  camera.position.set(0, 9.5, 10.5);
  camera.lookAt(0, 0, 0.9);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  const earth = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), new THREE.MeshStandardMaterial({ color: 0x4d8dff }));
  scene.add(sun, earth, new THREE.PointLight(0xffffff, 60), new THREE.AmbientLight(0xffffff, 0.35));
  scene.add(line(arc(0, 1), 0.25));
  const labels = [];
  MONTHS.forEach((name, month) => {
    scene.add(line([at(month / 12, RADIUS - 0.2), at(month / 12, RADIUS + 0.2)], 0.6));
    const text = label(name);
    text.position.copy(at((month + 0.5) / 12, RADIUS + 0.85));
    scene.add(text);
    labels.push(text);
  });

  let available = line(arc(0, 1), 0.8);
  scene.add(available);

  const draw = () => renderer.render(scene, camera);
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    // Month names would be unreadably small on a phone.
    const size = canvas.clientWidth < 520 ? 1.5 : 1;
    labels.forEach((text) => text.scale.set(1.3 * size, 0.65 * size, 1));
    draw();
  });
  resize.observe(canvas);

  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  return {
    show(turn, from, to) {
      earth.position.copy(at(turn));
      available.geometry.setFromPoints(arc(from, to));
      draw();
    },
    pointAt(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, -((clientY - box.top) / box.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      return ray.ray.intersectPlane(plane, new THREE.Vector3());
    },
    dispose() {
      resize.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.map?.dispose();
        object.material?.dispose();
      });
      // Not forceContextLoss: React may set this canvas up again.
      renderer.dispose();
    },
  };
}
