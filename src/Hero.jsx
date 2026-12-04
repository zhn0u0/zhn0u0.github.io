import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import './Hero.css'

/* 本地模型优先，远程兜底，最终回退程序化圆角立方体 */
const MODEL_URLS = [
  '/assets/hero-cube.glb',
]

/* 三页轮播：背景巨字、标语与时间线共用一套「前端 → 后端 → 全栈」的叙事 */
const SLIDES = [
  {
    word: '前端',
    bg: ['像素', '交互', '工程'],
    tagline: ['我是小虫，从前端出发', '00 后 · 2022 年入行'],
    text: '2022 · 入行前端，打磨界面与交互'
  },
  {
    word: '后端',
    bg: ['接口', '数据', '服务'],
    tagline: ['向下生长，深潜后端', 'Java · Spring · MySQL · Redis'],
    text: '2026 · 深入 Java 后端，吃透服务与数据'
  },
  {
    word: '全栈',
    bg: ['贯通', '闭环', '生长'],
    tagline: ['前后端贯通，一个人闭环交付', '从需求到上线，全链路自己完成'],
    text: '向前生长 · 打通前后端，独立交付完整产品'
  }
]

const HEADLINE_FADE_S = 0.8 /* 与标语 / 时间线的 .8s 过渡同步 */

/* 巨字横向滑动方向（UV 位移）：前进 = 新字自屏幕右侧滑入、旧字向左滑出；后退相反。与整页从右至左的横移一致 */
const HEADLINE_DIR = {
  fwd: { in: [-1, 0], out: [1, 0] },
  back: { in: [1, 0], out: [-1, 0] }
}
const HEADLINE_SLIDE_UV = 0.5

/* 背景巨字垂直中心（占屏高比例）：drawHeadline 与 layoutCube 共用，保证模型中心对齐文字中心 */
const TEXT_CY = (m) => (m ? 0.45 : 0.468)

function Hero() {
  const hostRef = useRef(null)
  const prevRef = useRef(null)
  const nextRef = useRef(null)
  const dotsRef = useRef(null)
  const timelineRef = useRef(null)
  const taglinesRef = useRef(null)
  const loaderRef = useRef(null)
  const loaderLabelRef = useRef(null)
  const loaderFillRef = useRef(null)
  const loaderPercentRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    const canvas = document.createElement('canvas')
    canvas.id = 'scene'
    canvas.setAttribute('aria-label', '可旋转的玻璃立方体，拖拽即可旋转')
    host.appendChild(canvas)
    const loaderEl = loaderRef.current
    const loaderLabelEl = loaderLabelRef.current
    const loaderFillEl = loaderFillRef.current
    const loaderPercentEl = loaderPercentRef.current

    let disposed = false

    /* 加载进度 UI：把 0–1 的比例写入进度条、百分比文本与 aria 值 */
    function setLoaderProgress(ratio, label) {
      if (disposed || !loaderEl || loaderEl.classList.contains('done')) return
      const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100)
      if (label && loaderLabelEl) loaderLabelEl.textContent = label
      if (loaderFillEl) loaderFillEl.style.width = pct + '%'
      if (loaderPercentEl) loaderPercentEl.textContent = pct + '%'
      loaderEl.setAttribute('aria-valuenow', String(pct))
    }
    let W = host.clientWidth || window.innerWidth
    let H = host.clientHeight || window.innerHeight
    let mobile = W < 768 || W / H < 1
    const DPR = () => Math.min(window.devicePixelRatio || 1, 2)

    /* Renderer / camera */
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    renderer.setClearColor(0x000000, 1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.autoClear = false /* compositing multiple draws per target */
    renderer.setPixelRatio(DPR())
    renderer.setSize(W, H)

    const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
    camera.position.set(0, 0, 10)
    camera.lookAt(0, 0, 0)

    /* Scene graph: scene -> pivot (screen pos + scale) -> spinner (rotation) -> cube */
    const scene = new THREE.Scene()
    const bgScene = new THREE.Scene()
    const pivot = new THREE.Group()
    const spinner = new THREE.Group()
    spinner.rotation.set(-0.42, 0.62, 0.18)
    pivot.add(spinner)
    scene.add(pivot)

    /* 背景巨字：A/B 双纹理 + uMix 混色，实现换页时的渐隐渐现 */
    const textCanvasA = document.createElement('canvas')
    const textCanvasB = document.createElement('canvas')
    const tctxA = textCanvasA.getContext('2d')
    const tctxB = textCanvasB.getContext('2d')
    const headlineTexA = new THREE.CanvasTexture(textCanvasA)
    const headlineTexB = new THREE.CanvasTexture(textCanvasB)
    for (const tex of [headlineTexA, headlineTexB]) {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.generateMipmaps = false
    }
    let headlineCurrent = SLIDES[0].bg
    let headlineFadeTarget = null
    let headlineFade = -1 /* -1 = 空闲；0..1 = 渐变进度 */
    let headlineDir = HEADLINE_DIR.fwd

    function drawHeadline(ctx, canvas, tex, lines) {
      const dpr = DPR()
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#000'
      ctx.fillRect(0, 0, W, H)
      let fs = Math.min(H * 0.21, W * (mobile ? 0.21 : 0.118))
      ctx.font = '800 ' + fs + 'px Poppins, sans-serif'
      let widest = 0
      for (const line of lines) widest = Math.max(widest, ctx.measureText(line).width)
      const maxW = W * (mobile ? 0.9 : 0.5)
      if (widest > maxW && widest > 0) fs = fs * (maxW / widest)
      ctx.font = '800 ' + fs + 'px Poppins, sans-serif'
      const cx = W * (mobile ? 0.5 : 0.505)
      const cy = H * TEXT_CY(mobile)
      const gap = fs * 1.07
      const cap = fs * 0.7
      const mid = (lines.length - 1) / 2
      ctx.fillStyle = '#e9e9e9'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], cx, cy + cap / 2 + (i - mid) * gap)
      }
      tex.needsUpdate = true
    }

    function redrawHeadlines() {
      drawHeadline(tctxA, textCanvasA, headlineTexA, headlineCurrent)
      drawHeadline(tctxB, textCanvasB, headlineTexB, headlineFadeTarget || headlineCurrent)
    }

    /* 落定当前巨字：目标字写回 A 通道，混色与位移复位 */
    function commitHeadline() {
      if (headlineFadeTarget) headlineCurrent = headlineFadeTarget
      headlineFadeTarget = null
      headlineFade = -1
      bgMat.uniforms.uMix.value = 0
      bgMat.uniforms.uShiftA.value.set(0, 0)
      bgMat.uniforms.uShiftB.value.set(0, 0)
      drawHeadline(tctxA, textCanvasA, headlineTexA, headlineCurrent)
    }

    /* 开始一次巨字过渡：目标字先画进 B 通道，dir 决定横向滑动方向（前进自右入 / 后退自左入） */
    function startHeadlineFade(lines, dir) {
      if (lines === headlineFadeTarget) return
      if (headlineFade >= 0) commitHeadline() /* 上一场未完：先落定再开新场 */
      if (lines === headlineCurrent) return
      headlineFadeTarget = lines
      headlineDir = dir < 0 ? HEADLINE_DIR.back : HEADLINE_DIR.fwd
      drawHeadline(tctxB, textCanvasB, headlineTexB, lines)
      headlineFade = 0
    }

    /* Fullscreen background quad */
    const bgMat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: headlineTexA },
        uTex2: { value: headlineTexB },
        uMix: { value: 0 },
        uShiftA: { value: new THREE.Vector2(0, 0) },
        uShiftB: { value: new THREE.Vector2(0, 0) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform sampler2D uTex2;
        uniform float uMix;
        uniform vec2 uShiftA;
        uniform vec2 uShiftB;
        varying vec2 vUv;
        void main() {
          vec3 a = texture2D(uTex, vUv + uShiftA).rgb;
          vec3 b = texture2D(uTex2, vUv + uShiftB).rgb;
          gl_FragColor = vec4(mix(a, b, uMix), 1.0);
          #include <colorspace_fragment>
        }`,
      depthTest: false,
      depthWrite: false
    })
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat)
    bgMesh.frustumCulled = false
    bgScene.add(bgMesh)

    /* Glass material: screen-space refraction with 6-band chromatic dispersion */
    const glassVertex = `
varying vec3 vNormal;
varying vec3 vEye;
void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPos = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPos;
  vNormal = normalize(normalMatrix * normal);
  vEye = normalize(mvPos.xyz);
}`

    const glassFragment = `
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uIorR;
uniform float uIorY;
uniform float uIorG;
uniform float uIorC;
uniform float uIorB;
uniform float uIorP;
uniform float uRefractPower;
uniform float uChromatic;
uniform float uSaturation;
uniform float uShininess;
uniform float uDiffuseness;
uniform float uFresnelPower;
uniform vec3 uLight;
uniform float uBackside;

varying vec3 vNormal;
varying vec3 vEye;

float specular(vec3 n, vec3 eye, vec3 light, float shininess, float diffuseness) {
  vec3 lightVec = normalize(-light);
  vec3 view = -eye;
  vec3 halfVec = normalize(lightVec + view);
  return pow(max(dot(n, halfVec), 0.0), shininess) + max(0.0, dot(n, lightVec)) * diffuseness;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 n = normalize(vNormal);
  if (uBackside > 0.5) n = -n; /* three.js flips winding for BackSide: avoid gl_FrontFacing */
  vec3 eye = normalize(vEye);

  vec3 color = vec3(0.0);
  const int LOOP = 16;
  for (int i = 0; i < LOOP; i++) {
    float slide = float(i) / float(LOOP) * 0.045;

    vec2 uvR = uv + refract(eye, n, 1.0 / uIorR).xy * (uRefractPower + slide * 1.0) * uChromatic;
    vec2 uvY = uv + refract(eye, n, 1.0 / uIorY).xy * (uRefractPower + slide * 1.0) * uChromatic;
    vec2 uvG = uv + refract(eye, n, 1.0 / uIorG).xy * (uRefractPower + slide * 2.0) * uChromatic;
    vec2 uvC = uv + refract(eye, n, 1.0 / uIorC).xy * (uRefractPower + slide * 2.5) * uChromatic;
    vec2 uvB = uv + refract(eye, n, 1.0 / uIorB).xy * (uRefractPower + slide * 3.0) * uChromatic;
    vec2 uvP = uv + refract(eye, n, 1.0 / uIorP).xy * (uRefractPower + slide * 1.0) * uChromatic;

    vec3 tr = texture2D(uTexture, uvR).rgb;
    vec3 ty = texture2D(uTexture, uvY).rgb;
    vec3 tg = texture2D(uTexture, uvG).rgb;
    vec3 tc = texture2D(uTexture, uvC).rgb;
    vec3 tb = texture2D(uTexture, uvB).rgb;
    vec3 tp = texture2D(uTexture, uvP).rgb;

    float r = tr.x * 0.5;
    float y = (ty.x * 2.0 + ty.y * 2.0 - ty.z) / 6.0;
    float g = tg.y * 0.5;
    float c = (tc.y * 2.0 + tc.z * 2.0 - tc.x) / 6.0;
    float b = tb.z * 0.5;
    float p = (tp.z * 2.0 + tp.x * 2.0 - tp.y) / 6.0;

    float R = r + (2.0 * p + 2.0 * y - c) / 3.0;
    float G = g + (2.0 * y + 2.0 * c - p) / 3.0;
    float B = b + (2.0 * c + 2.0 * p - y) / 3.0;

    color += vec3(R, G, B);
  }
  color /= float(LOOP);

  float luma = dot(color, vec3(0.2125, 0.7154, 0.0721));
  color = mix(vec3(luma), color, uSaturation);

  float spec = specular(n, eye, uLight, uShininess, uDiffuseness)
             + 0.6 * specular(n, eye, vec3(1.0, 1.0, -1.0), uShininess * 0.6, uDiffuseness * 0.5);
  color += spec * (uBackside > 0.5 ? 0.35 : 1.0);

  float f = pow(1.0 + dot(eye, n), uFresnelPower);
  color = mix(color, vec3(1.0), f * (uBackside > 0.5 ? 0.25 : 0.55));

  color += vec3(0.004, 0.005, 0.007);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`

    function makeGlassMaterial(backside, refractPower) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uTexture: { value: null },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uIorR: { value: 1.15 },
          uIorY: { value: 1.16 },
          uIorG: { value: 1.18 },
          uIorC: { value: 1.22 },
          uIorB: { value: 1.22 },
          uIorP: { value: 1.22 },
          uRefractPower: { value: refractPower },
          uChromatic: { value: 0.5 },
          uSaturation: { value: 1.08 },
          uShininess: { value: 90 },
          uDiffuseness: { value: 0.02 },
          uFresnelPower: { value: 5.0 },
          uLight: { value: new THREE.Vector3(-1, 1, 1) },
          uBackside: { value: backside }
        },
        vertexShader: glassVertex,
        fragmentShader: glassFragment,
        side: backside > 0.5 ? THREE.BackSide : THREE.FrontSide
      })
    }
    const backMat = makeGlassMaterial(1, 0.22)
    const frontMat = makeGlassMaterial(0, 0.30)

    /* Render targets (drawing-buffer size, HalfFloat, linear colour space) */
    const rtBack = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
    const rtFront = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })

    /* Layout: cube behind the "New" line, scaled to viewport */
    function layoutCube() {
      const fovRad = camera.fov * Math.PI / 180
      const visH = 2 * Math.tan(fovRad / 2) * camera.position.z
      const visW = visH * camera.aspect
      const bs = (cubeMesh && cubeMesh.geometry.boundingSphere) || { radius: 1, center: new THREE.Vector3() }
      /* desired cube diameter in screen pixels */
      const px = Math.min(H * 0.44, W * (mobile ? 0.8 : 0.34))
      const s = (px / H) * visH / bs.radius
      pivot.scale.setScalar(s)
      /* 水平居中；垂直方向把模型中心抬到背景巨字的中心（两者共用 TEXT_CY） */
      const cx = 0
      const cy = (0.5 - TEXT_CY(mobile)) * visH
      pivot.position.set(cx - bs.center.x * s, cy - bs.center.y * s, 0)
    }

    /* GLB merge: weld + atlas-merge every mesh into one watertight geometry */
    function setCubeGeometry(geometry) {
      if (disposed) { geometry.dispose(); return }
      if (cubeMesh) spinner.remove(cubeMesh)
      geometry.computeBoundingSphere()
      cubeMesh = new THREE.Mesh(geometry, frontMat)
      spinner.add(cubeMesh)
      layoutCube()
      setLoaderProgress(1, '就绪')
      if (loaderEl) loaderEl.classList.add('done')
    }

    function fallbackGeometry() {
      return new RoundedBoxGeometry(1, 1, 1, 6, 0.18)
    }

    /* 模型加载：真实下载进度 + 停滞看门狗；单源无进展自动切换下一个兜底源 */
    const LOAD_STALL_MS = 10000
    let attemptSeq = 0

    function loadModel(index) {
      if (index >= MODEL_URLS.length) {
        setCubeGeometry(fallbackGeometry())
        return
      }
      const attempt = ++attemptSeq
      const stale = () => disposed || attempt !== attemptSeq
      let settled = false
      let watchdog = 0

      function settle() {
        settled = true
        if (watchdog) { clearTimeout(watchdog); watchdog = 0 }
      }

      /* 一段时间内没有任何数据到达（如远程源不可达）就切换下一个源，避免永远停在加载 */
      function armWatchdog() {
        if (settled || stale()) return
        if (watchdog) clearTimeout(watchdog)
        watchdog = setTimeout(() => {
          if (stale() || settled) return
          settle()
          console.warn('[Hero] 模型源加载停滞（' + MODEL_URLS[index] + '），尝试下一个源')
          loadModel(index + 1)
        }, LOAD_STALL_MS)
      }

      let pseudo = 0 /* 服务器未返回 Content-Length 时的平滑伪进度 */
      setLoaderProgress(0, index === 0 ? '正在加载模型' : '正在切换备用源')
      armWatchdog()

      const gltfLoader = new GLTFLoader()
      gltfLoader.load(
        MODEL_URLS[index],
        (gltf) => {
          if (stale() || settled) return
          settle()
          if (disposed) return
          setLoaderProgress(0.95, '正在处理')
          /* 先让浏览器绘制一次进度，再执行可能耗时的网格合并 */
          setTimeout(() => {
            if (stale() || disposed) return
            try {
              let geometry = null
              gltf.scene.traverse((child) => {
                if (!child.isMesh || !child.geometry) return
                let g = child.geometry.clone()
                if (!g.index && g.attributes.position) g = mergeVertices(g, 1e-4)
                const uv = g.attributes.uv
                if (!uv) {
                  const count = g.attributes.position.count
                  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2))
                }
                g.deleteAttribute('color')
                g.deleteAttribute('tangent')
                g.deleteAttribute('skinIndex')
                g.deleteAttribute('skinWeight')
                child.updateWorldMatrix(true, false)
                g.applyMatrix4(child.matrixWorld)
                const parts = []
                for (const key of Object.keys(g.attributes)) {
                  if (key !== 'position' && key !== 'normal' && key !== 'uv') g.deleteAttribute(key)
                }
                if (g.index) parts.push(g.toNonIndexed())
                else parts.push(g)
                geometry = geometry ? mergeGeometries([geometry, ...parts], false) : mergeGeometries(parts, false)
              })
              if (geometry && geometry.attributes.position && geometry.attributes.position.count > 0) {
                const merged = mergeVertices(geometry, 1e-4)
                if (!merged.attributes.normal) merged.computeVertexNormals()
                setCubeGeometry(merged)
              } else {
                setCubeGeometry(fallbackGeometry())
              }
            } catch (err) {
              console.warn('[Hero] GLB 网格合并失败，回退程序化几何体：', err)
              setCubeGeometry(fallbackGeometry())
            }
          }, 0)
        },
        (xhr) => {
          if (stale() || settled) return
          armWatchdog() /* 有数据到达就重置停滞计时 */
          if (xhr && xhr.total > 0) {
            /* 已知体积：真实下载进度，映射到 0–90%，余量留给解析与合并 */
            setLoaderProgress(Math.min(xhr.loaded / xhr.total, 1) * 0.9)
          } else if (xhr && xhr.loaded > 0) {
            /* 未知体积：按已到达数据平滑逼近 90% 封顶 */
            pseudo += (0.9 - pseudo) * 0.2
            setLoaderProgress(pseudo)
          }
        },
        (err) => {
          if (stale() || settled) return
          settle()
          console.warn('[Hero] 模型源加载失败（' + MODEL_URLS[index] + '），尝试下一个源：', err && err.message)
          loadModel(index + 1)
        }
      )
    }

    let cubeMesh = null
    loadModel(0)

    /* Resize: update headline texture, renderer, render targets, layout */
    function onResize() {
      W = host.clientWidth || window.innerWidth
      H = host.clientHeight || window.innerHeight
      mobile = W < 768 || W / H < 1
      camera.aspect = W / H
      camera.updateProjectionMatrix()
      redrawHeadlines()
      renderer.setPixelRatio(DPR())
      renderer.setSize(W, H)
      const dpr = DPR()
      rtBack.setSize(Math.round(W * dpr), Math.round(H * dpr))
      rtFront.setSize(Math.round(W * dpr), Math.round(H * dpr))
      backMat.uniforms.uResolution.value.set(W * dpr, H * dpr)
      frontMat.uniforms.uResolution.value.set(W * dpr, H * dpr)
      layoutCube()
    }

    /* Interaction: drag with inertia + idle drift（换页时模型绕 Y 轴缓转半圈，见 spinOnSlide） */
    let targetRotX = spinner.rotation.x
    let targetRotY = spinner.rotation.y
    let targetRotZ = spinner.rotation.z
    let idle = 0
    let spinning = false
    let spin = null /* 换页自转动画状态：{ from, total, t, dur } */
    const SPIN_S = 1.1        /* 自转时长（秒） */
    const SPIN_TURN = Math.PI /* 自转幅度：半圈，慢起慢收不突兀 */
    function spinEase(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2 }

    const prevAngle = { x: 0, y: 0 }
    function onPointerDown(e) {
      canvas.classList.add('dragging')
      canvas.setPointerCapture(e.pointerId)
      prevAngle.x = e.clientX
      prevAngle.y = e.clientY
      spinning = false
      spin = null /* 拖拽打断自转，直接接管模型 */
      idle = 0
    }
    function onPointerMove(e) {
      if (!canvas.classList.contains('dragging')) return
      const dx = e.clientX - prevAngle.x
      const dy = e.clientY - prevAngle.y
      prevAngle.x = e.clientX
      prevAngle.y = e.clientY
      targetRotY = spinner.rotation.y + dx * 0.006
      targetRotX = spinner.rotation.x + dy * 0.004
    }
    function onPointerUp(e) {
      if (!canvas.classList.contains('dragging')) return
      canvas.classList.remove('dragging')
      try { canvas.releasePointerCapture(e.pointerId) } catch { /* already released */ }
      spinning = true
    }

    /* 换页自转：随翻页方向绕 Y 轴缓转（easeInOut 慢起慢收），渲染循环按时间逐帧推进；
       自转进行中忽略新触发——连点箭头/节点只转一次，不再叠加多圈 */
    function spinOnSlide(dir) {
      if (spin) return /* 上一次自转未结束：忽略新触发，页面照常切换 */
      spin = { from: targetRotY, total: SPIN_TURN * dir, t: 0, dur: SPIN_S }
      spinning = true /* 自转期间挂起闲置漂移 */
      idle = 0
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('resize', onResize)

    /* 幻灯片分页：3 个圆点对应 3 页内容，箭头、圆点与底部时间线共用同一套轮换 */
    const dotsWrap = dotsRef.current
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.dot')) : []
    let slideIndex = dots.findIndex((d) => d.classList.contains('active'))
    if (slideIndex < 0) slideIndex = 0

    /* 底部时间线与标语：整条时间线像传送带一样平移，当前节点锁在屏幕正中，标语同向横滑 */
    const timelineWrap = timelineRef.current
    const timelineNodes = timelineWrap ? Array.from(timelineWrap.querySelectorAll('.timeline-node')) : []
    const timelineCaptions = timelineWrap ? Array.from(timelineWrap.querySelectorAll('.timeline-caption-item')) : []
    const timelineStrip = timelineWrap ? timelineWrap.querySelector('.timeline-strip') : null
    const timelineFill = timelineWrap ? timelineWrap.querySelector('.timeline-fill') : null
    const taglinesWrap = taglinesRef.current
    const taglineItems = taglinesWrap ? Array.from(taglinesWrap.querySelectorAll('.tagline-item')) : []

    function syncTimeline(dir) {
      timelineNodes.forEach((node, i) => node.classList.toggle('active', i === slideIndex))
      timelineCaptions.forEach((cap, i) => cap.classList.toggle('active', i === slideIndex))
      taglineItems.forEach((item, i) => {
        item.classList.toggle('active', i === slideIndex)
        /* 已看过的句子停在左侧屏外、待看的停在右侧屏外，激活句滑入正中 */
        if (i === slideIndex) item.removeAttribute('data-side')
        else item.setAttribute('data-side', i < slideIndex ? 'passed' : 'next')
        item.setAttribute('aria-hidden', i === slideIndex ? 'false' : 'true')
      })
      if (timelineStrip) {
        /* 平移整条线：把第 slideIndex 个节点送到屏幕正中（50% = 行宽一半，--seg = 节点间距） */
        timelineStrip.style.transform = 'translateX(calc(50% - ' + slideIndex + ' * var(--seg)))'
      }
      if (timelineFill) {
        /* 走过的段点亮：从第 1 个节点到当前节点，亮段右端随节点一起停在屏幕正中 */
        timelineFill.style.width = 'calc(' + slideIndex + ' * var(--seg))'
      }
      startHeadlineFade(SLIDES[slideIndex].bg, dir)
    }

    function setActiveDot(index) {
      if (!dots.length) return
      const wrapped = ((index % dots.length) + dots.length) % dots.length
      const dir = wrapped === slideIndex ? 0 : wrapped > slideIndex ? 1 : -1
      if (dir) spinOnSlide(dir) /* 箭头 / 圆点 / 时间线节点翻页时，模型随方向自转一圈 */
      slideIndex = wrapped
      dots.forEach((d, i) => d.classList.toggle('active', i === slideIndex))
      syncTimeline(dir)
    }

    /* 跳到第 index 页：模型始终居中不动，标语 / 时间线 / 巨字一起横向传送（前进从右至左） */
    function goToSlide(index) {
      if (!dots.length) return
      const wrapped = ((index % dots.length) + dots.length) % dots.length
      setActiveDot(wrapped)
    }

    const onPrev = () => goToSlide(slideIndex - 1)
    const onNext = () => goToSlide(slideIndex + 1)
    const prevBtn = prevRef.current
    const nextBtn = nextRef.current
    if (prevBtn) prevBtn.addEventListener('click', onPrev)
    if (nextBtn) nextBtn.addEventListener('click', onNext)

    function onDotClick(e) {
      const btn = e.target.closest('.dot')
      if (!btn) return
      const index = dots.indexOf(btn)
      if (index >= 0) goToSlide(index)
    }
    if (dotsWrap) dotsWrap.addEventListener('click', onDotClick)

    /* 点击时间线节点同样跳转对应页：方向键、圆点、时间线三个入口保持一致 */
    function onTimelineClick(e) {
      const btn = e.target.closest('.timeline-node')
      if (!btn) return
      const index = timelineNodes.indexOf(btn)
      if (index >= 0) goToSlide(index)
    }
    if (timelineWrap) timelineWrap.addEventListener('click', onTimelineClick)
    syncTimeline(1) /* 初始与默认激活圆点对齐：整条时间线自右侧滑入，第 1 个节点停在屏幕正中 */

    /* Render loop: 1) bg+scene -> rtBack  2) back faces -> rtFront  3) front faces to screen */
    let rafId = 0
    const clock = new THREE.Clock()

    function render() {
      const dt = Math.min(clock.getDelta(), 0.05)

      idle += dt
      if (idle > 3 && !spinning) targetRotY += dt * 0.08

      /* 换页自转：按 easeInOut 逐帧推进目标角（慢起慢收），结束后交还给闲置漂移 */
      if (spin) {
        spin.t = Math.min(spin.dur, spin.t + dt)
        targetRotY = spin.from + spin.total * spinEase(spin.t / spin.dur)
        if (spin.t >= spin.dur) spin = null
      }

      const lerp = 1 - Math.pow(0.001, dt)
      spinner.rotation.x += (targetRotX - spinner.rotation.x) * lerp
      spinner.rotation.y += (targetRotY - spinner.rotation.y) * lerp
      spinner.rotation.z += (targetRotZ - spinner.rotation.z) * lerp

      if (spinning && Math.abs(targetRotY - spinner.rotation.y) < 0.001) spinning = false

      /* 背景巨字过渡：推进混色 + 横向位移，结束时把目标字落定到 A 通道 */
      if (headlineFade >= 0) {
        headlineFade = Math.min(1, headlineFade + dt / HEADLINE_FADE_S)
        const t = headlineFade
        const eased = t * t * (3 - 2 * t) /* smoothstep，与整页横移联动 */
        bgMat.uniforms.uMix.value = eased
        /* 旧字向 out 方向滑出、新字自 in 方向滑入（位移与混色同进度，与标语/时间线同向） */
        bgMat.uniforms.uShiftA.value.set(
          headlineDir.out[0] * HEADLINE_SLIDE_UV * eased,
          headlineDir.out[1] * HEADLINE_SLIDE_UV * eased
        )
        bgMat.uniforms.uShiftB.value.set(
          headlineDir.in[0] * HEADLINE_SLIDE_UV * (1 - eased),
          headlineDir.in[1] * HEADLINE_SLIDE_UV * (1 - eased)
        )
        if (headlineFade >= 1) commitHeadline()
      }

      /* Pass 1: rtBack = background only (what the back faces refract) */
      renderer.setRenderTarget(rtBack)
      renderer.clear()
      renderer.render(bgScene, camera)

      /* Pass 2: rtFront = background + refracted back faces */
      renderer.setRenderTarget(rtFront)
      renderer.clear()
      renderer.render(bgScene, camera)
      if (cubeMesh) {
        cubeMesh.material = backMat
        backMat.uniforms.uTexture.value = rtBack.texture
        renderer.render(scene, camera)
      }

      /* Pass 3: screen = background + front faces refracting rtFront */
      renderer.setRenderTarget(null)
      renderer.clear()
      renderer.render(bgScene, camera)
      if (cubeMesh) {
        cubeMesh.material = frontMat
        frontMat.uniforms.uTexture.value = rtFront.texture
        renderer.render(scene, camera)
      }
    }

    function tick() {
      if (disposed) return
      rafId = requestAnimationFrame(tick)
      render()
    }

    /* Init layout now; redraw headline once Poppins is ready (blocked -> resolves immediately) */
    onResize()
    tick()

    const fontsSupported = typeof document !== 'undefined' && document.fonts && document.fonts.load
    let fontsDone = false
    function onFontsLoaded() {
      if (fontsDone || disposed) return
      fontsDone = true
      redrawHeadlines()
    }
    if (fontsSupported) {
      document.fonts.load('800 100px Poppins').then(onFontsLoaded, onFontsLoaded)
      document.fonts.ready.then(onFontsLoaded, onFontsLoaded)
      document.fonts.addEventListener('loadingdone', onFontsLoaded)
    }

    /* Cleanup: cancel loop, drop listeners, dispose GPU resources, remove canvas */
    return () => {
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      if (prevBtn) prevBtn.removeEventListener('click', onPrev)
      if (nextBtn) nextBtn.removeEventListener('click', onNext)
      if (dotsWrap) dotsWrap.removeEventListener('click', onDotClick)
      if (timelineWrap) timelineWrap.removeEventListener('click', onTimelineClick)
      if (fontsSupported) document.fonts.removeEventListener('loadingdone', onFontsLoaded)
      try {
        renderer.setRenderTarget(null)
        renderer.dispose()
        rtBack.dispose()
        rtFront.dispose()
        bgMat.dispose()
        backMat.dispose()
        frontMat.dispose()
        headlineTexA.dispose()
        headlineTexB.dispose()
        bgMesh.geometry.dispose()
        if (cubeMesh) cubeMesh.geometry.dispose()
      } catch (err) {
        console.warn('[Hero] 资源清理警告：', err)
      }
      canvas.remove()
    }
  }, [])

  return (
    <section className="hero" id="hero">
      <div className="scene-host" ref={hostRef} />
      <div className="ui">
        <h1 className="sr-only">小虫的个人主页 · 前端向全栈的学习与生长</h1>
        <header className="nav">
          <a href="#/" className="logo"><i className="logo-mark" /><b>小</b><span>虫</span></a>
          <ul className="nav-links">
            <li><a href="#/">首页</a></li>
            <li><a href="#/learn">学习文档</a></li>
            <li><a href="#">联系我</a></li>
          </ul>
        </header>
        <div className="arrows">
          <button ref={prevRef} className="arrow" type="button" aria-label="上一页">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button ref={nextRef} className="arrow" type="button" aria-label="下一页">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
        <nav className="dots" ref={dotsRef} aria-label="幻灯片">
          <button className="dot active" type="button" aria-label="第 1 页" />
          <button className="dot" type="button" aria-label="第 2 页" />
          <button className="dot" type="button" aria-label="第 3 页" />
        </nav>
        <div className="taglines" ref={taglinesRef} aria-live="polite">
          {SLIDES.map((slide, i) => (
            <p
              key={slide.word}
              className="tagline-item"
              aria-hidden="true"
            >
              {slide.tagline[0]}<br /><strong>{slide.tagline[1]}</strong>
            </p>
          ))}
        </div>
        <span className="cta-note">个人学习记录</span>
        <div className="timeline" ref={timelineRef} aria-label="学习记录时间线">
          <div className="timeline-strip">
            <span className="timeline-track" aria-hidden="true" />
            <span className="timeline-fill" aria-hidden="true" />
            {SLIDES.map((item, i) => (
              <button
                key={item.word}
                className="timeline-node"
                type="button"
                style={{ left: 'calc(' + i + ' * var(--seg))' }}
                aria-label={'第 ' + (i + 1) + ' 页 · ' + item.word + '：' + item.text}
              >
                <span className="timeline-word" aria-hidden="true">{item.word}</span>
                <i className="timeline-dot" aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="timeline-caption">
            {SLIDES.map((item) => (
              <span key={item.word} className="timeline-caption-item">{item.text}</span>
            ))}
          </p>
        </div>
        <div
          className="loader"
          ref={loaderRef}
          role="progressbar"
          aria-label="模型加载进度"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
        >
          <span className="loader-label" ref={loaderLabelRef}>正在加载模型</span>
          <div className="loader-bar" aria-hidden="true">
            <div className="loader-fill" ref={loaderFillRef} />
          </div>
          <span className="loader-percent" ref={loaderPercentRef} aria-hidden="true">0%</span>
        </div>
      </div>
    </section>
  )
}

export default Hero