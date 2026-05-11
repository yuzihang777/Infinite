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
  ],
  stateExamples: [
    { title: "空状态", body: "输入一个想法后，总导演会创建简报节点并提出第一轮计划。", action: "创建简报" },
    { title: "生成中", body: "视频生成 Agent 正在处理方案 B，预计还需要 2 分钟。", action: "查看任务" },
    { title: "记忆冲突", body: "新提案与锁定记忆“主角不正面看镜头”冲突。", action: "查看冲突" },
    { title: "生成失败", body: "视频模型暂时不可用，可以重试、切换模型或修改提示词。", action: "重试" }
  ]
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
let generationTimer = null;

const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

function renderAgents() {
  $("[data-agent-list]").innerHTML = state.agents.map(agent => `
    <article class="agent-card agent-${agent.color}">
      <div class="agent-dot"></div>
      <div>
        <strong>${escapeHtml(agent.name)}</strong>
        <span>${escapeHtml(agent.desc)}</span>
      </div>
    </article>
  `).join("");
}

function renderQueue() {
  $("[data-queue-list]").innerHTML = state.queue.map(item => `
    <div class="queue-item">
      <span>${escapeHtml(item.title)}</span>
      <strong class="tone-${item.tone}">${escapeHtml(item.status)}</strong>
    </div>
  `).join("");
}

function renderCanvas() {
  $("[data-canvas]").innerHTML = state.nodes.map(node => `
    <article class="canvas-node node-${node.tone}" style="left:${node.x}px;top:${node.y}px;width:${node.w}px" data-node-id="${node.id}">
      <div class="node-type">${escapeHtml(node.type)}</div>
      <h3>${escapeHtml(node.title)}</h3>
      <p>${escapeHtml(node.body)}</p>
      ${node.progress ? `<div class="progress"><span style="width:${node.progress}%"></span></div>` : ""}
      ${node.id === "board" ? `<div class="shot-strip">${Array.from({ length: 6 }, () => "<i></i>").join("")}</div>` : ""}
    </article>
  `).join("");
}

function renderStateDrawer() {
  const drawer = $("[data-state-drawer]");
  if (!drawer) return;

  drawer.innerHTML = state.stateExamples.map(example => `
    <article class="state-card">
      <strong>${escapeHtml(example.title)}</strong>
      <p>${escapeHtml(example.body)}</p>
      <button type="button">${escapeHtml(example.action)}</button>
    </article>
  `).join("");
}

function renderConnections() {
  const canvas = $("[data-canvas]");
  let svg = canvas.querySelector(".canvas-connections");
  if (!svg) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("canvas-connections");
    svg.setAttribute("style", "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;overflow:visible");
    canvas.prepend(svg);
  }

  const hMap = { brief: 130, story: 130, board: 190, video: 170 };
  const colorMap = { blue: "#60a5fa", amber: "#fbbf24", green: "#34d399", purple: "#8b5cf6" };
  const nodeMap = {};
  state.nodes.forEach(function(n) { nodeMap[n.id] = n; });

  svg.innerHTML = [
    { from: "brief", to: "story" },
    { from: "story", to: "board" },
    { from: "story", to: "video" }
  ].map(function(conn) {
    var from = nodeMap[conn.from], to = nodeMap[conn.to];
    if (!from || !to) return "";
    var x1 = from.x + from.w, y1 = from.y + (hMap[conn.from] || 130) / 2;
    var x2 = to.x, y2 = to.y + (hMap[conn.to] || 130) / 2;
    var cx = (x1 + x2) / 2;
    var color = colorMap[from.tone] || "#263149";
    return '<path d="M' + x1 + ',' + y1 + ' C' + cx + ',' + y1 + ' ' + cx + ',' + y2 + ' ' + x2 + ',' + y2 + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.45" class="conn-line"/>';
  }).join("");
}

function renderCredits() {
  $("[data-credit-estimate]").textContent = state.credits;
}

function renderChatPanel() {
  const panel = $("[data-panel=\"chat\"]");
  const pendingMemory = state.memory.find(item => item.status === "待确认");
  const memoryTitle = pendingMemory ? pendingMemory.title : "暂无待确认记忆";
  const memorySource = pendingMemory ? pendingMemory.source : "系统";

  panel.innerHTML = `
    <article class="message-card">
      <div class="message-label">总导演</div>
      <p>我会先锁定故事连续性，再让分镜和视频生成 Agent 并行推进。需要写入长期记忆的内容会先等你确认。</p>
    </article>
    <article class="message-card">
      <div class="message-label">待确认记忆写入</div>
      <p>${escapeHtml(memoryTitle)}</p>
      <small>来源：${escapeHtml(memorySource)}</small>
      <div class="action-grid">
        <button class="approve-button" type="button" data-approve-memory>批准</button>
        <button class="secondary-button" type="button">编辑</button>
      </div>
    </article>
  `;
}

function renderMemoryPanel() {
  $("[data-panel=\"memory\"]").innerHTML = state.memory.map(item => `
    <article class="memory-card">
      <strong>${escapeHtml(item.title)}</strong>
      <p>状态：${escapeHtml(item.status)}</p>
      <small>来源：${escapeHtml(item.source)}</small>
    </article>
  `).join("");
}

function renderOutputPanel() {
  $("[data-panel=\"output\"]").innerHTML = state.outputs.map(item => `
    <article class="output-card">
      <strong>${escapeHtml(item.title)}</strong>
      <p>状态：${escapeHtml(item.status)}</p>
      <small>${escapeHtml(item.score)}</small>
    </article>
  `).join("");
}

function bindMemoryActions() {
  $$("[data-approve-memory]").forEach(button => {
    button.addEventListener("click", () => {
      const pendingMemory = state.memory.find(item => item.status === "待确认");
      if (!pendingMemory) return;

      pendingMemory.status = "锁定";
      pendingMemory.source = "用户批准";
      setTab("memory");
      renderPanels();
    });
  });
}

function renderPanels() {
  renderChatPanel();
  renderMemoryPanel();
  renderOutputPanel();
  bindMemoryActions();
}

function setTab(tabName) {
  state.activeTab = tabName;

  $$("[data-tab]").forEach(tab => {
    const isActive = tab.dataset.tab === tabName;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  $$("[data-panel]").forEach(panel => {
    panel.classList.toggle("is-hidden", panel.dataset.panel !== tabName);
  });
}

function setAutonomy(mode) {
  state.autonomy = mode;

  $$("[data-mode]").forEach(button => {
    button.classList.toggle("is-active", button.dataset.mode === mode);
  });

  const label = mode === "auto" ? "模式：全权处理" : "模式：等待确认";
  $("[data-mode-button]").textContent = label;
}

function bindTabs() {
  $$("[data-tab]").forEach(tab => {
    tab.addEventListener("click", () => setTab(tab.dataset.tab));
  });
}

function bindAutonomy() {
  $$("[data-mode]").forEach(button => {
    button.addEventListener("click", () => setAutonomy(button.dataset.mode));
  });
}

function bindCommandForm() {
  const form = $("[data-command-form]");
  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    const input = form.elements.command;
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

function bindGenerateButton() {
  const button = $("[data-generate-button]");
  if (!button) return;

  button.addEventListener("click", () => {
    const videoNode = state.nodes.find(node => node.id === "video");
    if (!videoNode) return;

    if (generationTimer) {
      clearInterval(generationTimer);
    }

    videoNode.title = "正在生成新方案";
    videoNode.progress = 12;
    state.queue[0] = { title: "生成视频片段", status: "进行中", tone: "purple" };
    renderAll();

    generationTimer = setInterval(() => {
      videoNode.progress = Math.min(videoNode.progress + 5, 100);

      if (videoNode.progress >= 100) {
        clearInterval(generationTimer);
        generationTimer = null;
        videoNode.title = "方案 B 已生成";
        state.queue[0] = { title: "评估视频一致性", status: "下一步", tone: "green" };
        state.outputs[1] = { title: "方案 B", status: "已完成", score: "一致性 88%" };
      }

      renderAll();
    }, 150);
  });
}

function renderAll() {
  renderAgents();
  renderQueue();
  renderCanvas();
  renderConnections();
  renderStateDrawer();
  renderCredits();
  renderPanels();
}

renderAll();
bindTabs();
bindAutonomy();
bindCommandForm();
bindGenerateButton();
