import { useRef, useState, useEffect, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SKYBOX_URLS = {
  ultra: '/skyboxes/skybox-ultra.webp',
  dark: '/skyboxes/skybox-dark.webp',
  light: '/skyboxes/skybox-light.webp',
}

const FALLBACK_BG = {
  ultra: 'radial-gradient(circle at 50% 25%, #2D1F44 0%, #140F20 75%)',
  dark: 'radial-gradient(circle at 50% 25%, #1A2639 0%, #0B111A 75%)',
  light: 'radial-gradient(circle at 50% 25%, #FFF8EA 0%, #F2E3C6 75%)',
}

function EquirectangularDome({ theme, reducedMotion }) {
  const ref = useRef()
  const [texture, setTexture] = useState(null)

  useEffect(() => {
    let active = true
    const loader = new THREE.TextureLoader()
    const url = SKYBOX_URLS[theme] || SKYBOX_URLS.ultra
    loader.load(
      url,
      (loaded) => {
        if (!active) {
          loaded.dispose()
          return
        }
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.wrapS = THREE.RepeatWrapping
        loaded.wrapT = THREE.ClampToEdgeWrapping
        loaded.minFilter = THREE.LinearFilter
        loaded.magFilter = THREE.LinearFilter
        setTexture((prev) => {
          if (prev && prev !== loaded) prev.dispose()
          return loaded
        })
      },
      undefined,
      () => {
        if (active) setTexture(null)
      }
    )
    return () => {
      active = false
    }
  }, [theme])

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion || document.hidden) return
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const scrollFrac = window.scrollY / maxScroll
    ref.current.rotation.y = clock.elapsedTime * 0.018 + scrollFrac * Math.PI * 0.65
  })

  if (!texture) return null

  return (
    <mesh ref={ref} scale={[-1, 1, 1]}>
      <sphereGeometry args={[32, 48, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

export default function PersistentSkybox360({ enabled = true, theme = 'ultra' }) {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (mq) {
      setReducedMotion(mq.matches)
      const onChange = (e) => setReducedMotion(e.matches)
      mq.addEventListener?.('change', onChange)
      return () => mq.removeEventListener?.('change', onChange)
    }
  }, [])

  const fallbackStyle = {
    position: 'fixed',
    inset: 0,
    zIndex: 0,
    pointerEvents: 'none',
    background: FALLBACK_BG[theme] || FALLBACK_BG.ultra,
  }

  if (!enabled || webglFailed) {
    return <div aria-hidden="true" style={fallbackStyle} />
  }

  return (
    <div aria-hidden="true" style={fallbackStyle}>
      <Canvas
        camera={{ position: [0, 0, 0.1], fov: 62 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            setWebglFailed(true)
          })
        }}
      >
        <Suspense fallback={null}>
          <EquirectangularDome theme={theme} reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  )
}
