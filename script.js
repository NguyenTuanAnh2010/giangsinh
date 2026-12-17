/* ====================== CẤU HÌNH — CHỈNH Ở ĐÂY ====================== */
const NOEL_CFG = {
  zoom: { pc: 1.45, mobile: 1.3 }, /* độ phóng to cây thông (1 = như cũ) */
  lift: 0.07, /* đẩy cây lên cao (tỉ lệ chiều cao màn hình, 0 = như cũ) */
  spin: 0.1, /* tốc độ xoay cây (rad/giây, 0 = đứng yên) */
  photos: [ /* ảnh treo trên cây — bạn thay bằng ảnh của mình (đặt trong thư mục photos/) */
    "photos/1.jpg", "photos/2.jpg", "photos/3.jpg",
    "photos/4.jpg", "photos/5.jpg", "photos/6.jpg",
  ],
  name: "Bạn thân yêu", /* tên người nhận chạy quanh cây (khi dùng Firebase sẽ lấy từ tài khoản) */
  firebase: {
    apiKey: "AIzaSyDf8S04tXohLbd5K37nMypK2jg84pLgDXQ",
    authDomain: "merrychristmas-55398.firebaseapp.com",
    projectId: "merrychristmas-55398",
    storageBucket: "merrychristmas-55398.firebasestorage.app",
    messagingSenderId: "761134727255",
    appId: "1:761134727255:web:b5a0f95ca250d44a54e312",
  },
  notices: ["Xin chào bạn 👋", "Bạn hãy mở quà để xem lời nhắn 🎁", "Merry Christmas 🎄"],
  startDelay: 4200, /* ms chờ trước khi hiện thông báo 1 */
  wishes: [ /* lời chúc chạy trong tấm thiệp, mỗi phần tử là một dòng */
    "Gửi bạn thân yêu,",
    "Giáng sinh năm nay mình chỉ muốn nói rằng: được quen bạn là một món quà tuyệt vời.",
    "Chúc bạn an lành, thật nhiều niềm vui, và mọi điều bạn mong ước sẽ thành sự thật.",
    "Merry Christmas! ❤",
  ],
};

/* Âm thanh dùng chung cho cả hai bản (mã gốc giữ nguyên, chỉ trỏ AUDIO_SRC về đây) */
const AUDIO_DATA = "last-christmas.mp3"

/* Nhận diện thiết bị: điện thoại / máy tính bảng -> bản điện thoại, còn lại -> bản PC */
function isMobileDevice() {
  const ua = navigator.userAgent || "";
  if (/Android|iPhone|iPod|iPad|Mobile|Windows Phone|Opera Mini/i.test(ua)) return true;
  if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return true; /* iPadOS */
  return matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 820;
}

/* ======================= BẢN PC (code gốc NOEL_DÀNH_CHO_PC) ======================= */
function runPC() {
        const W = 672,
          H = 1495;
        const R = Math.random,
          U = (a, b) => a + R() * (b - a),
          TAU = Math.PI * 2;
        const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
          sstep = (a, b, x) => {
            x = clamp((x - a) / (b - a), 0, 1);
            return x * x * (3 - 2 * x);
          };
        const easeBack = (x) => {
          x = clamp(x, 0, 1);
          const c = 1.70158;
          return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
        };
        const mkCanvas = (w, h) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          return c;
        };
        const tex = (c) => {
          const t = new THREE.CanvasTexture(c);
          t.encoding = THREE.sRGBEncoding;
          t.anisotropy = 4;
          return t;
        };

        const stage = document.getElementById("stage"),
          canvas = document.getElementById("gl"),
          tint = document.getElementById("tint"),
          veil = document.getElementById("veil");
        const renderer = new THREE.WebGLRenderer(
          Object.assign(
            {
              canvas,
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            },
            window.__gl ? { context: window.__gl } : {},
          ),
        );
        renderer.setClearColor(0x000000, 0);
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x0a0814, 0);
        const camera = new THREE.PerspectiveCamera(46, W / H, 0.5, 120);
        const CAM_TARGET = new THREE.Vector3(0, 2.1, 0);
        let VW = W,
          VH = H,
          CAMD = 24,
          SPX = 9,
          snowN = 2300,
          crN = 420,
          rainN = 3600;
        const FLY = { ax: 3, ay: 4, yc: 7 };
        const HT = Math.tan((23 * Math.PI) / 180);
        function fit() {
          const w = Math.max(1, Math.floor(innerWidth)),
            h = Math.max(1, Math.floor(innerHeight)),
            a = w / h;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);

          const fw = Math.min(w, (h * W) / H),
            fh = (fw * H) / W,
            ft = (h - fh) / 2,
            fl = (w - fw) / 2;
          drawBackdrop(w, h, fl, ft, fw, fh);

          const ppu = (0.66 * fw) / 4.6,
            bottom = Math.min(h, ft + fh),
            vis = Math.min(fh, h),
            treePx = 7 * ppu,
            cy = bottom - 0.06 * vis - treePx / 2;
          CAMD = h / ppu / (2 * HT);
          {
            const halfW = w / 2 / ppu,
              halfH = h / 2 / ppu,
              scry = 3.35 + (cy - h / 2) / ppu,
              kk = (CAMD - 3.5) / CAMD;
            FLY.ax = (clamp(halfW * 0.7, 2.2, 9) * kk) / NOEL_ZOOM();
            FLY.ay = (clamp(halfH * 0.4, 2.6, 6.5) * kk) / NOEL_ZOOM();
            FLY.yc = scry + halfH * 0.05;
          }
          camera.aspect = a;
          NOEL_SETVIEW(camera, CAM_TARGET, CAMD, w, h, -(cy - h / 2));
          camera.updateProjectionMatrix();
          VW = w;
          VH = h;
          SPX = clamp((CAMD + 6) * HT * a * 1.05, 7, 26);
          const k = (SPX / 9) * (SPX / 9);
          snowN = Math.min(SN, Math.floor(2300 * k));
          crN = Math.min(CN, Math.floor(420 * k));
          rainN = Math.min(RN, Math.floor(3600 * k));
          if (typeof reseed === "function") reseed();
        }

        const backCanvas = mkCanvas(2, 2),
          backTex = new THREE.CanvasTexture(backCanvas);
        backTex.encoding = THREE.sRGBEncoding;
        backTex.minFilter = THREE.LinearFilter;
        backTex.generateMipmaps = false;
        scene.background = backTex;
        function rng(a) {
          return () => {
            a |= 0;
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }
        function drawBackdrop(w, h) {
          const c = backCanvas;
          c.width = w;
          c.height = h;
          const g = c.getContext("2d"),
            r = rng(11);
          const sky = g.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#02020a");
          sky.addColorStop(0.55, "#07061a");
          sky.addColorStop(0.85, "#110a22");
          sky.addColorStop(1, "#1b0f29");
          g.fillStyle = sky;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < Math.floor((w * h) / 7000); i++) {
            g.fillStyle = `rgba(255,240,255,${0.15 + r() * 0.5})`;
            g.fillRect(r() * w, r() * h * 0.6, 1, 1);
          }
          const hg = g.createRadialGradient(
            w * 0.5,
            h * 0.92,
            0,
            w * 0.5,
            h * 0.92,
            Math.max(w, h) * 0.5,
          );
          hg.addColorStop(0, "rgba(140,60,110,.2)");
          hg.addColorStop(1, "rgba(140,60,110,0)");
          g.fillStyle = hg;
          g.fillRect(0, 0, w, h);
          backTex.needsUpdate = true;
        }

        const hemi = new THREE.HemisphereLight(0xb596e0, 0x2a1c30, 0.5);
        scene.add(hemi);
        const key = new THREE.DirectionalLight(0xff9a62, 1.0);
        key.position.set(7, 6, 9);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        Object.assign(key.shadow.camera, {
          left: -7,
          right: 7,
          top: 8,
          bottom: -4,
          near: 1,
          far: 40,
        });
        key.shadow.bias = -0.0006;
        key.shadow.normalBias = 0.03;
        scene.add(key);
        scene.add(key.target);
        const fill = new THREE.DirectionalLight(0x7a6ad8, 0.5);
        fill.position.set(-7, 5, -4);
        scene.add(fill);
        const warm = new THREE.PointLight(0xff8a5c, 1.6, 9, 1.6);
        warm.position.set(0, 2.4, 0);
        scene.add(warm);
        const pinkL = new THREE.PointLight(0xff3a5a, 0.9, 6, 2);
        pinkL.position.set(1.6, 1.4, 1.6);
        scene.add(pinkL);
        const blueL = new THREE.PointLight(0x6a9bff, 0.7, 6, 2);
        blueL.position.set(-1.8, 3.2, 1.2);
        scene.add(blueL);

        let ENV = null;
        try {
          const pm = new THREE.PMREMGenerator(renderer),
            es = new THREE.Scene(),
            gc = mkCanvas(8, 256),
            g = gc.getContext("2d"),
            gr = g.createLinearGradient(0, 0, 0, 256);
          gr.addColorStop(0, "#bcd4ff");
          gr.addColorStop(0.5, "#ffe9cf");
          gr.addColorStop(0.55, "#7a5a44");
          gr.addColorStop(1, "#2a1d16");
          g.fillStyle = gr;
          g.fillRect(0, 0, 8, 256);
          es.add(
            new THREE.Mesh(
              new THREE.SphereGeometry(40, 32, 16),
              new THREE.MeshBasicMaterial({
                map: new THREE.CanvasTexture(gc),
                side: THREE.BackSide,
              }),
            ),
          );
          for (const [x, y, z, c] of [
            [10, 12, 8, 4],
            [-12, 6, 6, 2.2],
            [0, 10, -12, 2.5],
          ]) {
            const b = new THREE.Mesh(
              new THREE.PlaneGeometry(14, 8),
              new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
            );
            b.material.color.setScalar(c);
            b.position.set(x, y, z);
            b.lookAt(0, 0, 0);
            es.add(b);
          }
          ENV = pm.fromScene(es, 0.03).texture;
        } catch (e) {
          ENV = null;
        }
        const shiny = (o) => {
          o = Object.assign({}, o);
          if (!ENV) {
            o.metalness = Math.min(o.metalness || 0, 0.2);
            o.roughness = Math.max(o.roughness || 0.3, 0.3);
          }
          const m = new THREE.MeshPhysicalMaterial(o);
          if (ENV) {
            m.envMap = ENV;
            m.envMapIntensity = o.envMapIntensity || 1.3;
          }
          return m;
        };
        const std = (c, o = {}) =>
          new THREE.MeshStandardMaterial(
            Object.assign({ color: c, roughness: 0.75, metalness: 0 }, o),
          );

        function glowTex(stops) {
          const c = mkCanvas(128, 128),
            g = c.getContext("2d"),
            gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          stops.forEach(([p, col]) => gr.addColorStop(p, col));
          g.fillStyle = gr;
          g.fillRect(0, 0, 128, 128);
          return new THREE.CanvasTexture(c);
        }
        const GLOW = glowTex([
          [0, "rgba(255,255,255,1)"],
          [0.18, "rgba(255,255,255,.7)"],
          [0.5, "rgba(255,255,255,.15)"],
          [1, "rgba(255,255,255,0)"],
        ]);
        function flakeTex(crystal) {
          const c = mkCanvas(64, 64),
            g = c.getContext("2d");
          g.translate(32, 32);
          if (!crystal) {
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
            gr.addColorStop(0, "rgba(255,255,255,1)");
            gr.addColorStop(0.45, "rgba(255,255,255,.7)");
            gr.addColorStop(1, "rgba(255,255,255,0)");
            g.fillStyle = gr;
            g.fillRect(-32, -32, 64, 64);
          } else {
            g.strokeStyle = "rgba(255,255,255,.95)";
            g.lineWidth = 2.2;
            g.lineCap = "round";
            for (let i = 0; i < 6; i++) {
              g.rotate(Math.PI / 3);
              g.beginPath();
              g.moveTo(0, 0);
              g.lineTo(0, 26);
              g.moveTo(0, 14);
              g.lineTo(7, 20);
              g.moveTo(0, 14);
              g.lineTo(-7, 20);
              g.stroke();
            }
          }
          return new THREE.CanvasTexture(c);
        }
        function frondTex() {
          const c = mkCanvas(256, 256),
            g = c.getContext("2d");
          g.translate(128, 256);
          g.lineCap = "round";
          g.strokeStyle = "#2a1d10";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -255);
          g.stroke();
          for (let i = 0; i < 88; i++) {
            const y = -4 - i * 2.85,
              k = 1 - i / 105,
              len = (24 + 86 * k) * (0.85 + Math.random() * 0.3);
            for (const sd of [-1, 1]) {
              const a = 0.5 + Math.random() * 0.4,
                x2 = sd * len * Math.cos(a),
                y2 = y - len * Math.sin(a);
              g.strokeStyle = `hsl(${118 + Math.random() * 20},${42 + Math.random() * 22}%,${12 + Math.random() * 16}%)`;
              g.lineWidth = 3.6;
              g.beginPath();
              g.moveTo(0, y);
              g.lineTo(x2, y2);
              g.stroke();
              g.strokeStyle = `hsl(${112 + Math.random() * 24},${48 + Math.random() * 20}%,${26 + Math.random() * 20}%)`;
              g.lineWidth = 1.8;
              g.beginPath();
              g.moveTo(
                sd * len * 0.25 * Math.cos(a),
                y - len * 0.25 * Math.sin(a),
              );
              g.lineTo(x2, y2);
              g.stroke();
            }
          }
          return tex(c);
        }
        function snowFrondTex() {
          const c = mkCanvas(256, 256),
            g = c.getContext("2d");
          g.translate(128, 256);
          g.lineCap = "round";
          g.strokeStyle = "#2a1d10";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -255);
          g.stroke();
          for (let i = 0; i < 80; i++) {
            const y = -4 - i * 3.1,
              k = 1 - i / 100,
              len = (22 + 80 * k) * (0.85 + Math.random() * 0.3);
            for (const sd of [-1, 1]) {
              const a = 0.5 + Math.random() * 0.4,
                x2 = sd * len * Math.cos(a),
                y2 = y - len * Math.sin(a);
              g.strokeStyle = `hsl(${130 + Math.random() * 25},${32 + Math.random() * 18}%,${12 + Math.random() * 14}%)`;
              g.lineWidth = 3.4;
              g.beginPath();
              g.moveTo(0, y);
              g.lineTo(x2, y2);
              g.stroke();
            }
          }
          for (let i = 0; i < 34; i++) {
            const y = -10 - Math.random() * 235,
              sp = 34 + (1 - -y / 256) * 58,
              x = (Math.random() - 0.5) * sp * 1.2,
              rw = 11 + Math.random() * 20,
              rh = 6 + Math.random() * 10,
              gr = g.createRadialGradient(x, y - 2, 1, x, y, rw);
            gr.addColorStop(0, "rgba(255,255,255,.98)");
            gr.addColorStop(0.6, "rgba(236,243,255,.95)");
            gr.addColorStop(1, "rgba(200,215,245,0)");
            g.fillStyle = gr;
            g.beginPath();
            g.ellipse(x, y, rw, rh, (Math.random() - 0.5) * 0.5, 0, TAU);
            g.fill();
          }
          return tex(c);
        }
        function barkTex() {
          const c = mkCanvas(128, 256),
            g = c.getContext("2d");
          g.fillStyle = "#4a3322";
          g.fillRect(0, 0, 128, 256);
          for (let i = 0; i < 260; i++) {
            g.strokeStyle = `rgba(${(20 + Math.random() * 50) | 0},${(12 + Math.random() * 30) | 0},8,${0.2 + Math.random() * 0.4})`;
            g.lineWidth = 1 + Math.random() * 3;
            const x = Math.random() * 128;
            g.beginPath();
            g.moveTo(x, 0);
            g.bezierCurveTo(x + 8, 80, x - 8, 170, x + 4, 256);
            g.stroke();
          }
          const t = tex(c);
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          return t;
        }
        function paperTex(base, kind, accent) {
          const c = mkCanvas(128, 128),
            g = c.getContext("2d");
          g.fillStyle = base;
          g.fillRect(0, 0, 128, 128);
          g.fillStyle = accent;
          g.strokeStyle = accent;
          if (kind === 0) {
            for (let i = -4; i < 12; i++) {
              g.globalAlpha = 0.5;
              g.fillRect(i * 16, 0, 6, 128);
            }
          } else if (kind === 1) {
            for (let y = 0; y < 8; y++)
              for (let x = 0; x < 8; x++) {
                g.globalAlpha = 0.55;
                g.beginPath();
                g.arc(x * 16 + (y % 2) * 8 + 4, y * 16 + 8, 3.4, 0, TAU);
                g.fill();
              }
          } else {
            g.globalAlpha = 0.6;
            g.lineWidth = 2;
            for (let y = 0; y < 3; y++)
              for (let x = 0; x < 3; x++) {
                g.save();
                g.translate(x * 44 + 22, y * 44 + 22);
                for (let i = 0; i < 3; i++) {
                  g.rotate(Math.PI / 3);
                  g.beginPath();
                  g.moveTo(0, -11);
                  g.lineTo(0, 11);
                  g.stroke();
                }
                g.restore();
              }
          }
          const t = tex(c);
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          return t;
        }

        const world = new THREE.Group();
        scene.add(world);
        let baseGlow = null;
        {
          const ac = mkCanvas(256, 256),
            g = ac.getContext("2d"),
            gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.45, "#cfcfcf");
          gr.addColorStop(0.8, "#3a3a3a");
          gr.addColorStop(1, "#000");
          g.fillStyle = gr;
          g.fillRect(0, 0, 256, 256);
          const bc = mkCanvas(256, 256),
            b = bc.getContext("2d");
          b.fillStyle = "#808080";
          b.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 900; i++) {
            const x = Math.random() * 256,
              y = Math.random() * 256,
              r = 4 + Math.random() * 16,
              l = (100 + Math.random() * 100) | 0,
              gg = b.createRadialGradient(x, y, 0, x, y, r);
            gg.addColorStop(0, `rgba(${l},${l},${l},.5)`);
            gg.addColorStop(1, "rgba(128,128,128,0)");
            b.fillStyle = gg;
            b.fillRect(x - r, y - r, r * 2, r * 2);
          }
          const bump = new THREE.CanvasTexture(bc);
          bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
          const ground = new THREE.Mesh(
            new THREE.CircleGeometry(7, 64),
            new THREE.MeshStandardMaterial({
              color: 0x3b3552,
              roughness: 0.95,
              alphaMap: new THREE.CanvasTexture(ac),
              transparent: true,
              bumpMap: bump,
              bumpScale: 1.2,
            }),
          );
          ground.rotation.x = -Math.PI / 2;
          ground.receiveShadow = true;
          world.add(ground);
          const mound = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 12),
            std(0xf6f8ff, { roughness: 0.95 }),
          );
          mound.scale.set(2.4, 0.22, 2.4);
          mound.position.y = 0.02;
          mound.receiveShadow = true;
          world.add(mound);
          const gcv = mkCanvas(256, 256),
            gg = gcv.getContext("2d"),
            gr2 = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
          gr2.addColorStop(0, "rgba(255,70,100,.9)");
          gr2.addColorStop(0.45, "rgba(255,90,120,.42)");
          gr2.addColorStop(1, "rgba(255,90,120,0)");
          gg.fillStyle = gr2;
          gg.fillRect(0, 0, 256, 256);
          baseGlow = new THREE.Mesh(
            new THREE.PlaneGeometry(7.5, 7.5),
            new THREE.MeshBasicMaterial({
              map: new THREE.CanvasTexture(gcv),
              transparent: true,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              toneMapped: false,
              opacity: 0,
            }),
          );
          baseGlow.rotation.x = -Math.PI / 2;
          baseGlow.position.y = 0.05;
          world.add(baseGlow);
        }

        const treeG = new THREE.Group();
        world.add(treeG);
        const BASE_Y = 0.55,
          TREE_H = 5.8;
        const profileR = (y) =>
          1.95 * Math.pow(1 - clamp((y - BASE_Y) / TREE_H, 0, 1), 1.0) + 0.05;
        const FT = frondTex();
        const fgeo = new THREE.PlaneGeometry(1, 1, 1, 5);
        fgeo.translate(0, 0.5, 0);
        fgeo.rotateX(-Math.PI / 2);
        {
          const p = fgeo.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const l = -p.getZ(i);
            p.setY(i, p.getY(i) - 0.36 * l * l);
          }
          fgeo.computeVertexNormals();
        }
        const fmat = new THREE.MeshStandardMaterial({
          map: FT,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
          roughness: 0.85,
          metalness: 0,
        });
        const FR = [];
        for (let k = 0; k < 15; k++) {
          const u0 = k / 15,
            ty = BASE_Y + u0 * TREE_H * 0.95,
            R0 = profileR(ty),
            nb = Math.round(16 + R0 * 17);
          for (let layer = 0; layer < (u0 < 0.8 ? 2 : 1); layer++) {
            const nbl = layer ? Math.round(nb * 0.8) : nb;
            for (let b = 0; b < nbl; b++) {
              const a = ((b + U(-0.3, 0.3)) / nbl) * TAU + k * 0.7 + layer * 0.5,
                L = R0 * U(0.78, 1.12) + 0.12,
                y0 = ty + U(-0.06, 0.06) - layer * 0.17,
                droop = 0.16 + (1 - u0) * 0.22,
                nf = Math.max(4, Math.round(L * 3.3));
              for (let f = 0; f < nf; f++) {
                const s = (f + 0.5) / nf,
                  r = 0.1 + s * L;
                for (const side of f % 2 ? [0, -0.55, 0.55] : [0, 0.6, -0.6]) {
                  const aa = a + side * (0.42 / Math.max(0.5, r)),
                    len = (0.62 + (1 - s) * 0.42) * (0.75 + 0.3 * (1 - u0));
                  FR.push({
                    x: r * Math.cos(a),
                    y: y0 - droop * s * 0.5,
                    z: r * Math.sin(a),
                    yaw: Math.atan2(-Math.cos(aa), -Math.sin(aa)),
                    pitch: -(droop + s * 0.12) + U(-0.14, 0.14),
                    roll: U(-0.5, 0.5),
                    sx: U(0.6, 1.0) * (0.9 + (1 - u0) * 0.3),
                    sz: len * U(0.9, 1.15),
                    s,
                    u0,
                    snow: R() < 0.1 + 0.42 * s,
                  });
                }
              }
            }
          }
        }
        for (let i = 0; i < 26; i++) {
          const a = U(0, TAU),
            r = U(0.02, 0.08);
          FR.push({
            x: r * Math.cos(a),
            y: BASE_Y + TREE_H * 0.93 + U(0, 0.15),
            z: r * Math.sin(a),
            yaw: Math.atan2(-Math.cos(a), -Math.sin(a)),
            pitch: U(0.55, 1.25),
            roll: U(-0.5, 0.5),
            sx: U(0.3, 0.45),
            sz: U(0.35, 0.6),
            s: 0.9,
            u0: 0.97,
          });
        }
        const SNT = snowFrondTex();
        const smat = new THREE.MeshStandardMaterial({
          map: SNT,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
          roughness: 1,
          metalness: 0,
          emissive: 0x1b2a55,
          emissiveIntensity: 0.28,
        });
        const LC = [
          [1, 0.28, 0.34],
          [1, 0.58, 0.28],
          [0.35, 0.9, 0.5],
          [0.4, 0.62, 1],
          [1, 0.5, 0.8],
          [1, 0.86, 0.5],
        ];
        {
          const d = new THREE.Object3D(),
            col = new THREE.Color();
          const mk = (list, mat, texm) => {
            const im = new THREE.InstancedMesh(fgeo, mat, list.length);
            im.castShadow = true;
            im.receiveShadow = true;
            im.customDepthMaterial = new THREE.MeshDepthMaterial({
              depthPacking: THREE.RGBADepthPacking,
              map: texm,
              alphaTest: 0.42,
            });
            list.forEach((f, i) => {
              d.position.set(f.x, f.y, f.z);
              d.rotation.set(f.pitch, f.yaw, f.roll, "YXZ");
              d.scale.set(f.sx, 1, f.sz);
              d.updateMatrix();
              im.setMatrixAt(i, d.matrix);
              if (mat === smat) {
                const l = LC[Math.floor(R() * LC.length)],
                  k = U(0.06, 0.32) * (1 - f.u0 * 0.45),
                  sh = (0.72 + 0.28 * f.s) * 1.08;
                col.setRGB(
                  (0.93 + k * (l[0] - 0.93)) * sh,
                  (0.96 + k * (l[1] - 0.96)) * sh,
                  (1 + k * (l[2] - 1)) * sh,
                );
              } else {
                const br =
                  (0.45 + 0.55 * f.s) * (0.8 + 0.2 * f.u0) * U(0.85, 1.05);
                col.setRGB(br * U(0.9, 1.05), br, br * U(0.8, 1));
              }
              im.setColorAt(i, col);
            });
            im.instanceMatrix.needsUpdate = true;
            im.instanceColor.needsUpdate = true;
            treeG.add(im);
            return im;
          };
          mk(
            FR.filter((f) => !f.snow),
            fmat,
            FT,
          );
          mk(
            FR.filter((f) => f.snow),
            smat,
            SNT,
          );
        }
        const inner = new THREE.Mesh(
          new THREE.ConeGeometry(1.4, 5.0, 28, 1, true),
          std(0x081a0e, { side: THREE.DoubleSide, roughness: 1 }),
        );
        inner.position.y = BASE_Y + 2.4;
        treeG.add(inner);
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.3, 1.4, 16),
          std(0xffffff, { map: barkTex(), roughness: 0.95 }),
        );
        trunk.position.y = 0.5;
        trunk.castShadow = true;
        treeG.add(trunk);

        const decor = new THREE.Group();
        world.add(decor);
        const tipOf = (f) => {
          const dx = -Math.cos(f.pitch) * Math.sin(f.yaw),
            dz = -Math.cos(f.pitch) * Math.cos(f.yaw),
            dy = Math.sin(f.pitch),
            l = f.sz;
          return new THREE.Vector3(
            f.x + dx * l,
            f.y + dy * l - 0.3,
            f.z + dz * l,
          );
        };
        {
          const cand = FR.filter((f) => f.s > 0.55 && f.u0 > 0.04 && f.u0 < 0.9),
            pal = [0xd2202e, 0xf0c24a, 0xdfe6f2, 0x3f78e0, 0xe0407f, 0x35a36a],
            groups = pal.map(() => []);
          for (let i = 0; i < 34; i++) {
            const f = cand[Math.floor(R() * cand.length)];
            groups[i % pal.length].push({
              p: tipOf(f),
              r: U(0.12, 0.2) * (1 - f.u0 * 0.35),
            });
          }
          const sg = new THREE.SphereGeometry(1, 28, 20),
            d = new THREE.Object3D();
          groups.forEach((arr, gi) => {
            const m = shiny({
                color: pal[gi],
                roughness: gi === 2 ? 0.12 : 0.18,
                metalness: gi === 1 || gi === 2 ? 1 : 0.55,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
              }),
              im = new THREE.InstancedMesh(sg, m, arr.length);
            im.castShadow = true;
            arr.forEach((o, i) => {
              d.position.copy(o.p);
              d.position.y -= o.r * 0.95;
              d.rotation.set(0, 0, 0);
              d.scale.setScalar(o.r);
              d.updateMatrix();
              im.setMatrixAt(i, d.matrix);
            });
            decor.add(im);
            const cap = new THREE.InstancedMesh(
              new THREE.CylinderGeometry(0.25, 0.3, 0.5, 10),
              shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.25 }),
              arr.length,
            );
            arr.forEach((o, i) => {
              d.position.copy(o.p);
              d.position.y += o.r * 0.08;
              d.scale.setScalar(o.r * 0.42);
              d.updateMatrix();
              cap.setMatrixAt(i, d.matrix);
            });
            decor.add(cap);
          });

          const beadN = 380,
            beads = new THREE.InstancedMesh(
              new THREE.SphereGeometry(0.05, 12, 8),
              shiny({ color: 0xf3d27a, metalness: 1, roughness: 0.2 }),
              beadN,
            );
          for (let i = 0; i < beadN; i++) {
            const u = i / beadN,
              y = BASE_Y + 0.5 + u * TREE_H * 0.88,
              r = profileR(y) * 0.9 + 0.15,
              a = u * TAU * 6.5 + 0.6;
            d.position.set(
              r * Math.cos(a),
              y - 0.05 * Math.sin(i),
              r * Math.sin(a),
            );
            d.scale.setScalar(1);
            d.rotation.set(0, 0, 0);
            d.updateMatrix();
            beads.setMatrixAt(i, d.matrix);
          }
          decor.add(beads);
        }

        const lights = new THREE.Group();
        world.add(lights);
        const BULBS = [];
        {
          const pts = [],
            N = 130,
            cols = [
              0xff2a2a, 0xff2a2a, 0xff9a2a, 0xffd84a, 0x35e06a, 0x35e06a,
              0x4d8dff, 0x4d8dff, 0xff5ab4,
            ];
          const bg = new THREE.SphereGeometry(0.085, 12, 8),
            gm = new THREE.SpriteMaterial({
              map: GLOW,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            });
          for (let i = 0; i < N; i++) {
            const u = i / (N - 1),
              y = BASE_Y + 0.3 + u * TREE_H * 0.9,
              r = profileR(y) * 1.05 + 0.3,
              a = u * TAU * 8.5;
            const p = new THREE.Vector3(
              r * Math.cos(a),
              y - 0.05 * Math.sin(u * 80),
              r * Math.sin(a),
            );
            pts.push(p);
            const c = cols[Math.floor(R() * cols.length)],
              b = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: c }));
            b.position.copy(p);
            b.material.toneMapped = false;
            lights.add(b);
            const sp = new THREE.Sprite(gm.clone());
            sp.material.color.setHex(c);
            sp.position.copy(p);
            sp.scale.setScalar(0.8);
            lights.add(sp);
            BULBS.push({ b, sp, ph: U(0, TAU), sp0: U(2.2, 4.2) });
          }
          const wire = new THREE.Mesh(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(pts),
              500,
              0.012,
              5,
            ),
            std(0x0e2a14, { roughness: 0.6 }),
          );
          lights.add(wire);
        }

        const starG = new THREE.Group();
        starG.position.set(0, BASE_Y + TREE_H + 0.32, 0);
        world.add(starG);
        {
          const sh = new THREE.Shape(),
            R1 = 0.42,
            R2 = 0.18;
          for (let i = 0; i < 10; i++) {
            const a = Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? R2 : R1;
            i
              ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r)
              : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          sh.closePath();
          const geo = new THREE.ExtrudeGeometry(sh, {
            depth: 0.12,
            bevelEnabled: true,
            bevelThickness: 0.04,
            bevelSize: 0.04,
            bevelSegments: 3,
          });
          geo.translate(0, 0, -0.06);
          const star = new THREE.Mesh(
            geo,
            shiny({
              color: 0xffd76a,
              metalness: 1,
              roughness: 0.22,
              emissive: 0x8a5a10,
              emissiveIntensity: 0.8,
            }),
          );
          star.castShadow = true;
          starG.add(star);
          const g1 = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: GLOW,
              color: 0xffe6a0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            }),
          );
          g1.scale.setScalar(3);
          starG.add(g1);
          starG.userData = { star, g1 };
          const sl = new THREE.PointLight(0xffd98a, 1.2, 6, 1.8);
          sl.position.set(0, 0, 0.5);
          starG.add(sl);
        }

        const signCanvas = mkCanvas(1024, 256),
          signTex = tex(signCanvas);
        function drawSign() {
          const c = signCanvas,
            g = c.getContext("2d");
          g.clearRect(0, 0, 1024, 256);
          g.font =
            "700 120px 'Dancing Script','Segoe Script','Brush Script MT','Apple Chancery',cursive";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.lineJoin = "round";
          for (const [b, col] of [
            [44, "rgba(255,120,190,.95)"],
            [20, "rgba(255,170,215,.95)"],
            [0, "#fff"],
          ]) {
            g.shadowColor = "rgba(255,150,205,1)";
            g.shadowBlur = b;
            g.fillStyle =
              col === "#fff"
                ? (() => {
                    const gr = g.createLinearGradient(0, 60, 0, 200);
                    gr.addColorStop(0, "#fff");
                    gr.addColorStop(1, "#ffd1e6");
                    return gr;
                  })()
                : col;
            g.fillText("Merry Christmas", 512, 132, 760);
          }
          signTex.needsUpdate = true;
        }
        drawSign();
        if (document.fonts && document.fonts.load)
          document.fonts
            .load("700 100px 'Dancing Script'", "Băng")
            .then(drawSign)
            .catch(() => {});
        // Chữ Băng Băng cỡ lớn nằm sau cây thông: nền trong suốt, chỉ còn chữ phát sáng.
        const heroSign = (() => {
          const mat = new THREE.MeshBasicMaterial({
            map: signTex,
            transparent: true,
            depthWrite: false,
            depthTest: true,
            toneMapped: false,
            opacity: 0,
          });
          const m = new THREE.Mesh(new THREE.PlaneGeometry(32, 8), mat);
          m.position.set(0, 6.2, -4.2);
          m.renderOrder = -2;
          world.add(m);
          return m;
        })();

        const giftsG = new THREE.Group();
        world.add(giftsG);
        [
          [200, 2.45, [0.85, 0.7, 0.75], 25, "#d62839", 0, "#ffffff", 0xffd54a],
          [250, 2.4, [0.7, 0.9, 0.7], -15, "#1f6fe0", 1, "#ffffff", 0xffffff],
          [320, 2.5, [0.95, 0.65, 0.8], 40, "#16a05a", 2, "#ffffff", 0xe63946],
          [10, 2.4, [0.7, 0.58, 0.7], 10, "#f4b400", 0, "#d62839", 0xd62839],
          [80, 2.5, [0.78, 0.7, 0.78], -30, "#8e44ad", 1, "#ffffff", 0xffd54a],
          [140, 2.4, [0.6, 0.5, 0.6], 20, "#ff5fa2", 2, "#ffffff", 0xffffff],
          [40, 2.5, [0.66, 0.58, 0.66], -20, "#e63946", 1, "#ffffff", 0xffd54a],
          [110, 2.55, [0.85, 0.6, 0.7], 35, "#1f6fe0", 2, "#ffffff", 0xffd54a],
          [170, 2.45, [0.7, 0.74, 0.7], -10, "#16a05a", 0, "#ffffff", 0xffd54a],
          [290, 2.5, [0.62, 0.52, 0.62], 15, "#f4b400", 1, "#d62839", 0xe63946],
        ].forEach(([deg, dist, sz, yaw, base, kind, acc, rib], i) => {
          const g = new THREE.Group(),
            a = (deg * Math.PI) / 180;
          g.position.set(
            Math.cos(a) * dist * 0.94,
            sz[1] / 2,
            Math.sin(a) * dist * 0.94,
          );
          g.rotation.y = (yaw * Math.PI) / 180;
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(...sz),
            std(0xffffff, {
              map: paperTex(base, kind, acc),
              emissive: 0xffffff,
              emissiveMap: paperTex(base, kind, acc),
              emissiveIntensity: 0.3,
              roughness: 0.42,
            }),
          );
          box.castShadow = box.receiveShadow = true;
          g.add(box);
          const rm = shiny({
              color: rib,
              emissive: rib,
              emissiveIntensity: 0.3,
              roughness: 0.3,
              metalness: 0.4,
              envMapIntensity: 0.9,
            }),
            w = 0.13;
          for (const [bx, by, bz] of [
            [sz[0] + 0.012, sz[1] + 0.012, w],
            [w, sz[1] + 0.012, sz[2] + 0.012],
            [sz[0] + 0.012, w, sz[2] + 0.012],
          ]) {
            if ((bx === sz[0] + 0.012 && bz === w) || bx === w) {
            }
            const r = new THREE.Mesh(new THREE.BoxGeometry(bx, by, bz), rm);
            r.castShadow = true;
            g.add(r);
          }
          for (const sg of [-1, 1]) {
            const l = new THREE.Mesh(
              new THREE.TorusGeometry(0.17, 0.055, 12, 24),
              rm,
            );
            l.position.set(sg * 0.17, sz[1] / 2 + 0.09, 0);
            l.rotation.set(0, 0, sg * 0.9);
            l.scale.set(1, 1.3, 1);
            l.castShadow = true;
            g.add(l);
          }
          const k = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), rm);
          k.position.y = sz[1] / 2 + 0.09;
          g.add(k);
          g.userData.i = i;
          giftsG.add(g);
        });

        const SPH = new THREE.SphereGeometry(1, 24, 16),
          CYL = new THREE.CylinderGeometry(1, 1, 1, 16),
          CON = new THREE.ConeGeometry(1, 1, 16);
        const part = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
          const o = new THREE.Mesh(geo, m);
          o.position.set(x, y, z);
          o.scale.set(sx, sy, sz);
          o.castShadow = true;
          parent.add(o);
          return o;
        };
        const tube = (parent, pts, r, m) => {
          const o = new THREE.Mesh(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
              16,
              r,
              6,
            ),
            m,
          );
          o.castShadow = true;
          parent.add(o);
          return o;
        };
        function mkReindeer(rud = true) {
          const g = new THREE.Group(),
            fur = std(
              rud
                ? 0x8a5a34
                : [0x7a4e2e, 0x9a6a40, 0x6e4a30][Math.floor(Math.random() * 3)],
              { roughness: 0.96 },
            ),
            cream = std(0xecd8b6, { roughness: 0.96 }),
            dark = std(0x2a1a12),
            legs = [];
          part(g, SPH, fur, 0, 0.66, 0, 0.56, 0.28, 0.25);
          part(g, SPH, cream, 0.3, 0.6, 0, 0.24, 0.22, 0.2);
          part(g, SPH, fur, -0.32, 0.68, 0, 0.26, 0.26, 0.24);
          const neck = part(g, CYL, fur, 0.52, 0.9, 0, 0.1, 0.5, 0.1);
          neck.rotation.z = -0.65;
          part(g, SPH, fur, 0.74, 1.12, 0, 0.19, 0.14, 0.12);
          part(g, SPH, cream, 0.9, 1.07, 0, 0.13, 0.085, 0.085);
          const nose = part(
            g,
            SPH,
            rud
              ? new THREE.MeshBasicMaterial({ color: 0xff2a2a })
              : std(0x3a2418),
            1.0,
            1.08,
            0,
            0.05,
            0.05,
            0.05,
          );
          nose.material.toneMapped = !rud;
          if (rud) {
            const ng = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: GLOW,
                color: 0xff3030,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                transparent: true,
              }),
            );
            ng.position.set(1.0, 1.08, 0);
            ng.scale.setScalar(0.5);
            g.add(ng);
          }
          if (rud) {
            const nl = new THREE.PointLight(0xff3a3a, 0.6, 2.5, 2);
            nl.position.set(1.05, 1.08, 0);
            g.add(nl);
          }
          for (const sd of [-1, 1]) {
            part(g, SPH, dark, 0.8, 1.16, sd * 0.07, 0.025, 0.025, 0.02);
            const ear = part(
              g,
              CON,
              fur,
              0.68,
              1.25,
              sd * 0.12,
              0.05,
              0.14,
              0.03,
            );
            ear.rotation.x = sd * 0.7;
            const am = std(0xcdb08a, { roughness: 0.8 });
            tube(
              g,
              [
                [0.7, 1.22, sd * 0.06],
                [0.62, 1.5, sd * 0.16],
                [0.52, 1.78, sd * 0.14],
                [0.5, 2.0, sd * 0.2],
              ],
              0.018,
              am,
            );
            tube(
              g,
              [
                [0.62, 1.5, sd * 0.16],
                [0.78, 1.62, sd * 0.22],
                [0.86, 1.78, sd * 0.25],
              ],
              0.013,
              am,
            );
            tube(
              g,
              [
                [0.54, 1.74, sd * 0.14],
                [0.34, 1.86, sd * 0.2],
                [0.26, 2.0, sd * 0.22],
              ],
              0.013,
              am,
            );
          }
          for (const [x, z, ph] of [
            [0.34, 0.13, 0],
            [0.34, -0.13, Math.PI],
            [-0.36, 0.13, Math.PI * 0.5],
            [-0.36, -0.13, Math.PI * 1.5],
          ]) {
            const hip = new THREE.Group();
            hip.position.set(x, 0.55, z);
            g.add(hip);
            part(hip, CYL, fur, 0, -0.17, 0, 0.055, 0.34, 0.055);
            const knee = new THREE.Group();
            knee.position.y = -0.34;
            hip.add(knee);
            part(knee, CYL, fur, 0, -0.17, 0, 0.04, 0.34, 0.04);
            part(knee, SPH, dark, 0.01, -0.35, 0, 0.06, 0.04, 0.05);
            legs.push({ hip, knee, ph });
          }
          part(g, SPH, cream, -0.6, 0.78, 0, 0.07, 0.07, 0.07);
          const band = new THREE.Mesh(
            new THREE.TorusGeometry(0.27, 0.025, 8, 28),
            std(0xb3121f),
          );
          band.rotation.y = Math.PI / 2;
          band.position.set(0.12, 0.64, 0);
          band.scale.set(1, 1.02, 0.95);
          g.add(band);
          const gold = shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.25 });
          for (let i = -2; i <= 2; i++)
            part(
              g,
              SPH,
              gold,
              0.12,
              0.64 - 0.27 * Math.cos(i * 0.3),
              i * 0.07,
              0.035,
              0.035,
              0.035,
            );
          g.userData.legs = legs;
          return g;
        }
        function mkSanta() {
          const g = new THREE.Group(),
            red = std(0xc8161f, { roughness: 0.65 }),
            fur = std(0xfafafa, { roughness: 1 }),
            skin = std(0xf2b79a, { roughness: 0.6 }),
            blk = std(0x15110f, { roughness: 0.5 });
          part(g, SPH, red, 0, 0.26, 0, 0.24, 0.3, 0.21);
          part(g, CYL, blk, 0, 0.2, 0, 0.245, 0.045, 0.215);
          part(
            g,
            new THREE.BoxGeometry(1, 1, 1),
            shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.3 }),
            0.0,
            0.2,
            0.215,
            0.07,
            0.06,
            0.02,
          );
          part(g, CYL, fur, 0, 0.08, 0, 0.235, 0.05, 0.205);
          part(g, CYL, fur, 0, 0.3, 0.2, 0.04, 0.55, 0.03);
          part(g, SPH, skin, 0.04, 0.62, 0, 0.11, 0.11, 0.1);
          part(g, SPH, fur, 0.09, 0.55, 0, 0.1, 0.09, 0.085);
          part(g, SPH, fur, 0.12, 0.57, 0.0, 0.06, 0.025, 0.12);
          part(g, SPH, skin, 0.14, 0.63, 0, 0.02, 0.02, 0.02);
          for (const sd of [-1, 1]) {
            part(g, SPH, blk, 0.13, 0.66, sd * 0.04, 0.012, 0.012, 0.012);
            part(g, SPH, fur, 0.12, 0.69, sd * 0.045, 0.03, 0.012, 0.03);
            part(
              g,
              SPH,
              skin,
              0.12,
              0.6,
              sd * 0.06,
              0.022,
              0.022,
              0.02,
            ).material = std(0xf29a96);
          }
          const hat = part(g, CON, red, -0.02, 0.82, 0, 0.12, 0.34, 0.12);
          hat.rotation.z = 0.5;
          part(
            g,
            new THREE.TorusGeometry(1, 0.3, 8, 20),
            fur,
            0.04,
            0.71,
            0,
            0.115,
            0.115,
            0.115,
          ).rotation.x = Math.PI / 2;
          part(g, SPH, fur, -0.17, 0.9, 0, 0.045, 0.045, 0.045);
          for (const sd of [-1, 1]) {
            const arm = part(g, CYL, red, 0.12, 0.38, sd * 0.2, 0.06, 0.3, 0.06);
            arm.rotation.z = -1.0;
            part(g, SPH, fur, 0.24, 0.3, sd * 0.2, 0.06, 0.06, 0.06);
            const leg = part(g, CYL, red, 0, 0.0, sd * 0.14, 0.07, 0.3, 0.07);
            leg.position.set(0.05, 0.05, sd * 0.15);
            leg.rotation.z = 0.2;
            part(g, SPH, blk, 0.1, -0.12, sd * 0.15, 0.12, 0.07, 0.075);
          }

          const sackMat = std(0x9f2634, { roughness: 0.92 });
          const sack = part(
            g,
            SPH,
            sackMat,
            -0.27,
            0.39,
            -0.19,
            0.31,
            0.39,
            0.27,
          );
          sack.rotation.z = -0.12;
          const sackTop = part(
            g,
            SPH,
            std(0x7f1d2b, { roughness: 0.9 }),
            -0.25,
            0.66,
            -0.18,
            0.24,
            0.13,
            0.22,
          );
          part(g, SPH, fur, -0.25, 0.73, -0.17, 0.25, 0.055, 0.23);

          for (const sd of [-1, 1])
            tube(
              g,
              [
                [-0.12, 0.53, -0.12],
                [-0.18, 0.72, -0.08],
                [-0.08, 0.82, -0.02],
                [0.02, 0.66, 0.02],
              ],
              0.035,
              sackMat,
            );
          const giftCols = [0x45a6e8, 0xf0c34b, 0x58b978, 0xd66ad0];
          for (let i = 0; i < 4; i++) {
            const box = part(
              g,
              new THREE.BoxGeometry(1, 1, 1),
              std(giftCols[i], { roughness: 0.55 }),
              -0.25 + (i % 2) * 0.16,
              0.78 + Math.floor(i / 2) * 0.025,
              -0.17 + (i % 2) * 0.12,
              0.105,
              0.12,
              0.105,
            );
            box.rotation.z = (i - 1.5) * 0.12;
            const ribbon = part(
              g,
              new THREE.BoxGeometry(1, 1, 1),
              shiny({ color: 0xffe5a2, metalness: 0.65, roughness: 0.3 }),
              box.position.x,
              0.78 + Math.floor(i / 2) * 0.025,
              -0.17 + (i % 2) * 0.12,
              0.018,
              0.125,
              0.112,
            );
          }
          return g;
        }
        const chars = new THREE.Group();
        world.add(chars);
        const team = [];
        for (let i = 0; i < 4; i++) {
          const r = mkReindeer(i === 0);
          if (i === 0) {
            const sa = mkSanta();
            sa.position.set(-0.04, 0.84, 0);
            r.add(sa);
          }
          const g = new THREE.Group();
          g.add(r);
          g.scale.setScalar(1.15);
          g.rotation.order = "YZX";
          chars.add(g);
          team.push({ g, r });
        }
        const santaG = team[0].g,
          reindeer = team[0].r,
          _a = new THREE.Vector3(),
          _b = new THREE.Vector3();
        const reinGeo = new THREE.BufferGeometry();
        reinGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(new Float32Array(36), 3),
        );
        const reinLine = new THREE.LineSegments(
          reinGeo,
          new THREE.LineBasicMaterial({ color: 0xe9c46a }),
        );
        reinLine.frustumCulled = false;
        world.add(reinLine);
        function mkTrail(color, n, size) {
          const pos = new Float32Array(n * 3).fill(-50),
            g = new THREE.BufferGeometry();
          g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          const p = new THREE.Points(
            g,
            new THREE.PointsMaterial({
              map: GLOW,
              color,
              size,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          p.frustumCulled = false;
          world.add(p);
          return { p, pos, n, hist: [], acc: 0 };
        }
        function updTrail(T, x, y, z, dt, on) {
          T.acc += dt;
          if (T.acc > 0.028 && dt > 0) {
            T.acc = 0;
            T.hist.unshift([x, y, z]);
            if (T.hist.length > T.n) T.hist.pop();
          }
          for (let i = 0; i < T.n; i++) {
            const h = T.hist[i];
            if (!h || !on) {
              T.pos[i * 3 + 1] = -50;
              continue;
            }
            const j = (i + 1) * 0.012;
            T.pos[i * 3] = h[0] + Math.sin(i * 7 + t * 3) * j * 3;
            T.pos[i * 3 + 1] = h[1] + Math.cos(i * 5 + t * 2) * j * 3;
            T.pos[i * 3 + 2] = h[2] + Math.sin(i * 3) * j * 3;
          }
          T.p.geometry.attributes.position.needsUpdate = true;
        }
        const trailS = mkTrail(0xffd98a, 48, 0.22);

        const BASE_M = {
          t0: 3.4,
          laps: 3,
          w: 1.7,
          dir: 1,
          ax: 1,
          ay: 0.9,
          oy: 0.4,
          z0: 3.7,
          zA: 0.5,
          th0: Math.PI / 2,
          R: 2.85,
          wo: 0.55,
          phi0: Math.PI / 2,
          hop: 0.06,
          hopF: 5,
          yaw: 0,
          pitch: 0,
          fly: 1,
          px: undefined,
        };
        const TEAM_M = team.map((q, i) =>
            Object.assign({ g: q.g, lagI: i, lag: 0 }, BASE_M),
          ),
          SANTA_M = TEAM_M[0];
        function flyPose(m, te) {
          const th = m.th0 + m.dir * m.w * te,
            sc = 1 + 1.4 * (1 - sstep(0, 2, te));
          return {
            x: FLY.ax * m.ax * sc * Math.cos(th),
            y: FLY.yc + m.oy + FLY.ay * m.ay * sc * Math.sin(th),
            z: m.z0 + m.zA * Math.sin(th * 0.8),
          };
        }
        function orbitPose(m, tt) {
          const phi = m.phi0 + m.dir * m.wo * tt;
          return { x: m.R * Math.cos(phi), y: m.y0 || 0, z: m.R * Math.sin(phi) };
        }
        function blendPose(f, o, k) {
          const rf = Math.hypot(f.x, f.z),
            ro = Math.hypot(o.x, o.z),
            af = Math.atan2(f.z, f.x),
            ao = Math.atan2(o.z, o.x);
          let da = ao - af;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          const r = rf + (ro - rf) * k,
            a = af + da * k;
          return {
            x: r * Math.cos(a),
            z: r * Math.sin(a),
            y: f.y + (o.y - f.y) * k,
          };
        }
        function moveChar(m, dt) {
          const tt = t - (m.lag || 0),
            te = tt - m.t0;
          m.g.visible = te >= 0;
          if (te < 0) return false;
          const dur = (m.laps * TAU) / m.w,
            fly = flyPose(m, te),
            orb = orbitPose(
              m,
              tt - (m.hold ? clamp(te - dur - 2.8, 0, m.hold) : 0),
            ),
            k = sstep(0, 2.8, te - dur),
            P = k <= 0 ? fly : k >= 1 ? orb : blendPose(fly, orb, k);
          P.y += snowAt(P.x, P.z) * k;
          if (m.px === undefined) {
            m.px = P.x;
            m.py = P.y;
            m.pz = P.z;
          }
          if (dt > 1e-4) {
            const vx = (P.x - m.px) / dt,
              vy = (P.y - m.py) / dt,
              vz = (P.z - m.pz) / dt,
              sp = Math.hypot(vx, vz);
            m.vx = vx;
            if (sp > 0.05) {
              let d = Math.atan2(-vz, vx) - m.yaw;
              d = Math.atan2(Math.sin(d), Math.cos(d));
              m.yaw += d * Math.min(1, dt * 7);
            }
            m.pitch +=
              (Math.atan2(vy, Math.max(0.3, sp)) * 0.6 * (1 - k) - m.pitch) *
              Math.min(1, dt * 6);
          }
          m.px = P.x;
          m.py = P.y;
          m.pz = P.z;
          m.fly = 1 - k;
          m.g.position.set(
            P.x,
            P.y + Math.abs(Math.sin(t * m.hopF)) * m.hop * k,
            P.z,
          );
          m.g.rotation.set(0, m.yaw, m.pitch, "YZX");
          return true;
        }

        const SPK = [0, 1].map((g) => {
          const n = 230,
            pos = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) {
            const y = U(BASE_Y + 0.2, BASE_Y + TREE_H * 0.95),
              r = profileR(y) * U(0.7, 1.02) + 0.05,
              a = U(0, TAU);
            pos.set([r * Math.cos(a), y, r * Math.sin(a)], i * 3);
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          const p = new THREE.Points(
            geo,
            new THREE.PointsMaterial({
              map: GLOW,
              color: g ? 0xffd1e6 : 0xfff1c9,
              size: 0.2,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              opacity: 0,
            }),
          );
          world.add(p);
          return p;
        });

        const FN = 160,
          fPos = new Float32Array(FN * 3),
          fData = Array.from({ length: FN }, () => ({
            a: U(0, TAU),
            r: U(0.6, 3),
            y: U(0.2, 6),
            v: U(0.08, 0.3),
            ph: U(0, TAU),
          }));
        const fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
        const fire = new THREE.Points(
          fGeo,
          new THREE.PointsMaterial({
            map: GLOW,
            color: 0xffe2a8,
            size: 0.17,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.0,
          }),
        );
        fire.frustumCulled = false;
        world.add(fire);

        const SN = 12000,
          snowPos = new Float32Array(SN * 3),
          snowV = new Float32Array(SN),
          snowP = new Float32Array(SN);
        for (let i = 0; i < SN; i++) {
          snowPos[i * 3] = U(-SPX, SPX);
          snowPos[i * 3 + 1] = U(0, 15);
          snowPos[i * 3 + 2] = U(-9, 9);
          snowV[i] = U(0.5, 1.5);
          snowP[i] = U(0, TAU);
        }
        const snowGeo = new THREE.BufferGeometry();
        snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
        const snowPts = new THREE.Points(
          snowGeo,
          new THREE.PointsMaterial({
            map: flakeTex(false),
            size: 0.17,
            transparent: true,
            depthWrite: false,
            opacity: 0.95,
            color: 0xffffff,
          }),
        );
        snowPts.frustumCulled = false;
        world.add(snowPts);
        const CN = 1200,
          crPos = new Float32Array(CN * 3),
          crV = new Float32Array(CN),
          crP = new Float32Array(CN);
        for (let i = 0; i < CN; i++) {
          crPos[i * 3] = U(-SPX, SPX);
          crPos[i * 3 + 1] = U(0, 15);
          crPos[i * 3 + 2] = U(-8, 8);
          crV[i] = U(0.4, 1);
          crP[i] = U(0, TAU);
        }
        const crGeo = new THREE.BufferGeometry();
        crGeo.setAttribute("position", new THREE.BufferAttribute(crPos, 3));
        const crPts = new THREE.Points(
          crGeo,
          new THREE.PointsMaterial({
            map: flakeTex(true),
            size: 0.42,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
          }),
        );
        crPts.frustumCulled = false;
        world.add(crPts);
        const RN = 10000,
          rainPos = new Float32Array(RN * 6),
          rainV = new Float32Array(RN);
        for (let i = 0; i < RN; i++) {
          const x = U(-SPX, SPX),
            y = U(0, 15),
            z = U(-9, 9);
          rainPos.set([x, y, z, x, y + 1, z], i * 6);
          rainV[i] = U(20, 28);
        }
        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
        const rainMat = new THREE.LineBasicMaterial({
          color: 0xc4d6f0,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const rainL = new THREE.LineSegments(rainGeo, rainMat);
        rainL.frustumCulled = false;
        world.add(rainL);
        const RIP = 60,
          ripM = new THREE.InstancedMesh(
            new THREE.RingGeometry(0.06, 0.085, 20).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
            RIP,
          );
        ripM.frustumCulled = false;
        world.add(ripM);
        const ripples = Array.from({ length: RIP }, () => ({ x: 0, z: 0, a: 1 }));
        ripples.forEach((r) => (r.a = 1));

        const SPL = 420,
          splPos = new Float32Array(SPL * 3).fill(-50),
          splVel = new Float32Array(SPL * 3),
          splLife = new Float32Array(SPL);
        let splI = 0;
        const splGeo = new THREE.BufferGeometry();
        splGeo.setAttribute("position", new THREE.BufferAttribute(splPos, 3));
        const splPts = new THREE.Points(
          splGeo,
          new THREE.PointsMaterial({
            map: GLOW,
            color: 0xdbe8ff,
            size: 0.13,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
          }),
        );
        splPts.frustumCulled = false;
        world.add(splPts);
        function splash(x, z) {
          for (let n = 0; n < 3; n++) {
            const i = splI++ % SPL;
            splPos[i * 3] = x;
            splPos[i * 3 + 1] = 0.04;
            splPos[i * 3 + 2] = z;
            splVel[i * 3] = U(-1.1, 1.1);
            splVel[i * 3 + 1] = U(2.2, 4.2);
            splVel[i * 3 + 2] = U(-1.1, 1.1);
            splLife[i] = U(0.35, 0.6);
          }
        }
        const WX = { snow: 1, rain: 0, sun: 0 };
        let wxT = { snow: 1, rain: 0, sun: 0 },
          wxNext = 5.2,
          wxI = 0,
          gust = 0;
        const WXSEQ = [
          { snow: 0, rain: 1, sun: 0 },
          { snow: 1, rain: 0, sun: 0 },
          { snow: 0, rain: 0, sun: 1 },
          { snow: 1, rain: 0, sun: 0 },
        ];
        let D = 0,
          W_ = 0,
          drpAcc = 0;
        const snowAt = (x, z) => {
          const s = 0.4 + 0.6 * D;
          return D * snowH(x / s, z / s);
        };

        const snowH = (x, z) => {
          const r = Math.hypot(x, z),
            pr = sstep(5.9, 2.3, r),
            n =
              (Math.sin(x * 1.7 + 1.3) * Math.sin(z * 1.9 + 0.4) * 0.5 + 0.5) *
                0.6 +
              (Math.sin(x * 3.1 + z * 2.3) * 0.5 + 0.5) * 0.4;
          return 0.62 * pr * (0.55 + 0.45 * n);
        };
        const pile = (() => {
          const RS = 44,
            SG = 96,
            pos = [],
            idx = [],
            hf = snowH;
          pos.push(0, hf(0, 0), 0);
          for (let i = 1; i <= RS; i++) {
            const r = (5.9 * i) / RS;
            for (let j = 0; j < SG; j++) {
              const a = (j / SG) * TAU,
                x = r * Math.cos(a),
                z = r * Math.sin(a);
              pos.push(x, hf(x, z), z);
            }
          }
          for (let j = 0; j < SG; j++) idx.push(0, 1 + ((j + 1) % SG), 1 + j);
          for (let i = 1; i < RS; i++)
            for (let j = 0; j < SG; j++) {
              const a = 1 + (i - 1) * SG + j,
                b = 1 + (i - 1) * SG + ((j + 1) % SG),
                c = 1 + i * SG + j,
                d = 1 + i * SG + ((j + 1) % SG);
              idx.push(a, b, c, b, d, c);
            }
          const g = new THREE.BufferGeometry();
          g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          const m = new THREE.Mesh(
            g,
            new THREE.MeshStandardMaterial({
              color: 0xeaf0ff,
              roughness: 0.9,
              metalness: 0,
              emissive: 0x1a2040,
              emissiveIntensity: 0.35,
            }),
          );
          m.position.y = 0.012;
          m.receiveShadow = true;
          m.visible = false;
          world.add(m);
          return m;
        })();

        const snowClumps = (() => {
          const root = new THREE.Group(),
            mat = new THREE.MeshStandardMaterial({
              color: 0xf2f6ff,
              roughness: 0.94,
              metalness: 0,
              emissive: 0x263653,
              emissiveIntensity: 0.16,
            });
          const geo = new THREE.SphereGeometry(1, 16, 12),
            clusters = [];
          for (let i = 0; i < 58; i++) {
            const a = U(0, TAU),
              r = U(2.0, 6.15),
              x = Math.cos(a) * r,
              z = Math.sin(a) * r;
            const cl = new THREE.Group();
            cl.position.set(x, 0.025, z);
            root.add(cl);
            const count = 2 + Math.floor(R() * 3),
              base = U(0.18, 0.38);
            for (let j = 0; j < count; j++) {
              const rr = base * U(0.65, 1.25),
                o = new THREE.Mesh(geo, mat);
              o.position.set(U(-0.22, 0.22), rr * U(0.48, 0.78), U(-0.2, 0.2));
              o.scale.set(rr * U(1.0, 1.55), rr * U(0.65, 1.0), rr * U(0.9, 1.4));
              o.castShadow = true;
              o.receiveShadow = true;
              cl.add(o);
            }
            clusters.push({ cl, phase: U(0, TAU), factor: U(0.65, 1.25) });
          }
          world.add(root);
          root.visible = false;
          return { root, clusters };
        })();
        const puddle = new THREE.Mesh(
          new THREE.CircleGeometry(4.7, 56).rotateX(-Math.PI / 2),
          new THREE.MeshStandardMaterial({
            color: 0x1b2240,
            emissive: 0x1d3358,
            emissiveIntensity: 0.7,
            roughness: 0.08,
            metalness: 0.5,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        puddle.position.y = 0.006;
        world.add(puddle);

        const sunGroup = new THREE.Group();
        sunGroup.position.set(7.2, 13.8, -7);
        world.add(sunGroup);
        const sunCore = new THREE.Mesh(
          new THREE.SphereGeometry(1.05, 40, 32),
          new THREE.MeshBasicMaterial({
            color: 0xffe5a6,
            transparent: true,
            opacity: 0,
            toneMapped: false,
          }),
        );
        sunGroup.add(sunCore);
        const sunHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: GLOW,
            color: 0xffbd70,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0,
            toneMapped: false,
          }),
        );
        sunHalo.scale.set(10, 10, 1);
        sunGroup.add(sunHalo);
        const sunLight = new THREE.PointLight(0xffd18a, 0, 42, 1.5);
        sunGroup.add(sunLight);

        const cloudCanvas = document.createElement("canvas");
        cloudCanvas.width = 256;
        cloudCanvas.height = 128;
        const cg = cloudCanvas.getContext("2d");
        for (let i = 0; i < 18; i++) {
          const x = 18 + ((i * 47) % 230),
            y = 35 + ((i * 31) % 62),
            r = 22 + ((i * 13) % 35);
          const gr = cg.createRadialGradient(x, y, 2, x, y, r);
          gr.addColorStop(0, "rgba(95,108,132,.30)");
          gr.addColorStop(0.55, "rgba(105,119,145,.17)");
          gr.addColorStop(1, "rgba(120,135,160,0)");
          cg.fillStyle = gr;
          cg.fillRect(x - r, y - r, r * 2, r * 2);
        }
        const cloudTex = new THREE.CanvasTexture(cloudCanvas);
        cloudTex.colorSpace = THREE.SRGBColorSpace;
        const cloudBank = new THREE.Group();
        world.add(cloudBank);
        for (let i = 0; i < 7; i++) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: cloudTex,
              color: 0xc6d0df,
              transparent: true,
              opacity: 0,
              depthWrite: false,
              depthTest: false,
            }),
          );
          sp.position.set(-11 + i * 3.7, 16.5 + (i % 3) * 0.28, -4.8);
          sp.scale.set(7.8, 3.2, 1);
          cloudBank.add(sp);
        }
        const DRP = 160,
          drpPos = new Float32Array(DRP * 3).fill(-50),
          drpVel = new Float32Array(DRP),
          drpOn = new Uint8Array(DRP);
        let drpI = 0;
        const drpGeo = new THREE.BufferGeometry();
        drpGeo.setAttribute("position", new THREE.BufferAttribute(drpPos, 3));
        const drpPts = new THREE.Points(
          drpGeo,
          new THREE.PointsMaterial({
            map: GLOW,
            color: 0xd6e8ff,
            size: 0.11,
            transparent: true,
            depthWrite: false,
            opacity: 0.95,
          }),
        );
        drpPts.frustumCulled = false;
        world.add(drpPts);

        function reseed() {
          for (let i = 0; i < SN; i++) {
            snowPos[i * 3] = U(-SPX, SPX);
          }
          for (let i = 0; i < CN; i++) {
            crPos[i * 3] = U(-SPX, SPX);
          }
          for (let i = 0; i < RN; i++) {
            const x = U(-SPX, SPX);
            rainPos[i * 6] = x;
            rainPos[i * 6 + 3] = x;
          }
        }

        const _d = new THREE.Object3D(),
          _c = new THREE.Color();
        let t = 0,
          paused = false,
          last = null;
        const CLK = { veil: 4 };
        function place(obj, r, phi, dir, y) {
          obj.position.set(r * Math.cos(phi), y, r * Math.sin(phi));
          obj.rotation.y = Math.atan2(-Math.cos(phi) * dir, -Math.sin(phi) * dir);
        }
        function step(dt) {
          t += dt;

          const gT = sstep(0.15, 2.6, t),
            tr = 1 - Math.pow(1 - clamp((t - 0.15) / 2.3, 0, 1), 3);
          treeG.scale.set(0.35 + 0.65 * tr, tr + 0.001, 0.35 + 0.65 * tr);
          treeG.visible = t > 0.12;
          treeG.rotation.y = decor.rotation.y = lights.rotation.y = t * NOEL_CFG.spin + NOEL_ROT.a;
          const dr = sstep(1.6, 3.1, t);
          decor.scale.setScalar(Math.max(0.001, dr));
          decor.visible = dr > 0;
          const lt = sstep(1.9, 3.4, t);
          lights.visible = lt > 0;
          const sr = easeBack((t - 2.6) / 1);
          starG.scale.setScalar(Math.max(0.001, sr));
          const signPulse = 1 + 0.018 * Math.sin(t * 1.3),
            signBob = Math.sin(t * 1.3) * 0.012;
          heroSign.material.opacity = sstep(3.0, 3.8, t);
          heroSign.position.y = 6.2 + Math.sin(t * 1.3) * 0.12;
          heroSign.scale.setScalar(signPulse);
          const gg = clamp((t - 2.3) / 1.1, 0, 1);
          giftsG.children.forEach((g, i) => {
            const k = clamp(gg * 1.4 - i * 0.08, 0, 1);
            g.position.y =
              g.userData.h0 === undefined
                ? (g.userData.h0 = g.position.y)
                : g.userData.h0;
            {
              const cr = Math.cos(giftsG.rotation.y),
                sr = Math.sin(giftsG.rotation.y);
              g.position.y =
                g.userData.h0 +
                (1 - easeBack(k)) * 6 * (k < 1 ? 1 : 0) +
                snowAt(
                  g.position.x * cr + g.position.z * sr,
                  -g.position.x * sr + g.position.z * cr,
                ) *
                  0.85;
            }
          });
          giftsG.rotation.y = t * 0.12 + NOEL_ROT.a;
          giftsG.visible = t > 2.3;

          for (const k in WX) WX[k] += (wxT[k] - WX[k]) * Math.min(1, dt * 1.8);
          if (t >= wxNext) {
            wxT = WXSEQ[wxI++ % WXSEQ.length];
            wxNext = t + 5.2;
          }
          const rain = WX.rain * sstep(3, 4, t),
            snow = WX.snow * sstep(1, 3, t),
            sun = WX.sun * sstep(3, 4, t);
          const fa = 0;
          key.intensity = (0.6 + 0.6 * gT) * (1 - 0.35 * rain) + sun * 0.9;
          key.color.setRGB(1, 0.62 + 0.2 * sun, 0.4 + 0.3 * sun);
          hemi.intensity = 0.5 * (1 - 0.2 * rain) + sun * 0.15;
          warm.intensity = 1.6 * lt * (1 + 0.35 * rain);
          pinkL.intensity = 0.9 * lt;
          blueL.intensity = 0.7 * lt;
          if (baseGlow)
            baseGlow.material.opacity =
              0.6 * lt * (0.8 + 0.2 * Math.sin(t * 1.6));
          renderer.toneMappingExposure = 1.02 - 0.1 * rain + 0.05 * sun;
          scene.fog.density = 0.02 * rain;
          tint.style.background = `radial-gradient(ellipse at 90% 0%,rgba(255,196,120,${(0.32 * sun).toFixed(3)}),rgba(255,196,120,0) 65%),rgba(30,35,80,${(0.3 * rain).toFixed(3)})`;

          const melt =
            (Math.max(0, rain - 0.15) * 0.1 + Math.max(0, sun - 0.15) * 0.14) *
            (D > 0 ? 1 : 0);
          if (snow > 0.3) D = Math.min(1, D + 0.2 * dt * snow);
          if (melt > 0) D = Math.max(0, D - melt * dt);
          W_ =
            rain > 0.15 || melt > 0
              ? Math.min(1, W_ + dt * 0.7)
              : Math.max(0, W_ - dt * 0.1);
          pile.visible = D > 0.01;
          pile.scale.set(0.4 + 0.6 * D, Math.max(0.001, D), 0.4 + 0.6 * D);
          snowClumps.root.visible = D > 0.015;
          snowClumps.clusters.forEach(({ cl, phase, factor }) => {
            const growth = Math.max(0.001, D * factor);
            cl.scale.set(0.42 + 0.58 * D, growth, 0.42 + 0.58 * D);
            cl.position.y = 0.025 + 0.012 * Math.sin(t * 0.7 + phase) * D;
          });
          puddle.material.opacity = 0.7 * W_ * (1 - 0.5 * D);
          {
            const c = 0.35 + 0.65 * D;
            smat.color.setRGB(0.5 + 0.5 * c, 0.58 + 0.42 * c, 0.6 + 0.4 * c);
          }
          if (melt > 0) {
            drpAcc += dt * (14 + 260 * melt);
            while (drpAcc > 1) {
              drpAcc--;
              const i = drpI++ % DRP,
                y = U(1, 5.6),
                r = profileR(y) * U(0.7, 1.05),
                a = U(0, TAU);
              drpPos[i * 3] = r * Math.cos(a);
              drpPos[i * 3 + 1] = y;
              drpPos[i * 3 + 2] = r * Math.sin(a);
              drpVel[i] = 0;
              drpOn[i] = 1;
            }
          }
          for (let i = 0; i < DRP; i++) {
            if (!drpOn[i]) continue;
            drpVel[i] -= 9 * dt;
            drpPos[i * 3 + 1] += drpVel[i] * dt;
            const gy = 0.08 + snowAt(drpPos[i * 3], drpPos[i * 3 + 2]);
            if (drpPos[i * 3 + 1] < gy) {
              drpOn[i] = 0;
              const rr = ripples[Math.floor(R() * RIP)];
              rr.x = drpPos[i * 3];
              rr.z = drpPos[i * 3 + 2];
              rr.a = 0;
              splash(rr.x, rr.z);
              drpPos[i * 3 + 1] = -50;
            }
          }
          drpGeo.attributes.position.needsUpdate = true;
          sunCore.material.opacity = 0.98 * sun;
          sunHalo.material.opacity = 0.78 * sun;
          sunLight.intensity = 2.8 * sun;
          sunGroup.visible = sun > 0.015;
          cloudBank.children.forEach((c, i) => {
            c.material.opacity =
              0.82 * rain * (0.82 + 0.12 * Math.sin(t * 0.45 + i));
            c.position.x = -11 + i * 3.7 + Math.sin(t * 0.12 + i) * 0.16;
          });
          cloudBank.visible = rain > 0.015;

          for (const b of BULBS) {
            const f = 0.7 + 0.3 * Math.sin(t * b.sp0 + b.ph);
            b.sp.material.opacity = Math.min(1, f * 1.0) * lt;
            b.sp.scale.setScalar(0.7 + 0.45 * f);
            b.b.material.color.multiplyScalar(1);
            b.b.visible = lt > 0.05;
          }
          const sp = Math.sin(t * 2.6) * 0.5 + 0.5;
          starG.userData.g1.material.opacity = (0.6 + 0.4 * sp) * sr;
          starG.userData.g1.scale.setScalar(2.0 + 0.9 * sp);
          starG.rotation.y = Math.sin(t * 0.6) * 0.5;
          warm.position.y = 2.4 + Math.sin(t * 1.7) * 0.12;
          SPK.forEach((p, g) => {
            p.material.opacity =
              lt * (0.15 + 0.85 * Math.max(0, Math.sin(t * 2.6 + g * Math.PI)));
          });

          const kL = sstep(
            0,
            2.8,
            t - SANTA_M.t0 - (SANTA_M.laps * TAU) / SANTA_M.w,
          );
          let sOn = false;
          TEAM_M.forEach((m, i) => {
            m.lag = i * (0.16 + 0.12 * kL);
            const on = moveChar(m, dt);
            if (i === 0) sOn = on;
            const ph = t * (5 + 2 * m.fly) + i * 0.9,
              amp = 0.75 * (1 - 0.3 * m.fly);
            team[i].r.userData.legs.forEach((l) => {
              l.hip.rotation.z = Math.sin(ph + l.ph) * amp;
              l.knee.rotation.z = -Math.max(0, Math.sin(ph + l.ph + 1.2)) * 0.9;
            });
          });
          {
            const pa = reinGeo.attributes.position.array;
            let n = 0;
            for (let i = 1; i < 4; i++) {
              const A = team[i - 1].g,
                B = team[i].g,
                vis = A.visible && B.visible;
              A.updateMatrixWorld();
              B.updateMatrixWorld();
              for (const sd of [-0.1, 0.1]) {
                if (vis) {
                  A.localToWorld(_a.set(-0.62, 0.74, sd));
                  B.localToWorld(_b.set(0.58, 0.74, sd));
                } else {
                  _a.set(0, -50, 0);
                  _b.set(0, -50, 0);
                }
                pa[n++] = _a.x;
                pa[n++] = _a.y;
                pa[n++] = _a.z;
                pa[n++] = _b.x;
                pa[n++] = _b.y;
                pa[n++] = _b.z;
              }
            }
            reinGeo.attributes.position.needsUpdate = true;
          }
          updTrail(
            trailS,
            SANTA_M.g.position.x,
            SANTA_M.g.position.y + 0.9,
            SANTA_M.g.position.z,
            dt,
            sOn,
          );

          {
            const fp = fGeo.attributes.position.array;
            fData.forEach((f, i) => {
              f.y += f.v * dt;
              if (f.y > 6.5) f.y = 0.2;
              const r = f.r + Math.sin(t * 0.5 + f.ph) * 0.2,
                a = f.a + t * 0.05;
              fp[i * 3] = r * Math.cos(a);
              fp[i * 3 + 1] = f.y;
              fp[i * 3 + 2] = r * Math.sin(a);
            });
            fGeo.attributes.position.needsUpdate = true;
            fire.material.opacity = 0.85 * sstep(3, 4, t);
          }

          {
            const n = Math.floor(snowN * snow),
              a = snowPos;
            for (let i = 0; i < n; i++) {
              const k = i * 3;
              a[k + 1] -= snowV[i] * dt * 1.4;
              a[k] += (gust * 0.7 + Math.sin(t * 0.8 + snowP[i]) * 0.3) * dt;
              a[k + 2] += Math.cos(t * 0.6 + snowP[i]) * 0.15 * dt;
              if (a[k + 1] < 0) {
                a[k + 1] = 15;
                a[k] = U(-SPX, SPX);
                a[k + 2] = U(-9, 9);
              }
              if (a[k] > SPX) a[k] = -SPX;
              if (a[k] < -SPX) a[k] = SPX;
            }
            snowGeo.setDrawRange(0, n);
            snowGeo.attributes.position.needsUpdate = true;
            snowPts.visible = n > 0;
            const m = Math.floor(crN * snow);
            for (let i = 0; i < m; i++) {
              const k = i * 3;
              crPos[k + 1] -= crV[i] * dt;
              crPos[k] += (gust * 0.5 + Math.sin(t * 0.7 + crP[i]) * 0.35) * dt;
              if (crPos[k + 1] < 0) {
                crPos[k + 1] = 15;
                crPos[k] = U(-SPX, SPX);
                crPos[k + 2] = U(-8, 8);
              }
            }
            crGeo.setDrawRange(0, m);
            crGeo.attributes.position.needsUpdate = true;
            crPts.visible = m > 0;
          }

          {
            const n = Math.floor(rainN * rain),
              a = rainPos,
              sl = 0.22 + gust * 0.12;
            rainMat.opacity = 0.3 * Math.min(1, rain * 1.5);
            for (let i = 0; i < n; i++) {
              const k = i * 6,
                dy = rainV[i] * dt;
              a[k + 1] -= dy;
              a[k] -= sl * dy;
              if (a[k + 1] < 0) {
                if (Math.abs(a[k]) < 6.5 && Math.abs(a[k + 2]) < 6.5) {
                  if (R() < 0.05) {
                    const r = ripples[Math.floor(R() * RIP)];
                    r.x = a[k];
                    r.z = a[k + 2];
                    r.a = 0;
                  }
                  if (R() < 0.03) splash(a[k], a[k + 2]);
                }
                a[k + 1] = 15;
                a[k] = U(-SPX, SPX);
                a[k + 2] = U(-9, 9);
              }
              a[k + 3] = a[k] + sl * 1.1;
              a[k + 4] = a[k + 1] + 1.1;
              a[k + 5] = a[k + 2];
            }
            rainGeo.setDrawRange(0, n * 2);
            rainGeo.attributes.position.needsUpdate = true;
            rainL.visible = n > 0;
            ripples.forEach((r, i) => {
              r.a = Math.min(1, r.a + dt * 1.6);
              const s = 0.4 + r.a * 3.2,
                al =
                  Math.max(0, 1 - r.a) *
                  Math.min(1, Math.max(rain * 2, W_ * 1.2));
              _d.position.set(r.x, 0.03, r.z);
              _d.rotation.set(0, 0, 0);
              _d.scale.setScalar(rain > 0.02 || W_ > 0.1 ? s : 0.001);
              _d.updateMatrix();
              ripM.setMatrixAt(i, _d.matrix);
              _c.setScalar(al * 0.7);
              ripM.setColorAt(i, _c);
            });
            ripM.instanceMatrix.needsUpdate = true;
            if (ripM.instanceColor) ripM.instanceColor.needsUpdate = true;
          }

          for (let i = 0; i < SPL; i++) {
            if (splLife[i] > 0) {
              splLife[i] -= dt;
              splVel[i * 3 + 1] -= 13 * dt;
              splPos[i * 3] += splVel[i * 3] * dt;
              splPos[i * 3 + 1] += splVel[i * 3 + 1] * dt;
              splPos[i * 3 + 2] += splVel[i * 3 + 2] * dt;
              if (splPos[i * 3 + 1] < 0.02 || splLife[i] <= 0) {
                splLife[i] = 0;
                splPos[i * 3 + 1] = -50;
              }
            }
          }
          splGeo.attributes.position.needsUpdate = true;

          camera.position.set(
            Math.sin(t * 0.22) * 0.7,
            CAM_TARGET.y + CAMD * 0.19,
            CAMD * 0.98,
          );
          camera.lookAt(CAM_TARGET.x + Math.sin(t * 0.22) * 0.1, CAM_TARGET.y, 0);
        }
        function frame(now) {
          const dt =
            last === null || paused ? 0 : Math.min(0.05, (now - last) / 1000);
          last = now;
          step(dt);
          renderer.render(scene, camera);
          if (window.NOEL_TICK) NOEL_TICK();
          requestAnimationFrame(frame);
        }
        fit();
        addEventListener("resize", fit);
        step(0);
        requestAnimationFrame(frame);

        const AUDIO_SRC = AUDIO_DATA;
        const bgm = new Audio();
        bgm.loop = true;
        bgm.volume = 0.9;
        bgm.preload = "auto";
        bgm.autoplay = true;
        const mb = document.getElementById("music"),
          hint = document.getElementById("hint");
        let muted = false;
        function playBgm() {
          if (!bgm.src || muted || paused) return;
          bgm
            .play()
            .then(() => {
              hint.hidden = true;
            })
            .catch(() => {
              hint.hidden = false;
            });
        }
        bgm.src = AUDIO_SRC;
        playBgm();
        bgm.addEventListener("canplaythrough", playBgm);
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden && bgm.paused) playBgm();
        });
        setInterval(() => {
          if (bgm.paused && !muted && !paused) playBgm();
        }, 700);
        [
          "pointerdown",
          "pointerup",
          "touchstart",
          "touchend",
          "keydown",
          "click",
          "wheel",
        ].forEach((e) =>
          addEventListener(e, () => {
            if (bgm.paused) playBgm();
          }),
        );
        mb.onclick = () => {
          muted = !muted;
          bgm.muted = muted;
          mb.textContent = muted ? "🔇" : "🔊";
          mb.setAttribute("aria-label", muted ? "Bật nhạc" : "Tắt nhạc");
          if (muted) hint.hidden = true;
          else if (bgm.paused) playBgm();
        };

        const nav = document.getElementById("nav") || document.createElement("div"),
          btn = document.getElementById("pause");
        let timer;
        const wake = () => {
          nav.classList.remove("hide");
          clearTimeout(timer);
          timer = setTimeout(() => nav.classList.add("hide"), 3000);
        };
        const toggle = () => {
          paused = !paused;
          if (btn) btn.textContent = paused ? "Tiếp tục" : "Tạm dừng";
          paused ? bgm.pause() : playBgm();
        };
        if (btn) btn.onclick = toggle;
        function replay() {
          t = 0;
          for (const m of TEAM_M) {
            m.px = undefined;
            m.yaw = 0;
            m.pitch = 0;
            m.fly = 1;
          }
          D = 0;
          W_ = 0;
          wxI = 0;
          wxT = { snow: 1, rain: 0, sun: 0 };
          wxNext = 5.2;
          veil.style.animation = "none";
          void veil.offsetWidth;
          veil.style.animation = "";
        }
        {
          const rb = document.getElementById("replay");
          if (rb) rb.onclick = replay;
        }
        addEventListener("pointerdown", wake);
        addEventListener("pointermove", wake);
        addEventListener("keydown", (e) => {
          if (e.code === "Space") {
            e.preventDefault();
            toggle();
          }
          if (e.key.toLowerCase() === "r") replay();
        });
        window.NOEL = { scene, camera, renderer, treeG, giftsG, profileR, BASE_Y, TREE_H, getT: () => t };
        wake();
}

/* ================== BẢN ĐIỆN THOẠI (code gốc noel_dienthoai) ================== */
function runMobile() {
        const W = 672,
          H = 1495;
        const R = Math.random,
          U = (a, b) => a + R() * (b - a),
          TAU = Math.PI * 2;
        const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
          sstep = (a, b, x) => {
            x = clamp((x - a) / (b - a), 0, 1);
            return x * x * (3 - 2 * x);
          };
        const easeBack = (x) => {
          x = clamp(x, 0, 1);
          const c = 1.70158;
          return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
        };
        const mkCanvas = (w, h) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          return c;
        };
        const tex = (c) => {
          const t = new THREE.CanvasTexture(c);
          t.encoding = THREE.sRGBEncoding;
          t.anisotropy = 4;
          return t;
        };

        const stage = document.getElementById("stage"),
          canvas = document.getElementById("gl"),
          tint = document.getElementById("tint"),
          veil = document.getElementById("veil");
        const renderer = new THREE.WebGLRenderer(
          Object.assign(
            {
              canvas,
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            },
            window.__gl ? { context: window.__gl } : {},
          ),
        );
        renderer.setClearColor(0x000000, 0);
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x8fa4c4, 0);
        const camera = new THREE.PerspectiveCamera(46, W / H, 0.5, 120);
        const CAM_TARGET = new THREE.Vector3(0, 2.1, 0);
        let VW = W,
          VH = H,
          CAMD = 24,
          SPX = 9,
          snowN = 2300,
          crN = 420,
          rainN = 3600;
        const HT = Math.tan((23 * Math.PI) / 180);
        function fit() {
          const w = Math.max(1, Math.floor(innerWidth)),
            h = Math.max(1, Math.floor(innerHeight)),
            a = w / h;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);

          const f = a < 0.6 ? 0.3 : a < 1.2 ? 0.38 : 0.46;
          CAMD = Math.max(6.4 / (f * 2 * HT), 3.9 / (HT * a));
          camera.aspect = a;
          NOEL_SETVIEW(camera, CAM_TARGET, CAMD, w, h, -h * (0.44 - f / 2));
          camera.updateProjectionMatrix();
          VW = w;
          VH = h;
          SPX = clamp((CAMD + 6) * HT * a * 1.05, 7, 16);
          const k = (SPX / 9) * (SPX / 9);
          snowN = Math.min(SN, Math.floor(2300 * k));
          crN = Math.min(CN, Math.floor(420 * k));
          rainN = Math.min(RN, Math.floor(3600 * k));
          if (typeof reseed === "function") reseed();
        }

        const hemi = new THREE.HemisphereLight(0xdde8ff, 0x4a3a2c, 0.55);
        scene.add(hemi);
        const key = new THREE.DirectionalLight(0xfff0dd, 1.5);
        key.position.set(6, 11, 8);
        key.castShadow = true;
        key.shadow.mapSize.set(2048, 2048);
        Object.assign(key.shadow.camera, {
          left: -7,
          right: 7,
          top: 8,
          bottom: -4,
          near: 1,
          far: 40,
        });
        key.shadow.bias = -0.0006;
        key.shadow.normalBias = 0.03;
        scene.add(key);
        scene.add(key.target);
        const fill = new THREE.DirectionalLight(0xaec8ff, 0.35);
        fill.position.set(-7, 5, -4);
        scene.add(fill);
        const warm = new THREE.PointLight(0xffc477, 1.4, 9, 1.6);
        warm.position.set(0, 2.4, 0);
        scene.add(warm);
        const pinkL = new THREE.PointLight(0xff9ec8, 0.5, 6, 2);
        pinkL.position.set(1.6, 1.4, 1.6);
        scene.add(pinkL);
        const blueL = new THREE.PointLight(0x8ec5ff, 0.5, 6, 2);
        blueL.position.set(-1.8, 3.2, 1.2);
        scene.add(blueL);

        let ENV = null;
        try {
          const pm = new THREE.PMREMGenerator(renderer),
            es = new THREE.Scene(),
            gc = mkCanvas(8, 256),
            g = gc.getContext("2d"),
            gr = g.createLinearGradient(0, 0, 0, 256);
          gr.addColorStop(0, "#bcd4ff");
          gr.addColorStop(0.5, "#ffe9cf");
          gr.addColorStop(0.55, "#7a5a44");
          gr.addColorStop(1, "#2a1d16");
          g.fillStyle = gr;
          g.fillRect(0, 0, 8, 256);
          es.add(
            new THREE.Mesh(
              new THREE.SphereGeometry(40, 32, 16),
              new THREE.MeshBasicMaterial({
                map: new THREE.CanvasTexture(gc),
                side: THREE.BackSide,
              }),
            ),
          );
          for (const [x, y, z, c] of [
            [10, 12, 8, 4],
            [-12, 6, 6, 2.2],
            [0, 10, -12, 2.5],
          ]) {
            const b = new THREE.Mesh(
              new THREE.PlaneGeometry(14, 8),
              new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
            );
            b.material.color.setScalar(c);
            b.position.set(x, y, z);
            b.lookAt(0, 0, 0);
            es.add(b);
          }
          ENV = pm.fromScene(es, 0.03).texture;
        } catch (e) {
          ENV = null;
        }
        const shiny = (o) => {
          o = Object.assign({}, o);
          if (!ENV) {
            o.metalness = Math.min(o.metalness || 0, 0.2);
            o.roughness = Math.max(o.roughness || 0.3, 0.3);
          }
          const m = new THREE.MeshPhysicalMaterial(o);
          if (ENV) {
            m.envMap = ENV;
            m.envMapIntensity = o.envMapIntensity || 1.3;
          }
          return m;
        };
        const std = (c, o = {}) =>
          new THREE.MeshStandardMaterial(
            Object.assign({ color: c, roughness: 0.75, metalness: 0 }, o),
          );

        function glowTex(stops) {
          const c = mkCanvas(128, 128),
            g = c.getContext("2d"),
            gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          stops.forEach(([p, col]) => gr.addColorStop(p, col));
          g.fillStyle = gr;
          g.fillRect(0, 0, 128, 128);
          return new THREE.CanvasTexture(c);
        }
        const GLOW = glowTex([
          [0, "rgba(255,255,255,1)"],
          [0.18, "rgba(255,255,255,.7)"],
          [0.5, "rgba(255,255,255,.15)"],
          [1, "rgba(255,255,255,0)"],
        ]);
        function flakeTex(crystal) {
          const c = mkCanvas(64, 64),
            g = c.getContext("2d");
          g.translate(32, 32);
          if (!crystal) {
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
            gr.addColorStop(0, "rgba(255,255,255,1)");
            gr.addColorStop(0.45, "rgba(255,255,255,.7)");
            gr.addColorStop(1, "rgba(255,255,255,0)");
            g.fillStyle = gr;
            g.fillRect(-32, -32, 64, 64);
          } else {
            g.strokeStyle = "rgba(255,255,255,.95)";
            g.lineWidth = 2.2;
            g.lineCap = "round";
            for (let i = 0; i < 6; i++) {
              g.rotate(Math.PI / 3);
              g.beginPath();
              g.moveTo(0, 0);
              g.lineTo(0, 26);
              g.moveTo(0, 14);
              g.lineTo(7, 20);
              g.moveTo(0, 14);
              g.lineTo(-7, 20);
              g.stroke();
            }
          }
          return new THREE.CanvasTexture(c);
        }
        function frondTex() {
          const c = mkCanvas(256, 256),
            g = c.getContext("2d");
          g.translate(128, 256);
          g.lineCap = "round";
          g.strokeStyle = "#2a1d10";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -255);
          g.stroke();
          for (let i = 0; i < 88; i++) {
            const y = -4 - i * 2.85,
              k = 1 - i / 105,
              len = (24 + 86 * k) * (0.85 + Math.random() * 0.3);
            for (const sd of [-1, 1]) {
              const a = 0.5 + Math.random() * 0.4,
                x2 = sd * len * Math.cos(a),
                y2 = y - len * Math.sin(a);
              g.strokeStyle = `hsl(${118 + Math.random() * 20},${42 + Math.random() * 22}%,${12 + Math.random() * 16}%)`;
              g.lineWidth = 3.6;
              g.beginPath();
              g.moveTo(0, y);
              g.lineTo(x2, y2);
              g.stroke();
              g.strokeStyle = `hsl(${112 + Math.random() * 24},${48 + Math.random() * 20}%,${26 + Math.random() * 20}%)`;
              g.lineWidth = 1.8;
              g.beginPath();
              g.moveTo(
                sd * len * 0.25 * Math.cos(a),
                y - len * 0.25 * Math.sin(a),
              );
              g.lineTo(x2, y2);
              g.stroke();
            }
          }
          return tex(c);
        }
        function barkTex() {
          const c = mkCanvas(128, 256),
            g = c.getContext("2d");
          g.fillStyle = "#4a3322";
          g.fillRect(0, 0, 128, 256);
          for (let i = 0; i < 260; i++) {
            g.strokeStyle = `rgba(${(20 + Math.random() * 50) | 0},${(12 + Math.random() * 30) | 0},8,${0.2 + Math.random() * 0.4})`;
            g.lineWidth = 1 + Math.random() * 3;
            const x = Math.random() * 128;
            g.beginPath();
            g.moveTo(x, 0);
            g.bezierCurveTo(x + 8, 80, x - 8, 170, x + 4, 256);
            g.stroke();
          }
          const t = tex(c);
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          return t;
        }
        function paperTex(base, kind, accent) {
          const c = mkCanvas(128, 128),
            g = c.getContext("2d");
          g.fillStyle = base;
          g.fillRect(0, 0, 128, 128);
          g.fillStyle = accent;
          g.strokeStyle = accent;
          if (kind === 0) {
            for (let i = -4; i < 12; i++) {
              g.globalAlpha = 0.5;
              g.fillRect(i * 16, 0, 6, 128);
            }
          } else if (kind === 1) {
            for (let y = 0; y < 8; y++)
              for (let x = 0; x < 8; x++) {
                g.globalAlpha = 0.55;
                g.beginPath();
                g.arc(x * 16 + (y % 2) * 8 + 4, y * 16 + 8, 3.4, 0, TAU);
                g.fill();
              }
          } else {
            g.globalAlpha = 0.6;
            g.lineWidth = 2;
            for (let y = 0; y < 3; y++)
              for (let x = 0; x < 3; x++) {
                g.save();
                g.translate(x * 44 + 22, y * 44 + 22);
                for (let i = 0; i < 3; i++) {
                  g.rotate(Math.PI / 3);
                  g.beginPath();
                  g.moveTo(0, -11);
                  g.lineTo(0, 11);
                  g.stroke();
                }
                g.restore();
              }
          }
          const t = tex(c);
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          return t;
        }

        const world = new THREE.Group();
        scene.add(world);
        {
          const ac = mkCanvas(256, 256),
            g = ac.getContext("2d"),
            gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.45, "#cfcfcf");
          gr.addColorStop(0.8, "#3a3a3a");
          gr.addColorStop(1, "#000");
          g.fillStyle = gr;
          g.fillRect(0, 0, 256, 256);
          const bc = mkCanvas(256, 256),
            b = bc.getContext("2d");
          b.fillStyle = "#808080";
          b.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 900; i++) {
            const x = Math.random() * 256,
              y = Math.random() * 256,
              r = 4 + Math.random() * 16,
              l = (100 + Math.random() * 100) | 0,
              gg = b.createRadialGradient(x, y, 0, x, y, r);
            gg.addColorStop(0, `rgba(${l},${l},${l},.5)`);
            gg.addColorStop(1, "rgba(128,128,128,0)");
            b.fillStyle = gg;
            b.fillRect(x - r, y - r, r * 2, r * 2);
          }
          const bump = new THREE.CanvasTexture(bc);
          bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
          const ground = new THREE.Mesh(
            new THREE.CircleGeometry(7, 64),
            new THREE.MeshStandardMaterial({
              color: 0xdde4f0,
              roughness: 0.95,
              alphaMap: new THREE.CanvasTexture(ac),
              transparent: true,
              bumpMap: bump,
              bumpScale: 1.2,
            }),
          );
          ground.rotation.x = -Math.PI / 2;
          ground.receiveShadow = true;
          world.add(ground);
          const mound = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 12),
            std(0xf6f8ff, { roughness: 0.95 }),
          );
          mound.scale.set(2.4, 0.22, 2.4);
          mound.position.y = 0.02;
          mound.receiveShadow = true;
          world.add(mound);
        }

        const treeG = new THREE.Group();
        world.add(treeG);
        const BASE_Y = 0.55,
          TREE_H = 5.0;
        const profileR = (y) =>
          2.1 * Math.pow(1 - clamp((y - BASE_Y) / TREE_H, 0, 1), 1.0) + 0.05;
        const FT = frondTex();
        const fgeo = new THREE.PlaneGeometry(1, 1, 1, 5);
        fgeo.translate(0, 0.5, 0);
        fgeo.rotateX(-Math.PI / 2);
        {
          const p = fgeo.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const l = -p.getZ(i);
            p.setY(i, p.getY(i) - 0.36 * l * l);
          }
          fgeo.computeVertexNormals();
        }
        const fmat = new THREE.MeshStandardMaterial({
          map: FT,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
          roughness: 0.85,
          metalness: 0,
        });
        const FR = [];
        for (let k = 0; k < 15; k++) {
          const u0 = k / 15,
            ty = BASE_Y + u0 * TREE_H * 0.95,
            R0 = profileR(ty),
            nb = Math.round(16 + R0 * 17);
          for (let layer = 0; layer < (u0 < 0.8 ? 2 : 1); layer++) {
            const nbl = layer ? Math.round(nb * 0.8) : nb;
            for (let b = 0; b < nbl; b++) {
              const a = ((b + U(-0.3, 0.3)) / nbl) * TAU + k * 0.7 + layer * 0.5,
                L = R0 * U(0.9, 1.08) + 0.15,
                y0 = ty + U(-0.06, 0.06) - layer * 0.17,
                droop = 0.1 + (1 - u0) * 0.2,
                nf = Math.max(4, Math.round(L * 3.3));
              for (let f = 0; f < nf; f++) {
                const s = (f + 0.5) / nf,
                  r = 0.1 + s * L;
                for (const side of f % 2 ? [0, -0.55, 0.55] : [0, 0.6, -0.6]) {
                  const aa = a + side * (0.42 / Math.max(0.5, r)),
                    len = (0.62 + (1 - s) * 0.42) * (0.75 + 0.3 * (1 - u0));
                  FR.push({
                    x: r * Math.cos(a),
                    y: y0 - droop * s * 0.5,
                    z: r * Math.sin(a),
                    yaw: Math.atan2(-Math.cos(aa), -Math.sin(aa)),
                    pitch: -(droop + s * 0.12) + U(-0.14, 0.14),
                    roll: U(-0.5, 0.5),
                    sx: U(0.6, 1.0) * (0.9 + (1 - u0) * 0.3),
                    sz: len * U(0.9, 1.15),
                    s,
                    u0,
                  });
                }
              }
            }
          }
        }
        for (let i = 0; i < 26; i++) {
          const a = U(0, TAU),
            r = U(0.02, 0.08);
          FR.push({
            x: r * Math.cos(a),
            y: BASE_Y + TREE_H * 0.93 + U(0, 0.15),
            z: r * Math.sin(a),
            yaw: Math.atan2(-Math.cos(a), -Math.sin(a)),
            pitch: U(0.55, 1.25),
            roll: U(-0.5, 0.5),
            sx: U(0.3, 0.45),
            sz: U(0.35, 0.6),
            s: 0.9,
            u0: 0.97,
          });
        }
        const fronds = new THREE.InstancedMesh(fgeo, fmat, FR.length);
        fronds.castShadow = true;
        fronds.receiveShadow = true;
        fronds.customDepthMaterial = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          map: FT,
          alphaTest: 0.42,
        });
        {
          const d = new THREE.Object3D(),
            col = new THREE.Color();
          FR.forEach((f, i) => {
            d.position.set(f.x, f.y, f.z);
            d.rotation.set(f.pitch, f.yaw, f.roll, "YXZ");
            d.scale.set(f.sx, 1, f.sz);
            d.updateMatrix();
            fronds.setMatrixAt(i, d.matrix);
            const br = (0.45 + 0.55 * f.s) * (0.8 + 0.2 * f.u0) * U(0.85, 1.05);
            col.setRGB(br * U(0.9, 1.05), br, br * U(0.8, 1));
            fronds.setColorAt(i, col);
          });
          fronds.instanceMatrix.needsUpdate = true;
          fronds.instanceColor.needsUpdate = true;

          const puffs = FR.filter(
              (f, i) => f.u0 > 0.15 && f.s > 0.45 && R() < 0.05,
            ),
            pm = new THREE.InstancedMesh(
              new THREE.SphereGeometry(1, 10, 6),
              std(0xffffff, { roughness: 0.95, emissive: 0x222a3a }),
              puffs.length,
            );
          pm.castShadow = false;
          puffs.forEach((f, i) => {
            const dx = -Math.cos(f.pitch) * Math.sin(f.yaw),
              dz = -Math.cos(f.pitch) * Math.cos(f.yaw),
              l = f.sz * 0.55;
            d.position.set(
              f.x + dx * l,
              f.y + Math.sin(f.pitch) * l + 0.05 - 0.36 * 0.3 * 0.3,
              f.z + dz * l,
            );
            d.rotation.set(0, f.yaw, 0);
            d.scale.set(0.1 * f.sx + 0.03, 0.035, 0.14 * f.sz + 0.03);
            d.updateMatrix();
            pm.setMatrixAt(i, d.matrix);
          });
          treeG.add(pm);
        }
        treeG.add(fronds);
        const inner = new THREE.Mesh(
          new THREE.ConeGeometry(1.5, 4.3, 28, 1, true),
          std(0x081a0e, { side: THREE.DoubleSide, roughness: 1 }),
        );
        inner.position.y = BASE_Y + 2.1;
        treeG.add(inner);
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.3, 1.4, 16),
          std(0xffffff, { map: barkTex(), roughness: 0.95 }),
        );
        trunk.position.y = 0.5;
        trunk.castShadow = true;
        treeG.add(trunk);

        const decor = new THREE.Group();
        world.add(decor);
        const tipOf = (f) => {
          const dx = -Math.cos(f.pitch) * Math.sin(f.yaw),
            dz = -Math.cos(f.pitch) * Math.cos(f.yaw),
            dy = Math.sin(f.pitch),
            l = f.sz;
          return new THREE.Vector3(
            f.x + dx * l,
            f.y + dy * l - 0.3,
            f.z + dz * l,
          );
        };
        {
          const cand = FR.filter((f) => f.s > 0.55 && f.u0 > 0.04 && f.u0 < 0.9),
            pal = [0xd2202e, 0xf0c24a, 0xdfe6f2, 0x3f78e0, 0xe0407f, 0x35a36a],
            groups = pal.map(() => []);
          for (let i = 0; i < 96; i++) {
            const f = cand[Math.floor(R() * cand.length)];
            groups[i % pal.length].push({
              p: tipOf(f),
              r: U(0.12, 0.2) * (1 - f.u0 * 0.35),
            });
          }
          const sg = new THREE.SphereGeometry(1, 28, 20),
            d = new THREE.Object3D();
          groups.forEach((arr, gi) => {
            const m = shiny({
                color: pal[gi],
                roughness: gi === 2 ? 0.12 : 0.18,
                metalness: gi === 1 || gi === 2 ? 1 : 0.55,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
              }),
              im = new THREE.InstancedMesh(sg, m, arr.length);
            im.castShadow = true;
            arr.forEach((o, i) => {
              d.position.copy(o.p);
              d.position.y -= o.r * 0.95;
              d.rotation.set(0, 0, 0);
              d.scale.setScalar(o.r);
              d.updateMatrix();
              im.setMatrixAt(i, d.matrix);
            });
            decor.add(im);
            const cap = new THREE.InstancedMesh(
              new THREE.CylinderGeometry(0.25, 0.3, 0.5, 10),
              shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.25 }),
              arr.length,
            );
            arr.forEach((o, i) => {
              d.position.copy(o.p);
              d.position.y += o.r * 0.08;
              d.scale.setScalar(o.r * 0.42);
              d.updateMatrix();
              cap.setMatrixAt(i, d.matrix);
            });
            decor.add(cap);
          });

          const beadN = 380,
            beads = new THREE.InstancedMesh(
              new THREE.SphereGeometry(0.05, 12, 8),
              shiny({ color: 0xf3d27a, metalness: 1, roughness: 0.2 }),
              beadN,
            );
          for (let i = 0; i < beadN; i++) {
            const u = i / beadN,
              y = BASE_Y + 0.5 + u * TREE_H * 0.88,
              r = profileR(y) * 0.9 + 0.15,
              a = u * TAU * 6.5 + 0.6;
            d.position.set(
              r * Math.cos(a),
              y - 0.05 * Math.sin(i),
              r * Math.sin(a),
            );
            d.scale.setScalar(1);
            d.rotation.set(0, 0, 0);
            d.updateMatrix();
            beads.setMatrixAt(i, d.matrix);
          }
          decor.add(beads);
        }

        const lights = new THREE.Group();
        world.add(lights);
        const BULBS = [];
        {
          const pts = [],
            N = 150,
            cols = [
              0xfff1c9, 0xfff1c9, 0xfff1c9, 0xff4a4a, 0xffc65a, 0x6fb4ff,
              0xff8ad0,
            ];
          const bg = new THREE.SphereGeometry(0.065, 12, 8),
            gm = new THREE.SpriteMaterial({
              map: GLOW,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            });
          for (let i = 0; i < N; i++) {
            const u = i / (N - 1),
              y = BASE_Y + 0.3 + u * TREE_H * 0.9,
              r = profileR(y) * 1.05 + 0.28,
              a = u * TAU * 8.5;
            const p = new THREE.Vector3(
              r * Math.cos(a),
              y - 0.05 * Math.sin(u * 80),
              r * Math.sin(a),
            );
            pts.push(p);
            const c = cols[Math.floor(R() * cols.length)],
              b = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: c }));
            b.position.copy(p);
            b.material.toneMapped = false;
            lights.add(b);
            const sp = new THREE.Sprite(gm.clone());
            sp.material.color.setHex(c);
            sp.position.copy(p);
            sp.scale.setScalar(0.8);
            lights.add(sp);
            BULBS.push({ b, sp, ph: U(0, TAU), sp0: U(2.2, 4.2) });
          }
          const wire = new THREE.Mesh(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(pts),
              500,
              0.012,
              5,
            ),
            std(0x0e2a14, { roughness: 0.6 }),
          );
          lights.add(wire);
        }

        const starG = new THREE.Group();
        starG.position.set(0, BASE_Y + TREE_H + 0.32, 0);
        world.add(starG);
        {
          const sh = new THREE.Shape(),
            R1 = 0.42,
            R2 = 0.18;
          for (let i = 0; i < 10; i++) {
            const a = Math.PI / 2 + (i * Math.PI) / 5,
              r = i % 2 ? R2 : R1;
            i
              ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r)
              : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          sh.closePath();
          const geo = new THREE.ExtrudeGeometry(sh, {
            depth: 0.12,
            bevelEnabled: true,
            bevelThickness: 0.04,
            bevelSize: 0.04,
            bevelSegments: 3,
          });
          geo.translate(0, 0, -0.06);
          const star = new THREE.Mesh(
            geo,
            shiny({
              color: 0xffd76a,
              metalness: 1,
              roughness: 0.22,
              emissive: 0x8a5a10,
              emissiveIntensity: 0.8,
            }),
          );
          star.castShadow = true;
          starG.add(star);
          const g1 = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: GLOW,
              color: 0xffe6a0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            }),
          );
          g1.scale.setScalar(3);
          starG.add(g1);
          starG.userData = { star, g1 };
          const sl = new THREE.PointLight(0xffd98a, 1.2, 6, 1.8);
          sl.position.set(0, 0, 0.5);
          starG.add(sl);
        }

        const signCanvas = mkCanvas(1024, 256),
          signTex = tex(signCanvas);
        function drawSign() {
          const c = signCanvas,
            g = c.getContext("2d");
          g.clearRect(0, 0, 1024, 256);
          g.font =
            "700 120px 'Dancing Script','Segoe Script','Brush Script MT','Apple Chancery',cursive";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.lineJoin = "round";
          for (const [b, col] of [
            [44, "rgba(255,120,190,.95)"],
            [20, "rgba(255,170,215,.95)"],
            [0, "#fff"],
          ]) {
            g.shadowColor = "rgba(255,150,205,1)";
            g.shadowBlur = b;
            g.fillStyle =
              col === "#fff"
                ? (() => {
                    const gr = g.createLinearGradient(0, 60, 0, 200);
                    gr.addColorStop(0, "#fff");
                    gr.addColorStop(1, "#ffd1e6");
                    return gr;
                  })()
                : col;
            g.fillText("Merry Christmas", 512, 132, 760);
          }
          signTex.needsUpdate = true;
        }
        drawSign();
        if (document.fonts && document.fonts.load)
          document.fonts
            .load("700 100px 'Dancing Script'", "Merry Christmas")
            .then(drawSign)
            .catch(() => {});
        /* Chữ Merry Christmas cỡ lớn nằm sau cây thông (giống bản PC) */
        const sign = (() => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(32, 8),
            new THREE.MeshBasicMaterial({
              map: signTex,
              transparent: true,
              depthWrite: false,
              depthTest: true,
              toneMapped: false,
              opacity: 0,
            }),
          );
          m.position.set(0, BASE_Y + TREE_H * 1.1, -4.2);
          m.renderOrder = -2;
          world.add(m);
          return m;
        })();

        const giftsG = new THREE.Group();
        world.add(giftsG);
        [
          [200, 2.45, [0.85, 0.7, 0.75], 25, "#d62839", 0, "#ffffff", 0xffd54a],
          [250, 2.4, [0.7, 0.9, 0.7], -15, "#1f6fe0", 1, "#ffffff", 0xffffff],
          [320, 2.5, [0.95, 0.65, 0.8], 40, "#16a05a", 2, "#ffffff", 0xe63946],
          [10, 2.4, [0.7, 0.58, 0.7], 10, "#f4b400", 0, "#d62839", 0xd62839],
          [80, 2.5, [0.78, 0.7, 0.78], -30, "#8e44ad", 1, "#ffffff", 0xffd54a],
          [140, 2.4, [0.6, 0.5, 0.6], 20, "#ff5fa2", 2, "#ffffff", 0xffffff],
          [40, 2.5, [0.66, 0.58, 0.66], -20, "#e63946", 1, "#ffffff", 0xffd54a],
          [110, 2.55, [0.85, 0.6, 0.7], 35, "#1f6fe0", 2, "#ffffff", 0xffd54a],
          [170, 2.45, [0.7, 0.74, 0.7], -10, "#16a05a", 0, "#ffffff", 0xffd54a],
          [290, 2.5, [0.62, 0.52, 0.62], 15, "#f4b400", 1, "#d62839", 0xe63946],
        ].forEach(([deg, dist, sz, yaw, base, kind, acc, rib], i) => {
          const g = new THREE.Group(),
            a = (deg * Math.PI) / 180;
          g.position.set(Math.cos(a) * dist, sz[1] / 2, Math.sin(a) * dist);
          g.rotation.y = (yaw * Math.PI) / 180;
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(...sz),
            std(0xffffff, { map: paperTex(base, kind, acc), roughness: 0.42 }),
          );
          box.castShadow = box.receiveShadow = true;
          g.add(box);
          const rm = shiny({
              color: rib,
              roughness: 0.3,
              metalness: 0.4,
              envMapIntensity: 0.9,
            }),
            w = 0.075;
          for (const [bx, by, bz] of [
            [sz[0] + 0.012, sz[1] + 0.012, w],
            [w, sz[1] + 0.012, sz[2] + 0.012],
            [sz[0] + 0.012, w, sz[2] + 0.012],
          ]) {
            if ((bx === sz[0] + 0.012 && bz === w) || bx === w) {
            }
            const r = new THREE.Mesh(new THREE.BoxGeometry(bx, by, bz), rm);
            r.castShadow = true;
            g.add(r);
          }
          for (const sg of [-1, 1]) {
            const l = new THREE.Mesh(
              new THREE.TorusGeometry(0.1, 0.032, 10, 20),
              rm,
            );
            l.position.set(sg * 0.1, sz[1] / 2 + 0.05, 0);
            l.rotation.set(0, 0, sg * 0.9);
            l.scale.set(1, 1.3, 1);
            l.castShadow = true;
            g.add(l);
          }
          const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), rm);
          k.position.y = sz[1] / 2 + 0.05;
          g.add(k);
          g.userData.i = i;
          giftsG.add(g);
        });

        const SPH = new THREE.SphereGeometry(1, 24, 16),
          CYL = new THREE.CylinderGeometry(1, 1, 1, 16),
          CON = new THREE.ConeGeometry(1, 1, 16);
        const part = (parent, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
          const o = new THREE.Mesh(geo, m);
          o.position.set(x, y, z);
          o.scale.set(sx, sy, sz);
          o.castShadow = true;
          parent.add(o);
          return o;
        };
        const tube = (parent, pts, r, m) => {
          const o = new THREE.Mesh(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
              16,
              r,
              6,
            ),
            m,
          );
          o.castShadow = true;
          parent.add(o);
          return o;
        };
        function mkReindeer() {
          const g = new THREE.Group(),
            fur = std(0x8a5a34, { roughness: 0.96 }),
            cream = std(0xecd8b6, { roughness: 0.96 }),
            dark = std(0x2a1a12),
            legs = [];
          part(g, SPH, fur, 0, 0.66, 0, 0.56, 0.28, 0.25);
          part(g, SPH, cream, 0.3, 0.6, 0, 0.24, 0.22, 0.2);
          part(g, SPH, fur, -0.32, 0.68, 0, 0.26, 0.26, 0.24);
          const neck = part(g, CYL, fur, 0.52, 0.9, 0, 0.1, 0.5, 0.1);
          neck.rotation.z = -0.65;
          part(g, SPH, fur, 0.74, 1.12, 0, 0.19, 0.14, 0.12);
          part(g, SPH, cream, 0.9, 1.07, 0, 0.13, 0.085, 0.085);
          const nose = part(
            g,
            SPH,
            new THREE.MeshBasicMaterial({ color: 0xff2a2a }),
            1.0,
            1.08,
            0,
            0.05,
            0.05,
            0.05,
          );
          nose.material.toneMapped = false;
          const ng = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: GLOW,
              color: 0xff3030,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              transparent: true,
            }),
          );
          ng.position.set(1.0, 1.08, 0);
          ng.scale.setScalar(0.5);
          g.add(ng);
          const nl = new THREE.PointLight(0xff3a3a, 0.6, 2.5, 2);
          nl.position.set(1.05, 1.08, 0);
          g.add(nl);
          for (const sd of [-1, 1]) {
            part(g, SPH, dark, 0.8, 1.16, sd * 0.07, 0.025, 0.025, 0.02);
            const ear = part(
              g,
              CON,
              fur,
              0.68,
              1.25,
              sd * 0.12,
              0.05,
              0.14,
              0.03,
            );
            ear.rotation.x = sd * 0.7;
            const am = std(0xcdb08a, { roughness: 0.8 });
            tube(
              g,
              [
                [0.7, 1.22, sd * 0.06],
                [0.62, 1.5, sd * 0.16],
                [0.52, 1.78, sd * 0.14],
                [0.5, 2.0, sd * 0.2],
              ],
              0.018,
              am,
            );
            tube(
              g,
              [
                [0.62, 1.5, sd * 0.16],
                [0.78, 1.62, sd * 0.22],
                [0.86, 1.78, sd * 0.25],
              ],
              0.013,
              am,
            );
            tube(
              g,
              [
                [0.54, 1.74, sd * 0.14],
                [0.34, 1.86, sd * 0.2],
                [0.26, 2.0, sd * 0.22],
              ],
              0.013,
              am,
            );
          }
          for (const [x, z, ph] of [
            [0.34, 0.13, 0],
            [0.34, -0.13, Math.PI],
            [-0.36, 0.13, Math.PI * 0.5],
            [-0.36, -0.13, Math.PI * 1.5],
          ]) {
            const hip = new THREE.Group();
            hip.position.set(x, 0.55, z);
            g.add(hip);
            part(hip, CYL, fur, 0, -0.17, 0, 0.055, 0.34, 0.055);
            const knee = new THREE.Group();
            knee.position.y = -0.34;
            hip.add(knee);
            part(knee, CYL, fur, 0, -0.17, 0, 0.04, 0.34, 0.04);
            part(knee, SPH, dark, 0.01, -0.35, 0, 0.06, 0.04, 0.05);
            legs.push({ hip, knee, ph });
          }
          part(g, SPH, cream, -0.6, 0.78, 0, 0.07, 0.07, 0.07);
          const band = new THREE.Mesh(
            new THREE.TorusGeometry(0.27, 0.025, 8, 28),
            std(0xb3121f),
          );
          band.rotation.y = Math.PI / 2;
          band.position.set(0.12, 0.64, 0);
          band.scale.set(1, 1.02, 0.95);
          g.add(band);
          const gold = shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.25 });
          for (let i = -2; i <= 2; i++)
            part(
              g,
              SPH,
              gold,
              0.12,
              0.64 - 0.27 * Math.cos(i * 0.3),
              i * 0.07,
              0.035,
              0.035,
              0.035,
            );
          g.userData.legs = legs;
          return g;
        }
        function mkSanta() {
          const g = new THREE.Group(),
            red = std(0xc8161f, { roughness: 0.65 }),
            fur = std(0xfafafa, { roughness: 1 }),
            skin = std(0xf2b79a, { roughness: 0.6 }),
            blk = std(0x15110f, { roughness: 0.5 });
          part(g, SPH, red, 0, 0.26, 0, 0.24, 0.3, 0.21);
          part(g, CYL, blk, 0, 0.2, 0, 0.245, 0.045, 0.215);
          part(
            g,
            new THREE.BoxGeometry(1, 1, 1),
            shiny({ color: 0xe8c46a, metalness: 1, roughness: 0.3 }),
            0.0,
            0.2,
            0.215,
            0.07,
            0.06,
            0.02,
          );
          part(g, CYL, fur, 0, 0.08, 0, 0.235, 0.05, 0.205);
          part(g, CYL, fur, 0, 0.3, 0.2, 0.04, 0.55, 0.03);
          part(g, SPH, skin, 0.04, 0.62, 0, 0.11, 0.11, 0.1);
          part(g, SPH, fur, 0.09, 0.55, 0, 0.1, 0.09, 0.085);
          part(g, SPH, fur, 0.12, 0.57, 0.0, 0.06, 0.025, 0.12);
          part(g, SPH, skin, 0.14, 0.63, 0, 0.02, 0.02, 0.02);
          for (const sd of [-1, 1]) {
            part(g, SPH, blk, 0.13, 0.66, sd * 0.04, 0.012, 0.012, 0.012);
            part(g, SPH, fur, 0.12, 0.69, sd * 0.045, 0.03, 0.012, 0.03);
            part(
              g,
              SPH,
              skin,
              0.12,
              0.6,
              sd * 0.06,
              0.022,
              0.022,
              0.02,
            ).material = std(0xf29a96);
          }
          const hat = part(g, CON, red, -0.02, 0.82, 0, 0.12, 0.34, 0.12);
          hat.rotation.z = 0.5;
          part(
            g,
            new THREE.TorusGeometry(1, 0.3, 8, 20),
            fur,
            0.04,
            0.71,
            0,
            0.115,
            0.115,
            0.115,
          ).rotation.x = Math.PI / 2;
          part(g, SPH, fur, -0.17, 0.9, 0, 0.045, 0.045, 0.045);
          for (const sd of [-1, 1]) {
            const arm = part(g, CYL, red, 0.12, 0.38, sd * 0.2, 0.06, 0.3, 0.06);
            arm.rotation.z = -1.0;
            part(g, SPH, fur, 0.24, 0.3, sd * 0.2, 0.06, 0.06, 0.06);
            const leg = part(g, CYL, red, 0, 0.0, sd * 0.14, 0.07, 0.3, 0.07);
            leg.position.set(0.05, 0.05, sd * 0.15);
            leg.rotation.z = 0.2;
            part(g, SPH, blk, 0.1, -0.12, sd * 0.15, 0.12, 0.07, 0.075);
          }
          const sack = part(
            g,
            SPH,
            std(0x8a6a44, { roughness: 1 }),
            -0.33,
            0.34,
            0,
            0.19,
            0.22,
            0.18,
          );
          for (let i = 0; i < 4; i++)
            part(
              g,
              new THREE.BoxGeometry(1, 1, 1),
              std([0xe74c5a, 0x4aa3df, 0xf0c24a, 0x7bc47f][i]),
              -0.3 - 0.05 * i,
              0.5 + 0.02 * i,
              (i - 1.5) * 0.07,
              0.07,
              0.07,
              0.07,
            );
          return g;
        }
        function mkPrincess() {
          const g = new THREE.Group(),
            skin = std(0xffdcc6, { roughness: 0.55 }),
            hair = std(0xf4f0e2, { roughness: 0.4, metalness: 0.1 }),
            ice = new THREE.MeshPhysicalMaterial({
              color: 0xa6daff,
              roughness: 0.2,
              metalness: 0.15,
              clearcoat: 1,
              clearcoatRoughness: 0.12,
              emissive: 0x2a74c8,
              emissiveIntensity: 0.3,
              transparent: true,
              opacity: 0.93,
              side: THREE.DoubleSide,
            });
          if (ENV) {
            ice.envMap = ENV;
            ice.envMapIntensity = 1.2;
          }
          const sp = [];
          for (let i = 0; i <= 16; i++) {
            const u = i / 16;
            sp.push(
              new THREE.Vector2(
                0.07 +
                  Math.pow(1 - u, 1.5) * 0.36 +
                  Math.sin(u * 34) * 0.012 * (1 - u),
                0.2 + u * 0.52,
              ),
            );
          }
          const skirt = new THREE.Mesh(new THREE.LatheGeometry(sp, 48), ice);
          skirt.castShadow = true;
          g.add(skirt);
          const hem = new THREE.Mesh(
            new THREE.TorusGeometry(0.43, 0.012, 8, 48),
            new THREE.MeshBasicMaterial({ color: 0xdff4ff, toneMapped: false }),
          );
          hem.rotation.x = Math.PI / 2;
          hem.position.y = 0.205;
          g.add(hem);
          part(
            g,
            SPH,
            std(0x69b0ee, {
              roughness: 0.35,
              metalness: 0.2,
              emissive: 0x1a4a90,
              emissiveIntensity: 0.3,
            }),
            0,
            0.82,
            0,
            0.095,
            0.14,
            0.085,
          );
          part(g, SPH, skin, 0, 0.97, 0, 0.045, 0.04, 0.05);
          part(g, SPH, skin, 0.012, 1.07, 0, 0.1, 0.105, 0.092);
          part(g, SPH, hair, -0.03, 1.09, 0, 0.105, 0.11, 0.1);
          part(g, SPH, hair, -0.07, 1.0, 0, 0.07, 0.13, 0.09);
          for (const sd of [-1, 1]) {
            part(
              g,
              SPH,
              std(0x2a3c6a),
              0.1,
              1.08,
              sd * 0.04,
              0.012,
              0.014,
              0.012,
            );
          }
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU,
              c = part(
                g,
                new THREE.OctahedronGeometry(1),
                new THREE.MeshPhysicalMaterial({
                  color: 0xcdeeff,
                  emissive: 0x7fcfff,
                  emissiveIntensity: 0.8,
                  roughness: 0.05,
                  transparent: true,
                  opacity: 0.9,
                }),
                Math.cos(a) * 0.05,
                1.2 + (i % 2) * 0.02,
                Math.sin(a) * 0.05,
                0.014,
                0.04,
                0.014,
              );
          }
          const braid = [];
          for (let i = 0; i < 9; i++) {
            const m = part(
              g,
              SPH,
              hair,
              -0.1 - i * 0.03,
              1.0 - i * 0.065,
              0.09,
              0.032 - 0.0014 * i,
              0.032 - 0.0014 * i,
              0.032 - 0.0014 * i,
            );
            braid.push(m);
          }
          part(g, SPH, std(0x69b0ee), -0.37, 0.46, 0.09, 0.03, 0.03, 0.03);
          const arms = [],
            legs = [];
          for (const sd of [-1, 1]) {
            const sh = new THREE.Group();
            sh.position.set(0, 0.9, sd * 0.115);
            g.add(sh);
            part(
              sh,
              CYL,
              std(0x8cc6f5, { transparent: true, opacity: 0.9 }),
              0,
              -0.12,
              0,
              0.032,
              0.24,
              0.032,
            );
            part(sh, SPH, skin, 0, -0.26, 0, 0.034, 0.034, 0.034);
            arms.push({ sh, sd });
            const hp = new THREE.Group();
            hp.position.set(0, 0.22, sd * 0.055);
            g.add(hp);
            part(hp, CYL, skin, 0, -0.11, 0, 0.03, 0.22, 0.03);
            part(
              hp,
              SPH,
              std(0xcfe9ff, { roughness: 0.3, metalness: 0.4 }),
              0.03,
              -0.24,
              0,
              0.06,
              0.035,
              0.04,
            );
            legs.push({ hp, sd });
          }
          const cg = new THREE.PlaneGeometry(0.6, 0.85, 6, 10);
          cg.translate(0, -0.425, 0);
          cg.rotateY(Math.PI / 2);
          const cape = new THREE.Mesh(
            cg,
            new THREE.MeshPhysicalMaterial({
              color: 0xbfe3ff,
              emissive: 0x4a90d9,
              emissiveIntensity: 0.25,
              roughness: 0.3,
              transparent: true,
              opacity: 0.72,
              side: THREE.DoubleSide,
              clearcoat: 1,
            }),
          );
          cape.position.set(-0.06, 0.93, 0);
          cape.castShadow = true;
          g.add(cape);
          const base = cg.attributes.position.array.slice();
          g.userData = { arms, legs, cape, base, skirt, braid };
          return g;
        }
        const chars = new THREE.Group();
        world.add(chars);
        const reindeer = mkReindeer(),
          santa = mkSanta();
        santa.position.set(-0.04, 0.84, 0);
        reindeer.add(santa);
        const santaG = new THREE.Group();
        santaG.add(reindeer);
        santaG.scale.setScalar(0.95);
        chars.add(santaG);
        const princess = mkPrincess(),
          princG = new THREE.Group();
        princG.add(princess);
        princG.scale.setScalar(1.35);
        chars.add(princG);
        const pLight = new THREE.PointLight(0x9fd4ff, 0.8, 3.5, 2);
        pLight.position.set(0, 0.8, 0);
        princG.add(pLight);
        const trailN = 46,
          trailPos = new Float32Array(trailN * 3),
          trailG = new THREE.BufferGeometry();
        trailG.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
        const trail = new THREE.Points(
          trailG,
          new THREE.PointsMaterial({
            map: GLOW,
            color: 0xcfeaff,
            size: 0.2,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        trail.frustumCulled = false;
        world.add(trail);
        const TRAIL = Array.from({ length: trailN }, () => ({
          o: U(0, 0.35),
          dy: U(0.05, 1.5),
          dl: U(-0.2, 0.2),
        }));

        const SPK = [0, 1].map((g) => {
          const n = 230,
            pos = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) {
            const y = U(BASE_Y + 0.2, BASE_Y + TREE_H * 0.95),
              r = profileR(y) * U(0.7, 1.02) + 0.05,
              a = U(0, TAU);
            pos.set([r * Math.cos(a), y, r * Math.sin(a)], i * 3);
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          const p = new THREE.Points(
            geo,
            new THREE.PointsMaterial({
              map: GLOW,
              color: g ? 0xffd1e6 : 0xfff1c9,
              size: 0.2,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              opacity: 0,
            }),
          );
          world.add(p);
          return p;
        });

        const FN = 160,
          fPos = new Float32Array(FN * 3),
          fData = Array.from({ length: FN }, () => ({
            a: U(0, TAU),
            r: U(0.6, 3),
            y: U(0.2, 6),
            v: U(0.08, 0.3),
            ph: U(0, TAU),
          }));
        const fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
        const fire = new THREE.Points(
          fGeo,
          new THREE.PointsMaterial({
            map: GLOW,
            color: 0xffe2a8,
            size: 0.17,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            opacity: 0.0,
          }),
        );
        fire.frustumCulled = false;
        world.add(fire);

        const SN = 9000,
          snowPos = new Float32Array(SN * 3),
          snowV = new Float32Array(SN),
          snowP = new Float32Array(SN);
        for (let i = 0; i < SN; i++) {
          snowPos[i * 3] = U(-SPX, SPX);
          snowPos[i * 3 + 1] = U(0, 15);
          snowPos[i * 3 + 2] = U(-9, 9);
          snowV[i] = U(0.5, 1.5);
          snowP[i] = U(0, TAU);
        }
        const snowGeo = new THREE.BufferGeometry();
        snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
        const snowPts = new THREE.Points(
          snowGeo,
          new THREE.PointsMaterial({
            map: flakeTex(false),
            size: 0.17,
            transparent: true,
            depthWrite: false,
            opacity: 0.95,
            color: 0xffffff,
          }),
        );
        snowPts.frustumCulled = false;
        world.add(snowPts);
        const CN = 900,
          crPos = new Float32Array(CN * 3),
          crV = new Float32Array(CN),
          crP = new Float32Array(CN);
        for (let i = 0; i < CN; i++) {
          crPos[i * 3] = U(-SPX, SPX);
          crPos[i * 3 + 1] = U(0, 15);
          crPos[i * 3 + 2] = U(-8, 8);
          crV[i] = U(0.4, 1);
          crP[i] = U(0, TAU);
        }
        const crGeo = new THREE.BufferGeometry();
        crGeo.setAttribute("position", new THREE.BufferAttribute(crPos, 3));
        const crPts = new THREE.Points(
          crGeo,
          new THREE.PointsMaterial({
            map: flakeTex(true),
            size: 0.42,
            transparent: true,
            depthWrite: false,
            opacity: 0.9,
          }),
        );
        crPts.frustumCulled = false;
        world.add(crPts);
        const RN = 8000,
          rainPos = new Float32Array(RN * 6),
          rainV = new Float32Array(RN);
        for (let i = 0; i < RN; i++) {
          const x = U(-SPX, SPX),
            y = U(0, 15),
            z = U(-9, 9);
          rainPos.set([x, y, z, x, y + 1, z], i * 6);
          rainV[i] = U(20, 28);
        }
        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
        const rainMat = new THREE.LineBasicMaterial({
          color: 0xc4d6f0,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const rainL = new THREE.LineSegments(rainGeo, rainMat);
        rainL.frustumCulled = false;
        world.add(rainL);
        const RIP = 60,
          ripM = new THREE.InstancedMesh(
            new THREE.RingGeometry(0.06, 0.085, 20).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({
              color: 0xffffff,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
            RIP,
          );
        ripM.frustumCulled = false;
        world.add(ripM);
        const ripples = Array.from({ length: RIP }, () => ({ x: 0, z: 0, a: 1 }));
        ripples.forEach((r) => (r.a = 1));

        const sunSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: GLOW,
            color: 0xffe3a0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0,
          }),
        );
        sunSprite.position.set(6.5, 13, -4);
        sunSprite.scale.setScalar(13);
        world.add(sunSprite);
        const rays = new THREE.Group();
        world.add(rays);
        {
          const c = mkCanvas(32, 256),
            g = c.getContext("2d"),
            gr = g.createLinearGradient(0, 0, 0, 256);
          gr.addColorStop(0, "rgba(255,244,205,.9)");
          gr.addColorStop(1, "rgba(255,244,205,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 32, 256);
          const rt = new THREE.CanvasTexture(c);
          for (let i = 0; i < 9; i++) {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(0.9 + R() * 0.9, 22),
              new THREE.MeshBasicMaterial({
                map: rt,
                transparent: true,
                opacity: 0,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide,
              }),
            );
            m.position.set(6.5, 13, -4);
            m.userData = { a: -0.5 + i * 0.1, ph: U(0, TAU) };
            rays.add(m);
          }
        }
        const rainbow = (() => {
          const c = mkCanvas(1024, 512),
            g = c.getContext("2d"),
            cx = 512,
            cy = 500,
            cols = [
              "255,70,90",
              "255,160,60",
              "255,235,80",
              "110,220,120",
              "90,170,255",
              "140,110,235",
            ];
          g.filter = "blur(5px)";
          cols.forEach((col, i) => {
            g.strokeStyle = `rgba(${col},.8)`;
            g.lineWidth = 22;
            g.beginPath();
            g.arc(cx, cy, 440 - i * 21, Math.PI, 0);
            g.stroke();
          });
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(26, 13),
            new THREE.MeshBasicMaterial({
              map: new THREE.CanvasTexture(c),
              transparent: true,
              opacity: 0,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              toneMapped: false,
            }),
          );
          m.position.set(0, -0.4, -12);
          world.add(m);
          return m;
        })();
        const WX = { snow: 1, rain: 0, sun: 0 };
        let wxT = { snow: 1, rain: 0, sun: 0 },
          wxNext = 5,
          gust = 0;
        const WEATHER = [
          [{ snow: 1, rain: 0, sun: 0 }, 0.4],
          [{ snow: 0.15, rain: 1, sun: 0 }, 0.22],
          [{ snow: 0, rain: 0, sun: 1 }, 0.2],
          [{ snow: 0, rain: 0.6, sun: 1 }, 0.18],
        ];
        const pickW = () => {
          let r = R(),
            a = 0;
          for (const w of WEATHER) {
            a += w[1];
            if (r <= a) return w[0];
          }
          return WEATHER[0][0];
        };

        function reseed() {
          for (let i = 0; i < SN; i++) {
            snowPos[i * 3] = U(-SPX, SPX);
          }
          for (let i = 0; i < CN; i++) {
            crPos[i * 3] = U(-SPX, SPX);
          }
          for (let i = 0; i < RN; i++) {
            const x = U(-SPX, SPX);
            rainPos[i * 6] = x;
            rainPos[i * 6 + 3] = x;
          }
        }

        const _d = new THREE.Object3D(),
          _c = new THREE.Color();
        let t = 0,
          paused = false,
          last = null;
        const CLK = { veil: 4 };
        function place(obj, r, phi, dir, y) {
          obj.position.set(r * Math.cos(phi), y, r * Math.sin(phi));
          obj.rotation.y = Math.atan2(-Math.cos(phi) * dir, -Math.sin(phi) * dir);
        }
        function step(dt) {
          t += dt;

          const gT = sstep(0.15, 2.6, t),
            tr = 1 - Math.pow(1 - clamp((t - 0.15) / 2.3, 0, 1), 3);
          treeG.scale.set(0.35 + 0.65 * tr, tr + 0.001, 0.35 + 0.65 * tr);
          treeG.visible = t > 0.12;
          treeG.rotation.y = decor.rotation.y = lights.rotation.y = t * NOEL_CFG.spin + NOEL_ROT.a;
          const dr = sstep(1.6, 3.1, t);
          decor.scale.setScalar(Math.max(0.001, dr));
          decor.visible = dr > 0;
          const lt = sstep(1.9, 3.4, t);
          lights.visible = lt > 0;
          const sr = easeBack((t - 2.6) / 1);
          starG.scale.setScalar(Math.max(0.001, sr));
          sign.material.opacity = sstep(3.0, 3.8, t);
          sign.position.y = BASE_Y + TREE_H * 1.1 + Math.sin(t * 1.3) * 0.12;
          {
            /* chữ chiếm ~85% bề ngang khung nhìn, không to hơn bản PC */
            const dz = CAMD * 0.98 + 4.2,
              vw = (2 * Math.tan((23 * Math.PI) / 180) * dz * camera.aspect) / NOEL_ZOOM(),
              k = Math.min(1, (0.85 * vw) / 0.74 / 32);
            sign.scale.setScalar(k * (1 + 0.018 * Math.sin(t * 1.3)));
          }
          const gg = clamp((t - 2.3) / 1.1, 0, 1);
          giftsG.children.forEach((g, i) => {
            const k = clamp(gg * 1.4 - i * 0.08, 0, 1);
            g.position.y =
              g.userData.h0 === undefined
                ? (g.userData.h0 = g.position.y)
                : g.userData.h0;
            g.position.y =
              g.userData.h0 + (1 - easeBack(k)) * 6 * (k < 1 ? 1 : 0);
          });
          giftsG.rotation.y = t * 0.12 + NOEL_ROT.a;
          giftsG.visible = t > 2.3;

          for (const k in WX) WX[k] += (wxT[k] - WX[k]) * Math.min(1, dt * 1.2);
          if (t >= wxNext) {
            wxT = pickW();
            wxNext = t + U(4, 8);
          }
          const rain = WX.rain * sstep(3, 4, t),
            sun =
              WX.sun *
              (0.88 + 0.12 * Math.sin(t * 4.3) * Math.sin(t * 1.3)) *
              sstep(3, 4, t),
            snow = WX.snow * sstep(1, 3, t);
          gust = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9) * 0.4;
          key.intensity = (0.9 + 1.2 * gT) * (1 - 0.45 * rain) + sun * 1.4;
          key.color.setRGB(1, 0.94 - 0.1 * sun, 0.86 - 0.25 * sun);
          hemi.intensity = 0.5 * (1 - 0.3 * rain) + sun * 0.25;
          warm.intensity = 1.4 * lt * (1 + 0.35 * rain);
          pinkL.intensity = 0.5 * lt;
          blueL.intensity = 0.5 * lt;
          renderer.toneMappingExposure = 1.05 - 0.12 * rain + 0.08 * sun;
          scene.fog.density = 0.02 * rain;
          tint.style.background = `radial-gradient(ellipse at 90% 0%,rgba(255,222,150,${(0.5 * sun).toFixed(3)}),rgba(255,222,150,0) 70%),rgba(60,80,120,${(0.28 * rain).toFixed(3)})`;

          for (const b of BULBS) {
            const f = 0.7 + 0.3 * Math.sin(t * b.sp0 + b.ph);
            b.sp.material.opacity = Math.min(1, f * 1.15) * lt;
            b.sp.scale.setScalar(0.55 + 0.45 * f);
            b.b.material.color.multiplyScalar(1);
            b.b.visible = lt > 0.05;
          }
          const sp = Math.sin(t * 2.6) * 0.5 + 0.5;
          starG.userData.g1.material.opacity = (0.6 + 0.4 * sp) * sr;
          starG.userData.g1.scale.setScalar(2.6 + 1.2 * sp);
          starG.rotation.y = Math.sin(t * 0.6) * 0.5;
          warm.position.y = 2.4 + Math.sin(t * 1.7) * 0.12;
          SPK.forEach((p, g) => {
            p.material.opacity =
              lt * (0.15 + 0.85 * Math.max(0, Math.sin(t * 2.6 + g * Math.PI)));
          });

          const sPhi = Math.PI / 2 + t * 0.55,
            sa = easeBack((t - 3.0) / 0.8);
          santaG.visible = sa > 0.01;
          santaG.scale.setScalar(1.15 * Math.max(0.001, sa));
          place(santaG, 3.0, sPhi, 1, 0.0 + Math.abs(Math.sin(t * 5)) * 0.06);
          const ph = t * 5;
          reindeer.userData.legs.forEach((l) => {
            l.hip.rotation.z = Math.sin(ph + l.ph) * 0.75;
            l.knee.rotation.z = -Math.max(0, Math.sin(ph + l.ph + 1.2)) * 0.9;
          });
          const pPhi = Math.PI / 2 - t * 0.45 + 0.9,
            pa = easeBack((t - 3.3) / 0.8);
          princG.visible = pa > 0.01;
          princG.scale.setScalar(1.6 * Math.max(0.001, pa));
          place(princG, 3.35, pPhi, -1, Math.abs(Math.sin(t * 4.5)) * 0.05);
          {
            const u = princess.userData,
              w = t * 4.5;
            u.legs.forEach(
              (l) =>
                (l.hp.rotation.z = Math.sin(w + (l.sd > 0 ? 0 : Math.PI)) * 0.6),
            );
            u.arms.forEach(
              (a) =>
                (a.sh.rotation.z = -Math.sin(w + (a.sd > 0 ? Math.PI : 0)) * 0.6),
            );
            u.skirt.scale.set(
              1 + Math.sin(w * 2) * 0.03,
              1,
              1 + Math.sin(w * 2 + 1) * 0.03,
            );
            u.braid.forEach((b, i) => {
              b.position.z = 0.09 + Math.sin(w - i * 0.6) * 0.012 * (i + 1);
            });
            const p = u.cape.geometry.attributes.position,
              b = u.base;
            for (let i = 0; i < p.count; i++) {
              const v = -b[i * 3 + 1] / 0.85;
              p.setX(
                i,
                -v * (0.12 + 0.08 * Math.sin(w * 1.5 - v * 4)) - v * v * 0.3,
              );
              p.setZ(
                i,
                b[i * 3 + 2] * (1 + 0.1 * v) + Math.sin(w * 2 - v * 5) * 0.03 * v,
              );
            }
            p.needsUpdate = true;
            u.cape.geometry.computeVertexNormals();
          }

          {
            const tp = trailG.attributes.position.array;
            TRAIL.forEach((q, i) => {
              const b = pPhi + (q.o + i * 0.012) * 1,
                r = 3.35 + q.dl;
              tp[i * 3] = r * Math.cos(b);
              tp[i * 3 + 1] = q.dy * (0.3 + 0.7 * Math.abs(Math.sin(t * 3 + i)));
              tp[i * 3 + 2] = r * Math.sin(b);
            });
            trailG.attributes.position.needsUpdate = true;
            trail.visible = pa > 0.5;
            trail.material.opacity = 0.9;
          }

          {
            const fp = fGeo.attributes.position.array;
            fData.forEach((f, i) => {
              f.y += f.v * dt;
              if (f.y > 6.5) f.y = 0.2;
              const r = f.r + Math.sin(t * 0.5 + f.ph) * 0.2,
                a = f.a + t * 0.05;
              fp[i * 3] = r * Math.cos(a);
              fp[i * 3 + 1] = f.y;
              fp[i * 3 + 2] = r * Math.sin(a);
            });
            fGeo.attributes.position.needsUpdate = true;
            fire.material.opacity = 0.85 * sstep(3, 4, t);
          }

          {
            const n = Math.floor(snowN * snow),
              a = snowPos;
            for (let i = 0; i < n; i++) {
              const k = i * 3;
              a[k + 1] -= snowV[i] * dt * 1.4;
              a[k] += (gust * 0.7 + Math.sin(t * 0.8 + snowP[i]) * 0.3) * dt;
              a[k + 2] += Math.cos(t * 0.6 + snowP[i]) * 0.15 * dt;
              if (a[k + 1] < 0) {
                a[k + 1] = 15;
                a[k] = U(-SPX, SPX);
                a[k + 2] = U(-9, 9);
              }
              if (a[k] > SPX) a[k] = -SPX;
              if (a[k] < -SPX) a[k] = SPX;
            }
            snowGeo.setDrawRange(0, n);
            snowGeo.attributes.position.needsUpdate = true;
            snowPts.visible = n > 0;
            const m = Math.floor(crN * snow);
            for (let i = 0; i < m; i++) {
              const k = i * 3;
              crPos[k + 1] -= crV[i] * dt;
              crPos[k] += (gust * 0.5 + Math.sin(t * 0.7 + crP[i]) * 0.35) * dt;
              if (crPos[k + 1] < 0) {
                crPos[k + 1] = 15;
                crPos[k] = U(-SPX, SPX);
                crPos[k + 2] = U(-8, 8);
              }
            }
            crGeo.setDrawRange(0, m);
            crGeo.attributes.position.needsUpdate = true;
            crPts.visible = m > 0;
          }

          {
            const n = Math.floor(rainN * rain),
              a = rainPos,
              sl = 0.22 + gust * 0.12;
            rainMat.opacity = 0.3 * Math.min(1, rain * 1.5);
            for (let i = 0; i < n; i++) {
              const k = i * 6,
                dy = rainV[i] * dt;
              a[k + 1] -= dy;
              a[k] -= sl * dy;
              if (a[k + 1] < 0) {
                if (R() < 0.04) {
                  const r = ripples[Math.floor(R() * RIP)];
                  r.x = a[k];
                  r.z = a[k + 2];
                  r.a = 0;
                }
                a[k + 1] = 15;
                a[k] = U(-SPX, SPX);
                a[k + 2] = U(-9, 9);
              }
              a[k + 3] = a[k] + sl * 1.1;
              a[k + 4] = a[k + 1] + 1.1;
              a[k + 5] = a[k + 2];
            }
            rainGeo.setDrawRange(0, n * 2);
            rainGeo.attributes.position.needsUpdate = true;
            rainL.visible = n > 0;
            ripples.forEach((r, i) => {
              r.a = Math.min(1, r.a + dt * 1.6);
              const s = 0.4 + r.a * 3.2,
                al = Math.max(0, 1 - r.a) * Math.min(1, rain * 2);
              _d.position.set(r.x, 0.03, r.z);
              _d.rotation.set(0, 0, 0);
              _d.scale.setScalar(rain > 0.02 ? s : 0.001);
              _d.updateMatrix();
              ripM.setMatrixAt(i, _d.matrix);
              _c.setScalar(al * 0.7);
              ripM.setColorAt(i, _c);
            });
            ripM.instanceMatrix.needsUpdate = true;
            if (ripM.instanceColor) ripM.instanceColor.needsUpdate = true;
          }

          sunSprite.material.opacity = 0.75 * sun;
          sunSprite.visible = sun > 0.01;
          rays.visible = sun > 0.02;
          rays.children.forEach((m) => {
            const a = m.userData.a + Math.sin(t * 0.4 + m.userData.ph) * 0.04;
            m.rotation.z = a;
            m.position.set(6.5, 13, -4);
            m.translateY(-11);
            m.material.opacity =
              0.16 * sun * (0.7 + 0.3 * Math.sin(t * 0.9 + m.userData.ph));
          });
          rainbow.material.opacity = Math.min(sun, rain * 1.6) * 0.55;
          rainbow.visible = rainbow.material.opacity > 0.01;

          camera.position.set(
            Math.sin(t * 0.22) * 0.7,
            CAM_TARGET.y + CAMD * 0.19,
            CAMD * 0.98,
          );
          camera.lookAt(CAM_TARGET.x + Math.sin(t * 0.22) * 0.1, CAM_TARGET.y, 0);
        }
        function frame(now) {
          const dt =
            last === null || paused ? 0 : Math.min(0.05, (now - last) / 1000);
          last = now;
          step(dt);
          renderer.render(scene, camera);
          if (window.NOEL_TICK) NOEL_TICK();
          requestAnimationFrame(frame);
        }
        fit();
        addEventListener("resize", fit);
        step(0);
        requestAnimationFrame(frame);

        const AUDIO_SRC = AUDIO_DATA;
        const bgm = new Audio();
        bgm.loop = true;
        bgm.volume = 0.9;
        bgm.preload = "auto";
        bgm.autoplay = true;
        const mb = document.getElementById("music"),
          hint = document.getElementById("hint");
        let muted = false;
        function playBgm() {
          if (!bgm.src || muted || paused) return;
          bgm
            .play()
            .then(() => {
              hint.hidden = true;
            })
            .catch(() => {
              hint.hidden = false;
            });
        }
        bgm.src = AUDIO_SRC;
        playBgm();
        bgm.addEventListener("canplaythrough", playBgm);
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden && bgm.paused) playBgm();
        });
        setInterval(() => {
          if (bgm.paused && !muted && !paused) playBgm();
        }, 700);
        [
          "pointerdown",
          "pointerup",
          "touchstart",
          "touchend",
          "keydown",
          "click",
          "wheel",
        ].forEach((e) =>
          addEventListener(e, () => {
            if (bgm.paused) playBgm();
          }),
        );
        mb.onclick = () => {
          muted = !muted;
          bgm.muted = muted;
          mb.textContent = muted ? "🔇" : "🔊";
          mb.setAttribute("aria-label", muted ? "Bật nhạc" : "Tắt nhạc");
          if (muted) hint.hidden = true;
          else if (bgm.paused) playBgm();
        };
        const nav = document.getElementById("nav") || document.createElement("div"),
          btn = document.getElementById("pause");
        let timer;
        const wake = () => {
          nav.classList.remove("hide");
          clearTimeout(timer);
          timer = setTimeout(() => nav.classList.add("hide"), 3000);
        };
        const toggle = () => {
          paused = !paused;
          if (btn) btn.textContent = paused ? "Tiếp tục" : "Tạm dừng";
          paused ? bgm.pause() : playBgm();
        };
        if (btn) btn.onclick = toggle;
        function replay() {
          t = 0;
          wxT = { snow: 1, rain: 0, sun: 0 };
          wxNext = 5;
          veil.style.animation = "none";
          void veil.offsetWidth;
          veil.style.animation = "";
        }
        {
          const rb = document.getElementById("replay");
          if (rb) rb.onclick = replay;
        }
        addEventListener("pointerdown", wake);
        addEventListener("pointermove", wake);
        addEventListener("keydown", (e) => {
          if (e.code === "Space") {
            e.preventDefault();
            toggle();
          }
          if (e.key.toLowerCase() === "r") replay();
        });
        window.NOEL = { scene, camera, renderer, treeG, giftsG, profileR, BASE_Y, TREE_H, getT: () => t };
        wake();
}

/* ===================== PHÓNG TO CÂY (zoom quanh gốc cây) ===================== */
const NOEL_PINCH = { v: 1 }; /* hệ số zoom do người dùng (2 ngón / lăn chuột) */
const NOEL_ROT = { a: 0, vel: 0 }; /* góc xoay do người dùng kéo */
let NOEL_VIEW = null;
function NOEL_BASE() {
  return MOBILE ? NOEL_CFG.zoom.mobile : NOEL_CFG.zoom.pc;
}
function NOEL_ZOOM() {
  return NOEL_BASE() * NOEL_PINCH.v;
}
function NOEL_APPLY() {
  if (!NOEL_VIEW) return;
  NOEL_SETVIEW(...NOEL_VIEW);
  NOEL_VIEW[0].updateProjectionMatrix();
}
function NOEL_SETVIEW(camera, target, camd, w, h, yoff) {
  NOEL_VIEW = [camera, target, camd, w, h, yoff];
  yoff += h * NOEL_CFG.lift; /* đẩy cây lên cao */
  camera.setViewOffset(w, h, 0, yoff, w, h);
  const z = NOEL_ZOOM();
  if (!(z > 1.001)) return;
  /* tìm vị trí gốc cây trên màn hình rồi thu hẹp khung nhìn quanh điểm đó */
  const T = camera.clone();
  T.position.set(0, target.y + camd * 0.19, camd * 0.98);
  T.lookAt(target);
  T.updateMatrixWorld(true);
  T.updateProjectionMatrix();
  const v = new THREE.Vector3(0, 0.4, 0).project(T),
    px = ((v.x + 1) / 2) * w,
    py = ((1 - v.y) / 2) * h;
  camera.setViewOffset(w, h, px * (1 - 1 / z), yoff + py * (1 - 1 / z), w / z, h / z);
}

/* ===================== LỚP GIAO DIỆN: thông báo, quà, thiệp, ảnh ===================== */
function initNoelUI() {
  const N = window.NOEL;
  if (!N) return;
  const C = NOEL_CFG,
    $ = (id) => document.getElementById(id),
    toasts = $("toasts"),
    layer = $("photos"),
    wrap = $("card-wrap"),
    lb = $("lightbox"),
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- ảnh (nếu chưa có file thì hiện ảnh tạm) ---- */
  const ph = (i) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9aae"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><text x="60" y="72" font-size="40" text-anchor="middle" fill="#fff">♥ ${i + 1}</text></svg>`,
    );
  const mkImg = (i) => {
    const im = new Image();
    im.alt = "Ảnh " + (i + 1);
    im.onerror = () => {
      im.onerror = null;
      im.src = ph(i);
    };
    im.src = C.photos[i];
    return im;
  };

  /* ---- thông báo nảy lên ---- */
  let timers = [],
    hintToast = null,
    greeted = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function dismiss(el) {
    if (!el || !el.parentNode || el.classList.contains("out")) return;
    el.classList.add("out");
    setTimeout(() => el.remove(), 450);
  }
  function toast(text, ms, cls) {
    const el = document.createElement("div");
    el.className = "toast" + (cls ? " " + cls : "");
    el.textContent = text;
    toasts.appendChild(el);
    if (ms) setTimeout(() => dismiss(el), ms);
    return el;
  }
  function startSeq() {
    timers.forEach(clearTimeout);
    timers = [];
    toasts.textContent = "";
    hintToast = null;
    later(() => {
      toast(C.notices[0], 2600);
      later(() => {
        hintToast = toast(C.notices[1], 0, "sticky");
      }, 3000);
    }, C.startDelay);
  }

  /* ---- thiệp + lời chúc chạy ---- */
  const wishEl = $("wish-text"),
    thumbs = $("thumbs");
  let typer;
  function runWish() {
    clearTimeout(typer);
    const text = C.wishes.join("\n");
    wishEl.classList.add("typing");
    if (calm) {
      wishEl.textContent = text;
      wishEl.classList.remove("typing");
      return;
    }
    wishEl.textContent = "";
    let i = 0;
    (function tick() {
      i++;
      wishEl.textContent = text.slice(0, i);
      $("wish").scrollTop = $("wish").scrollHeight;
      if (i < text.length) typer = setTimeout(tick, text[i - 1] === "\n" ? 650 : 60);
      else wishEl.classList.remove("typing");
    })();
  }
  $("wish").onclick = () => {
    clearTimeout(typer);
    wishEl.textContent = C.wishes.join("\n");
    wishEl.classList.remove("typing");
  };
  function showCard(instant) {
    wrap.hidden = false;
    if (instant) {
      clearTimeout(typer);
      wishEl.textContent = C.wishes.join("\n");
      wishEl.classList.remove("typing");
    } else runWish();
    $("card-close").focus({ preventScroll: true });
  }
  function hideCard() {
    wrap.hidden = true;
    clearTimeout(typer);
  }
  $("card-close").onclick = hideCard;
  wrap.addEventListener("pointerdown", (e) => {
    if (e.target === wrap) hideCard();
  });

  /* ---- xem ảnh lớn ---- */
  let cur = 0;
  function openLB(i) {
    cur = (i + C.photos.length) % C.photos.length;
    const im = $("lb-img");
    im.onerror = () => {
      im.onerror = null;
      im.src = ph(cur);
    };
    im.src = C.photos[cur];
    lb.hidden = false;
  }
  $("lb-prev").onclick = (e) => (e.stopPropagation(), openLB(cur - 1));
  $("lb-next").onclick = (e) => (e.stopPropagation(), openLB(cur + 1));
  $("lb-close").onclick = () => (lb.hidden = true);
  lb.onclick = (e) => {
    if (e.target === lb) lb.hidden = true;
  };
  C.photos.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "th";
    b.setAttribute("aria-label", "Xem ảnh " + (i + 1));
    b.appendChild(mkImg(i));
    b.onclick = () => openLB(i);
    thumbs.appendChild(b);
  });

  /* ---- ảnh treo trên cây ---- */
  const anchors = [],
    els = [];
  {
    const y0 = N.BASE_Y + 0.9,
      y1 = N.BASE_Y + N.TREE_H * 0.66,
      n = C.photos.length;
    C.photos.forEach((_, i) => {
      const u = n > 1 ? i / (n - 1) : 0.5,
        y = y0 + (y1 - y0) * u,
        side = i % 2 ? 1 : -1,
        th = i * 2.39996, /* xoắn ốc quanh cây */
        r = N.profileR(y) * 1.05 + 0.34,
        a = new THREE.Object3D();
      a.userData.r = r;
      a.position.set(Math.sin(th) * r, y, Math.cos(th) * r);
      a.userData.rot = side * (4 + ((i * 5) % 6));
      N.treeG.add(a);
      anchors.push(a);
      const b = document.createElement("button");
      b.className = "tp";
      b.setAttribute("aria-label", "Xem ảnh " + (i + 1));
      b.appendChild(mkImg(i));
      b.onclick = () => openLB(i);
      layer.appendChild(b);
      els.push(b);
    });
  }
  const v = new THREE.Vector3(),
    v2 = new THREE.Vector3(),
    right = new THREE.Vector3();
  /* ---- tên người nhận chạy vòng quanh cây: quỹ đạo riêng, KHÔNG xoay theo thao tác kéo cây ---- */
  let ringMesh = null;
  let ringName = (C.name || "").trim();
  if (ringName) {
    const cv = document.createElement("canvas"),
      g = cv.getContext("2d"),
      tex = new THREE.CanvasTexture(cv);
    cv.width = 2048;
    cv.height = 128;
    const draw = () => {
      g.clearRect(0, 0, 2048, 128);
      g.font = "700 84px 'Dancing Script','Segoe Script','Brush Script MT',cursive";
      g.textBaseline = "middle";
      g.textAlign = "left";
      const unit = (ringName || "Merry Christmas") + "   ✦   ",
        uw = g.measureText(unit).width,
        n = Math.max(2, Math.round(2048 / uw));
      g.save();
      g.scale(2048 / (n * uw), 1);
      g.lineWidth = 6;
      g.lineJoin = "round";
      g.strokeStyle = "rgba(255,248,220,0.96)";
      g.shadowColor = "transparent";
      g.shadowBlur = 0;
      for (let i = 0; i < n; i++) g.strokeText(unit, i * uw, 68);
      g.shadowColor = "rgba(255,190,90,1)";
      g.shadowBlur = 18;
      g.fillStyle = "#d99a27";
      for (let i = 0; i < n; i++) g.fillText(unit, i * uw, 68);
      g.restore();
      tex.needsUpdate = true;
    };
    draw();
    window.NOEL_SET_RING_NAME = (name) => {
      ringName = (name || "").trim() || "Merry Christmas";
      draw();
    };
    if (document.fonts && document.fonts.load)
      document.fonts.load("700 84px 'Dancing Script'", ringName).then(draw).catch(() => {});
    const y = N.BASE_Y + N.TREE_H * 0.8,
      R = Math.max(N.profileR(y) * 1.15 + 0.6, 1.3);
    ringMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, (2 * Math.PI * R) / 16, 72, 1, true),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }),
    );
    ringMesh.position.y = y;
    N.scene.add(ringMesh);
  }
  window.NOEL_TICK = function () {
    if (ringMesh) {
      const tt = N.getT();
      ringMesh.rotation.y = calm ? 0 : tt * 0.45;
      ringMesh.material.opacity = Math.min(1, Math.max(0, tt - 3.4)) * (N.treeG.visible ? 1 : 0);
    }
    if (!drag && Math.abs(NOEL_ROT.vel) > 0.0002) {
      NOEL_ROT.a += NOEL_ROT.vel;
      NOEL_ROT.vel *= 0.94;
    }
    const cam = N.camera,
      w = innerWidth,
      h = innerHeight,
      ready = N.treeG.visible && N.treeG.scale.y > 0.985 && N.getT() > 3.2,
      e = cam.matrixWorld.elements;
    right.set(e[0], e[1], e[2]);
    anchors.forEach((a, i) => {
      a.getWorldPosition(v);
      const front = v.z / a.userData.r > 0.3; /* chỉ hiện ảnh đang quay về phía trước */
      v2.copy(v).addScaledVector(right, 0.62);
      v.project(cam);
      v2.project(cam);
      const el = els[i];
      el.style.width = Math.max(34, Math.abs(v2.x - v.x) * (w / 2)) + "px";
      el.style.transform = `translate(${((v.x + 1) / 2) * w}px,${((1 - v.y) / 2) * h}px) translate(-50%,-50%) rotate(${a.userData.rot}deg)`;
      el.classList.toggle("on", ready && front && v.z < 1);
    });
  };

  /* ---- xoay cây bằng chuột / ngón tay; zoom bằng 2 ngón (ảnh vẫn ghim trên cây) ---- */
  const ptrs = new Map();
  let drag = null,
    dragged = false,
    multi = false,
    pinch0 = null;
  const dist2 = () => {
    const [a, b] = [...ptrs.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function setZoom(m) {
    const b = NOEL_BASE();
    NOEL_PINCH.v = Math.min(Math.max(m, 1 / b), 3.2 / b);
    NOEL_APPLY();
  }
  addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest("#card-wrap,#lightbox,#music,#gear,#auth-wrap,#edit-wrap")) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) {
      drag = { id: e.pointerId, x0: e.clientX, last: e.clientX };
      NOEL_ROT.vel = 0;
    } else if (ptrs.size === 2) {
      multi = dragged = true;
      drag = null;
      pinch0 = { d: dist2() || 1, z: NOEL_PINCH.v };
    }
  });
  addEventListener("pointermove", (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (ptrs.size >= 2 && pinch0) setZoom((pinch0.z * dist2()) / pinch0.d);
    else if (drag && e.pointerId === drag.id) {
      if (Math.abs(e.clientX - drag.x0) > 8) dragged = true;
      if (dragged) {
        const d = (e.clientX - drag.last) * 0.009;
        NOEL_ROT.a += d;
        NOEL_ROT.vel = Math.max(-0.15, Math.min(0.15, d));
      }
      drag.last = e.clientX;
    }
  });
  const endPtr = (e) => {
    if (!ptrs.delete(e.pointerId)) return;
    if (ptrs.size < 2) pinch0 = null;
    if (ptrs.size === 1) {
      const [id, p] = [...ptrs][0];
      drag = { id, x0: p.x, last: p.x };
    } else if (ptrs.size === 0) {
      drag = null;
      setTimeout(() => (dragged = multi = false), 60);
    }
  };
  addEventListener("pointerup", endPtr);
  addEventListener("pointercancel", endPtr);
  addEventListener("click", (e) => {
    if (dragged || multi) (e.stopPropagation(), e.preventDefault()); /* kéo xong không bị tính là bấm */
  }, true);
  addEventListener("wheel", (e) => {
    if (!wrap.hidden || !lb.hidden || e.target.closest("#auth-wrap,#edit-wrap")) return;
    if (e.ctrlKey) e.preventDefault();
    setZoom(NOEL_PINCH.v * Math.exp(-e.deltaY * 0.0012));
  }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false }); /* iOS */
  document.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  /* ---- hộp quà: bấm để mở ---- */
  const ray = new THREE.Raycaster(),
    m = new THREE.Vector2(),
    opening = new Set();
  function pickGift(cx, cy) {
    if (!N.giftsG.visible) return null;
    m.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(m, N.camera);
    for (const hit of ray.intersectObjects(N.giftsG.children, true)) {
      let o = hit.object;
      while (o && o.parent !== N.giftsG) o = o.parent;
      if (o && o.visible && !o.userData.opening) return o;
    }
    return null;
  }
  function animGifts(now) {
    for (const g of opening) {
      const k = (now - g.userData.opening) / 700;
      if (k >= 1) {
        g.visible = false;
        g.scale.setScalar(1);
        opening.delete(g);
      } else g.scale.setScalar(k < 0.4 ? 1 + k : 1.4 * (1 - (k - 0.4) / 0.6) + 0.001);
    }
    if (opening.size) requestAnimationFrame(animGifts);
  }
  function burst(g) {
    const p = g.getWorldPosition(new THREE.Vector3()).project(N.camera),
      x = ((p.x + 1) / 2) * innerWidth,
      y = ((1 - p.y) / 2) * innerHeight;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span"),
        a = (i / 12) * Math.PI * 2,
        d = 50 + Math.random() * 50;
      s.className = "spark";
      s.textContent = i % 3 ? "✨" : "❄";
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }
  let opened = false;
  function openGift(g) {
    if (opened) {
      showCard(true); /* từ lần thứ hai: ra thẳng thiệp, không chạy lại */
      return;
    }
    opened = true;
    g.userData.opening = performance.now();
    opening.add(g);
    requestAnimationFrame(animGifts);
    burst(g);
    timers.forEach(clearTimeout);
    dismiss(hintToast);
    setTimeout(() => {
      if (wrap.hidden) showCard();
      if (!greeted) {
        greeted = true;
        setTimeout(() => toast(C.notices[2], 4500), 600);
      }
    }, 650);
  }
  let down = null;
  addEventListener("pointerdown", (e) => (down = { x: e.clientX, y: e.clientY }));
  addEventListener("pointerup", (e) => {
    if (multi || dragged) return;
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) return;
    down = null;
    if (!wrap.hidden || !lb.hidden || (e.target.closest && e.target.closest("button,#edit-wrap,#auth-wrap"))) return;
    const g = pickGift(e.clientX, e.clientY);
    if (g) openGift(g);
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    document.body.style.cursor = wrap.hidden && lb.hidden && pickGift(e.clientX, e.clientY) ? "pointer" : "";
  });

  /* ---- phím tắt + chạy lại ---- */
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!lb.hidden) lb.hidden = true;
      else hideCard();
    } else if (!lb.hidden && e.key === "ArrowLeft") openLB(cur - 1);
    else if (!lb.hidden && e.key === "ArrowRight") openLB(cur + 1);
    else if (e.key.toLowerCase() === "r") reset();
  });
  function reset() {
    hideCard();
    lb.hidden = true;
    opening.clear();
    N.giftsG.children.forEach((g) => {
      g.userData.opening = undefined;
      g.visible = true;
      g.scale.setScalar(1);
    });
    greeted = false;
    opened = false;
    startSeq();
  }
  const rb = $("replay");
  if (rb) rb.addEventListener("click", reset);
  startSeq();
}

/* ===================== TÀI KHOẢN + FIREBASE (Auth + Firestore) ===================== */
function initAccount(onReady) {
  const $ = (id) => document.getElementById(id),
    MAXP = 8;
  if (!window.firebase) {
    alert("Không tải được thư viện Firebase. Hãy kiểm tra kết nối mạng rồi tải lại trang.");
    return;
  }
  firebase.initializeApp(NOEL_CFG.firebase);
  const auth = firebase.auth(),
    db = firebase.firestore(),
    wrap = $("auth-wrap"),
    err = $("au-err"),
    inName = $("au-name"),
    inPass = $("au-pass"),
    link = new URLSearchParams(location.search).get("u") || "";
  let user = null,
    card = {},
    photos = [];

  /* Tên tài khoản -> email nội bộ (Firebase Auth cần email). Dùng SHA-256 để hỗ trợ tiếng Việt có dấu */
  async function emailOf(name) {
    const n = "noel:" + name.trim().normalize("NFC").toLowerCase(),
      bytes = new TextEncoder().encode(n);
    let hex;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", bytes);
      hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    } else hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
    return "u" + hex.slice(0, 40) + "@noelcard.app";
  }
  const loginBtn = $("au-login"),
    signupBtn = $("au-signup"),
    idleLabels = new Map([
      [loginBtn, loginBtn.textContent],
      [signupBtn, signupBtn.textContent],
    ]);
  const say = (t) => (err.textContent = t || "");
  function busy(activeButton = null) {
    [loginBtn, signupBtn].forEach((button) => {
      const loading = button === activeButton;
      button.disabled = !!activeButton;
      button.classList.toggle("is-loading", loading);
      button.textContent = loading
        ? button === loginBtn
          ? "Đang đăng nhập…"
          : "Đang tạo tài khoản…"
        : idleLabels.get(button);
    });
    wrap.setAttribute("aria-busy", activeButton ? "true" : "false");
  }
  function msg(e) {
    const c = (e && e.code) || "";
    if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)) return "Sai tên tài khoản hoặc mật khẩu.";
    if (c.includes("email-already-in-use")) return "Tên tài khoản này đã có người dùng, hãy chọn tên khác.";
    if (c.includes("weak-password")) return "Mật khẩu cần tối thiểu 6 ký tự.";
    if (c.includes("network")) return "Mất kết nối mạng, hãy thử lại.";
    if (c.includes("too-many")) return "Thử quá nhiều lần, hãy đợi một lát rồi thử lại.";
    if (c.includes("operation-not-allowed")) return "Chưa bật đăng nhập Email/Password trong Firebase.";
    if (c.includes("operation-not-supported")) return "Hãy mở trang qua http/https (Live Server, Firebase Hosting), không mở trực tiếp file.";
    return "Có lỗi: " + (e && e.message ? e.message : c);
  }

  /* ---- vào thiệp ---- */
  async function enter(u, isNew) {
    user = u;
    const ref = db.collection("cards").doc(u.uid),
      [d, ps] = await Promise.all([ref.get(), ref.collection("photos").orderBy("n").get()]);
    card = d.exists ? d.data() : {};
    photos = ps.docs.map((x) => ({ id: x.id, d: x.data().d }));
    NOEL_CFG.name = card.to || "";
    NOEL_CFG.from = card.from || "";
    if (window.NOEL_SET_RING_NAME) window.NOEL_SET_RING_NAME(NOEL_CFG.name);
    if (card.wishes && card.wishes.trim()) NOEL_CFG.wishes = card.wishes.split("\n");
    NOEL_CFG.photos = photos.map((p) => p.d);
    wrap.hidden = true;
    $("gear").hidden = false;
    onReady();
    if (isNew || (!photos.length && !card.wishes)) openEditor();
  }
  async function login() {
    const n = inName.value.trim();
    if (!n || !inPass.value) return say("Hãy nhập tên tài khoản và mật khẩu.");
    say("");
    busy(loginBtn);
    try {
      const c = await auth.signInWithEmailAndPassword(await emailOf(n), inPass.value);
      await enter(c.user, false);
    } catch (e) {
      say(msg(e));
      busy();
    }
  }
  async function signup() {
    const n = inName.value.trim();
    if (!n) return say("Hãy nhập tên tài khoản.");
    if (inPass.value.length < 6) return say("Mật khẩu cần tối thiểu 6 ký tự.");
    say("");
    busy(signupBtn);
    try {
      const c = await auth.createUserWithEmailAndPassword(await emailOf(n), inPass.value);
      await db.collection("cards").doc(c.user.uid).set({ name: n, from: "", to: "", wishes: "", updated: Date.now() });
      await enter(c.user, true);
    } catch (e) {
      say(msg(e));
      busy();
    }
  }
  $("au-login").onclick = login;
  $("au-signup").onclick = signup;
  inPass.addEventListener("keydown", (e) => {
    if (e.key === "Enter") login();
  });

  /* ---- trình chỉnh sửa: tên người nhận, lời chúc, ảnh ---- */
  let list = [],
    removed = [];
  const grid = $("ed-grid");
  function renderEdit() {
    grid.textContent = "";
    list.forEach((p, i) => {
      const box = document.createElement("div"),
        im = new Image(),
        x = document.createElement("button");
      box.className = "ep";
      im.src = p.d;
      im.alt = "Ảnh " + (i + 1);
      x.textContent = "✕";
      x.setAttribute("aria-label", "Xóa ảnh " + (i + 1));
      x.onclick = () => {
        if (p.id) removed.push(p.id);
        list.splice(i, 1);
        renderEdit();
      };
      box.append(im, x);
      grid.appendChild(box);
    });
    $("ed-count").textContent = list.length + "/" + MAXP + " ảnh";
    $("ed-file").disabled = list.length >= MAXP;
  }
  function openEditor() {
    list = photos.map((p) => ({ id: p.id, d: p.d }));
    removed = [];
    $("ed-from").value = card.from || "";
    $("ed-to").value = card.to || "";
    $("ed-wish").value = card.wishes || NOEL_CFG.wishes.join("\n");
    $("ed-msg").textContent = "";
    renderEdit();
    $("edit-wrap").hidden = false;
  }
  function compress(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file),
        im = new Image();
      im.onload = () => {
        const k = Math.min(1, 720 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width * k));
        c.height = Math.max(1, Math.round(im.height * k));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", 0.72));
      };
      im.onerror = () => rej(new Error("Không đọc được ảnh"));
      im.src = url;
    });
  }
  $("ed-file").onchange = async (e) => {
    const files = [...e.target.files].slice(0, MAXP - list.length);
    e.target.value = "";
    $("ed-msg").textContent = "Đang xử lý ảnh...";
    try {
      for (const f of files) list.push({ id: null, d: await compress(f) });
      $("ed-msg").textContent = "";
    } catch (x) {
      $("ed-msg").textContent = x.message;
    }
    renderEdit();
  };
  $("gear").onclick = openEditor;
  $("ed-close").onclick = () => ($("edit-wrap").hidden = true);
  $("ed-save").onclick = async () => {
    const ref = db.collection("cards").doc(user.uid),
      b = db.batch();
    b.set(ref, { name: card.name || "", from: $("ed-from").value.trim(), to: $("ed-to").value.trim(), wishes: $("ed-wish").value.trim(), updated: Date.now() }, { merge: true });
    removed.forEach((id) => b.delete(ref.collection("photos").doc(id)));
    list.forEach((p, i) => {
      if (p.id) b.update(ref.collection("photos").doc(p.id), { n: i });
      else b.set(ref.collection("photos").doc(), { d: p.d, n: i });
    });
    if (card.shareId) {
      const shareRef = db.collection("sharedCards").doc(card.shareId);
      b.set(shareRef, {
        ownerUid: user.uid,
        from: $("ed-from").value.trim(),
        to: $("ed-to").value.trim(),
        wishes: $("ed-wish").value.trim(),
        photoCount: list.length,
        updated: Date.now(),
      }, { merge: true });
      list.forEach((p, i) => {
        b.set(shareRef.collection("photos").doc("photo-" + i), { d: p.d, n: i });
      });
    }
    $("ed-save").disabled = true;
    $("ed-msg").textContent = "Đang lưu...";
    try {
      await b.commit();
      location.reload();
    } catch (e) {
      $("ed-msg").textContent = "Lưu thất bại: " + (e.message || e.code);
      $("ed-save").disabled = false;
    }
  };
  function copyTextFromTap(text) {
    let fallbackCopied = false;
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.setAttribute("aria-hidden", "true");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    field.style.top = "0";
    document.body.appendChild(field);
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    try {
      fallbackCopied = document.execCommand("copy");
    } catch (_) {}
    field.remove();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        return navigator.clipboard.writeText(text).then(
          () => true,
          () => fallbackCopied,
        );
      } catch (_) {}
    }
    return Promise.resolve(fallbackCopied);
  }
  $("ed-link").onclick = async () => {
    const button = $("ed-link");
    button.disabled = true;
    $("ed-msg").textContent = "Đang tạo link xem thiệp...";
    try {
      let token = card.shareId;
      if (!token) {
        const bytes = crypto.getRandomValues(new Uint8Array(24));
        token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      }
      const url = new URL(location.href);
      url.search = "";
      url.hash = "";
      url.searchParams.set("share", token);
      const copyPromise = copyTextFromTap(url.toString());
      const shareRef = db.collection("sharedCards").doc(token),
        ownerRef = db.collection("cards").doc(user.uid),
        existingPhotos = await shareRef.collection("photos").get(),
        keepIds = new Set(list.map((_, i) => "photo-" + i)),
        batch = db.batch();
      existingPhotos.docs.forEach((photo) => {
        if (!keepIds.has(photo.id)) batch.delete(photo.ref);
      });
      batch.set(ownerRef, { shareId: token }, { merge: true });
      batch.set(shareRef, {
        ownerUid: user.uid,
        from: $("ed-from").value.trim(),
        to: $("ed-to").value.trim(),
        wishes: $("ed-wish").value.trim(),
        photoCount: list.length,
        updated: Date.now(),
      });
      list.forEach((photo, i) => {
        batch.set(shareRef.collection("photos").doc("photo-" + i), { d: photo.d, n: i });
      });
      await batch.commit();
      card.shareId = token;
      const copied = await copyPromise;
      $("ed-msg").textContent = copied
        ? "Đã sao chép link. Người nhận mở được thiệp mà không cần mật khẩu."
        : "Đã tạo link nhưng trình duyệt không cho phép tự sao chép. Link: " + url.toString();
    } catch (e) {
      $("ed-msg").textContent = "Tạo link thất bại: " + (e.message || e.code || "lỗi không xác định");
    } finally {
      button.disabled = false;
    }
  };
  $("ed-out").onclick = async () => {
    await auth.signOut();
    location.href = location.pathname;
  };

  /* ---- khởi động: đã đăng nhập thì vào luôn, chưa thì hiện màn hình đăng nhập ---- */
  (async () => {
    const u0 = await new Promise((r) => {
      const off = auth.onAuthStateChanged((x) => (off(), r(x)));
    });
    if (u0 && (!link || u0.email === (await emailOf(link)))) {
      try {
        return await enter(u0, false);
      } catch (e) {
        /* lỗi đọc dữ liệu -> quay về màn hình đăng nhập */
      }
    }
    if (u0) await auth.signOut();
    if (link) inName.value = link;
    wrap.hidden = false;
    (link ? inPass : inName).focus();
  })();
}

const MOBILE = isMobileDevice();
document.body.classList.add(MOBILE ? "mobile" : "pc");

/* gõ chữ trong ô nhập thì không kích hoạt phím tắt (Space, R...) */
addEventListener("keydown", (e) => {
  if (e.target.matches && e.target.matches("input,textarea")) e.stopPropagation();
}, true);

function startExperience() {
  if (NOEL_CFG.name && NOEL_CFG.name.trim()) NOEL_CFG.notices[0] = "Xin chào " + NOEL_CFG.name.trim() + " 👋";
  const veil = document.getElementById("veil");
  const from = (NOEL_CFG.from || "").trim();
  document.getElementById("veil-from").textContent = from ? "Món quà từ " + from : "Một món quà dành cho bạn";
  veil.classList.add("play"); /* màn mở đầu */
  setTimeout(function () {
    (MOBILE ? runMobile : runPC)(); /* dựng cây sau lời chào để thấy cây mọc lên */
    initNoelUI();
    veil.classList.add("out");
  }, 5000); /* ms hiển thị màn mở đầu */
}
async function startSharedCard(shareId) {
  if (!window.firebase) throw new Error("Không tải được thư viện Firebase.");
  if (!firebase.apps.length) firebase.initializeApp(NOEL_CFG.firebase);
  const ref = firebase.firestore().collection("sharedCards").doc(shareId),
    [snapshot, photoSnapshot] = await Promise.all([
      ref.get(),
      ref.collection("photos").orderBy("n").get(),
    ]);
  if (!snapshot.exists) throw new Error("Link thiệp không tồn tại hoặc đã bị thu hồi.");
  const shared = snapshot.data(),
    count = Number(shared.photoCount) || 0;
  NOEL_CFG.name = (shared.to || "").trim();
  NOEL_CFG.from = shared.from || "";
  if (shared.wishes && shared.wishes.trim()) NOEL_CFG.wishes = shared.wishes.split("\n");
  NOEL_CFG.photos = photoSnapshot.docs
    .map((photo) => photo.data())
    .filter((photo) => Number.isInteger(photo.n) && photo.n < count)
    .sort((a, b) => a.n - b.n)
    .map((photo) => photo.d);
  /* chờ người nhận bấm: trình duyệt chỉ cho bật toàn màn hình sau một cú chạm */
  const box = document.getElementById("loading"),
    btn = document.getElementById("ld-retry");
  box.classList.add("err"); /* dừng lắc, không bị câu "mạng chậm" ghi đè */
  document.getElementById("ld-text").textContent = "Bạn có một món quà!";
  btn.textContent = "🎁 Mở quà";
  btn.hidden = false;
  btn.onclick = () => {
    const el = document.documentElement,
      full = el.requestFullscreen || el.webkitRequestFullscreen;
    if (full) {
      const p = full.call(el);
      if (p && p.catch) p.catch(() => {});
    }
    box.hidden = true;
    startExperience();
  };
}

function showLoadError(msg) {
  document.getElementById("loading").classList.add("err");
  document.getElementById("ld-text").textContent = msg;
  document.getElementById("ld-retry").hidden = false;
}

const publicShareId = new URLSearchParams(location.search).get("share");
if (publicShareId) {
  if (!/^[a-f0-9]{48}$/i.test(publicShareId)) {
    showLoadError("Link thiệp không hợp lệ. Hãy nhờ người gửi chép lại link.");
  } else {
    startSharedCard(publicShareId).catch((e) => {
      console.error("Không mở được thiệp chia sẻ:", e);
      showLoadError("Chưa mở được thiệp. Hãy kiểm tra mạng rồi thử lại, hoặc nhờ người gửi tạo link mới.");
    });
  }
} else if (NOEL_CFG.firebase && NOEL_CFG.firebase.apiKey) initAccount(startExperience);
else startExperience();