import { mountThreeScene } from "../core/scene-runtime.js";


const host = document.querySelector("[data-scene-host='home']");
const hero = document.querySelector(".s-home .hero");

if (host) {
  mountThreeScene(host, ({ THREE, scene, camera, renderer, mobile }) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const startTime = performance.now();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlaneNormal = new THREE.Vector3(0, 0, 1);
    const dragPoint = new THREE.Vector3();
    const floaters = [];
    let draggedObject = null;
    let dragOffset = new THREE.Vector3();
    let dragStart = null;
    let hoveredObject = null;
    let pulseStartedAt = -10000;

    scene.background = null;
    const cameraTarget = new THREE.Vector3(0, 0, 0);
    const cameraEndZ = 9.2;
    camera.position.set(0, 0.28, cameraEndZ);
    camera.lookAt(cameraTarget);

    scene.add(new THREE.HemisphereLight("#f5f3ce", "#640011", 0.95));
    const keyLight = new THREE.DirectionalLight("#f5f3ce", 1.65);
    keyLight.position.set(-3.5, 5, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#f5d84e", 0.8);
    fillLight.position.set(4, 1, -3);
    scene.add(fillLight);

    // Maintain a separate, permanent animation pivot. The imported mesh's
    // centering and unit conversion must never be overwritten by animation.
    const tree = new THREE.Group();
    const normalized = new THREE.Group();
    tree.add(normalized);
    scene.add(tree);
    let proportions = null;
    let disposed = false;
    let lastFrame = startTime;
    let actualHeight = 1;

    // A small contact shadow grounds the original mesh in the composition.
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 128;
    const ctx = shadowCanvas.getContext("2d");
    const gradient = ctx.createRadialGradient(64, 64, 5, 64, 64, 64);
    gradient.addColorStop(0, "rgba(28,0,6,.85)");
    gradient.addColorStop(0.4, "rgba(28,0,6,.5)");
    gradient.addColorStop(1, "rgba(28,0,6,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.visible = false;
    scene.add(shadow);

    function fitTree() {
      if (!proportions) return;
      const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const aspect = camera.aspect;
      const margin = aspect < 1.15 ? 0.99 : 1.04;
      const fitVertical = 2 * slope * cameraEndZ * margin /
        (1 + slope * proportions.z * margin);
      const fitHorizontal = 2 * slope * cameraEndZ * aspect * margin /
        (proportions.x + slope * aspect * proportions.z * margin);
      actualHeight = Math.min(fitVertical, fitHorizontal);
      tree.scale.setScalar(actualHeight);
      tree.position.y = -actualHeight / 2;
      shadow.position.y = tree.position.y - 0.005;
      shadow.scale.set(actualHeight * 0.54, actualHeight * 0.48, 1);
    }

    const treeAssetUrl = new URL("../../../models/Willow_01.glb", import.meta.url).href;
    host.dataset.treeStatus = "loading";
    import("../models/willow.js?v=willow-20261218").then(({ loadWillow }) =>
      loadWillow(THREE, treeAssetUrl)).then((model) => {
      if (disposed) {
        model.traverse((o) => {
          if (o.isMesh) { o.geometry.dispose(); o.material.alphaMap?.dispose(); o.material.dispose(); }
        });
        return;
      }
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      if (!(size.y > 0 && Number.isFinite(size.y))) throw new Error("Invalid Willow model bounds.");
      const center = bounds.getCenter(new THREE.Vector3());
      // Unit-height tree with its base centred at the origin.
      normalized.scale.setScalar(1 / size.y);
      normalized.position.set(-center.x / size.y, -bounds.min.y / size.y, -center.z / size.y);
      proportions = { x: size.x / size.y, z: size.z / size.y };
      normalized.add(model);
      fitTree();
      shadow.visible = true;
      renderer.render(scene, camera);
      host.dataset.treeStatus = "ready";
      window.dispatchEvent(new CustomEvent("portfolio:authored-tree-ready", {
        detail: { available: true, url: treeAssetUrl }
      }));
      // The intro reports the actual tree becoming visible.
      window.dispatchEvent(new CustomEvent("portfolio:home-scene-ready", {
        detail: { available: true }
      }));
    }).catch((error) => {
      if (disposed) return;
      host.dataset.treeStatus = "fallback";
      console.error("Willow model could not be loaded.", error);
      window.dispatchEvent(new CustomEvent("portfolio:home-scene-ready", {
        detail: { available: false }
      }));
    });

    const floaterMaterials = [
      new THREE.MeshStandardMaterial({ color: "#f5d84e", metalness: 0.08, roughness: 0.42 }),
      new THREE.MeshStandardMaterial({ color: "#f5d84e", metalness: 0.03, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: "#640011", metalness: 0.08, roughness: 0.4 })
    ];
    const floaterDefinitions = mobile
      ? [
          { geometry: new THREE.OctahedronGeometry(0.18, 0), position: [-1.45, 1.45, 0.8], material: 0 },
          { geometry: new THREE.TorusGeometry(0.19, 0.035, 8, 28), position: [2.35, -1.6, 0.65], material: 1 }
        ]
      : [
          { geometry: new THREE.OctahedronGeometry(0.2, 0), position: [-3.2, 1.55, 0.8], material: 0 },
          { geometry: new THREE.TorusGeometry(0.22, 0.035, 8, 32), position: [3.2, -1.35, 0.7], material: 1 },
          { geometry: new THREE.IcosahedronGeometry(0.17, 0), position: [3.1, 1.85, 0.35], material: 2 }
        ];

    floaterDefinitions.forEach((definition, index) => {
      const object = new THREE.Mesh(definition.geometry, floaterMaterials[definition.material]);
      object.position.set(...definition.position);
      object.userData.basePosition = object.position.clone();
      object.userData.baseScale = object.scale.clone();
      object.userData.colorIndex = definition.material;
      object.userData.draggable = true;
      object.userData.floatPhase = index * 1.7;
      scene.add(object);
      floaters.push(object);
    });

    function updateRay(event) {
      const rect = host.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
    }

    function onPointerMove(event) {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      pointer.targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      pointer.targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));

      updateRay(event);
      const intersections = raycaster.intersectObjects(floaters, false);
      hoveredObject = intersections[0]?.object || null;

      if (draggedObject) {
        const dragPlane = new THREE.Plane(
          dragPlaneNormal,
          -draggedObject.position.z
        );
        if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
          draggedObject.position.copy(dragPoint.sub(dragOffset));
        }
      }
    }

    function onPointerDown(event) {
      if (!hero || event.button > 0) return;
      if (event.target.closest("a,button,input,select,textarea")) return;
      updateRay(event);
      const intersections = raycaster.intersectObjects(floaters, false);
      const hit = intersections[0]?.object;

      if (hit?.userData.draggable) {
        draggedObject = hit;
        dragStart = { x: event.clientX, y: event.clientY, moved: false };
        const dragPlane = new THREE.Plane(dragPlaneNormal, -hit.position.z);
        if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
          dragOffset.copy(dragPoint).sub(hit.position);
        }
      } else {
        pulseStartedAt = performance.now();
      }
    }

    function onPointerUp(event) {
      if (!draggedObject || !dragStart) return;
      const distance = Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y);
      if (distance < 7) {
        draggedObject.userData.colorIndex = (draggedObject.userData.colorIndex + 1) % floaterMaterials.length;
        draggedObject.material = floaterMaterials[draggedObject.userData.colorIndex];
        draggedObject.userData.clickPulseAt = performance.now();
      }
      draggedObject = null;
      dragStart = null;
    }

    function onPointerLeave() {
      pointer.targetX = 0;
      pointer.targetY = 0;
      hoveredObject = null;
    }

    hero?.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerdown", onPointerDown);
    hero?.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const finishForReducedMotion = () => {
      if (!reducedMotion.matches) return;
      fitTree();
      camera.position.set(0, 0.28, cameraEndZ);
      camera.lookAt(cameraTarget);
      tree.rotation.set(0, 0, 0);
      floaters.forEach((object) => object.position.copy(object.userData.basePosition));
    };

    if (reducedMotion.matches) finishForReducedMotion();
    reducedMotion.addEventListener?.("change", finishForReducedMotion);

    return {
      update(time) {
        const elapsed = Math.max(0, (time - startTime) / 1000);
        const pulse = Math.max(0, 1 - (time - pulseStartedAt) / 760);
        const elapsedFrame = Math.max(0, Math.min(0.1, (time - lastFrame) / 1000));
        lastFrame = time;
        const damping = 1 - Math.exp(-4.2 * elapsedFrame);
        pointer.x += (pointer.targetX - pointer.x) * damping;
        pointer.y += (pointer.targetY - pointer.y) * damping;

        tree.rotation.y = pointer.x * 0.35 + Math.sin(elapsed * 0.32) * 0.018 + pulse * 0.045;
        // Rotate about the grounded base; vertical movement comes from the camera.
        tree.rotation.x = 0;
        tree.rotation.z = 0;

        floaters.forEach((object) => {
          if (object !== draggedObject) {
            const base = object.userData.basePosition;
            object.position.y = base.y + Math.sin(elapsed * 0.82 + object.userData.floatPhase) * 0.12;
            object.position.x = base.x + Math.cos(elapsed * 0.48 + object.userData.floatPhase) * 0.045;
          }
          const pulseAge = (time - (object.userData.clickPulseAt || -10000)) / 420;
          const clickScale = pulseAge >= 0 && pulseAge < 1 ? 1 + Math.sin(pulseAge * Math.PI) * 0.55 : 1;
          const hoverScale = object === hoveredObject && object !== draggedObject ? 1.18 : 1;
          object.scale.copy(object.userData.baseScale).multiplyScalar(clickScale * hoverScale);
          object.rotation.x += object === draggedObject ? 0 : 0.002;
          object.rotation.y += object === draggedObject ? 0 : 0.004;
        });

        camera.position.x += (pointer.x * (mobile ? 0.45 : 0.90) - camera.position.x) * damping;
        camera.position.y += (0.28 - pointer.y * (mobile ? 0.22 : 0.48) - camera.position.y) * damping;
        camera.position.z += (cameraEndZ - pulse * 0.18 - camera.position.z) * damping;
        camera.lookAt(
          cameraTarget.x + pointer.x * (mobile ? 0.08 : 0.16),
          cameraTarget.y - pointer.y * (mobile ? 0.06 : 0.11),
          cameraTarget.z
        );
      },
      resize() {
        fitTree();
      },
      dispose() {
        disposed = true;
        hero?.removeEventListener("pointermove", onPointerMove);
        hero?.removeEventListener("pointerdown", onPointerDown);
        hero?.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("pointerup", onPointerUp);
        reducedMotion.removeEventListener?.("change", finishForReducedMotion);
      }
    };
  }).then((sceneApi) => {
    if (!sceneApi) {
      host.dataset.treeStatus = "fallback";
      window.dispatchEvent(new CustomEvent("portfolio:home-scene-ready", { detail: { available: false } }));
    }
  }).catch((error) => {
    host.dataset.treeStatus = "fallback";
    console.warn("Home scene initialisation failed.", error);
    window.dispatchEvent(new CustomEvent("portfolio:home-scene-ready", {
      detail: { available: false }
    }));
  });
}
