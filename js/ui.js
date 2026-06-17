import {
  getAllIPs,
  getCurrentIP,
  createIP,
  deleteIP,
  setCurrentIP,
  clearCurrentIP,
} from "./ip.js";
import {
  getCharacters,
  addCharacter,
  deleteCharacter,
} from "./character.js";
import { getCPs, addCP, deleteCP } from "./cp.js";
import { downloadShareImage } from "./export.js";

const app = document.getElementById("app");
const toastEl = document.getElementById("toast");

const uiState = {
  view: "home",
  filterCharacterId: null,
  shareMode: false,
  shareSelection: new Set(),
  modal: null,
};

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("toast--visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove("toast--visible");
  }, 2200);
}

function charName(ipId, charId) {
  const c = getCharacters(ipId).find((ch) => ch.id === charId);
  return c ? c.name : "?";
}

function render() {
  if (uiState.view === "home") {
    renderHome();
  } else {
    renderIPDetail();
  }
}

function renderHome() {
  const ips = getAllIPs();

  app.innerHTML = `
    <header class="app-header">
      <div>
        <h1>CP Repo</h1>
        <div class="subtitle">记录 · 筛选 · 分享</div>
      </div>
    </header>
    <section class="section">
      ${
        ips.length === 0
          ? `<div class="empty">还没有 IP，点击下方创建一个吧</div>`
          : `<div class="ip-list">${ips.map(renderIPCard).join("")}</div>`
      }
    </section>
    <button class="btn btn--primary btn--block btn--dashed" data-action="new-ip">
      + 新建 IP
    </button>
    ${uiState.modal ? renderModal() : ""}
  `;
}

function renderIPCard(ip) {
  const charCount = ip.characters.length;
  const cpCount = ip.cps.length;
  return `
    <div class="card card--clickable ip-card" data-action="enter-ip" data-id="${ip.id}">
      <div class="ip-card__info">
        <div class="ip-card__name">${escapeHtml(ip.name)}</div>
        <div class="ip-card__stats">${charCount} 角色 · ${cpCount} CP</div>
      </div>
      <button class="btn btn--danger ip-card__delete" data-action="delete-ip" data-id="${ip.id}" aria-label="删除">
        删除
      </button>
    </div>
  `;
}

function renderIPDetail() {
  const ip = getCurrentIP();
  if (!ip) {
    uiState.view = "home";
    render();
    return;
  }

  const chars = getCharacters(ip.id);
  const cps = getCPs(ip.id, uiState.filterCharacterId);
  const filterName = uiState.filterCharacterId
    ? charName(ip.id, uiState.filterCharacterId)
    : null;

  app.innerHTML = `
    <header class="app-header">
      <button class="btn-back" data-action="go-home" aria-label="返回">←</button>
      <div>
        <h1>${escapeHtml(ip.name)}</h1>
        <div class="subtitle">${chars.length} 角色 · ${ip.cps.length} CP</div>
      </div>
    </header>

    <section class="section">
      <div class="section-header">
        <span class="section-title">角色</span>
        <button class="btn btn--matcha" data-action="add-character">+ 新增</button>
      </div>
      ${
        chars.length === 0
          ? `<div class="empty">先添加角色，再创建 CP 吧</div>`
          : `<div class="char-grid">${chars.map((c) => renderCharChip(ip.id, c)).join("")}</div>`
      }
    </section>

    <section class="section">
      <div class="section-header">
        <span class="section-title">CP 关系</span>
        <div class="btn-row">
          <button class="btn ${uiState.shareMode ? "btn--primary" : ""}" data-action="toggle-share">
            ${uiState.shareMode ? "取消分享" : "分享模式"}
          </button>
          <button class="btn btn--primary" data-action="add-cp" ${chars.length < 2 ? "disabled" : ""}>+ 新增 CP</button>
        </div>
      </div>
      ${
        filterName
          ? `<div class="filter-bar">
              <span class="filter-bar__label">筛选：${escapeHtml(filterName)} 相关的 CP</span>
              <button class="btn btn--danger" data-action="clear-filter">清除</button>
            </div>`
          : ""
      }
      ${
        cps.length === 0
          ? `<div class="empty">${filterName ? "该角色暂无 CP" : "还没有 CP，点击新增吧"}</div>`
          : `<div class="cp-list">${cps.map((cp) => renderCPItem(ip.id, cp)).join("")}</div>`
      }
    </section>

    ${
      uiState.shareMode
        ? `<div class="share-bar">
            <span class="share-bar__count">已选 ${uiState.shareSelection.size} / 9</span>
            <button class="btn btn--primary" data-action="generate-share" ${uiState.shareSelection.size === 0 ? "disabled" : ""}>
              生成分享图
            </button>
          </div>`
        : ""
    }

    ${uiState.modal ? renderModal() : ""}
  `;
}

function renderCharChip(ipId, char) {
  const isFilter = uiState.filterCharacterId === char.id;
  return `
    <div class="char-chip ${isFilter ? "char-chip--filter-active" : ""}" data-action="filter-char" data-id="${char.id}">
      ${escapeHtml(char.name)}
      <button class="char-chip__delete" data-action="delete-char" data-id="${char.id}" aria-label="删除角色">✕</button>
    </div>
  `;
}

function renderCPItem(ipId, cp) {
  const nameA = charName(ipId, cp.a);
  const nameB = charName(ipId, cp.b);
  const checked = uiState.shareSelection.has(cp.id);

  return `
    <div class="cp-item">
      ${
        uiState.shareMode
          ? `<input type="checkbox" class="cp-item__checkbox" data-action="toggle-cp-select" data-id="${cp.id}" ${checked ? "checked" : ""} ${!checked && uiState.shareSelection.size >= 9 ? "disabled" : ""} />`
          : ""
      }
      <div class="cp-item__body">
        <div class="cp-item__pair">${escapeHtml(nameA)} <span>×</span> ${escapeHtml(nameB)}</div>
        ${cp.preferSide ? `<div class="cp-item__prefer">${escapeHtml(cp.preferSide)}</div>` : ""}
        ${cp.comment ? `<div class="cp-item__comment">${escapeHtml(cp.comment)}</div>` : ""}
      </div>
      ${
        !uiState.shareMode
          ? `<div class="cp-item__actions">
              <button class="btn btn--danger" data-action="delete-cp" data-id="${cp.id}">删除</button>
            </div>`
          : ""
      }
    </div>
  `;
}

function renderModal() {
  const { type } = uiState.modal;

  if (type === "new-ip") {
    return `
      <div class="overlay">
        <div class="overlay__backdrop" data-action="close-modal" aria-hidden="true"></div>
        <div class="panel" data-stop-propagation>
          <div class="panel-title">新建 IP</div>
          <div class="form-group">
            <label class="form-label" for="modal-input">IP 名称</label>
            <input class="form-input" id="modal-input" type="text" enterkeyhint="done" placeholder="例如：原神、咒术回战…" autocomplete="off" />
          </div>
          <div class="panel-actions">
            <button class="btn" data-action="close-modal">取消</button>
            <button class="btn btn--primary" data-action="confirm-new-ip">创建</button>
          </div>
        </div>
      </div>
    `;
  }

  const ip = getCurrentIP();
  if (!ip) return "";

  const chars = getCharacters(ip.id);

  if (type === "add-character") {
    return `
      <div class="overlay">
        <div class="overlay__backdrop" data-action="close-modal" aria-hidden="true"></div>
        <div class="panel" data-stop-propagation>
          <div class="panel-title">新增角色</div>
          <div class="form-group">
            <label class="form-label" for="modal-input">角色名</label>
            <input class="form-input" id="modal-input" type="text" enterkeyhint="done" placeholder="输入角色名称" autocomplete="off" />
          </div>
          <div class="panel-actions">
            <button class="btn" data-action="close-modal">取消</button>
            <button class="btn btn--primary" data-action="confirm-add-character">添加</button>
          </div>
        </div>
      </div>
    `;
  }

  if (type === "add-cp") {
    const options = chars
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
      .join("");

    return `
      <div class="overlay">
        <div class="overlay__backdrop" data-action="close-modal" aria-hidden="true"></div>
        <div class="panel" data-stop-propagation>
          <div class="panel-title">新增 CP</div>
          <div class="form-group">
            <label class="form-label" for="modal-char-a">角色 A</label>
            <select class="form-select" id="modal-char-a">${options}</select>
          </div>
          <div class="form-group">
            <label class="form-label" for="modal-char-b">角色 B</label>
            <select class="form-select" id="modal-char-b">${options}</select>
          </div>
          <div class="form-group">
            <label class="form-label" for="modal-prefer">主动方（可选）</label>
            <select class="form-select" id="modal-prefer">
              <option value="">不选</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="modal-comment">CP 评语</label>
            <textarea class="form-textarea" id="modal-comment" enterkeyhint="done" placeholder="写点什么…"></textarea>
          </div>
          <div class="panel-actions">
            <button class="btn" data-action="close-modal">取消</button>
            <button class="btn btn--primary" data-action="confirm-add-cp">保存</button>
          </div>
        </div>
      </div>
    `;
  }

  return "";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function syncPreferOptions() {
  const selectA = document.getElementById("modal-char-a");
  const selectB = document.getElementById("modal-char-b");
  const prefer = document.getElementById("modal-prefer");
  const ip = getCurrentIP();
  if (!selectA || !selectB || !prefer || !ip) return;

  const aId = selectA.value;
  const bId = selectB.value;
  const previous = prefer.value;
  const options = [`<option value="">不选</option>`];

  if (aId) {
    options.push(
      `<option value="${aId}">${escapeHtml(charName(ip.id, aId))}</option>`
    );
  }
  if (bId && bId !== aId) {
    options.push(
      `<option value="${bId}">${escapeHtml(charName(ip.id, bId))}</option>`
    );
  }

  prefer.innerHTML = options.join("");
  if (previous === aId || previous === bId) {
    prefer.value = previous;
  }
}

function setupModalInteractions() {
  const panel = document.querySelector(".panel[data-stop-propagation]");
  if (panel) {
    const stopPanelBubble = (e) => {
      const actionEl = e.target.closest("[data-action]");
      if (!actionEl || !panel.contains(actionEl)) {
        e.stopPropagation();
      }
    };
    panel.addEventListener("click", stopPanelBubble);
    panel.addEventListener("touchstart", stopPanelBubble, { passive: true });
  }

  document.querySelectorAll(".form-input, .form-textarea").forEach((field) => {
    field.addEventListener("focus", () => {
      setTimeout(() => {
        field.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 300);
    });
  });

  const charA = document.getElementById("modal-char-a");
  const charB = document.getElementById("modal-char-b");
  if (charA && charB) {
    charA.addEventListener("change", syncPreferOptions);
    charB.addEventListener("change", syncPreferOptions);
    syncPreferOptions();
  }
}

function openModal(type) {
  uiState.modal = { type };
  render();
  requestAnimationFrame(() => {
    setupModalInteractions();
    const input = document.getElementById("modal-input");
    if (input) {
      input.focus({ preventScroll: true });
    }
  });
}

function closeModal() {
  uiState.modal = null;
  render();
}

app.addEventListener("click", (e) => {
  const panel = e.target.closest(".panel[data-stop-propagation]");
  if (panel) {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl || !panel.contains(actionEl)) {
      return;
    }
  }

  const target = e.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;
  const id = target.dataset.id;

  if (action === "delete-ip" || action === "delete-char" || action === "delete-cp") {
    e.stopPropagation();
  }

  switch (action) {
    case "new-ip":
      openModal("new-ip");
      break;

    case "confirm-new-ip": {
      const input = document.getElementById("modal-input");
      const ip = createIP(input.value);
      if (!ip) {
        showToast("请输入 IP 名称");
        return;
      }
      uiState.view = "detail";
      closeModal();
      showToast(`已创建 ${ip.name}`);
      break;
    }

    case "enter-ip":
      setCurrentIP(id);
      uiState.view = "detail";
      uiState.filterCharacterId = null;
      uiState.shareMode = false;
      uiState.shareSelection.clear();
      render();
      break;

    case "delete-ip":
      if (confirm("确定删除此 IP？所有角色和 CP 将一并删除。")) {
        deleteIP(id);
        render();
        showToast("已删除");
      }
      break;

    case "go-home":
      clearCurrentIP();
      uiState.view = "home";
      uiState.filterCharacterId = null;
      uiState.shareMode = false;
      uiState.shareSelection.clear();
      uiState.modal = null;
      render();
      break;

    case "add-character":
      openModal("add-character");
      break;

    case "confirm-add-character": {
      const ip = getCurrentIP();
      if (!ip) return;
      const input = document.getElementById("modal-input");
      const char = addCharacter(ip.id, input.value);
      if (!char) {
        showToast("请输入角色名");
        return;
      }
      closeModal();
      showToast(`已添加 ${char.name}`);
      break;
    }

    case "delete-char": {
      const ip = getCurrentIP();
      if (!ip) return;
      if (confirm("删除此角色？相关 CP 也会删除。")) {
        deleteCharacter(ip.id, id);
        if (uiState.filterCharacterId === id) {
          uiState.filterCharacterId = null;
        }
        render();
        showToast("已删除角色");
      }
      break;
    }

    case "filter-char": {
      if (target.closest(".char-chip__delete")) return;
      uiState.filterCharacterId =
        uiState.filterCharacterId === id ? null : id;
      render();
      break;
    }

    case "clear-filter":
      uiState.filterCharacterId = null;
      render();
      break;

    case "add-cp":
      openModal("add-cp");
      break;

    case "confirm-add-cp": {
      const ip = getCurrentIP();
      if (!ip) return;
      const a = document.getElementById("modal-char-a").value;
      const b = document.getElementById("modal-char-b").value;
      const preferId = document.getElementById("modal-prefer").value;
      const comment = document.getElementById("modal-comment").value;

      if (a === b) {
        showToast("请选择两个不同角色");
        return;
      }

      const preferSide = preferId ? charName(ip.id, preferId) : "";
      const cp = addCP(ip.id, { a, b, preferSide, comment });
      if (!cp) {
        showToast("该 CP 已存在");
        return;
      }
      closeModal();
      showToast("CP 已保存");
      break;
    }

    case "delete-cp": {
      const ip = getCurrentIP();
      if (!ip) return;
      if (confirm("确定删除此 CP？")) {
        deleteCP(ip.id, id);
        uiState.shareSelection.delete(id);
        render();
        showToast("已删除");
      }
      break;
    }

    case "toggle-share":
      uiState.shareMode = !uiState.shareMode;
      uiState.shareSelection.clear();
      render();
      break;

    case "toggle-cp-select": {
      if (uiState.shareSelection.has(id)) {
        uiState.shareSelection.delete(id);
      } else if (uiState.shareSelection.size < 9) {
        uiState.shareSelection.add(id);
      }
      render();
      break;
    }

    case "generate-share": {
      const ip = getCurrentIP();
      if (!ip) return;
      const selected = ip.cps
        .filter((cp) => uiState.shareSelection.has(cp.id))
        .map((cp) => ({
          nameA: charName(ip.id, cp.a),
          nameB: charName(ip.id, cp.b),
          preferSide: cp.preferSide,
          comment: cp.comment,
        }));

      downloadShareImage(selected, ip.name);
      showToast("分享图已下载");
      uiState.shareMode = false;
      uiState.shareSelection.clear();
      render();
      break;
    }

    case "close-modal":
      closeModal();
      break;
  }
});

app.addEventListener("change", (e) => {
  if (e.target.dataset.action === "toggle-cp-select") {
    const id = e.target.dataset.id;
    if (e.target.checked && uiState.shareSelection.size < 9) {
      uiState.shareSelection.add(id);
    } else {
      uiState.shareSelection.delete(id);
    }
    render();
  }
});

render();

export { render };
