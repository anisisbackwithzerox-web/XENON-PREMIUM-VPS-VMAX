/* =====================================================================
   XENON HOSTING VPS — ULTRA PRO FX ENGINE
   1. Full Flash RGB Lighting Cycle
   2. Smooth Matrix Rain Canvas Animation
   3. Background Music Player (serves bg.mp3 + WebAudio Synth Fallback)
   4. Android-Proof Universal File Uploader (.txt, .json, .env, .py, .zip, ALL)
   ===================================================================== */
(function () {
  if (window.__XENON_FX_INIT__) return;
  window.__XENON_FX_INIT__ = true;

  const RGB_PALETTE = [
    '#00ff88', '#00e5ff', '#3b82f6', '#a855f7',
    '#ec4899', '#ff0055', '#ff7b00', '#ffee00'
  ];
  let rgbIdx = 0;

  // Persist user FX prefs
  let rgbOn = localStorage.getItem('xenon_rgb_on') !== 'false';
  let matrixOn = localStorage.getItem('xenon_matrix_on') !== 'false';
  let musicWanted = localStorage.getItem('xenon_music_on') === 'true';
  let savedVol = parseFloat(localStorage.getItem('xenon_music_vol') || '0.45');
  if (isNaN(savedVol) || savedVol < 0 || savedVol > 1) savedVol = 0.45;

  // 1. Inject Top RGB Laser Beam + Matrix Canvas
  function injectChrome() {
    if (!document.querySelector('.xenon-rgb-beam')) {
      const beam = document.createElement('div');
      beam.className = 'xenon-rgb-beam';
      document.body.prepend(beam);
    }

    if (!document.getElementById('xenon-matrix-canvas')) {
      const canvas = document.createElement('canvas');
      canvas.id = 'xenon-matrix-canvas';
      document.body.prepend(canvas);
      startMatrixCanvas(canvas);
    }

    if (!rgbOn) document.body.classList.add('fx-rgb-off');
    if (!matrixOn) document.body.classList.add('fx-matrix-off');

    injectDock();
  }

  // 2. Full Flash RGB Color Pulse
  setInterval(() => {
    if (!rgbOn) return;
    rgbIdx = (rgbIdx + 1) % RGB_PALETTE.length;
    document.documentElement.style.setProperty('--rgb-now', RGB_PALETTE[rgbIdx]);
  }, 900);

  // 3. Matrix Rain Canvas (Lightweight & Crisp)
  function startMatrixCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const chars = '01XENONVPSアイウエオカキクケコサシスセソタチツテト#$%@*+=';
    let fontSize = 14;
    let columns = 0;
    let drops = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    }
    resize();
    window.addEventListener('resize', resize);

    let frameTick = 0;
    function draw() {
      requestAnimationFrame(draw);
      if (!matrixOn) return;
      frameTick++;
      if (frameTick % 2 !== 0) return; // ~30fps smooth & battery friendly

      ctx.fillStyle = 'rgba(4, 7, 18, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const activeColor = rgbOn
        ? RGB_PALETTE[rgbIdx]
        : (getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#00ff88');

      ctx.fillStyle = activeColor;
      ctx.font = 'bold ' + fontSize + 'px "JetBrains Mono", monospace';

      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(ch, x, y);
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }
    requestAnimationFrame(draw);
  }

  // 4. Background Music Engine (Custom bg.mp3 OR Built-in Cyber Synth Fallback)
  let audioEl = null;
  let isCustomMp3 = false;
  let musicPlaying = false;
  let synthCtx = null;
  let synthGain = null;
  let synthTimer = null;

  function startSynthFallback() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!synthCtx) {
        synthCtx = new AC();
        synthGain = synthCtx.createGain();
        synthGain.gain.value = savedVol * 0.22;
        synthGain.connect(synthCtx.destination);
      }
      if (synthCtx.state === 'suspended') synthCtx.resume();

      const notes = [130.81, 164.81, 196.00, 246.94, 196.00, 164.81, 146.83, 220.00];
      let step = 0;
      function playNote() {
        if (!musicPlaying || isCustomMp3 || !synthCtx) return;
        const now = synthCtx.currentTime;
        const osc = synthCtx.createOscillator();
        const noteGain = synthCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        step++;
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.45, now + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        osc.connect(noteGain);
        noteGain.connect(synthGain);
        osc.start(now);
        osc.stop(now + 0.75);
      }
      stopSynthFallback();
      playNote();
      synthTimer = setInterval(playNote, 650);
      return true;
    } catch (e) {
      return false;
    }
  }

  function stopSynthFallback() {
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
  }

  function initAudioSource() {
    audioEl = new Audio('/bg.mp3');
    audioEl.loop = true;
    audioEl.volume = savedVol;
    audioEl.preload = 'auto';

    fetch('/api/music_info', { cache: 'no-store' })
      .then(r => r.json())
      .then(info => {
        isCustomMp3 = !!(info && info.is_custom);
        if (musicWanted) {
          tryStartMusic(true);
        }
      })
      .catch(() => {
        isCustomMp3 = false;
      });
  }

  function updateDockUI() {
    const mBtn = document.getElementById('xenon-music-btn');
    const mLbl = document.getElementById('xenon-music-label');
    if (mBtn && mLbl) {
      if (musicPlaying) {
        mBtn.classList.add('music-on');
        mLbl.textContent = 'MUSIC ON';
      } else {
        mBtn.classList.remove('music-on');
        mLbl.textContent = 'MUSIC OFF';
      }
    }
    const rBtn = document.getElementById('xenon-rgb-btn');
    if (rBtn) {
      rBtn.classList.toggle('fx-active', rgbOn);
      rBtn.title = rgbOn ? 'RGB Flash: ON' : 'RGB Flash: OFF';
    }
    const xBtn = document.getElementById('xenon-matrix-btn');
    if (xBtn) {
      xBtn.classList.toggle('fx-active', matrixOn);
      xBtn.title = matrixOn ? 'Matrix Rain: ON' : 'Matrix Rain: OFF';
    }
  }

  function tryStartMusic(silentAuto = false) {
    musicPlaying = true;
    localStorage.setItem('xenon_music_on', 'true');
    if (isCustomMp3 && audioEl) {
      stopSynthFallback();
      audioEl.volume = savedVol;
      const p = audioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          musicPlaying = false;
          updateDockUI();
          if (silentAuto) {
            // Resume automatically on first user gesture
            const once = () => {
              document.removeEventListener('click', once);
              document.removeEventListener('touchstart', once);
              if (localStorage.getItem('xenon_music_on') === 'true') tryStartMusic(false);
            };
            document.addEventListener('click', once, { once: true });
            document.addEventListener('touchstart', once, { once: true });
          }
        });
      }
    } else {
      const ok = startSynthFallback();
      if (!ok && silentAuto) musicPlaying = false;
    }
    updateDockUI();
  }

  function stopMusic() {
    musicPlaying = false;
    localStorage.setItem('xenon_music_on', 'false');
    if (audioEl) {
      try { audioEl.pause(); } catch (e) {}
    }
    stopSynthFallback();
    updateDockUI();
  }

  function injectDock() {
    if (document.getElementById('xenon-fx-dock')) return;
    const dock = document.createElement('div');
    dock.id = 'xenon-fx-dock';
    dock.className = 'xenon-fx-dock';
    dock.innerHTML = `
      <button type="button" id="xenon-music-btn" class="xenon-dock-btn" title="Toggle Background Music (bg.mp3)">
        <span class="xenon-eq"><span></span><span></span><span></span></span>
        <span id="xenon-music-label">MUSIC OFF</span>
      </button>
      <input type="range" id="xenon-vol-slider" class="xenon-vol-slider" min="0" max="1" step="0.05" value="${savedVol}" title="Music Volume">
      <button type="button" id="xenon-rgb-btn" class="xenon-dock-btn ${rgbOn ? 'fx-active' : ''}" title="Toggle Full Flash RGB">
        <i class="fas fa-bolt"></i><span>RGB</span>
      </button>
      <button type="button" id="xenon-matrix-btn" class="xenon-dock-btn ${matrixOn ? 'fx-active' : ''}" title="Toggle Matrix Rain">
        <i class="fas fa-code"></i><span>FX</span>
      </button>
    `;
    document.body.appendChild(dock);

    document.getElementById('xenon-music-btn').addEventListener('click', () => {
      if (musicPlaying) stopMusic();
      else tryStartMusic(false);
    });

    document.getElementById('xenon-vol-slider').addEventListener('input', (e) => {
      savedVol = parseFloat(e.target.value);
      localStorage.setItem('xenon_music_vol', String(savedVol));
      if (audioEl) audioEl.volume = savedVol;
      if (synthGain) synthGain.gain.value = savedVol * 0.22;
    });

    document.getElementById('xenon-rgb-btn').addEventListener('click', () => {
      rgbOn = !rgbOn;
      localStorage.setItem('xenon_rgb_on', String(rgbOn));
      document.body.classList.toggle('fx-rgb-off', !rgbOn);
      updateDockUI();
    });

    document.getElementById('xenon-matrix-btn').addEventListener('click', () => {
      matrixOn = !matrixOn;
      localStorage.setItem('xenon_matrix_on', String(matrixOn));
      document.body.classList.toggle('fx-matrix-off', !matrixOn);
      updateDockUI();
    });

    updateDockUI();
  }

  // 5. ANDROID-PROOF UNIVERSAL FILE UPLOADER (.txt, .json, .env, .py, .zip, ALL)
  function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      if (typeof file.arrayBuffer === 'function') {
        file.arrayBuffer().then(resolve).catch(() => {
          const fr = new FileReader();
          fr.onload = () => resolve(fr.result);
          fr.onerror = () => reject(fr.error || new Error('File read failed'));
          fr.readAsArrayBuffer(file);
        });
      } else {
        const fr = new FileReader();
        fr.onload = () => resolve(fr.result);
        fr.onerror = () => reject(fr.error || new Error('File read failed'));
        fr.readAsArrayBuffer(file);
      }
    });
  }

  function bufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  window.xenonSmartUpload = async function ({
    files,
    multipartUrl,
    b64Url,
    path = '',
    onProgress = () => {},
    onSuccess = () => {},
    onError = () => {}
  }) {
    const list = Array.from(files || []);
    if (!list.length) return;
    onProgress(`Reading ${list.length} file(s)...`);

    // Read every file into memory first — eliminates Android content:// FormData stream bug on .txt & .json!
    const prepared = [];
    for (const f of list) {
      try {
        const buf = await readFileAsArrayBuffer(f);
        prepared.push({ name: f.name || 'uploaded_file.txt', buf, type: f.type || 'application/octet-stream' });
      } catch (e) {
        prepared.push({ name: f.name || 'uploaded_file.txt', rawFile: f, type: f.type || 'application/octet-stream' });
      }
    }

    // Attempt 1: Standard Multipart FormData using fresh in-memory Blobs
    try {
      onProgress(`Uploading ${prepared.length} file(s)...`);
      const fd = new FormData();
      for (const item of prepared) {
        if (item.buf) {
          const blob = new Blob([item.buf], { type: 'application/octet-stream' });
          fd.append('file', blob, item.name);
        } else {
          fd.append('file', item.rawFile, item.name);
        }
      }
      fd.append('path', path);
      const res = await fetch(multipartUrl, {
        method: 'POST',
        body: fd,
        cache: 'no-store',
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.status === 'ok') {
        onSuccess(data);
        return;
      }
      throw new Error(data.error || `HTTP ${res.status}`);
    } catch (multipartErr) {
      // Attempt 2: Base64 JSON fallback (100% Android WebView / Custom Tab proof for .txt & .json!)
      if (!b64Url) {
        onError(multipartErr.message || 'Upload failed');
        return;
      }
      try {
        onProgress('Retrying with safe Base64 mode...');
        const payloadFiles = [];
        for (const item of prepared) {
          if (item.buf && item.buf.byteLength <= 25 * 1024 * 1024) {
            payloadFiles.push({ name: item.name, data: bufferToBase64(item.buf) });
          }
        }
        if (!payloadFiles.length) throw multipartErr;
        const res2 = await fetch(b64Url, {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          body: JSON.stringify({ path, files: payloadFiles })
        });
        const data2 = await res2.json().catch(() => ({}));
        if (res2.ok && data2.status === 'ok') {
          onSuccess(data2);
          return;
        }
        throw new Error(data2.error || `HTTP ${res2.status}`);
      } catch (b64Err) {
        onError(b64Err.message || multipartErr.message || 'Upload failed');
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectChrome(); initAudioSource(); });
  } else {
    injectChrome();
    initAudioSource();
  }
})();
