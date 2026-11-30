// Adaptive graphics tier & WebGL2 / WebGPU / WebXR / Reduced-Motion detector

export function detectGraphicsCapabilities() {
  if (typeof window === 'undefined') {
    return {
      reducedMotion: false,
      isMobile: false,
      isLowEnd: false,
      webgl2: false,
      webgpu: false,
      webxr: false,
      recommended: 'balanced',
    }
  }
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false
  const ua = navigator.userAgent || ''
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || window.innerWidth < 768
  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 4
  const isLowEnd = isMobile && (cores <= 4 || memory <= 4)

  let webgl2 = false
  try {
    const c = document.createElement('canvas')
    webgl2 = Boolean(c.getContext('webgl2'))
  } catch {
    webgl2 = false
  }
  const webgpu = Boolean(navigator.gpu)
  const webxr = Boolean(navigator.xr)

  let recommended = 'ultra'
  if (reducedMotion || !webgl2) recommended = 'calm'
  else if (isLowEnd) recommended = 'eco'
  else if (isMobile) recommended = 'balanced'

  return { reducedMotion, isMobile, isLowEnd, webgl2, webgpu, webxr, recommended }
}

export const GRAPHICS_TIERS = {
  ultra: { label: 'Ultra 3D', dpr: [1, 2], petals: 54, particles: 220, smoke: 3, enable3D: true, antialias: true },
  balanced: { label: 'Balanced 3D', dpr: [1, 1.5], petals: 28, particles: 120, smoke: 2, enable3D: true, antialias: true },
  eco: { label: 'Eco Mobile', dpr: [1, 1], petals: 14, particles: 50, smoke: 1, enable3D: true, antialias: false },
  calm: { label: 'Lite / Calm', dpr: [1, 1], petals: 0, particles: 0, smoke: 0, enable3D: false, antialias: false },
}
