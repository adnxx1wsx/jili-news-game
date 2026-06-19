const ASSET_ROOT = "竹内亮纪录片《通往零伤亡的答案》传播素材";
const LAB_ROOT = `${ASSET_ROOT}/吉利全球全域安全中心拓展素材/图片素材`;

const assets = {
  hero: `${LAB_ROOT}/安全中心介绍配图/全域安全中心外景.png`,
  poster: `${ASSET_ROOT}/纪录片海报.jpg`,
  collision: `${LAB_ROOT}/安全中心试验室选图/整车碰撞试验室/1.jpg`,
  fog: `${LAB_ROOT}/安全中心试验室选图/环境模拟试验室/1.jpg`,
  pedestrian: `${LAB_ROOT}/安全中心试验室选图/行人保护试验室/1.jpg`,
  driver: `${LAB_ROOT}/安全中心试验室选图/辅助驾驶仿真验证试验室/1.jpg`,
  dummy: `${LAB_ROOT}/安全中心试验室选图/假人试验室/1.jpg`,
};

const tags = [
  "#通往零伤亡的答案",
  "#吉利全球全域安全中心",
  "#竹内亮探访吉利",
  "#20亿安全中心",
  "#零事故零伤亡",
  "#安全不是一家的事",
  "#安全共享",
  "#中国汽车出海",
  "#标准出海",
];

const app = document.getElementById("app");

let state = {
  step: "home",
  station: 0,
  score: 0,
  solved: [],
  badges: [],
  scans: {},
  reportBuilt: false,
  brakeTimer: null,
  brakePosition: 0,
};

const badgeMap = {
  cold: { name: "极寒可靠性", icon: "ICE", tip: "零下36度极寒试验" },
  collision: { name: "偏置碰撞", icon: "40", tip: "40km/h偏置碰撞" },
  brake: { name: "雾中刹停", icon: "AEB", tip: "浓雾自动刹停" },
  protect: { name: "生命保护", icon: "AIR", tip: "气囊与行人保护" },
  conflict: { name: "安全共享", icon: "OPEN", tip: "20亿安全中心开放共享" },
  report: { name: "新闻结构", icon: "NEWS", tip: "背景-现场-冲突-回应-升华" },
};

const stations = [
  {
    id: "cold",
    title: "第一关：极寒实验室",
    image: assets.fog,
    caption: "竹内亮进入零下36度极寒试验环境，观察车辆在极端天气下的可靠性验证。",
    role: "环境可靠性编辑",
    mission: "锁定纪录片中的极寒温度，并判断哪些安全表现值得写入报道。",
    tool: "温度滑杆 + 观察清单",
    source: "环境模拟试验室影像",
    prompt: "零下36度极寒试验最应该对应哪类新闻事实？",
    choices: [
      ["验证极端低温下车辆与安全系统是否可靠", true],
      ["展示车身颜色在低温下更好看", false],
      ["证明车辆只适合在北方销售", false],
    ],
    fact: "安全中心可模拟极端环境，主动安全、新能源安全、健康安全、数字安全等全域安全技术都能在这里验证。",
  },
  {
    id: "collision",
    title: "第二关：40km/h偏置碰撞",
    image: assets.collision,
    caption: "世界最长室内汽车碰撞测试跑道之一，让车辆碰撞更接近真实事故现场。",
    role: "碰撞现场编辑",
    mission: "把速度与偏置率调到报道所需参数，完成一次可解释的碰撞验证。",
    tool: "双参数调试 + 高速摄影反馈",
    source: "整车碰撞试验室影像",
    fact: "传播资料显示，安全中心拥有293.39m室内汽车碰撞测试跑道，可模拟不同角度、不同速度的碰撞场景。",
  },
  {
    id: "brake",
    title: "第三关：浓雾主动刹停",
    image: assets.driver,
    caption: "在雨、雪、雾等复杂环境中，主动安全系统需要识别风险并提前干预。",
    role: "主动安全编辑",
    mission: "观察风险接近过程，在合理窗口内触发刹停，理解事故前干预的价值。",
    tool: "风险接近条 + 刹停窗口",
    source: "辅助驾驶仿真验证试验室影像",
    fact: "主动安全不是事故后的补救，而是在碰撞发生前通过识别、决策和制动，尽可能避免事故或减轻后果。",
  },
  {
    id: "protect",
    title: "第四关：气囊爆破与行人保护",
    image: assets.pedestrian,
    caption: "安全不只保护车内乘员，也包括车外行人与复杂交通参与者。",
    role: "被动安全编辑",
    mission: "把正确安全模块分配到保护对象，补齐车内与车外两个维度。",
    tool: "模块投放 + 覆盖度反馈",
    source: "行人保护试验室影像",
    fact: "被动安全包括车身结构、约束系统、气囊和行人保护等设计，目标是在碰撞发生时降低伤害。",
  },
  {
    id: "conflict",
    title: "最终关：20亿投入该不该共享？",
    image: assets.poster,
    caption: "竹内亮质疑：花了20亿给别人用，是不是太浪费了？",
    role: "议题主编",
    mission: "在独占、共享、标准共建之间分配预算，形成对争议的报道立场。",
    tool: "预算分配 + 公共价值指数",
    source: "纪录片争议问题",
    fact: "吉利的回应逻辑是：沃尔沃三点式安全带免费开放给全世界，安全目标无法靠一家车企单独完成，需要全行业共同进步。",
  },
];

const scanHotspots = {
  cold: [
    { x: 22, y: 36, label: "低温舱", note: "采证：纪录片中的关键场景是零下36度极寒试验。" },
    { x: 72, y: 42, label: "环境模拟", note: "采证：极端环境用于验证车辆和安全系统可靠性。" },
  ],
  collision: [
    { x: 25, y: 66, label: "测试跑道", note: "采证：安全中心拥有293.39m室内碰撞测试跑道。" },
    { x: 79, y: 62, label: "碰撞壁障", note: "采证：40km/h偏置碰撞用于还原真实事故风险。" },
  ],
  brake: [
    { x: 34, y: 58, label: "浓雾道路", note: "采证：雨雪雾环境会影响传感器与制动判断。" },
    { x: 72, y: 44, label: "主动刹停", note: "采证：AEB在碰撞前识别风险并主动干预。" },
  ],
  protect: [
    { x: 25, y: 48, label: "气囊测试", note: "采证：气囊爆破是乘员约束系统验证的一部分。" },
    { x: 68, y: 52, label: "行人保护", note: "采证：安全不只保护车内乘员，也保护车外行人。" },
  ],
  conflict: [
    { x: 35, y: 46, label: "20亿投入", note: "采证：争议点来自巨额投入是否应该开放共享。" },
    { x: 70, y: 54, label: "行业共享", note: "采证：吉利回应强调零事故零伤亡需要全行业共同进步。" },
  ],
};

function render() {
  if (state.step === "home") renderHome();
  if (state.step === "brief") renderBrief();
  if (state.step === "station") renderStation();
  if (state.step === "builder") renderBuilder();
  if (state.step === "report") renderReport();
}

function setStep(step) {
  clearBrakeTimer();
  state.step = step;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addScore(points, stationId) {
  if (!state.solved.includes(stationId)) {
    state.score += points;
    state.solved.push(stationId);
    if (badgeMap[stationId] && !state.badges.includes(stationId)) {
      state.badges.push(stationId);
    }
  }
}

function topbar() {
  const completed = state.solved.length;
  const total = stations.length;
  const width = Math.round((completed / total) * 100);
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div>
          <div class="progress-label">新闻调查进度：${completed}/${total} 个事实节点已解锁</div>
          <div class="progress-track" aria-hidden="true">
            <div class="progress-fill" style="width:${width}%"></div>
          </div>
          <div class="badge-shelf" aria-label="已获得事实徽章">
            ${state.badges.length ? state.badges.map((id) => `<span class="mini-badge" title="${badgeMap[id].tip}">${badgeMap[id].icon}</span>`).join("") : `<span class="empty-badge">等待获得第一枚事实徽章</span>`}
          </div>
        </div>
        <div class="score-stack">
          <div class="score-pill">分数 ${state.score}</div>
          <div class="rank-pill">${getRank()}</div>
        </div>
      </div>
    </header>
  `;
}

function getRank() {
  if (state.score >= 120) return "标准传播官";
  if (state.score >= 80) return "安全调查员";
  if (state.score >= 40) return "实验观察员";
  return "见习编辑";
}

function labMap() {
  return `
    <div class="lab-map">
      ${stations.map((station, index) => {
        const done = state.solved.includes(station.id);
        const active = state.station === index && state.step === "station";
        return `
          <div class="map-node ${done ? "done" : ""} ${active ? "active" : ""}">
            <span>${index + 1}</span>
            <strong>${badgeMap[station.id].name}</strong>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function stationBrief(station) {
  const spots = scanHotspots[station.id] || [];
  const found = state.scans[station.id] || [];
  return `
    <aside class="intel-panel">
      <div class="intel-card">
        <span class="panel-eyebrow">当前身份</span>
        <h3>${station.role}</h3>
        <p>${station.mission}</p>
      </div>
      <div class="intel-card compact">
        <span class="panel-eyebrow">操作工具</span>
        <strong>${station.tool}</strong>
        <span>${station.source}</span>
      </div>
      <div class="intel-card">
        <div class="intel-heading">
          <span class="panel-eyebrow">证据档案</span>
          <strong id="evidenceCount">${found.length}/${spots.length}</strong>
        </div>
        <div id="evidenceList" class="evidence-list">
          ${evidenceListMarkup(station.id)}
        </div>
      </div>
      ${labMap()}
    </aside>
  `;
}

function evidenceListMarkup(stationId) {
  const spots = scanHotspots[stationId] || [];
  const found = state.scans[stationId] || [];
  if (!found.length) {
    return `<div class="evidence-empty">尚未采集证据。先点击画面中的红色热点。</div>`;
  }
  return found.map((index) => {
    const spot = spots[index];
    return `
      <div class="evidence-item">
        <strong>${spot.label}</strong>
        <span>${spot.note.replace("采证：", "")}</span>
      </div>
    `;
  }).join("");
}

function updateEvidenceDock(stationId) {
  const count = document.getElementById("evidenceCount");
  const list = document.getElementById("evidenceList");
  const spots = scanHotspots[stationId] || [];
  const found = state.scans[stationId] || [];
  if (count) count.textContent = `${found.length}/${spots.length}`;
  if (list) list.innerHTML = evidenceListMarkup(stationId);
}

function renderHome() {
  app.innerHTML = `
    <section class="hero" style="background-image:url('${assets.hero}')">
      <div class="hero-inner">
        <span class="kicker">融合新闻游戏 · 安全中心探访任务</span>
        <h1><span>20亿安全中心</span><span>是浪费，还是</span><span>通往零伤亡的答案？</span></h1>
        <p class="hero-copy">
          你将以新闻调查员身份，跟随日本纪录片导演竹内亮进入吉利全球全域安全中心。
          通过四个测试场景和一次关键选择，还原事件背景、争议冲突、官方回应和中国汽车“标准出海”的新闻立意。
        </p>
        <div class="hero-actions">
          <button class="primary-btn" onclick="setStep('brief')">开始调查</button>
          <button class="secondary-btn" onclick="setStep('report')">查看报道目标</button>
        </div>
      </div>
    </section>
  `;
}

function renderBrief() {
  app.innerHTML = `
    ${topbar()}
    <div class="layout">
      <section class="screen">
        <div class="news-brief">
          <span class="kicker">任务简报</span>
          <h2 class="section-title">你的任务：把一次质疑，转化为一篇可互动的融合新闻报道。</h2>
          <p class="section-copy">
            纪录片《通往零伤亡的答案》中，竹内亮受邀探访吉利全球全域安全中心。
            他亲历零下36度极寒试验、40km/h偏置碰撞、浓雾自动刹停、气囊爆破和行人保护等场景后，
            对“20亿元投入向全行业共享”提出质疑。
          </p>
          <div class="brief-grid">
            <div class="brief-item"><div class="brief-value">20亿+</div><div class="brief-name">首轮投资规模</div></div>
            <div class="brief-item"><div class="brief-value">293.39m</div><div class="brief-name">室内碰撞测试跑道</div></div>
            <div class="brief-item"><div class="brief-value">5项</div><div class="brief-name">吉尼斯世界纪录认证</div></div>
            <div class="brief-item"><div class="brief-value">全行业</div><div class="brief-name">发布即开放共享</div></div>
          </div>
          <div class="gear-row">
            <div class="gear-card"><strong>调查相机</strong><span>记录测试现场</span></div>
            <div class="gear-card"><strong>事实徽章</strong><span>每关解锁一枚</span></div>
            <div class="gear-card"><strong>编辑台</strong><span>最后组装新闻稿</span></div>
          </div>
        </div>
        <article class="game-panel">
          <div class="media-frame tall" style="background-image:url('${assets.poster}')">
            <div class="media-caption">纪录片海报素材：通往零伤亡的答案</div>
          </div>
          <div class="panel-body">
            <h2 class="section-title">玩法说明</h2>
            <p class="section-copy">
              每完成一个互动节点，就会解锁一个可写入报道的新闻事实。最终你需要回应“共享是否浪费”的争议，并生成一份新闻游戏结尾报告。
            </p>
            <div class="screen-actions">
              <button class="primary-btn" onclick="startStations()">进入安全中心</button>
              <button class="quiet-btn" onclick="setStep('home')">返回封面</button>
            </div>
          </div>
        </article>
      </section>
    </div>
  `;
}

function startStations() {
  state.score = 0;
  state.solved = [];
  state.badges = [];
  state.scans = {};
  state.reportBuilt = false;
  state.station = 0;
  setStep("station");
}

function renderStation() {
  const station = stations[state.station];
  if (station.id === "conflict") budget = { own: 0, share: 0, standard: 0 };
  if (station.id === "protect") {
    selectedModule = null;
    protectionSlots = {};
  }
  const body = stationBody(station);
  app.innerHTML = `
    ${topbar()}
    <div class="layout">
      <section class="screen">
        <div class="play-grid">
          ${stationBrief(station)}
          <article class="game-panel">
            <div class="media-frame" style="background-image:url('${station.image}')">
              ${scanLayer(station)}
              <div class="media-caption">${station.caption}</div>
            </div>
            <div class="panel-body">
              <div class="station-head">
                <span class="panel-eyebrow">互动任务 ${state.station + 1}/${stations.length}</span>
                <h2 class="section-title">${station.title}</h2>
              </div>
              ${body}
            </div>
          </article>
        </div>
      </section>
    </div>
  `;
}

function scanLayer(station) {
  const spots = scanHotspots[station.id] || [];
  const found = state.scans[station.id] || [];
  return `
    <div class="scan-layer">
      <div class="scan-task">先点图上热点采证：${found.length}/${spots.length}</div>
      ${spots.map((spot, index) => `
        <button
          class="scan-hotspot ${found.includes(index) ? "found" : ""}"
          style="left:${spot.x}%;top:${spot.y}%"
          onclick="scanEvidence('${station.id}', ${index})"
          aria-label="${spot.label}"
        >
          <span></span>
        </button>
      `).join("")}
      <div id="scanNote" class="scan-note">${found.length === spots.length ? "采证完成，可以进入操作挑战。" : "点击闪烁热点，收集现场证据。"}</div>
    </div>
  `;
}

function scanEvidence(stationId, index) {
  if (!state.scans[stationId]) state.scans[stationId] = [];
  if (!state.scans[stationId].includes(index)) state.scans[stationId].push(index);
  const spot = scanHotspots[stationId][index];
  const note = document.getElementById("scanNote");
  const buttons = document.querySelectorAll(".scan-hotspot");
  if (buttons[index]) buttons[index].classList.add("found");
  if (note) {
    const done = state.scans[stationId].length >= scanHotspots[stationId].length;
    note.textContent = done ? `${spot.note} 采证完成，进入操作挑战。` : spot.note;
    note.classList.add("active");
  }
  updateEvidenceDock(stationId);
  if (stationId === "cold") updateColdDiagnostics();
}

function requireScan(stationId) {
  const total = (scanHotspots[stationId] || []).length;
  const found = (state.scans[stationId] || []).length;
  if (!total || found >= total) return true;
  const note = document.getElementById("scanNote");
  if (note) {
    note.textContent = `还差${total - found}个现场证据。请先点击图上闪烁热点。`;
    note.classList.add("active");
  }
  return false;
}

function stationBody(station) {
  if (station.id === "cold") return coldBody(station);
  if (station.id === "collision") return collisionBody(station);
  if (station.id === "brake") return brakeBody(station);
  if (station.id === "protect") return protectBody(station);
  if (station.id === "conflict") return conflictBody(station);
  return quizBody(station);
}

function quizBody(station) {
  return `
    <p class="section-copy">${station.prompt}</p>
    <div class="choice-list">
      ${station.choices.map(([text, ok], index) => `
        <button class="choice-btn" onclick="answerQuiz(${index}, ${ok})">${text}</button>
      `).join("")}
    </div>
    <div id="feedback" class="feedback"></div>
  `;
}

function answerQuiz(index, ok) {
  const station = stations[state.station];
  const buttons = document.querySelectorAll(".choice-btn");
  buttons.forEach((button) => button.disabled = true);
  buttons[index].classList.add(ok ? "correct" : "wrong");
  if (ok) addScore(20, station.id);
  showFeedback(`${ok ? "判断正确。" : "这不是本关的核心。"}${station.fact}`, ok);
}

function coldBody(station) {
  return `
    <p class="section-copy">
      你要把实验舱调到纪录片中的关键温度，并勾选需要观察的安全表现。数值和项目都正确，才能记录这一新闻事实。
    </p>
    <div class="meter-zone cold-lab">
      <div class="thermo-readout">
        <span>环境温度</span>
        <strong id="tempValue">-18℃</strong>
      </div>
      <input id="tempRange" type="range" min="-40" max="20" value="-18" oninput="tempValue.textContent = this.value + '℃'; updateFrost(this.value); updateColdDiagnostics()">
      <div class="frost-box">
        <div class="lab-grid-floor"></div>
        <div class="sensor-rig"><span></span><span></span><span></span></div>
        <div id="frostLayer" class="frost-layer"></div>
        <div class="lab-car vehicle-model">
          <span class="car-cabin"></span>
          <span class="car-glass front"></span>
          <span class="car-glass rear"></span>
          <span class="car-headlight"></span>
          <span class="car-taillight"></span>
          <span class="car-trim"></span>
        </div>
        <div class="lab-panel">
          <strong id="chamberTemp">-18℃</strong>
          <span>极寒试验舱</span>
        </div>
      </div>
      <div class="match-grid">
        <label class="match-option"><input type="checkbox" value="reliability" onchange="updateColdDiagnostics()">车辆与安全系统可靠性</label>
        <label class="match-option"><input type="checkbox" value="battery" onchange="updateColdDiagnostics()">新能源电池低温表现</label>
        <label class="match-option"><input type="checkbox" value="decoration" onchange="updateColdDiagnostics()">内饰氛围灯颜色</label>
        <label class="match-option"><input type="checkbox" value="comfort" onchange="updateColdDiagnostics()">空调与热泵系统表现</label>
      </div>
      <div class="diagnostic-panel" id="coldDiagnostics">
        <div class="warn"><span>温度校准</span><strong>距目标 18℃</strong></div>
        <div class="warn"><span>观察项</span><strong>0/3</strong></div>
        <div class="ok"><span>干扰项</span><strong>未选择</strong></div>
      </div>
      <div class="screen-actions">
        <button id="coldSubmit" class="primary-btn" onclick="checkColdLab()" disabled>提交实验记录</button>
      </div>
      <div id="feedback" class="feedback"></div>
    </div>
  `;
}

function updateFrost(value) {
  const frost = document.getElementById("frostLayer");
  const chamberTemp = document.getElementById("chamberTemp");
  if (!frost) return;
  const opacity = Math.min(0.88, Math.max(0.08, (20 - Number(value)) / 68));
  frost.style.opacity = opacity.toFixed(2);
  if (chamberTemp) chamberTemp.textContent = `${value}℃`;
}

function updateColdDiagnostics() {
  const panel = document.getElementById("coldDiagnostics");
  const range = document.getElementById("tempRange");
  if (!panel || !range) return;
  const value = Number(range.value);
  const checked = Array.from(document.querySelectorAll("input[type='checkbox']:checked")).map((item) => item.value);
  const required = ["reliability", "battery", "comfort"];
  const hitCount = required.filter((item) => checked.includes(item)).length;
  const hasDecoy = checked.includes("decoration");
  const delta = Math.abs(value - (-36));
  const scanDone = (state.scans.cold || []).length >= (scanHotspots.cold || []).length;
  const ready = scanDone && delta === 0 && hitCount === 3 && !hasDecoy;
  panel.innerHTML = `
    <div class="${delta === 0 ? "ok" : "warn"}"><span>温度校准</span><strong>${delta === 0 ? "已锁定 -36℃" : `距目标 ${delta}℃`}</strong></div>
    <div class="${hitCount === 3 ? "ok" : "warn"}"><span>观察项</span><strong>${hitCount}/3</strong></div>
    <div class="${!hasDecoy ? "ok" : "warn"}"><span>干扰项</span><strong>${hasDecoy ? "已误选" : "未选择"}</strong></div>
  `;
  const submit = document.getElementById("coldSubmit");
  if (submit) {
    submit.disabled = !ready;
    submit.textContent = ready ? "提交实验记录" : "校准未完成";
  }
}

function checkColdLab() {
  if (!requireScan("cold")) return;
  const value = Number(document.getElementById("tempRange").value);
  const checked = Array.from(document.querySelectorAll("input[type='checkbox']:checked")).map((item) => item.value);
  const ok = value === -36 && checked.includes("reliability") && checked.includes("battery") && checked.includes("comfort") && !checked.includes("decoration");
  if (ok) addScore(20, "cold");
  showFeedback(`${ok ? "实验记录有效。" : "记录还不完整：温度应为-36℃，观察重点是可靠性、电池低温表现和热泵/空调表现。"}${stations[state.station].fact}`, ok);
}

function collisionBody(station) {
  return `
    <p class="section-copy">
      题目要求完整呈现40km/h偏置碰撞测试。把测试速度调到正确数值后发车，记录这一事实节点。
    </p>
    <div class="meter-zone">
      <div class="range-row">
        <input id="speedRange" type="range" min="20" max="80" value="32" oninput="speedValue.textContent = this.value + 'km/h'; updateCollisionReadout()">
        <div id="speedValue" class="speed-readout">32km/h</div>
      </div>
      <div class="range-row">
        <input id="offsetRange" type="range" min="10" max="70" value="25" oninput="offsetValue.textContent = this.value + '%'; updateOffsetWall(this.value); updateCollisionReadout()">
        <div id="offsetValue" class="speed-readout">25%</div>
      </div>
      <div class="parameter-board" id="collisionReadout">
        <div><span>速度偏差</span><strong>8km/h</strong></div>
        <div><span>偏置偏差</span><strong>15%</strong></div>
        <div><span>记录状态</span><strong>待校准</strong></div>
      </div>
      <div class="collision-sim">
        <div class="track-line"></div>
        <div id="simCar" class="sim-car vehicle-model compact">
          <span class="car-cabin"></span>
          <span class="car-glass front"></span>
          <span class="car-glass rear"></span>
          <span class="car-headlight"></span>
          <span class="car-taillight"></span>
          <span class="car-trim"></span>
        </div>
        <div id="offsetWall" class="barrier"></div>
        <div class="camera-rig">高速摄影</div>
      </div>
      <div class="screen-actions">
        <button class="primary-btn" onclick="launchCollision()">发车测试</button>
      </div>
      <div id="feedback" class="feedback"></div>
    </div>
  `;
}

function updateOffsetWall(value) {
  const wall = document.getElementById("offsetWall");
  if (!wall) return;
  const shift = (Number(value) - 40) * 0.8;
  wall.style.transform = `translateY(${shift}px)`;
}

function updateCollisionReadout() {
  const board = document.getElementById("collisionReadout");
  const speed = document.getElementById("speedRange");
  const offset = document.getElementById("offsetRange");
  if (!board || !speed || !offset) return;
  const speedDelta = Math.abs(Number(speed.value) - 40);
  const offsetDelta = Math.abs(Number(offset.value) - 40);
  const ready = speedDelta === 0 && offsetDelta <= 4;
  board.innerHTML = `
    <div class="${speedDelta === 0 ? "ok" : ""}"><span>速度偏差</span><strong>${speedDelta}km/h</strong></div>
    <div class="${offsetDelta <= 4 ? "ok" : ""}"><span>偏置偏差</span><strong>${offsetDelta}%</strong></div>
    <div class="${ready ? "ok" : "warn"}"><span>记录状态</span><strong>${ready ? "可以发车" : "待校准"}</strong></div>
  `;
}

function launchCollision() {
  if (!requireScan("collision")) return;
  const value = Number(document.getElementById("speedRange").value);
  const offset = Number(document.getElementById("offsetRange").value);
  const car = document.getElementById("simCar");
  const sim = car.closest(".collision-sim");
  sim.classList.remove("crashed");
  car.style.transform = `translateX(${getCollisionTravel()}px)`;
  const ok = value === 40 && offset >= 36 && offset <= 44;
  setTimeout(() => {
    sim.classList.add("crashed");
    if (ok) addScore(20, "collision");
    showFeedback(`${ok ? "测试参数命中。" : "参数还没命中：速度要40km/h，偏置率要接近40%。"}${stations[state.station].fact}`, ok);
  }, 900);
}

function getCollisionTravel() {
  const car = document.getElementById("simCar");
  const wall = document.getElementById("offsetWall");
  if (!car || !wall) return 0;
  return Math.max(0, wall.offsetLeft - car.offsetLeft - car.offsetWidth + 6);
}

function brakeBody(station) {
  return `
    <p class="section-copy">
      浓雾中，视线不足会放大事故风险。点击“启动模拟”，当车辆接近风险区时触发自动刹停，体验主动安全的新闻点。
    </p>
    <div class="meter-zone">
      <div class="risk-meter" aria-hidden="true">
        <span class="risk-zone safe"></span>
        <span class="risk-zone target"></span>
        <span class="risk-zone danger"></span>
        <i id="riskNeedle"></i>
      </div>
      <div class="risk-labels">
        <span>过早</span>
        <strong>最佳刹停窗口</strong>
        <span>过晚</span>
      </div>
      <div class="brake-sim">
        <div class="fog-layer"></div>
        <div class="track-line"></div>
        <div id="brakeCar" class="sim-car vehicle-model compact">
          <span class="car-cabin"></span>
          <span class="car-glass front"></span>
          <span class="car-glass rear"></span>
          <span class="car-headlight"></span>
          <span class="car-taillight"></span>
          <span class="car-trim"></span>
        </div>
        <div class="brake-beam"></div>
        <div class="hazard"></div>
      </div>
      <p id="brakeStatus" class="brake-status">等待模拟开始。最佳刹停区间在车辆接近行人前。</p>
      <div class="screen-actions">
        <button class="primary-btn" onclick="startBrake()">启动模拟</button>
        <button class="secondary-btn" onclick="triggerBrake()">触发自动刹停</button>
      </div>
      <div id="feedback" class="feedback"></div>
    </div>
  `;
}

function startBrake() {
  if (!requireScan("brake")) return;
  clearBrakeTimer();
  state.brakePosition = 0;
  const car = document.getElementById("brakeCar");
  const status = document.getElementById("brakeStatus");
  const sim = document.querySelector(".brake-sim");
  if (sim) sim.classList.remove("saved", "late");
  car.style.transition = "none";
  car.style.transform = "translateX(0)";
  updateBrakeVisual(0);
  requestAnimationFrame(() => {
    car.style.transition = "transform 120ms linear";
  });
  state.brakeTimer = setInterval(() => {
    state.brakePosition += 3;
    updateBrakeVisual(state.brakePosition);
    status.textContent = brakeStatusText(state.brakePosition);
    if (state.brakePosition >= 88) {
      clearBrakeTimer();
      updateBrakeVisual(88);
      showFeedback("刹停过晚。主动安全的价值在于提前识别并干预，而不是等碰撞发生后再补救。", false);
    }
  }, 120);
}

function triggerBrake() {
  if (!state.brakeTimer) {
    showFeedback("请先启动模拟，再触发自动刹停。", false);
    return;
  }
  const position = state.brakePosition;
  clearBrakeTimer();
  const ok = position >= 52 && position <= 76;
  const sim = document.querySelector(".brake-sim");
  if (sim) sim.classList.add(ok ? "saved" : "late");
  updateBrakeVisual(position);
  if (ok) addScore(20, "brake");
  const reason = position < 52 ? "触发过早，系统还没有进入需要强制制动的风险窗口。" : "触发过晚，安全距离已经被压缩。";
  showFeedback(`${ok ? "刹停时机有效，车辆在接近行人前保留了安全距离。" : reason}${stations[state.station].fact}`, ok);
}

function brakeStatusText(position) {
  if (position < 52) return `车辆正在浓雾中前进，风险接近度：${Math.min(position, 100)}%。继续观察，尚未进入最佳窗口。`;
  if (position <= 76) return `车辆进入最佳刹停窗口，风险接近度：${position}%。现在触发可保留安全距离。`;
  return `车辆过近，风险接近度：${Math.min(position, 100)}%。此时触发会压缩安全距离。`;
}

function updateBrakeVisual(position) {
  const needle = document.getElementById("riskNeedle");
  const car = document.getElementById("brakeCar");
  if (needle) needle.style.left = `${Math.min(100, Math.max(0, position))}%`;
  if (car) car.style.transform = `translateX(${getBrakeTravel(position)}px)`;
}

function getBrakeTravel(position) {
  const car = document.getElementById("brakeCar");
  const hazard = document.querySelector(".brake-sim .hazard");
  if (!car || !hazard) return 0;
  const maxTravel = Math.max(0, hazard.offsetLeft - car.offsetLeft - car.offsetWidth - 8);
  return Math.round(maxTravel * Math.min(100, Math.max(0, position)) / 100);
}

function protectBody(station) {
  return `
    <p class="section-copy">
      把正确的安全模块投放到对应保护对象。手机上可以先点模块，再点目标区；电脑上也可以拖拽。
    </p>
    <div class="module-game">
      <div class="coverage-board" id="coverageBoard">
        <div><span>车内乘员</span><strong>未覆盖</strong></div>
        <div><span>车外行人</span><strong>未覆盖</strong></div>
        <div><span>无关信息</span><strong>未混入</strong></div>
      </div>
      <div class="module-bank">
        <button class="module-chip" draggable="true" data-module="airbag" onclick="selectModule('airbag')" ondragstart="dragModule(event)">气囊爆破</button>
        <button class="module-chip" draggable="true" data-module="pedestrian" onclick="selectModule('pedestrian')" ondragstart="dragModule(event)">行人保护</button>
        <button class="module-chip decoy" draggable="true" data-module="paint" onclick="selectModule('paint')" ondragstart="dragModule(event)">车漆展示</button>
        <button class="module-chip decoy" draggable="true" data-module="price" onclick="selectModule('price')" ondragstart="dragModule(event)">售价对比</button>
      </div>
      <div class="protect-stage">
        <button class="drop-zone" data-target="occupant" onclick="placeSelectedModule('occupant')" ondragover="event.preventDefault()" ondrop="dropModule(event, 'occupant')">
          <strong>车内乘员</strong>
          <span id="occupantSlot">等待投放保护模块</span>
        </button>
        <button class="drop-zone" data-target="pedestrian" onclick="placeSelectedModule('pedestrian')" ondragover="event.preventDefault()" ondrop="dropModule(event, 'pedestrian')">
          <strong>车外行人</strong>
          <span id="pedestrianSlot">等待投放保护模块</span>
        </button>
      </div>
    </div>
    <div class="fact-strip">
      <span class="fact-chip">乘员保护</span>
      <span class="fact-chip">行人保护</span>
      <span class="fact-chip">气囊点爆</span>
      <span class="fact-chip">伤害数据采集</span>
    </div>
    <div class="screen-actions">
      <button class="primary-btn" onclick="checkProtection()">提交模块方案</button>
      <button class="quiet-btn" onclick="resetProtection()">重置投放</button>
    </div>
    <div id="feedback" class="feedback"></div>
  `;
}

let selectedModule = null;
let protectionSlots = {};

function selectModule(module) {
  selectedModule = module;
  document.querySelectorAll(".module-chip").forEach((item) => item.classList.toggle("selected", item.dataset.module === module));
}

function dragModule(event) {
  event.dataTransfer.setData("text/plain", event.target.dataset.module);
}

function dropModule(event, target) {
  event.preventDefault();
  const module = event.dataTransfer.getData("text/plain");
  placeModule(module, target);
}

function placeSelectedModule(target) {
  if (!selectedModule) return;
  placeModule(selectedModule, target);
}

function placeModule(module, target) {
  protectionSlots[target] = module;
  const slot = document.getElementById(`${target}Slot`);
  const label = { airbag: "气囊爆破", pedestrian: "行人保护", paint: "车漆展示", price: "售价对比" }[module];
  if (slot) slot.textContent = label;
  document.querySelectorAll(".drop-zone").forEach((item) => item.classList.toggle("filled", protectionSlots[item.dataset.target]));
  updateCoverageBoard();
  selectedModule = null;
  document.querySelectorAll(".module-chip").forEach((item) => item.classList.remove("selected"));
}

function resetProtection() {
  protectionSlots = {};
  selectedModule = null;
  renderStation();
}

function checkProtection() {
  if (!requireScan("protect")) return;
  const ok = protectionSlots.occupant === "airbag" && protectionSlots.pedestrian === "pedestrian";
  if (ok) addScore(20, "protect");
  showFeedback(`${ok ? "模块投放正确。" : "方案还不准确：气囊爆破对应车内乘员保护，行人保护对应车外行人。"}${stations[state.station].fact}`, ok);
}

function updateCoverageBoard() {
  const board = document.getElementById("coverageBoard");
  if (!board) return;
  const occupantOk = protectionSlots.occupant === "airbag";
  const pedestrianOk = protectionSlots.pedestrian === "pedestrian";
  const hasDecoy = Object.values(protectionSlots).some((item) => item === "paint" || item === "price");
  board.innerHTML = `
    <div class="${occupantOk ? "ok" : ""}"><span>车内乘员</span><strong>${occupantOk ? "气囊覆盖" : "未覆盖"}</strong></div>
    <div class="${pedestrianOk ? "ok" : ""}"><span>车外行人</span><strong>${pedestrianOk ? "行人保护覆盖" : "未覆盖"}</strong></div>
    <div class="${hasDecoy ? "warn" : "ok"}"><span>无关信息</span><strong>${hasDecoy ? "已混入" : "未混入"}</strong></div>
  `;
}

function conflictBody(station) {
  return `
    <p class="section-copy">
      竹内亮的质疑构成了报道冲突：20亿元安全中心、世界最长碰撞跑道、全行业开放共享，是否太浪费？现在你来做一次“20亿投入决策”。
    </p>
    <div class="quote-block">
      “花了20亿给别人用，是不是太浪费了？”<br>
      吉利安全负责人的回应指向另一个问题：如果安全的目标是零事故、零伤亡，它能不能只靠一家企业完成？
    </div>
    <div class="budget-game">
      <div class="budget-bank">
        <span>待分配预算</span>
        <strong id="budgetLeft">20亿</strong>
      </div>
      <div class="value-meter">
        <div class="value-meter-head">
          <span>公共价值指数</span>
          <strong id="publicValue">0%</strong>
        </div>
        <div class="value-track"><span id="publicValueBar"></span></div>
      </div>
      <div class="budget-grid">
        <button class="budget-box" onclick="addBudget('own')">
          <strong>独占技术壁垒</strong>
          <span id="ownBudget">0亿</span>
          <i class="budget-fill" id="ownFill"></i>
        </button>
        <button class="budget-box" onclick="addBudget('share')">
          <strong>开放共享测试能力</strong>
          <span id="shareBudget">0亿</span>
          <i class="budget-fill" id="shareFill"></i>
        </button>
        <button class="budget-box" onclick="addBudget('standard')">
          <strong>推动行业标准共建</strong>
          <span id="standardBudget">0亿</span>
          <i class="budget-fill" id="standardFill"></i>
        </button>
      </div>
      <p class="mini-note">每次点击投入5亿。要回应“安全不是一家的事”，共享与标准共建需要成为主导。</p>
      <div class="screen-actions">
        <button class="primary-btn" onclick="checkBudget()">提交决策</button>
        <button class="quiet-btn" onclick="resetBudget()">重新分配</button>
      </div>
    </div>
    <div id="feedback" class="feedback"></div>
  `;
}

let budget = { own: 0, share: 0, standard: 0 };

function addBudget(type) {
  const total = budget.own + budget.share + budget.standard;
  if (total >= 20) return;
  budget[type] += 5;
  updateBudget();
}

function updateBudget() {
  const total = budget.own + budget.share + budget.standard;
  document.getElementById("budgetLeft").textContent = `${20 - total}亿`;
  document.getElementById("ownBudget").textContent = `${budget.own}亿`;
  document.getElementById("shareBudget").textContent = `${budget.share}亿`;
  document.getElementById("standardBudget").textContent = `${budget.standard}亿`;
  const publicValue = Math.min(100, Math.round(((budget.share + budget.standard) / 20) * 100));
  const valueLabel = document.getElementById("publicValue");
  const valueBar = document.getElementById("publicValueBar");
  if (valueLabel) valueLabel.textContent = `${publicValue}%`;
  if (valueBar) valueBar.style.width = `${publicValue}%`;
  [
    ["ownFill", budget.own],
    ["shareFill", budget.share],
    ["standardFill", budget.standard],
  ].forEach(([id, value]) => {
    const fill = document.getElementById(id);
    if (fill) fill.style.height = `${(value / 20) * 100}%`;
  });
}

function resetBudget() {
  budget = { own: 0, share: 0, standard: 0 };
  updateBudget();
}

function checkBudget() {
  if (!requireScan("conflict")) return;
  const total = budget.own + budget.share + budget.standard;
  if (total < 20) {
    showFeedback("预算还没有分配完。请把20亿全部投入后再提交。", false);
    return;
  }
  const ok = budget.share + budget.standard >= 15 && budget.own <= 5;
  if (ok) addScore(20, "conflict");
  showFeedback(`${ok ? "决策通过。" : "这份决策仍偏向独占，无法充分回应“安全需要全行业共同进步”的核心观点。"}${stations[state.station].fact}`, ok, ok);
}

function showFeedback(text, allowNext, forceReport = false) {
  const feedback = document.getElementById("feedback");
  const isLast = state.station >= stations.length - 1;
  const retryAction = state.step === "builder" ? "renderBuilder()" : "renderStation()";
  feedback.className = "feedback show";
  feedback.innerHTML = `
    ${rewardMarkup(allowNext)}
    ${text}
    <div class="screen-actions">
      ${allowNext && !isLast ? `<button class="primary-btn" onclick="nextStation()">继续调查</button>` : ""}
      ${allowNext && (isLast || forceReport) ? `<button class="primary-btn" onclick="setStep('builder')">组装新闻稿</button>` : ""}
      ${!allowNext ? `<button class="quiet-btn" onclick="${retryAction}">重新尝试</button>` : ""}
    </div>
  `;
}

function rewardMarkup(allowNext) {
  if (!allowNext) return "";
  const id = state.step === "builder" ? "report" : stations[state.station]?.id;
  const badge = badgeMap[id];
  if (!badge || !state.badges.includes(id)) return "";
  return `
    <div class="reward-pop">
      <div class="reward-stamp">${badge.icon}</div>
      <div>
        <strong>事实徽章已收入档案：${badge.name}</strong>
        <span>${badge.tip}</span>
      </div>
    </div>
  `;
}

function nextStation() {
  clearBrakeTimer();
  state.station += 1;
  renderStation();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearBrakeTimer() {
  if (state.brakeTimer) {
    clearInterval(state.brakeTimer);
    state.brakeTimer = null;
  }
}

const reportCards = [
  { id: "background", slot: "背景", text: "竹内亮受邀探访吉利全球全域安全中心，并拍摄纪录片《通往零伤亡的答案》。" },
  { id: "scene", slot: "现场", text: "零下36度极寒试验、40km/h偏置碰撞、浓雾自动刹停、气囊爆破与行人保护构成核心测试场景。" },
  { id: "conflict", slot: "冲突", text: "得知20亿投入、世界最长碰撞跑道和全行业共享后，竹内亮质疑“是不是太浪费”。" },
  { id: "response", slot: "回应", text: "吉利以沃尔沃三点式安全带免费开放为例，强调零事故零伤亡需要全行业共同进步。" },
  { id: "theme", slot: "升华", text: "中国汽车出海正在从产品出海，走向安全能力和行业标准的出海。" },
];

function renderBuilder() {
  app.innerHTML = `
    ${topbar()}
    <div class="layout">
      <section class="screen">
        <article class="game-panel">
          <div class="panel-body">
            <h2 class="section-title">结尾互动：组装一篇完整新闻稿</h2>
            <p class="section-copy">
              点击左侧素材，再点击右侧对应结构槽。全部匹配后，才能生成最终报道报告。
            </p>
            <div class="builder-grid">
              <div>
                <h3 class="builder-title">素材卡</h3>
                <div class="card-bank">
                  ${reportCards.map((card) => `
                    <button id="card-${card.id}" class="report-piece" onclick="selectReportCard('${card.id}')">
                      ${card.text}
                    </button>
                  `).join("")}
                </div>
              </div>
              <div>
                <h3 class="builder-title">新闻结构</h3>
                <div class="slot-list">
                  ${reportCards.map((card) => `
                    <button class="report-slot" data-card-id="${card.id}" onclick="placeReportCard('${card.id}')">
                      <strong>${card.slot}</strong>
                      <span>点击放入素材</span>
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
            <div class="editor-preview" id="editorPreview">
              <span class="panel-eyebrow">实时编辑预览</span>
              <p>把素材放入右侧结构槽后，这里会生成一篇可读的新闻摘要骨架。</p>
            </div>
            <div id="feedback" class="feedback"></div>
            <div class="screen-actions">
              <button class="primary-btn" onclick="checkReportBuilder()">检查新闻结构</button>
              <button class="quiet-btn" onclick="resetReportBuilder()">重置</button>
            </div>
          </div>
        </article>
      </section>
    </div>
  `;
}

let selectedCard = null;
let placedCards = {};

function selectReportCard(id) {
  selectedCard = id;
  document.querySelectorAll(".report-piece").forEach((card) => card.classList.remove("selected"));
  document.getElementById(`card-${id}`).classList.add("selected");
}

function placeReportCard(targetId) {
  if (!selectedCard) {
    showFeedback("请先选择一张素材卡。", false);
    return;
  }
  const previousCardId = placedCards[targetId];
  if (previousCardId && previousCardId !== selectedCard) {
    const previousButton = document.getElementById(`card-${previousCardId}`);
    if (previousButton) previousButton.disabled = false;
  }
  const card = reportCards.find((item) => item.id === selectedCard);
  placedCards[targetId] = selectedCard;
  const slotButton = Array.from(document.querySelectorAll(".report-slot")).find((item) => item.dataset.cardId === targetId);
  slotButton.querySelector("span").textContent = card.text;
  slotButton.classList.add("filled");
  document.getElementById(`card-${selectedCard}`).disabled = true;
  selectedCard = null;
  updateEditorPreview();
}

function checkReportBuilder() {
  const ok = reportCards.every((card) => placedCards[card.id] === card.id);
  if (ok) {
    if (!state.reportBuilt) {
      state.reportBuilt = true;
      state.score += 20;
      if (!state.badges.includes("report")) state.badges.push("report");
    }
    showFeedback("新闻结构完整：背景、现场、冲突、回应、升华全部成立。", true, true);
    const button = document.querySelector("#feedback .primary-btn");
    if (button) {
      button.textContent = "生成最终报告";
      button.setAttribute("onclick", "setStep('report')");
    }
  } else {
    showFeedback("结构还不准确。新闻游戏结尾需要依次完成背景、现场、冲突、回应和升华。", false);
  }
}

function resetReportBuilder() {
  selectedCard = null;
  placedCards = {};
  renderBuilder();
}

function updateEditorPreview() {
  const preview = document.getElementById("editorPreview");
  if (!preview) return;
  const filled = reportCards.filter((card) => placedCards[card.id]);
  if (!filled.length) return;
  preview.innerHTML = `
    <span class="panel-eyebrow">实时编辑预览</span>
    <ol>
      ${filled.map((card) => {
        const placed = reportCards.find((item) => item.id === placedCards[card.id]);
        return `<li><strong>${card.slot}</strong>${placed ? placed.text : ""}</li>`;
      }).join("")}
    </ol>
  `;
}

function renderReport() {
  const unlocked = state.solved.length;
  const title = unlocked >= 5 ? "调查完成：安全共享不是浪费" : "报道目标：完成安全中心新闻调查";
  const rank = getRank();
  app.innerHTML = `
    ${topbar()}
    <div class="layout">
      <section class="screen report">
        <article class="game-panel">
          <div class="media-frame" style="background-image:url('${assets.hero}')">
            <div class="media-caption">结论画面：从产品出海，到标准出海。</div>
          </div>
          <div class="panel-body">
            <h2 class="section-title">${title}</h2>
            <p class="section-copy">
              这款新闻游戏以“探访安全中心”为主线，通过极寒试验、偏置碰撞、浓雾自动刹停、气囊爆破与行人保护等互动节点，
              让用户理解竹内亮“20亿是否浪费”的质疑，并在最终选择中看到吉利的回应逻辑。
            </p>
            <div class="final-rank">
              <div>
                <span>最终称号</span>
                <strong>${rank}</strong>
              </div>
              <div>
                <span>事实徽章</span>
                <strong>${state.badges.length}/6</strong>
              </div>
            </div>
            <div class="badge-wall">
              ${Object.entries(badgeMap).map(([id, badge]) => `
                <div class="wall-badge ${state.badges.includes(id) ? "earned" : ""}">
                  <strong>${badge.icon}</strong>
                  <span>${badge.name}</span>
                </div>
              `).join("")}
            </div>
            <div class="report-card">
              <h3 class="report-title">可作为结尾字幕的报道摘要</h3>
              <ul class="report-list">
                <li>竹内亮探访吉利全球全域安全中心，纪录片《通往零伤亡的答案》记录了多项安全测试场景。</li>
                <li>当得知安全中心投资超20亿元、拥有世界最长碰撞跑道并向全行业开放共享时，他提出“是不是太浪费”的质疑。</li>
                <li>吉利以沃尔沃三点式安全带免费开放为例回应：汽车安全不能只靠一家企业做到极致，零事故、零伤亡需要全行业共同进步。</li>
                <li>这笔投入的品牌意义，不是把技术锁成壁垒，而是把中国车企的安全能力转化为行业标准和公共价值。</li>
              </ul>
            </div>
            <h3 class="section-title">规定话题词</h3>
            <div class="tags">${tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
            <p class="mini-note">建议展示方式：手机竖屏演示，边玩边讲解“背景、冲突、回应、升华”四个新闻结构。</p>
            <div class="screen-actions">
              <button class="primary-btn" onclick="downloadReport()">下载结尾报道文本</button>
              <button class="secondary-btn" onclick="startStations()">重新开始</button>
            </div>
          </div>
        </article>
      </section>
    </div>
  `;
}

function downloadReport() {
  const text = [
    "新闻游戏：《20亿安全中心，是浪费，还是通往零伤亡的答案？》",
    "",
    "结尾报道摘要：",
    "竹内亮探访吉利全球全域安全中心，纪录片《通往零伤亡的答案》记录了零下36度极寒试验、40km/h偏置碰撞测试、浓雾自动刹停、气囊爆破和行人保护等多项安全技术场景。",
    "当得知安全中心投资超20亿元、拥有世界最长碰撞跑道并向全行业开放共享时，他提出“是不是太浪费”的质疑。",
    "吉利以沃尔沃三点式安全带免费开放为例回应：汽车安全不能只靠一家企业做到极致，零事故、零伤亡需要全行业共同进步。",
    "这笔投入的品牌意义，不是把技术锁成壁垒，而是把中国车企的安全能力转化为行业标准和公共价值。中国汽车出海，正在从产品出海走向标准出海。",
    "",
    "话题词：",
    tags.join(" "),
  ].join("\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "新闻游戏结尾报道文本.txt";
  link.click();
  URL.revokeObjectURL(url);
}

render();
