# Three.js Starter — Rotating Cube

A minimal Three.js scene: a rotating cube, basic lighting, a ground plane, and
orbit controls (drag to rotate, scroll to zoom).

## Run it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## What to look at

Everything is in `src/main.js`, laid out in the order every Three.js app follows:

1. **Scene** — the container for all objects
2. **Camera** — your viewpoint
3. **Renderer** — draws the scene to the canvas
4. **Controls** — lets you orbit the camera with your mouse
5. **Mesh(es)** — geometry + material = visible objects
6. **Lights** — needed for `MeshStandardMaterial` to be visible
7. **Resize handling** — keeps the canvas correct when the window resizes
8. **Animation loop** — `requestAnimationFrame` runs this every frame

## Things to try next

- Change `BoxGeometry` to `SphereGeometry(0.7, 32, 32)` or `TorusKnotGeometry(0.6, 0.2, 128, 16)`
- Swap `MeshStandardMaterial` for `MeshNormalMaterial` (no lights needed, shows surface normals as color)
- Add a second light with a different color and position
- Load a `.glb` model with `GLTFLoader` instead of a primitive shape
- Add a particle system with `THREE.Points`

## Docs / references

- https://threejs.org/docs
- https://threejs.org/examples
