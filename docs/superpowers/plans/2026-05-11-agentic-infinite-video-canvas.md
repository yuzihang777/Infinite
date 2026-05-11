# Agent 原生无限 AI 视频画布 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个可运行的中文高保真前端原型，展示 Agent 原生无限 AI 视频画布的核心界面、记忆机制、Agent 主动性和视频任务流。

**Architecture:** 采用无构建依赖的静态前端：`index.html` 负责结构，`styles.css` 负责强秩序视觉系统，`app.js` 负责状态、画布节点、任务队列、记忆和交互。所有界面文案使用中文，品牌名 `Infinite Studio` 可保留英文。

**Tech Stack:** HTML5, CSS Grid/Flexbox, Vanilla JavaScript, local static files, browser manual QA.

---

## File Structure

- Create: `index.html`  
  页面骨架：顶部栏、左侧 Agent 指挥台、中央无限画布、右侧对话/记忆/输出标签页。

- Create: `styles.css`  
  视觉系统：深色专业工作台、8px 间距体系、功能色、节点样式、面板布局、响应式规则。

- Create: `app.js`  
  原型状态与交互：节点渲染、标签切换、主动性切换、记忆写入审批、视频任务进度模拟。

- Create: `README.md`  
  本地打开方式、原型范围、验证清单。

- Modify: `docs/superpowers/specs/2026-05-11-agentic-infinite-video-canvas-design.md`  
  如果实现过程中发现文案或交互细节需要同步，追加“实现备注”小节。

---

### Task 1: Create Static App Shell

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `app.js`
- Create: `README.md`

- [ ] **Step 1: Create `index.html` with linked assets**

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Infinite Studio - AI 视频指挥中心</title>
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div id="app" class="studio-shell" aria-label="Infinite Studio AI 视频指挥中心">
      <header class="topbar">
        <div class="brand-block">
          <div class="brand-mark" aria-hidden="true"></div>
          <div>
            <div class="brand-name">Infinite Studio</div>
            <div class="project-name">霓虹神话 / 场景架构</div>
          </div>
        </div>
        <div class="topbar-actions">
          <button class="mode-pill" type="button" data-mode-button>模式：等待确认</button>
          <button class="primary-button" type="button" data-generate-button>生成视频</button>
        </div>
      </header>

      <aside class="left-panel" aria-label="Agent 指挥台">
        <section class="panel-section">
          <div class="section-label">AGENT 团队</div>
          <div class="agent-list" data-agent-list></div>
        </section>
        <section class="panel-section panel-card">
          <div class="section-label">主动性</div>
          <div class="segmented-control" data-autonomy-control>
            <button class="segment is-active" type="button" data-mode="confirm">等待确认</button>
            <button class="segment" type="button" data-mode="auto">全权处理</button>
          </div>
        </section>
        <section class="panel-section panel-card queue-section">
          <div class="section-label">任务队列</div>
          <div class="queue-list" data-queue-list></div>
        </section>
        <div class="credit-card">
          <span>预计额度</span>
          <strong data-credit-estimate>12</strong>
        </div>
      </aside>

      <main class="canvas-wrap" aria-label="无限画布">
        <div class="canvas-toolbar">画布 72% / 吸附栅格开启</div>
        <div class="canvas" data-canvas></div>
      </main>

      <aside class="right-panel" aria-label="对话、记忆和输出">
        <nav class="tabs" aria-label="右侧面板标签">
          <button class="tab is-active" type="button" data-tab="chat">对话</button>
          <button class="tab" type="button" data-tab="memory">记忆</button>
          <button class="tab" type="button" data-tab="output">输出</button>
        </nav>
        <section class="tab-panel" data-panel="chat"></section>
        <section class="tab-panel is-hidden" data-panel="memory"></section>
        <section class="tab-panel is-hidden" data-panel="output"></section>
        <form class="command-box" data-command-form>
          <label class="section-label" for="commandInput">命令</label>
          <div class="command-row">
            <input id="commandInput" name="command" autocomplete="off" value="基于这个剧情节点发展三种视觉方向" />
            <button type="submit" class="icon-button" aria-label="发送命令">发送</button>
          </div>
        </form>
      </aside>
    </div>
    <script src="./app.js"></script>
  </body>
</html>
```

- [ ] **Step 2: Create minimal `styles.css` so the shell is visible**

```css
:root {
  color-scheme: dark;
  --bg: #0a0d14;
  --panel: #0d1320;
  --panel-2: #101827;
  --line: #20283a;
  --line-strong: #263149;
  --text: #edf2f7;
  --muted: #91a0b8;
  --subtle: #738198;
  --blue: #2358d8;
  --blue-soft: #60a5fa;
  --amber: #fbbf24;
  --green: #34d399;
  --purple: #8b5cf6;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  min-width: 1180px;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.studio-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 272px minmax(560px, 1fr) 352px;
  grid-template-rows: 56px 1fr;
  background: var(--bg);
}
.topbar {
  grid-column: 1 / 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: #0e131f;
  border-bottom: 1px solid var(--line);
}
.brand-block, .topbar-actions { display: flex; align-items: center; gap: 12px; }
.brand-mark { width: 28px; height: 28px; border-radius: 7px; background: linear-gradient(135deg, #7c3aed, #06b6d4); }
.brand-name { font-weight: 700; }
.project-name { margin-top: 2px; color: var(--subtle); font-size: 11px; }
button, input { font: inherit; }
button { cursor: pointer; border: 0; color: inherit; }
.mode-pill, .primary-button {
  border-radius: 7px;
  padding: 7px 12px;
  border: 1px solid var(--line-strong);
  background: #121a2a;
}
.primary-button { background: var(--blue); border-color: #3b73ff; font-weight: 700; }
.left-panel, .right-panel { background: var(--panel); padding: 14px; }
.left-panel { border-right: 1px solid var(--line); display: grid; grid-template-rows: auto auto 1fr auto; gap: 14px; }
.right-panel { border-left: 1px solid var(--line); display: grid; grid-template-rows: auto 1fr auto; gap: 14px; }
.section-label { color: var(--subtle); font-size: 10px; font-weight: 800; letter-spacing: .02em; margin-bottom: 8px; }
.panel-card, .credit-card {
  background: #0a0f1b;
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 10px;
}
```

- [ ] **Step 3: Create initial `app.js`**

```javascript
const state = {
  autonomy: "confirm",
  activeTab: "chat"
};

document.documentElement.dataset.ready = "true";
```

- [ ] **Step 4: Create `README.md`**

```markdown
# Infinite Studio Prototype

中文高保真静态前端原型，用于展示 Agent 原生无限 AI 视频画布。

## 打开方式

直接在浏览器打开 `index.html`。

## 原型范围

- 中文工作台界面
- Agent 团队
- 主动性切换
- 无限画布节点
- 项目记忆审批
- 视频任务状态模拟

不包含真实 LLM、真实视频模型、账户、计费或后端任务队列。
```

- [ ] **Step 5: Open `index.html` in browser**

Run: open `/Users/yzh/codex_project/infinite/index.html` in a browser.  
Expected: topbar, left panel, empty canvas area, right panel, and command input are visible with no console errors.

---

### Task 2: Implement Data Model and Rendering

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Replace `app.js` with prototype state**

```javascript
const state = {
  autonomy: "confirm",
  activeTab: "chat",
  credits: 12,
  agents: [
    { name: "总导演", color: "blue", desc: "规划、评审、调度任务" },
    { name: "编剧", color: "amber", desc: "剧情、对白、结构" },
    { name: "分镜", color: "green", desc: "镜头、运镜、连续性" },
    { name: "视频生成", color: "purple", desc: "提示词、模型、重试" }
  ],
  queue: [
    { title: "锁定视觉规则", status: "就绪", tone: "blue" },
    { title: "生成 6 个镜头", status: "下一步", tone: "amber" },
    { title: "生成视频片段", status: "等待中", tone: "muted" }
  ],
  nodes: [
    { id: "brief", type: "简报", title: "雨夜城市追逐", body: "一个角色在废弃影院里追踪自己的影子。", tone: "blue", x: 56, y: 86, w: 184 },
    { id: "story", type: "剧情节点", title: "影子先抵达", body: "主角进入影院时，放映机已经自行启动。", tone: "amber", x: 314, y: 128, w: 208 },
    { id: "board", type: "分镜", title: "六镜头分镜条", body: "远景、跟拍、特写、反打、俯拍、定格。", tone: "green", x: 610, y: 78, w: 252 },
    { id: "video", type: "视频任务", title: "正在生成方案 B", body: "引用角色记忆 v3 和已锁定视觉规则。", tone: "purple", x: 392, y: 310, w: 260, progress: 58 }
  ],
  memory: [
    { title: "雨夜、霓虹、沉默主角", status: "锁定", source: "用户写入" },
    { title: "不要温情结尾", status: "已拒绝", source: "用户否定" },
    { title: "主角永远不正面看向镜头", status: "待确认", source: "Agent 建议" }
  ],
  outputs: [
    { title: "方案 A", status: "已完成", score: "一致性 82%" },
    { title: "方案 B", status: "生成中", score: "进度 58%" },
    { title: "方案 C", status: "等待中", score: "排队" }
  ]
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
```

- [ ] **Step 2: Add render functions**

```javascript
function renderAgents() {
  $("[data-agent-list]").innerHTML = state.agents.map(agent => `
    <article class="agent-card agent-${agent.color}">
      <div class="agent-dot"></div>
      <div>
        <strong>${agent.name}</strong>
        <span>${agent.desc}</span>
      </div>
    </article>
  `).join("");
}

function renderQueue() {
  $("[data-queue-list]").innerHTML = state.queue.map(item => `
    <div class="queue-item">
      <span>${item.title}</span>
      <strong class="tone-${item.tone}">${item.status}</strong>
    </div>
  `).join("");
}

function renderCanvas() {
  $("[data-canvas]").innerHTML = state.nodes.map(node => `
    <article class="canvas-node node-${node.tone}" style="left:${node.x}px;top:${node.y}px;width:${node.w}px">
      <div class="node-type">${node.type}</div>
      <h3>${node.title}</h3>
      <p>${node.body}</p>
      ${node.progress ? `<div class="progress"><span style="width:${node.progress}%"></span></div>` : ""}
      ${node.id === "board" ? `<div class="shot-strip">${Array.from({ length: 6 }, () => "<i></i>").join("")}</div>` : ""}
    </article>
  `).join("");
}

function renderCredits() {
  $("[data-credit-estimate]").textContent = state.credits;
}

function renderAll() {
  renderAgents();
  renderQueue();
  renderCanvas();
  renderCredits();
}

renderAll();
```

- [ ] **Step 3: Run in browser**

Expected: four Agent cards, three queue items, four canvas nodes, and credit value appear.

---

### Task 3: Complete Visual System

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Append layout and component styles**

```css
.agent-list, .queue-list { display: grid; gap: 8px; }
.agent-card {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 9px;
  align-items: start;
  padding: 10px;
  background: #111827;
  border: 1px solid var(--line);
  border-radius: 8px;
}
.agent-card strong { display: block; margin-bottom: 3px; }
.agent-card span { color: var(--muted); font-size: 12px; }
.agent-dot { width: 28px; height: 28px; border-radius: 7px; background: var(--blue); }
.agent-amber .agent-dot { background: #a16207; }
.agent-green .agent-dot { background: #047857; }
.agent-purple .agent-dot { background: #7e22ce; }
.agent-blue { background: #121a2a; border-color: var(--line-strong); }
.segmented-control {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  height: 30px;
  padding: 3px;
  background: #101827;
  border-radius: 7px;
}
.segment {
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
}
.segment.is-active { background: var(--blue); color: white; font-weight: 700; }
.queue-item, .credit-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.queue-item {
  min-height: 32px;
  padding: 8px;
  background: #121a2a;
  border-radius: 6px;
}
.tone-blue { color: var(--blue-soft); }
.tone-amber { color: var(--amber); }
.tone-green { color: var(--green); }
.tone-purple { color: var(--purple); }
.tone-muted { color: var(--muted); }
.canvas-wrap {
  position: relative;
  overflow: hidden;
  background: #080b12;
}
.canvas-wrap::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(39,49,73,.45) 1px, transparent 1px),
    linear-gradient(90deg, rgba(39,49,73,.45) 1px, transparent 1px);
  background-size: 32px 32px;
}
.canvas-toolbar {
  position: absolute;
  z-index: 2;
  left: 24px;
  top: 18px;
  padding: 7px 9px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--panel);
  color: var(--muted);
}
.canvas {
  position: relative;
  z-index: 1;
  min-height: calc(100vh - 56px);
}
.canvas-node {
  position: absolute;
  min-height: 116px;
  padding: 11px;
  background: var(--panel-2);
  border: 1px solid var(--line-strong);
  border-radius: 9px;
  box-shadow: 0 14px 34px rgba(0,0,0,.25);
}
.node-blue { border-color: #315ea8; }
.node-amber { border-color: #9a6b22; }
.node-green { border-color: #2f8c68; }
.node-purple { border-color: var(--purple); }
.node-type {
  margin-bottom: 8px;
  font-size: 10px;
  font-weight: 800;
  color: var(--muted);
}
.node-blue .node-type { color: var(--blue-soft); }
.node-amber .node-type { color: var(--amber); }
.node-green .node-type { color: var(--green); }
.node-purple .node-type { color: #c084fc; }
.canvas-node h3 { margin: 0 0 7px; font-size: 14px; }
.canvas-node p { margin: 0; color: #a9b5c9; line-height: 1.5; }
.progress { height: 8px; margin: 10px 0; border-radius: 999px; background: #1f2937; overflow: hidden; }
.progress span { display: block; height: 100%; border-radius: inherit; background: var(--purple); }
.shot-strip { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; margin-top: 9px; }
.shot-strip i { display: block; height: 38px; background: #172033; border-radius: 5px; }
```

- [ ] **Step 2: Add right panel styles**

```css
.tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3px;
  height: 34px;
  padding: 3px;
  background: #101827;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
}
.tab {
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
}
.tab.is-active { background: var(--blue); color: white; font-weight: 700; }
.tab-panel {
  display: grid;
  align-content: start;
  gap: 10px;
  overflow: auto;
}
.is-hidden { display: none; }
.message-card, .memory-card, .output-card {
  padding: 11px;
  background: var(--panel-2);
  border: 1px solid var(--line-strong);
  border-radius: 9px;
}
.message-label {
  margin-bottom: 7px;
  color: var(--blue-soft);
  font-size: 10px;
  font-weight: 800;
}
.action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 10px; }
.approve-button, .secondary-button {
  border-radius: 6px;
  padding: 8px;
  font-weight: 700;
}
.approve-button { background: #16a34a; }
.secondary-button { background: var(--line); }
.command-box {
  padding: 10px;
  background: #070b12;
  border: 1px solid var(--line-strong);
  border-radius: 9px;
}
.command-row { display: grid; grid-template-columns: 1fr 64px; gap: 8px; }
.command-row input {
  min-width: 0;
  border: 0;
  border-radius: 7px;
  padding: 10px;
  background: var(--panel-2);
  color: var(--text);
}
.icon-button { border-radius: 7px; background: var(--blue); font-weight: 700; }
```

- [ ] **Step 3: Browser visual check**

Expected: interface matches the Chinese polished direction: stable columns, dark cockpit, functional colors, clean node alignment, no overflowing text in controls.

---

### Task 4: Implement Tabs, Memory Approval, and Autonomy Switching

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add panel renderers**

```javascript
function renderChatPanel() {
  $('[data-panel="chat"]').innerHTML = `
    <article class="message-card">
      <div class="message-label">总导演</div>
      我建议先锁定角色的镜头规则，再生成下一批视频方案。
    </article>
    <article class="message-card">
      <div class="message-label tone-amber">待确认记忆写入</div>
      主角永远不正面看向镜头。
      <div class="action-grid">
        <button class="approve-button" type="button" data-approve-memory>批准</button>
        <button class="secondary-button" type="button" data-edit-memory>编辑</button>
      </div>
    </article>
  `;
}

function renderMemoryPanel() {
  $('[data-panel="memory"]').innerHTML = state.memory.map(item => `
    <article class="memory-card">
      <div class="message-label">${item.status}</div>
      <strong>${item.title}</strong>
      <p>${item.source}</p>
    </article>
  `).join("");
}

function renderOutputPanel() {
  $('[data-panel="output"]').innerHTML = state.outputs.map(item => `
    <article class="output-card">
      <div class="message-label">${item.status}</div>
      <strong>${item.title}</strong>
      <p>${item.score}</p>
    </article>
  `).join("");
}

function renderPanels() {
  renderChatPanel();
  renderMemoryPanel();
  renderOutputPanel();
  bindMemoryActions();
}
```

- [ ] **Step 2: Add tab and autonomy interactions**

```javascript
function setTab(tabName) {
  state.activeTab = tabName;
  $$(".tab").forEach(tab => tab.classList.toggle("is-active", tab.dataset.tab === tabName));
  $$("[data-panel]").forEach(panel => panel.classList.toggle("is-hidden", panel.dataset.panel !== tabName));
}

function setAutonomy(mode) {
  state.autonomy = mode;
  $$("[data-mode]").forEach(button => button.classList.toggle("is-active", button.dataset.mode === mode));
  $("[data-mode-button]").textContent = mode === "confirm" ? "模式：等待确认" : "模式：全权处理";
}

function bindTabs() {
  $$(".tab").forEach(tab => tab.addEventListener("click", () => setTab(tab.dataset.tab)));
}

function bindAutonomy() {
  $$("[data-mode]").forEach(button => button.addEventListener("click", () => setAutonomy(button.dataset.mode)));
}
```

- [ ] **Step 3: Add memory approval interaction**

```javascript
function bindMemoryActions() {
  const approveButton = $("[data-approve-memory]");
  if (!approveButton) return;
  approveButton.addEventListener("click", () => {
    const pending = state.memory.find(item => item.status === "待确认");
    if (pending) {
      pending.status = "锁定";
      pending.source = "用户批准";
    }
    setTab("memory");
    renderPanels();
  });
}
```

- [ ] **Step 4: Update initialization**

```javascript
function renderAll() {
  renderAgents();
  renderQueue();
  renderCanvas();
  renderCredits();
  renderPanels();
}

renderAll();
bindTabs();
bindAutonomy();
```

- [ ] **Step 5: Browser interaction check**

Expected:
- Clicking “记忆” shows memory cards.
- Clicking “输出” shows output cards.
- Clicking “全权处理” changes the top mode text.
- Clicking “批准” in the chat changes the pending memory to “锁定” and opens the memory tab.

---

### Task 5: Implement Command and Generation Simulation

**Files:**
- Modify: `app.js`
- Modify: `styles.css`

- [ ] **Step 1: Add command submission behavior**

```javascript
function bindCommandForm() {
  $("[data-command-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = event.currentTarget.elements.command;
    const text = input.value.trim();
    if (!text) return;
    state.nodes.push({
      id: `decision-${Date.now()}`,
      type: "决策节点",
      title: "新的创作指令",
      body: text,
      tone: "blue",
      x: 96,
      y: 460,
      w: 232
    });
    state.queue.unshift({ title: "解析新指令", status: "进行中", tone: "blue" });
    state.credits += 2;
    input.value = "";
    renderAll();
  });
}
```

- [ ] **Step 2: Add generation button behavior**

```javascript
function bindGenerateButton() {
  $("[data-generate-button]").addEventListener("click", () => {
    const videoNode = state.nodes.find(node => node.id === "video");
    if (!videoNode) return;
    videoNode.title = "正在生成新方案";
    videoNode.progress = 12;
    state.queue[0] = { title: "生成视频片段", status: "进行中", tone: "purple" };
    renderAll();
    const timer = setInterval(() => {
      videoNode.progress = Math.min(100, videoNode.progress + 22);
      if (videoNode.progress >= 100) {
        clearInterval(timer);
        videoNode.title = "方案 B 已生成";
        state.queue[0] = { title: "评估视频一致性", status: "下一步", tone: "green" };
        state.outputs[1] = { title: "方案 B", status: "已完成", score: "一致性 88%" };
      }
      renderAll();
    }, 500);
  });
}
```

- [ ] **Step 3: Update initialization**

```javascript
renderAll();
bindTabs();
bindAutonomy();
bindCommandForm();
bindGenerateButton();
```

- [ ] **Step 4: Add overflow guards**

```css
.canvas-node, .message-card, .memory-card, .output-card, .queue-item {
  overflow-wrap: anywhere;
}
.queue-section { min-height: 0; }
.queue-list { overflow: auto; }
```

- [ ] **Step 5: Browser behavior check**

Expected:
- Submitting a command adds a new decision node and a queue item.
- Clicking “生成视频” animates the video node progress to 100%.
- Output tab updates “方案 B” to “已完成 / 一致性 88%”.

---

### Task 6: Responsive and Polish Pass

**Files:**
- Modify: `styles.css`
- Modify: `README.md`

- [ ] **Step 1: Add compact viewport rules**

```css
@media (max-width: 1180px) {
  body { min-width: 0; }
  .studio-shell {
    grid-template-columns: 248px minmax(520px, 1fr) 320px;
  }
}

@media (max-width: 900px) {
  .studio-shell {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto 560px auto;
  }
  .topbar { grid-column: 1; gap: 12px; flex-wrap: wrap; min-height: 64px; padding: 10px 14px; }
  .left-panel, .right-panel { border: 0; }
  .canvas { min-height: 560px; }
  .canvas-node { transform: scale(.82); transform-origin: top left; }
}
```

- [ ] **Step 2: Add focus states**

```css
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--blue-soft);
  outline-offset: 2px;
}
```

- [ ] **Step 3: Update `README.md` verification section**

```markdown
## 验证清单

- 打开 `index.html` 后没有控制台错误。
- 顶部、左侧、中央、右侧四区稳定显示。
- 界面文案为中文。
- “等待确认 / 全权处理”可以切换。
- 右侧“对话 / 记忆 / 输出”可以切换。
- 批准记忆后，待确认记忆变为锁定。
- 点击“生成视频”后，视频任务进度会变化并完成。
- 小屏宽度下界面仍可阅读，不出现按钮文字溢出。
```

- [ ] **Step 4: Manual QA**

Run: open `/Users/yzh/codex_project/infinite/index.html` in browser.  
Expected:
- Desktop width: no overlap, no obvious misalignment, no broken Chinese text.
- Narrow width around 900px: panels stack, canvas remains readable.
- All interactive controls work.

---

### Task 7: Add Empty, Loading, and Error State Examples

**Files:**
- Modify: `index.html`
- Modify: `app.js`
- Modify: `styles.css`

- [ ] **Step 1: Add a state drawer container to `index.html` inside `.canvas-wrap` after `.canvas`**

```html
<div class="state-drawer" data-state-drawer aria-label="状态示例"></div>
```

- [ ] **Step 2: Add state examples to `app.js`**

```javascript
state.stateExamples = [
  { title: "空状态", body: "输入一个想法后，总导演会创建简报节点并提出第一轮计划。", action: "创建简报" },
  { title: "生成中", body: "视频生成 Agent 正在处理方案 B，预计还需要 2 分钟。", action: "查看任务" },
  { title: "记忆冲突", body: "新提案与锁定记忆“主角不正面看镜头”冲突。", action: "查看冲突" },
  { title: "生成失败", body: "视频模型暂时不可用，可以重试、切换模型或修改提示词。", action: "重试" }
];

function renderStateDrawer() {
  const drawer = $("[data-state-drawer]");
  if (!drawer) return;
  drawer.innerHTML = state.stateExamples.map(example => `
    <article class="state-card">
      <strong>${example.title}</strong>
      <p>${example.body}</p>
      <button type="button">${example.action}</button>
    </article>
  `).join("");
}
```

- [ ] **Step 3: Update `renderAll()`**

```javascript
function renderAll() {
  renderAgents();
  renderQueue();
  renderCanvas();
  renderCredits();
  renderPanels();
  renderStateDrawer();
}
```

- [ ] **Step 4: Add state drawer styles to `styles.css`**

```css
.state-drawer {
  position: absolute;
  z-index: 3;
  left: 24px;
  right: 24px;
  bottom: 18px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.state-card {
  min-height: 104px;
  padding: 10px;
  background: rgba(13, 19, 32, .92);
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  backdrop-filter: blur(10px);
}
.state-card strong { display: block; margin-bottom: 6px; }
.state-card p { margin: 0 0 10px; color: var(--muted); line-height: 1.45; }
.state-card button {
  width: 100%;
  padding: 7px;
  border-radius: 6px;
  background: #20283a;
}
@media (max-width: 900px) {
  .state-drawer { grid-template-columns: 1fr 1fr; }
}
```

- [ ] **Step 5: Browser state check**

Expected: bottom of the canvas shows four compact state cards: 空状态、生成中、记忆冲突、生成失败. Cards are aligned, readable, and do not cover the main command panels.

---

### Task 8: Final Verification and Handoff

**Files:**
- Modify: `README.md` if verification reveals exact browser notes worth recording.

- [ ] **Step 1: Search for English UI copy that should be Chinese**

Run: `rg -n "Confirm before|Full control|Director|Writer|Storyboard|Generate|Output|Memory|Video Job|Queue" index.html app.js styles.css README.md`

Expected: no matches except brand/context names that are intentionally English, such as `Infinite Studio`, CSS class names, and ARIA implementation details.

- [ ] **Step 2: Search for incomplete markers**

Run: `rg -n "T[B]D|T[O]DO|F[I]XME|lorem" index.html app.js styles.css README.md`

Expected: no matches.

- [ ] **Step 3: Verify file opening**

Run: open `/Users/yzh/codex_project/infinite/index.html` in browser.  
Expected: prototype loads from local file without a dev server.

- [ ] **Step 4: Commit if the workspace is a git repository**

Run: `git status --short`  
Expected if repository exists: changed files are visible. Then run:

```bash
git add index.html styles.css app.js README.md docs/superpowers/specs/2026-05-11-agentic-infinite-video-canvas-design.md docs/superpowers/plans/2026-05-11-agentic-infinite-video-canvas.md
git commit -m "feat: build agentic video canvas prototype"
```

Expected if repository does not exist: `fatal: not a git repository`; record that no commit was made.

---

## Self-Review

Spec coverage:

- 中文设计文档 and 中文界面文案: covered by Tasks 1, 2, 4, 7.
- Agent 团队: covered by Tasks 1 and 2.
- 主动性控制: covered by Task 4.
- 中央无限画布 and typed nodes: covered by Tasks 1, 2, 3.
- 项目记忆 and approval flow: covered by Task 4.
- 视频任务流 simulation: covered by Task 5.
- 强秩序视觉规范: covered by Tasks 3 and 6.
- Empty/loading/error states: covered by Task 7 state examples.

Placeholder scan:

- This plan avoids incomplete-marker instructions.
- Every code-changing task includes concrete code.

Type consistency:

- `state.autonomy`, `state.activeTab`, `state.agents`, `state.queue`, `state.nodes`, `state.memory`, and `state.outputs` are introduced before use.
- Renderer and binder names are consistent across tasks.
