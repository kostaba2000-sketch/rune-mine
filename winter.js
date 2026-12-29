/* ================= WINTER UPDATE v16 ================= */
(function(){
  if(window.__winterLoaded) return;
  window.__winterLoaded = true;

  const W_KEY = "minerals_winter_v1";
  const W = JSON.parse(localStorage.getItem(W_KEY) || "{}");
  const saveW = () => localStorage.setItem(W_KEY, JSON.stringify(W));

  /* ---------- СНЕГ ---------- */
  const snowCanvas = document.createElement("canvas");
  snowCanvas.id = "winter-snow";
  document.body.appendChild(snowCanvas);
  const ctx = snowCanvas.getContext("2d");
  let flakes = [];

  function resizeSnow(){
    snowCanvas.width = innerWidth;
    snowCanvas.height = innerHeight;
    const count = Math.floor(innerWidth * innerHeight / 18000);
    flakes = Array.from({length: count}, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 2.5 + 0.6,
      s: Math.random() * 0.8 + 0.25,
      d: Math.random() * 1.5 - 0.75
    }));
  }
  function drawSnow(){
    ctx.clearRect(0,0,snowCanvas.width,snowCanvas.height);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath();
    for(const f of flakes){
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI*2);
      f.y += f.s;
      f.x += f.d;
      if(f.y > snowCanvas.height){ f.y = -5; f.x = Math.random()*snowCanvas.width; }
      if(f.x > snowCanvas.width) f.x = 0;
      if(f.x < 0) f.x = snowCanvas.width;
    }
    ctx.fill();
    requestAnimationFrame(drawSnow);
  }
  resizeSnow(); drawSnow();
  addEventListener("resize", resizeSnow);

  /* ---------- ГИРЛЯНДА, ЁЛКИ, СНЕГОВИК ---------- */
  const lamp = document.createElement("div");
  lamp.className = "xmas-lamp";
  document.body.appendChild(lamp);

  const treeL = document.createElement("div");
  treeL.className = "winter-tree left";
  treeL.textContent = "🎄";
  document.body.appendChild(treeL);

  const treeR = document.createElement("div");
  treeR.className = "winter-tree right";
  treeR.textContent = "🎄";
  document.body.appendChild(treeR);

  const snowman = document.createElement("div");
  snowman.className = "snowman";
  snowman.textContent = "⛄";
  snowman.onclick = () => {
    const msgs = [
      "⛄ Снеговик: «Холодно, но весело!»",
      "⛄ Снеговик: «Не забудь купить уголь, он горячий!»",
      "⛄ Снеговик: «Снег — это бесплатные алмазы зимы!»",
      "⛄ Снеговик: «Морковь стоит 1000 алмазов... шутка»"
    ];
    alert(msgs[Math.floor(Math.random()*msgs.length)]);
  };
  document.body.appendChild(snowman);

  /* ---------- ВКЛ/ВЫКЛ ЗИМЫ ---------- */
  const toggle = document.getElementById("winter-toggle");
  toggle.onclick = () => {
    W.on = W.on === false;
    saveW();
    snowCanvas.style.display = W.on === false ? "none" : "block";
    toggle.textContent = W.on === false ? "☀️ Зима ВЫКЛ" : "❄️ Зима ВКЛ";
  };

  /* ---------- ПОДАРОК РАЗ В ДЕНЬ ---------- */
  const today = new Date().toISOString().slice(0,10);
  if(W.lastGift !== today){
    const giftBtn = document.createElement("button");
    giftBtn.id = "winter-gift";
    giftBtn.textContent = "🎁 Снежный подарок";
    giftBtn.onclick = () => {
      if(W.lastGift === today) return;
      W.lastGift = today;
      saveW();
      giftBtn.remove();
      const modal = document.createElement("div");
      modal.className = "winter-modal";
      modal.innerHTML = `
        <div class="winter-modal-inner">
          <h3>🎁 Новогодний подарок</h3>
          <p class="muted">Снеговик принёс тебе подарок!</p>
          <div class="item">❄️ Рамка «Зимняя сказка» (навсегда)</div>
          <div class="item">💰 +250 000 монет</div>
          <div class="item">💎 +10 алмазов</div>
          <div class="item">🎟️ Промокод: <b>SNOWGIFT2025</b></div>
          <button id="winter-gift-close" style="width:100%;margin-top:10px" class="gold">Забрать</button>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector("#winter-gift-close").onclick = () => {
        modal.remove();
        try {
          if(typeof S !== "undefined"){
            S.coins = (S.coins||0) + 250000;
            S.diamonds = (S.diamonds||0) + 10;
            if(!Array.isArray(S.ownedFrames)) S.ownedFrames = [];
            if(!S.ownedFrames.includes("snow")) S.ownedFrames.push("snow");
            S.frame = "snow";
            if(typeof syncMyPlayer === "function") syncMyPlayer();
            if(typeof save === "function") save();
            if(typeof render === "function") render();
          }
        } catch(e){ console.log("winter apply err", e); }
      };
    };
    document.body.appendChild(giftBtn);
  }

  /* ---------- ПАСХАЛКА: 7 КЛИКОВ ПО ЁЛКЕ ---------- */
  let treeClicks = 0, lastTreeClick = 0;
  function onTreeClick(){
    const now = Date.now();
    if(now - lastTreeClick > 1200) treeClicks = 0;
    lastTreeClick = now;
    treeClicks++;
    if(treeClicks >= 7){
      treeClicks = 0;
      alert("🎄 Секретная пасхалка: +1000 монет!");
      try {
        if(typeof S !== "undefined" && typeof save === "function"){
          S.coins = (S.coins||0) + 1000;
          save();
          if(typeof render === "function") render();
        }
      } catch(e){}
    }
  }
  treeL.onclick = onTreeClick;
  treeR.onclick = onTreeClick;

  /* ---------- СНЕЖИНКИ ПРИ КЛИКЕ ---------- */
  document.body.addEventListener("click", (e) => {
    if(W.on === false) return;
    for(let i=0;i<5;i++){
      const s = document.createElement("div");
      s.textContent = "❄️";
      s.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;font-size:12px;pointer-events:none;z-index:999;transition:all .7s ease-out;opacity:1`;
      document.body.appendChild(s);
      requestAnimationFrame(() => {
        s.style.transform = `translate(${(Math.random()-0.5)*80}px, ${(Math.random()-0.5)*80}px) scale(.3)`;
        s.style.opacity = "0";
      });
      setTimeout(() => s.remove(), 800);
    }
  });

  /* ---------- СЧЁТЧИК ОНЛАЙН ИГРОКОВ (Firebase presence) ---------- */
  function initOnlineCounter(){
    if(typeof rtdb === "undefined" || !rtdb) return setTimeout(initOnlineCounter, 2000);
    try{
      const uid = (typeof S !== "undefined" && S.uid) ? S.uid : ("guest_" + Math.random().toString(36).slice(2,8));
      const myRef = rtdb.ref("presence/" + uid);
      myRef.onDisconnect().remove();
      myRef.set({ online: true, ts: Date.now() });
      setInterval(() => myRef.update({ ts: Date.now() }), 30000);

      rtdb.ref("presence").on("value", snap => {
        const data = snap.val() || {};
        const now = Date.now();
        let cnt = 0;
        Object.values(data).forEach(v => {
          if(v && v.ts && now - v.ts < 120000) cnt++;
        });
        const el = document.getElementById("online-counter");
        if(el) el.textContent = "🟢 Онлайн: " + cnt;
      });
    } catch(e){ console.log("presence err", e); }
  }
  initOnlineCounter();

  /* ---------- НОВЫЕ ЗИМНИЕ КНОПКИ В МЕНЮ ---------- */
  function injectWinterMenu(){
    if(document.getElementById("winter-menu")) return;
    const app = document.getElementById("app");
    if(!app) return;
    const wrap = document.createElement("div");
    wrap.id = "winter-menu";
    wrap.className = "card";
    wrap.innerHTML = `
      <div class="row between">
        <b>❄️ Зимние развлечения</b>
        <span class="badge boost">ЗИМА</span>
      </div>
      <div class="grid2" style="margin-top:8px">
        <button id="wm-snow">🌨️ Снегопад</button>
        <button id="wm-tree">🎄 Ёлка</button>
        <button id="wm-song">🎵 Зимняя песня</button>
        <button id="wm-gift">🎁 Подарок</button>
      </div>`;
    app.prepend(wrap);

    wrap.querySelector("#wm-snow").onclick = () => {
      resizeSnow(); snowCanvas.style.display = "block";
      if(W.on === false){ W.on = true; saveW(); toggle.textContent = "❄️ Зима ВКЛ"; }
    };
    wrap.querySelector("#wm-tree").onclick = () => { treeClicks++; onTreeClick(); };
    wrap.querySelector("#wm-song").onclick = () => {
      const notes = ["Jingle Bells", "Let it Snow", "Feliz Navidad", "Winter Wonderland", "Снежинка"];
      alert("🎵 Играет: " + notes[Math.floor(Math.random()*notes.length)]);
    };
    wrap.querySelector("#wm-gift").onclick = () => {
      const g = document.getElementById("winter-gift");
      if(g) g.click(); else alert("Подарок уже получен сегодня!");
    };
  }
  const obs = new MutationObserver(() => {
    if(document.getElementById("app") && !document.getElementById("winter-menu")) injectWinterMenu();
  });
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(injectWinterMenu, 1500);
})();
/* ================ END WINTER UPDATE ================ */
