import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const EARTH_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const EARTH_FRAGMENT = `
  uniform float time;
  varying vec2 vUv;
  varying vec3 vNormal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = p * 2.1 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;

    float landRaw = fbm(uv * 3.5 + vec2(2.1, 4.7));
    float landMask = smoothstep(0.44, 0.52, landRaw);

    float lat = abs(uv.y - 0.5) * 2.0;
    float poleMask = smoothstep(0.78, 0.94, lat);

    vec3 deepOcean    = vec3(0.02, 0.08, 0.28);
    vec3 shallowOcean = vec3(0.04, 0.20, 0.48);
    vec3 landGreen    = vec3(0.12, 0.30, 0.10);
    vec3 landBrown    = vec3(0.30, 0.25, 0.12);
    vec3 desertColor  = vec3(0.55, 0.43, 0.22);
    vec3 poleColor    = vec3(0.82, 0.88, 0.96);

    float oceanMix = fbm(uv * 8.0 + vec2(3.3, 1.1));
    vec3 ocean = mix(deepOcean, shallowOcean, oceanMix * 0.8);

    float desertMix = fbm(uv * 4.0 + vec2(6.0, 2.8));
    float desertBias = smoothstep(0.35, 0.65, uv.y);
    vec3 land = mix(landGreen, mix(landBrown, desertColor, desertBias), desertMix * 0.7);

    vec3 color = mix(ocean, land, landMask);
    color = mix(color, poleColor, poleMask * poleMask);

    // Clouds
    float cloud = fbm(uv * 5.0 + vec2(time * 0.01, 0.0));
    float cloudMask = smoothstep(0.55, 0.65, cloud) * 0.45;
    color = mix(color, vec3(0.9, 0.93, 0.96), cloudMask);

    // Lighting
    vec3 lightDir = normalize(vec3(1.5, 0.6, 1.0));
    float diffuse = max(dot(vNormal, lightDir), 0.0);
    float ambient = 0.12;
    color *= (ambient + (1.0 - ambient) * diffuse);

    // Night glow cities
    float night = 1.0 - smoothstep(-0.05, 0.25, dot(vNormal, lightDir));
    float cityGlow = fbm(uv * 12.0) * landMask;
    color += vec3(0.08, 0.06, 0.02) * cityGlow * night * 1.5;
    color += vec3(0.0, 0.01, 0.06) * night * 0.4;

    // Specular on ocean
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(vNormal, halfDir), 0.0), 64.0) * (1.0 - landMask);
    color += vec3(0.3, 0.5, 0.7) * spec * 0.4;

    gl_FragColor = vec4(color, 1.0);
  }
`

const ATM_VERTEX = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ATM_FRAGMENT = `
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.55 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.5);
    intensity = clamp(intensity, 0.0, 1.0);
    vec3 atmColor = mix(vec3(0.0, 0.5, 1.0), vec3(0.2, 0.8, 1.0), intensity);
    gl_FragColor = vec4(atmColor, intensity * 0.55);
  }
`

const GRID_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const GRID_FRAGMENT = `
  varying vec2 vUv;
  void main() {
    float lineW = 0.003;
    float gridX = mod(vUv.x * 12.0, 1.0);
    float gridY = mod(vUv.y * 6.0, 1.0);
    float lx = step(1.0 - lineW, gridX) + step(gridX, lineW);
    float ly = step(1.0 - lineW, gridY) + step(gridY, lineW);
    float grid = clamp(lx + ly, 0.0, 1.0);
    gl_FragColor = vec4(0.0, 0.8, 1.0, grid * 0.12);
  }
`

export default function GlobeScene() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const W = mount.clientWidth
    const H = mount.clientHeight

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    mount.appendChild(renderer.domElement)

    // Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 1000)
    camera.position.set(0, 0.2, 3.2)

    // Stars
    const starGeo = new THREE.BufferGeometry()
    const starCount = 4000
    const starPos = new Float32Array(starCount * 3)
    const starSizes = new Float32Array(starCount)
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 80 + Math.random() * 20
      starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      starPos[i * 3 + 2] = r * Math.cos(phi)
      starSizes[i] = Math.random() * 1.5 + 0.3
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeo.setAttribute('size', new THREE.BufferAttribute(starSizes, 1))
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    })
    scene.add(new THREE.Points(starGeo, starMat))

    // Earth
    const earthGeo = new THREE.SphereGeometry(1, 96, 96)
    const earthMat = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: EARTH_VERTEX,
      fragmentShader: EARTH_FRAGMENT,
    })
    const earth = new THREE.Mesh(earthGeo, earthMat)
    scene.add(earth)

    // Lat/lon grid overlay
    const gridGeo = new THREE.SphereGeometry(1.002, 96, 96)
    const gridMat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: GRID_VERTEX,
      fragmentShader: GRID_FRAGMENT,
      transparent: true,
      depthWrite: false,
    })
    scene.add(new THREE.Mesh(gridGeo, gridMat))

    // Atmosphere
    const atmGeo = new THREE.SphereGeometry(1.12, 64, 64)
    const atmMat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: ATM_VERTEX,
      fragmentShader: ATM_FRAGMENT,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    scene.add(new THREE.Mesh(atmGeo, atmMat))

    // Atmospheric inner glow
    const atmInnerGeo = new THREE.SphereGeometry(1.04, 64, 64)
    const atmInnerMat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: ATM_VERTEX,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float i = pow(0.6 - dot(vNormal, vec3(0,0,1)), 4.0);
          gl_FragColor = vec4(0.0, 0.7, 1.0, clamp(i, 0.0, 1.0) * 0.2);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    scene.add(new THREE.Mesh(atmInnerGeo, atmInnerMat))

    // Measurement polygon drawn on globe surface
    const polyLatLngs = [
      { lat: 38.7, lng: -9.1 },   // Lisbon area
      { lat: 39.5, lng: -8.2 },
      { lat: 40.2, lng: -8.4 },
      { lat: 40.0, lng: -9.3 },
    ]
    const polyPoints = polyLatLngs.map(({ lat, lng }) => {
      const phi = (90 - lat) * (Math.PI / 180)
      const theta = (lng + 180) * (Math.PI / 180)
      return new THREE.Vector3(
        -1.015 * Math.sin(phi) * Math.cos(theta),
         1.015 * Math.cos(phi),
         1.015 * Math.sin(phi) * Math.sin(theta)
      )
    })
    const polyGeo = new THREE.BufferGeometry().setFromPoints([...polyPoints, polyPoints[0]])
    const polyMat = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.9,
      linewidth: 2,
    })
    const polyLine = new THREE.Line(polyGeo, polyMat)
    scene.add(polyLine)

    // Corner markers on polygon
    polyPoints.forEach(pt => {
      const markerGeo = new THREE.SphereGeometry(0.015, 8, 8)
      const markerMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff })
      const marker = new THREE.Mesh(markerGeo, markerMat)
      marker.position.copy(pt)
      scene.add(marker)
    })

    // Satellite orbits
    const satData = [
      { inclination: 0.3, speed: 0.004, radius: 1.45, color: 0x7c3aed, size: 0.018 },
      { inclination: -0.6, speed: 0.006, radius: 1.38, color: 0x00d4ff, size: 0.014 },
      { inclination: 1.1, speed: 0.003, radius: 1.55, color: 0xa855f7, size: 0.016 },
    ]
    const satellites = satData.map(({ inclination, speed, radius, color, size }, i) => {
      const geo = new THREE.SphereGeometry(size, 8, 8)
      const mat = new THREE.MeshBasicMaterial({ color })
      const mesh = new THREE.Mesh(geo, mat)

      // Orbit ring
      const ringPoints = []
      for (let j = 0; j <= 128; j++) {
        const a = (j / 128) * Math.PI * 2
        ringPoints.push(new THREE.Vector3(
          radius * Math.cos(a),
          radius * Math.sin(a) * Math.sin(inclination),
          radius * Math.sin(a) * Math.cos(inclination)
        ))
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPoints)
      const ringMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.12,
      })
      scene.add(new THREE.Line(ringGeo, ringMat))
      scene.add(mesh)
      return { mesh, inclination, speed, radius, angle: (i / satData.length) * Math.PI * 2 }
    })

    // Scan line on globe
    const scanGeo = new THREE.TorusGeometry(1.003, 0.002, 2, 128)
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.5,
    })
    const scanRing = new THREE.Mesh(scanGeo, scanMat)
    scanRing.rotation.x = Math.PI / 2
    scene.add(scanRing)

    // Mouse parallax
    let targetX = 0, targetY = 0
    let currentX = 0, currentY = 0
    const onMouseMove = e => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.4
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.3
    }
    window.addEventListener('mousemove', onMouseMove)

    // Animation
    const clock = new THREE.Clock()
    let rafId
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      earthMat.uniforms.time.value = t
      earth.rotation.y = t * 0.04

      // Parallax camera
      currentX += (targetX - currentX) * 0.03
      currentY += (targetY - currentY) * 0.03
      camera.position.x = currentX * 0.5
      camera.position.y = 0.2 - currentY * 0.3
      camera.lookAt(0, 0, 0)

      // Satellite movement
      satellites.forEach(s => {
        s.angle += s.speed
        s.mesh.position.x = s.radius * Math.cos(s.angle)
        s.mesh.position.y = s.radius * Math.sin(s.angle) * Math.sin(s.inclination)
        s.mesh.position.z = s.radius * Math.sin(s.angle) * Math.cos(s.inclination)
      })

      // Scan ring
      scanRing.rotation.x = Math.PI / 2
      scanRing.rotation.z = t * 0.8
      scanMat.opacity = 0.3 + 0.3 * Math.sin(t * 2)

      // Polygon pulse
      polyMat.opacity = 0.6 + 0.4 * Math.sin(t * 1.5)

      renderer.render(scene, camera)
    }
    animate()

    // Resize
    const onResize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} className="w-full h-full" />
}
