/**
 * ============================================================
 *  NutriMind AI v2.0 — Frontend Logic
 *  Features: Nav, Profile, Camera, Chatbot, Hospitals, Scanner
 * ============================================================
 */
document.addEventListener('DOMContentLoaded', () => {

  const $ = (sel) => document.querySelector(sel);
  const scoreLevel = (s) => s >= 65 ? 'high' : s >= 35 ? 'med' : 'low';
  const STATIC = '/static/';

  function foodVisual(item, cls) {
    if (item.image) return `<img src="${STATIC}${item.image}" alt="${item.name}" class="${cls}" onerror="this.outerHTML='<div class=\\'${cls.replace('img','emoji')}\\'>'+('${item.emoji||'🍽'}')+'</div>'">`;
    return `<div class="${cls.replace('img','emoji')}">${item.emoji || '🍽'}</div>`;
  }
  function scoreRing(score, size) {
    const w = size || 48, l = scoreLevel(score);
    return `<div class="score-ring ${l}" style="width:${w}px;height:${w}px;font-size:${w*0.3}px">${score}</div>`;
  }
  function typeBadge(type) {
    if (type === 'vegetarian') return `<span class="food-type-badge badge-veg">VEG</span>`;
    if (type === 'non-vegetarian') return `<span class="food-type-badge badge-nonveg">NON-VEG</span>`;
    return '';
  }


  /* ═══════════════════════════════════════
     Navigation
     ═══════════════════════════════════════ */
  const navItems = document.querySelectorAll('.nav-item');
  const pages    = document.querySelectorAll('.page');
  window.switchTab = function(name) {
    navItems.forEach(n => n.classList.toggle('active', n.dataset.page === name));
    pages.forEach(p => p.classList.toggle('active', p.id === `page-${name}`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  navItems.forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.page)));


  /* ═══════════════════════════════════════
     Profile System
     ═══════════════════════════════════════ */
  let userProfile = {};

  async function loadProfile() {
    try {
      const res = await fetch('/profile');
      userProfile = await res.json();
      if (userProfile && userProfile.name) {
        $('#profile-modal').classList.add('hidden');
        showProfileData();
        applyProfileToForms();
      } else {
        $('#profile-modal').classList.remove('hidden');
      }
    } catch(e) {
      $('#profile-modal').classList.remove('hidden');
    }
  }

  function showProfileData() {
    const p = userProfile;
    if (!p.name) return;

    // Home card
    const hCard = $('#home-profile-card');
    hCard.classList.remove('hidden');
    $('#home-user-name').textContent = p.name;
    $('#home-bmi').textContent = `BMI ${p.bmi}`;

    // Profile page
    const display = $('#profile-display');
    display.classList.remove('hidden');
    $('#profile-details').innerHTML = `
      <div class="profile-detail-row"><span class="detail-label">Name</span><span class="detail-value">${p.name}</span></div>
      <div class="profile-detail-row"><span class="detail-label">Age</span><span class="detail-value">${p.age}</span></div>
      <div class="profile-detail-row"><span class="detail-label">Gender</span><span class="detail-value">${p.gender}</span></div>
      <div class="profile-detail-row"><span class="detail-label">Height</span><span class="detail-value">${p.height} cm</span></div>
      <div class="profile-detail-row"><span class="detail-label">Weight</span><span class="detail-value">${p.weight} kg</span></div>
      <div class="profile-detail-row"><span class="detail-label">BMI</span><span class="detail-value">${p.bmi} (${p.bmi_category})</span></div>
      <div class="profile-detail-row"><span class="detail-label">Diet</span><span class="detail-value">${p.diet}</span></div>
      <div class="profile-detail-row"><span class="detail-label">Goal</span><span class="detail-value">${p.goal}</span></div>
      <div class="profile-detail-row"><span class="detail-label">Allergies</span><span class="detail-value">${p.allergies || 'None'}</span></div>
    `;
  }

  function applyProfileToForms() {
    if (userProfile.diet) {
      const dietSel = $('#diet-type');
      if (dietSel) dietSel.value = userProfile.diet;
    }
    if (userProfile.goal) {
      const goalSel = $('#health-goal');
      if (goalSel) goalSel.value = userProfile.goal;
    }
  }

  // Save profile form
  $('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name:      $('#p-name').value,
      age:       parseInt($('#p-age').value),
      gender:    $('#p-gender').value,
      height:    parseFloat($('#p-height').value),
      weight:    parseFloat($('#p-weight').value),
      diet:      $('#p-diet').value,
      goal:      $('#p-goal').value,
      allergies: $('#p-allergies').value
    };
    try {
      const res = await fetch('/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      userProfile = result.profile;
      $('#profile-modal').classList.add('hidden');
      showProfileData();
      applyProfileToForms();
    } catch(e) { alert('Failed to save profile.'); }
  });

  // Edit profile buttons
  $('#profile-edit-btn').addEventListener('click', () => {
    if (userProfile.name) {
      $('#p-name').value     = userProfile.name;
      $('#p-age').value      = userProfile.age;
      $('#p-gender').value   = userProfile.gender;
      $('#p-height').value   = userProfile.height;
      $('#p-weight').value   = userProfile.weight;
      $('#p-diet').value     = userProfile.diet;
      $('#p-goal').value     = userProfile.goal;
      $('#p-allergies').value = userProfile.allergies || '';
    }
    $('#profile-modal').classList.remove('hidden');
  });
  const editBtn = $('#edit-profile-btn');
  if (editBtn) editBtn.addEventListener('click', () => $('#profile-edit-btn').click());

  loadProfile();


  /* ═══════════════════════════════════════
     Hero Food Card
     ═══════════════════════════════════════ */
  (async function loadHero() {
    try {
      const res = await fetch('/thirty_sec', { method: 'POST' });
      const d   = await res.json();
      const img = $('#hero-food-img');
      if (d.image) { img.src = STATIC + d.image; img.onerror = () => img.style.display = 'none'; }
      else { img.style.display = 'none'; }
      $('#hero-food-match').textContent = d.health_score + '% Match';
    } catch(e) {}
  })();


  /* ═══════════════════════════════════════
     30-Second AI
     ═══════════════════════════════════════ */
  $('#thirty-sec-btn').addEventListener('click', async () => {
    const box = $('#thirty-sec-result');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:180px">&nbsp;</div>`;
    try {
      const res = await fetch('/thirty_sec', { method: 'POST' });
      const d   = await res.json();
      box.innerHTML = `
        <div class="food-result">
          ${d.image ? `<img src="${STATIC}${d.image}" alt="${d.suggestion}" class="food-result-img" onerror="this.outerHTML='<div class=food-result-emoji>${d.emoji||'🍽'}</div>'">` : `<div class="food-result-emoji">${d.emoji||'🍽'}</div>`}
          <div class="food-result-body">
            <div class="flex-between">
              <div><span class="food-name">${d.suggestion}</span>${typeBadge(d.type)}</div>
              ${scoreRing(d.health_score, 56)}
            </div>
            <div class="body-md mt-4">${d.reason}</div>
            <div class="body-sm mt-4">${d.calories} kcal</div>
          </div>
        </div>`;
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Could not fetch recommendation.</p></div>`; }
  });
  $('#fab-btn').addEventListener('click', () => { switchTab('home'); $('#thirty-sec-btn').click(); });


  /* ═══════════════════════════════════════
     Recommendations
     ═══════════════════════════════════════ */
  $('#recommend-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const box = $('#recommend-results');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:100px">&nbsp;</div>`.repeat(3);
    try {
      const res = await fetch('/recommend', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ diet: $('#diet-type').value, mood: $('#mood-type').value, goal: $('#health-goal').value })
      });
      const data = await res.json();
      let html = '<div class="rec-grid">';
      data.recommendations.forEach(item => {
        html += `<div class="rec-card">
          ${item.image ? `<img src="${STATIC}${item.image}" alt="${item.name}" class="rec-card-img" onerror="this.outerHTML='<div class=rec-card-emoji>${item.emoji||'🍽'}</div>'">` : `<div class="rec-card-emoji">${item.emoji||'🍽'}</div>`}
          <div class="rec-card-body"><h4>${item.name} ${typeBadge(item.type)}</h4><p class="rec-reason">${item.reason}</p><p class="rec-meta">${item.calories} kcal${item.alternative ? ' · Alt: ' + item.alternative : ''}</p></div>
          <div class="rec-card-score">${scoreRing(item.health_score, 44)}</div>
        </div>`;
      });
      html += '</div>';
      box.innerHTML = html;
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Error loading recommendations.</p></div>`; }
  });


  /* ═══════════════════════════════════════
     Camera Scanner
     ═══════════════════════════════════════ */
  let cameraStream = null;
  const video      = $('#camera-video');
  const canvas     = $('#camera-canvas');
  const snapshot   = $('#camera-snapshot');
  const placeholder = $('#camera-placeholder');
  const startBtn   = $('#camera-start-btn');
  const captureBtn = $('#camera-capture-btn');
  const scanCamBtn = $('#camera-scan-btn');

  async function startCamera() {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = cameraStream;
      video.classList.remove('hidden');
      placeholder.classList.add('hidden');
      snapshot.classList.add('hidden');
      startBtn.style.display = 'none';
      captureBtn.style.display = 'inline-flex';
      scanCamBtn.style.display = 'none';
    } catch(err) {
      alert('Camera access denied or not available. You can still type food names manually.');
    }
  }

  function capturePhoto() {
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    snapshot.src = canvas.toDataURL('image/png');
    snapshot.classList.remove('hidden');
    video.classList.add('hidden');
    if (cameraStream) cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
    captureBtn.style.display = 'none';
    scanCamBtn.style.display = 'inline-flex';
    startBtn.style.display   = 'inline-flex';
    startBtn.textContent     = 'Retake';
  }

  startBtn.addEventListener('click', startCamera);
  placeholder.addEventListener('click', startCamera);
  captureBtn.addEventListener('click', capturePhoto);

  scanCamBtn.addEventListener('click', async () => {
    const box = $('#scan-result');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:280px">&nbsp;</div>`;
    try {
      const res = await fetch('/scan-camera', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await res.json();
      renderScanResult(box, data);
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Scan failed.</p></div>`; }
  });


  /* ═══════════════════════════════════════
     Text Scanner
     ═══════════════════════════════════════ */
  $('#scan-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    let foodName = $('#scan-food-name').value.trim();
    if (!foodName) { alert('Enter a food name.'); return; }
    const box = $('#scan-result');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:280px">&nbsp;</div>`;
    try {
      const res = await fetch('/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ food_name: foodName }) });
      const data = await res.json();
      renderScanResult(box, data);
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Scan failed.</p></div>`; }
  });

  function renderScanResult(box, data) {
    const item   = data.result;
    const hidden = data.hidden_ingredients || [];
    let warningsHtml = item.warnings && item.warnings.length ? `<div class="warning-list">${item.warnings.map(w => `<div class="warning-item">⚠ ${w}</div>`).join('')}</div>` : '';
    let hiddenHtml   = hidden.length ? `<div class="hidden-alert"><div class="hidden-alert-title">🔎 Hidden Ingredients Detected</div>${hidden.map(h => `<div class="hidden-alert-item">${h}</div>`).join('')}</div>` : '';
    let altHtml      = item.alternative ? `<div class="alternative-box"><div class="label-sm" style="color:var(--primary);margin-bottom:4px">Healthier Alternative</div><div class="body-md" style="color:var(--on-surface)">${item.alternative}</div></div>` : '';

    box.innerHTML = `
      <div class="food-result">
        ${item.image ? `<img src="${STATIC}${item.image}" alt="${item.name}" class="food-result-img" onerror="this.outerHTML='<div class=food-result-emoji>${item.emoji||'🍽'}</div>'">` : `<div class="food-result-emoji">${item.emoji||'🍽'}</div>`}
        <div class="food-result-body">
          <div class="flex-between">
            <div><span class="food-name">${item.name}</span>${typeBadge(item.type)}</div>
            ${scoreRing(item.health_score, 64)}
          </div>
          <div class="macros-display">
            <div class="macro-item"><div class="macro-val">${item.macros.protein}g</div><div class="macro-label">Protein</div></div>
            <div class="macro-item"><div class="macro-val">${item.macros.carbs}g</div><div class="macro-label">Carbs</div></div>
            <div class="macro-item"><div class="macro-val">${item.macros.fat}g</div><div class="macro-label">Fat</div></div>
            <div class="macro-item"><div class="macro-val">${item.calories}</div><div class="macro-label">Kcal</div></div>
          </div>
          ${warningsHtml}${hiddenHtml}${altHtml}
          ${data.detected ? '<div class="body-sm mt-4" style="color:var(--primary)">📷 Detected via camera scan (simulated)</div>' : '<div class="body-sm mt-4">✓ Logged to history</div>'}
        </div>
      </div>`;
  }


  /* ═══════════════════════════════════════
     Quick Checker
     ═══════════════════════════════════════ */
  $('#check-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#check-food-name').value.trim();
    if (!name) return;
    const box = $('#check-result');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:120px">&nbsp;</div>`;
    try {
      const res = await fetch('/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ food_name: name }) });
      const d = await res.json();
      const isH   = d.status && d.status.includes('Healthy') && !d.status.includes('Not');
      const sCls  = d.status === 'Unknown' ? 'unknown' : (isH ? 'healthy' : 'unhealthy');
      let wHtml   = d.warnings && d.warnings.length ? d.warnings.map(w => `<div class="warning-item">⚠ ${w}</div>`).join('') : '';
      box.innerHTML = `
        <div class="checker-result">
          <div class="flex-between mb-4"><div class="checker-status ${sCls}">${d.status} ${isH?'✅':'❌'}</div>${d.health_score !== null ? scoreRing(d.health_score, 52) : ''}</div>
          <p class="body-md">${d.reason}</p>${wHtml}
          <div class="alternative-box mt-4"><div class="label-sm" style="color:var(--primary);margin-bottom:4px">Better Alternative</div><div class="body-md" style="color:var(--on-surface)">${d.alternative}</div></div>
        </div>`;
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Check failed.</p></div>`; }
  });


  /* ═══════════════════════════════════════
     AI Chatbot
     ═══════════════════════════════════════ */
  const chatPanel = $('#chatbot-panel');
  const chatMsgs  = $('#chat-messages');

  $('#chat-toggle').addEventListener('click', () => chatPanel.classList.toggle('hidden'));
  $('#chat-close').addEventListener('click',  () => chatPanel.classList.add('hidden'));

  function addChatMsg(text, who) {
    // Support markdown bold **text**
    const formatted = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    const div = document.createElement('div');
    div.className = `chat-msg ${who}`;
    div.innerHTML = `<div class="chat-bubble ${who}">${formatted}</div>`;
    chatMsgs.appendChild(div);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  }

  $('#chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#chat-input');
    const msg   = input.value.trim();
    if (!msg) return;
    addChatMsg(msg, 'user');
    input.value = '';

    // Typing indicator
    const typing = document.createElement('div');
    typing.className = 'chat-msg bot';
    typing.id = 'typing-indicator';
    typing.innerHTML = '<div class="chat-bubble bot" style="color:var(--on-surface-dim)">Typing...</div>';
    chatMsgs.appendChild(typing);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;

    try {
      const res = await fetch('/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg }) });
      const d = await res.json();
      typing.remove();
      addChatMsg(d.reply, 'bot');
    } catch(e) {
      typing.remove();
      addChatMsg("Sorry, I couldn't process that. Try again!", 'bot');
    }
  });


  /* ═══════════════════════════════════════
     Nearby Hospitals
     ═══════════════════════════════════════ */
  $('#find-hospitals-btn').addEventListener('click', () => {
    const box = $('#hospital-results');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:80px">&nbsp;</div>`.repeat(3);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchHospitals(pos.coords.latitude, pos.coords.longitude),
        () => fetchHospitals(null, null) // Permission denied, use defaults
      );
    } else {
      fetchHospitals(null, null);
    }
  });

  async function fetchHospitals(lat, lng) {
    const box = $('#hospital-results');
    try {
      let url = '/hospitals';
      if (lat !== null && lng !== null) url += `?lat=${lat}&lng=${lng}`;
      const res = await fetch(url);
      const data = await res.json();

      let html = '<div class="hospital-grid">';
      data.hospitals.forEach(h => {
        const icon = h.type === 'Hospital' ? '🏥' : '🏛';
        const iconCls = h.type === 'Hospital' ? 'hospital' : 'clinic';
        html += `
          <div class="hospital-card">
            <div class="hospital-icon ${iconCls}">${icon}</div>
            <div class="hospital-body">
              <h4>${h.name}</h4>
              <div class="hosp-meta">${h.speciality} · ${h.phone}</div>
            </div>
            <div class="hospital-dist">${h.distance}<small>km</small></div>
          </div>`;
      });
      html += '</div>';
      box.innerHTML = html;
    } catch(e) {
      box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Failed to load hospitals.</p></div>`;
    }
  }


  /* ═══════════════════════════════════════
     Diet DNA Analyzer
     ═══════════════════════════════════════ */
  $('#analyze-btn').addEventListener('click', async () => {
    const box = $('#analyze-result');
    box.classList.remove('hidden');
    box.innerHTML = `<div class="card skeleton" style="height:250px">&nbsp;</div>`;
    try {
      const res = await fetch('/analyze', { method: 'POST' });
      const d = await res.json();
      let profileColor = 'var(--on-surface)';
      if (d.profile.includes('Healthy'))  profileColor = 'var(--primary)';
      if (d.profile.includes('Junk'))     profileColor = 'var(--accent-danger)';
      if (d.profile.includes('Balanced')) profileColor = 'var(--accent-warn)';
      $('#profile-dna-label').textContent = d.profile;
      $('#profile-dna-label').style.color = profileColor;

      let pHtml = d.patterns && d.patterns.length ? d.patterns.map(p => `<div class="pattern-card">${p}</div>`).join('') : '';
      box.innerHTML = `
        <div class="bento-grid bento-2 mt-6">
          <div class="card text-center"><div class="stat-value">${d.total_calories.toLocaleString()}</div><div class="stat-label">Total Calories</div></div>
          <div class="card text-center"><div class="stat-value">${d.items_tracked}</div><div class="stat-label">Items Tracked</div></div>
          <div class="card text-center"><div class="stat-value" style="color:var(--primary)">${d.healthy_count}</div><div class="stat-label">Healthy</div></div>
          <div class="card text-center"><div class="stat-value" style="color:var(--accent-danger)">${d.junk_count}</div><div class="stat-label">Junk</div></div>
        </div>
        <div class="card mt-4"><div class="flex-between"><span class="label-sm">Healthy Ratio</span><span class="headline-sm" style="color:var(--primary)">${d.healthy_ratio}%</span></div><div class="progress-bar-track"><div class="progress-bar-fill" style="width:${d.healthy_ratio}%"></div></div></div>
        <div class="card mt-4"><div class="label-sm mb-4" style="color:var(--secondary)">AI Insight</div><p class="body-md" style="color:var(--on-surface)">${d.suggestions}</p></div>
        ${pHtml ? `<div class="section-title mt-6">Detected Patterns</div>${pHtml}` : ''}`;
    } catch(e) { box.innerHTML = `<div class="card"><p class="body-md" style="color:var(--accent-danger)">Analysis failed.</p></div>`; }
  });

});
