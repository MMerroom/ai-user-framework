(() => {
  'use strict';

  const STORAGE_KEYS = {
    competency: 'ai_user_framework_competency_v1',
    workflow: 'ai_user_framework_workflow_v1'
  };

  const state = {
    data: {
      meta: null,
      pages: null,
      tools: null,
      deployment: null,
      workflows: null,
      competency: null,
      privacy: null,
      cases: null
    },
    selectedMapNodeId: 'tools',
    toolCategory: 'all',
    comparedToolIds: ['chatgpt', 'gemini', 'claude'],
    comparatorNotice: '',
    deployAnswers: {
      needsPersistentData: false,
      needsLogin: false,
      needsRealtimeSync: false,
      needsBackend: false,
      isPrototypeOnly: false,
      isPortalOnly: false
    },
    workflowSteps: [],
    workflowTitle: '我的跨工具協作流程',
    privacyModeId: 'pseudonymized',
    caseFilterId: 'all',
    expandedCases: { 'case-a': true },
    competencyChecked: {}
  };

  let toastTimer = null;

  /* ========================================================================
     Utilities
     ======================================================================== */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = document.getElementById('live-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('瀏覽器不支援自動複製，請手動選取內容複製。');
    }
    document.body.removeChild(area);
  }

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota/private-mode storage failure gracefully
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage error
    }
  }

  /* ========================================================================
     Routing & Navigation
     ======================================================================== */
  function parseHash() {
    const raw = window.location.hash || '#/';
    const clean = raw.startsWith('#') ? raw.slice(1) : raw;
    // Support #/route#anchor or #/route
    const hashSplit = clean.split('#');
    const pathPart = (hashSplit[0] || '/').replace(/^\/+|\/+$/g, '');
    const anchor = hashSplit[1] || '';
    const route = pathPart === '' ? 'home' : pathPart;
    return { route, anchor };
  }

  function closeMobileDrawer() {
    const sidebar = document.getElementById('sidebar-nav');
    const backdrop = document.getElementById('nav-backdrop');
    const toggle = document.getElementById('nav-toggle');
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) backdrop.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function openMobileDrawer() {
    const sidebar = document.getElementById('sidebar-nav');
    const backdrop = document.getElementById('nav-backdrop');
    const toggle = document.getElementById('nav-toggle');
    if (sidebar) sidebar.classList.add('is-open');
    if (backdrop) backdrop.hidden = false;
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    const closeBtn = document.getElementById('nav-close');
    if (closeBtn) closeBtn.focus();
  }

  function updateActiveNav(route) {
    document.querySelectorAll('.sidebar .nav-item[data-route]').forEach((link) => {
      const isActive = link.dataset.route === route;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateBreadcrumb(route) {
    const nav = document.getElementById('breadcrumb');
    if (!nav) return;

    if (route === 'home') {
      nav.innerHTML = `<span class="breadcrumb-current">知識地圖首頁</span>`;
      document.title = 'AI 使用者地圖｜AI User Framework';
      return;
    }

    if (route === 'competency') {
      nav.innerHTML = `
        <a href="#/">首頁</a>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb-current">能力自我檢核（L1–L6）</span>
      `;
      document.title = '能力自我檢核｜AI 使用者地圖';
      return;
    }

    const page = state.data.pages?.pages?.[route];
    if (page) {
      nav.innerHTML = `
        <a href="#/">首頁</a>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb-current">${escapeHtml(page.index)} ${escapeHtml(page.title)}</span>
      `;
      document.title = `${page.index} ${page.title}｜AI 使用者地圖`;
      return;
    }

    nav.innerHTML = `
      <a href="#/">首頁</a>
      <span aria-hidden="true">/</span>
      <span class="breadcrumb-current">找不到頁面</span>
    `;
  }

  function scrollToAnchor(anchor) {
    if (!anchor) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        if (anchor.startsWith('case-')) {
          state.expandedCases[anchor] = true;
          const details = el.querySelector('.case-details-body');
          const btn = el.querySelector('[data-toggle-case]');
          if (details) details.hidden = false;
          if (btn) btn.setAttribute('aria-expanded', 'true');
        }
      }
    });
  }

  /* ========================================================================
     Home View (Knowledge Map + 6 Stages + Cross-Cutting Principles)
     ======================================================================== */
  function renderHome() {
    const meta = state.data.meta;
    const selectedNode = meta.nodes.find((n) => n.id === state.selectedMapNodeId) || meta.nodes[0];

    const principlesHtml = meta.crossCuttingPrinciples
      .map(
        (p) => `
        <div class="principle-card">
          <h3 class="principle-title">${escapeHtml(p.title)}</h3>
          <div class="principle-en">${escapeHtml(p.en)}</div>
          <p>${escapeHtml(p.description)}</p>
        </div>`
      )
      .join('');

    const stagesHtml = meta.sixStages
      .map((s) => {
        const links = s.linkedPages
          .map((pid) => {
            const node = meta.nodes.find((n) => n.id === pid);
            return node
              ? `<a href="#/${escapeHtml(node.id)}" class="mini-link">${escapeHtml(node.index)} ${escapeHtml(node.title)}</a>`
              : '';
          })
          .join('');
        return `
          <div class="stage-card">
            <div class="stage-num">STAGE 0${escapeHtml(s.order)}</div>
            <div class="stage-name">${escapeHtml(s.title)}</div>
            <div class="stage-en">${escapeHtml(s.en)}</div>
            <p class="stage-desc">${escapeHtml(s.summary)}</p>
            <div class="stage-links">${links}</div>
          </div>`;
      })
      .join('');

    return `
      <section class="hero-banner" aria-labelledby="home-hero-title">
        <div class="hero-kicker">${escapeHtml(meta.brandExtension)} · 非品牌排行榜</div>
        <h1 id="home-hero-title" class="hero-title">
          ${escapeHtml(meta.siteTitle)}
          <span class="hero-en">${escapeHtml(meta.siteSubtitle)}</span>
        </h1>
        <p class="hero-lead">${escapeHtml(meta.positioning)}</p>
        <div class="hero-actions">
          <a href="#/#knowledge-map" class="btn btn-primary">探索八節點知識地圖</a>
          <a href="#/tools#comparator" class="btn">工具比較器</a>
          <a href="#/deployment#decider" class="btn">部署決策器</a>
          <a href="#/workflow#builder" class="btn">流程組合器</a>
          <a href="#/competency" class="btn">能力自我檢核</a>
        </div>
      </section>

      <section class="section-block" aria-labelledby="principles-heading">
        <div class="section-header">
          <h2 id="principles-heading" class="section-title">貫穿全程的四項核心守則</h2>
          <span class="section-en">Cross-Cutting Guardrails</span>
        </div>
        <div class="principles-grid">${principlesHtml}</div>
      </section>

      <section id="knowledge-map" class="section-block" aria-labelledby="map-heading">
        <div class="section-header">
          <h2 id="map-heading" class="section-title">八節點知識地圖（互動導覽）</h2>
          <span class="section-en">Interactive 8-Node Knowledge Map</span>
        </div>
        <div class="map-shell">
          <p class="map-hint">
            點擊任一節點或使用鍵盤方向鍵（← → ↑ ↓）與 Enter / 空白鍵切換，即時檢視核心概念、關聯面向與深連結。虛線框代表與目前節點高度相關的知識主題。
          </p>
          <div class="map-grid" id="knowledge-map-grid" role="group" aria-label="八大知識節點">
            ${renderKnowledgeMapNodes(meta.nodes, selectedNode)}
          </div>
          <div id="map-detail-panel" class="map-detail-panel" aria-live="polite">
            ${renderKnowledgeMapDetail(meta.nodes, selectedNode)}
          </div>
        </div>
      </section>

      <section class="section-block" aria-labelledby="stages-heading">
        <div class="section-header">
          <h2 id="stages-heading" class="section-title">六階段往返實踐流程</h2>
          <span class="section-en">Six-Stage Iterative Lifecycle</span>
        </div>
        <div class="stages-panel">
          <p class="stages-subtitle">
            實務專案並非單向直線，六階段可依測試回饋反覆往返；查證、個資、著作權與品質判斷貫穿每一環節。
          </p>
          <div class="stages-track">${stagesHtml}</div>
        </div>
      </section>
    `;
  }

  function renderKnowledgeMapNodes(nodes, selectedNode) {
    return nodes
      .map((node, idx) => {
        const isSelected = node.id === selectedNode.id;
        const isRelated = !isSelected && selectedNode.relations.includes(node.id);
        return `
          <button
            type="button"
            class="map-node-btn ${isSelected ? 'is-selected' : ''} ${isRelated ? 'is-related' : ''}"
            data-map-node="${escapeHtml(node.id)}"
            data-node-index="${idx}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
          >
            <div class="map-node-top">
              <span class="map-node-index ${escapeHtml(node.colorToken)}">${escapeHtml(node.index)}</span>
              ${isRelated ? '<span class="map-node-rel-tag">關聯節點</span>' : isSelected ? '<span class="map-node-rel-tag">目前選取</span>' : ''}
            </div>
            <div class="map-node-title">${escapeHtml(node.title)}</div>
            <div class="map-node-en">${escapeHtml(node.en)}</div>
            <div class="map-node-desc">${escapeHtml(node.shortDesc)}</div>
          </button>`;
      })
      .join('');
  }

  function renderKnowledgeMapDetail(nodes, node) {
    const relationButtons = node.relations
      .map((rid) => {
        const target = nodes.find((n) => n.id === rid);
        if (!target) return '';
        return `<button type="button" class="relation-chip" data-map-jump="${escapeHtml(target.id)}">${escapeHtml(target.index)} ${escapeHtml(target.title)}</button>`;
      })
      .join('');

    const widgetBtn = node.hasWidget
      ? `<a href="#/${escapeHtml(node.id)}#${escapeHtml(node.hasWidget.id)}" class="btn">${escapeHtml(node.hasWidget.label)}</a>`
      : '';

    return `
      <div class="map-detail-head">
        <div>
          <span class="page-badge ${escapeHtml(node.colorToken)}">${escapeHtml(node.index)} · ${escapeHtml(node.en)}</span>
          <h3 class="map-detail-title">${escapeHtml(node.title)}</h3>
        </div>
        <button type="button" class="btn btn-subtle btn-sm" data-copy-node-link="${escapeHtml(node.id)}">複製本節點深連結</button>
      </div>
      <p style="margin:0.4rem 0 0;color:var(--text-secondary);">${escapeHtml(node.coreSummary)}</p>
      <div class="map-detail-relations">
        <span style="font-size:0.84rem;font-weight:600;color:var(--text-muted);">關聯主題（點擊切換檢視）：</span>
        ${relationButtons}
      </div>
      <div class="map-detail-actions">
        <a href="#/${escapeHtml(node.id)}" class="btn btn-primary">進入「${escapeHtml(node.title)}」完整專頁</a>
        ${widgetBtn}
      </div>
    `;
  }

  function bindHomeEvents() {
    const grid = document.getElementById('knowledge-map-grid');
    if (!grid) return;

    function selectNode(nodeId, moveFocus) {
      state.selectedMapNodeId = nodeId;
      const meta = state.data.meta;
      const selected = meta.nodes.find((n) => n.id === nodeId) || meta.nodes[0];
      grid.innerHTML = renderKnowledgeMapNodes(meta.nodes, selected);
      const panel = document.getElementById('map-detail-panel');
      if (panel) panel.innerHTML = renderKnowledgeMapDetail(meta.nodes, selected);
      if (moveFocus) {
        const focused = grid.querySelector(`[data-map-node="${nodeId}"]`);
        if (focused) focused.focus();
      }
    }

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-map-node]');
      if (!btn) return;
      selectNode(btn.dataset.mapNode, false);
    });

    grid.addEventListener('keydown', (e) => {
      const btn = e.target.closest('[data-map-node]');
      if (!btn) return;
      const nodes = state.data.meta.nodes;
      const idx = Number(btn.dataset.nodeIndex);
      let nextIdx = null;
      const cols = window.innerWidth <= 600 ? 1 : window.innerWidth <= 1120 ? 2 : 4;

      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % nodes.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + nodes.length) % nodes.length;
      else if (e.key === 'ArrowDown') nextIdx = (idx + cols) % nodes.length;
      else if (e.key === 'ArrowUp') nextIdx = (idx - cols + nodes.length) % nodes.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = nodes.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        selectNode(nodes[nextIdx].id, true);
      }
    });

    const detailPanel = document.getElementById('map-detail-panel');
    if (detailPanel) {
      detailPanel.addEventListener('click', (e) => {
        const jumpBtn = e.target.closest('[data-map-jump]');
        if (jumpBtn) {
          selectNode(jumpBtn.dataset.mapJump, true);
          return;
        }
        const copyBtn = e.target.closest('[data-copy-node-link]');
        if (copyBtn) {
          const base = `${window.location.origin}${window.location.pathname}`;
          copyText(`${base}#/${copyBtn.dataset.copyNodeLink}`, '已複製該知識節點的深連結！');
        }
      });
    }
  }

  /* ========================================================================
     Standard Content Page Renderer (8 Pages) + Embedded Interactive Widgets
     ======================================================================== */
  function renderContentPage(pageId) {
    const page = state.data.pages.pages[pageId];
    const verifiedDate = state.data.pages.verifiedDate;

    const conceptsHtml = page.coreConcepts
      .map(
        (c) => `
        <article class="card">
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.body)}</p>
        </article>`
      )
      .join('');

    const tableHeaders = page.comparison.headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('');
    const tableRows = page.comparison.rows
      .map(
        (row) =>
          `<tr>${row
            .map((cell, i) => (i === 0 ? `<td><strong>${escapeHtml(cell)}</strong></td>` : `<td>${escapeHtml(cell)}</td>`))
            .join('')}</tr>`
      )
      .join('');

    const processHtml = page.process.steps
      .map(
        (s) => `
        <li class="process-item">
          <div class="process-step-title">${escapeHtml(s.step)}</div>
          <div class="process-step-detail">${escapeHtml(s.detail)}</div>
        </li>`
      )
      .join('');

    const examplesHtml = page.examples
      .map(
        (ex) => `
        <article class="card">
          <h3>${escapeHtml(ex.title)}</h3>
          <p>${escapeHtml(ex.detail)}</p>
        </article>`
      )
      .join('');

    const faqHtml = page.faq
      .map(
        (item, idx) => `
        <div class="accordion-item" id="${escapeHtml(item.id)}">
          <button
            type="button"
            class="accordion-trigger"
            aria-expanded="${idx === 0 ? 'true' : 'false'}"
            aria-controls="panel-${escapeHtml(item.id)}"
          >
            <span>${escapeHtml(item.q)}</span>
            <svg class="accordion-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <div id="panel-${escapeHtml(item.id)}" class="accordion-panel" ${idx === 0 ? '' : 'hidden'}>
            <p>${escapeHtml(item.a)}</p>
          </div>
        </div>`
      )
      .join('');

    const sourcesHtml = page.sources
      .map(
        (src) =>
          `<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.title)}</a> <span style="color:var(--text-muted);font-size:0.84rem;">(${escapeHtml(src.url)})</span></li>`
      )
      .join('');

    let widgetSection = '';
    let widgetTocChip = '';
    if (pageId === 'tools') {
      widgetTocChip = `<a href="#/tools#comparator" class="toc-chip">互動：工具比較器</a>`;
      widgetSection = `<section id="comparator" class="section-block" aria-labelledby="comparator-heading">${renderToolComparator()}</section>`;
    } else if (pageId === 'workflow') {
      widgetTocChip = `<a href="#/workflow#builder" class="toc-chip">互動：流程組合器</a>`;
      widgetSection = `<section id="builder" class="section-block" aria-labelledby="builder-heading">${renderWorkflowBuilder()}</section>`;
    } else if (pageId === 'deployment') {
      widgetTocChip = `<a href="#/deployment#decider" class="toc-chip">互動：部署決策器</a>`;
      widgetSection = `<section id="decider" class="section-block" aria-labelledby="decider-heading">${renderDeploymentDecider()}</section>`;
    } else if (pageId === 'tutorial') {
      widgetTocChip = `<a href="#/tutorial#privacy-demo" class="toc-chip">互動：隱私處理四法示範</a>`;
      widgetSection = `<section id="privacy-demo" class="section-block" aria-labelledby="privacy-demo-heading">${renderPrivacyDemo()}</section>`;
    } else if (pageId === 'cases') {
      widgetTocChip = `<a href="#/cases#case-filter" class="toc-chip">互動：依任務類型篩選案例</a>`;
      widgetSection = `<section id="case-filter" class="section-block" aria-labelledby="case-filter-heading">${renderCasesLibrary()}</section>`;
    }

    const nodeIndex = state.data.meta.nodes.findIndex((n) => n.id === pageId);
    const prevNode = nodeIndex > 0 ? state.data.meta.nodes[nodeIndex - 1] : null;
    const nextNode = nodeIndex >= 0 && nodeIndex < state.data.meta.nodes.length - 1 ? state.data.meta.nodes[nodeIndex + 1] : null;

    return `
      <header class="page-header band-${escapeHtml(page.colorToken)}">
        <div class="page-header-meta">
          <span class="page-badge ${escapeHtml(page.colorToken)}">${escapeHtml(page.index)} · ${escapeHtml(page.en)}</span>
          <span class="verified-tag">官方來源查證日期：${escapeHtml(verifiedDate)}</span>
        </div>
        <h1 class="hero-title">${escapeHtml(page.title)}</h1>
        <p class="hero-lead">${escapeHtml(page.lead)}</p>
        <div class="page-toc" aria-label="頁內快速跳轉">
          <a href="#/${escapeHtml(pageId)}#sec-concepts" class="toc-chip">核心概念</a>
          ${widgetTocChip}
          <a href="#/${escapeHtml(pageId)}#sec-comparison" class="toc-chip">比較對照</a>
          <a href="#/${escapeHtml(pageId)}#sec-process" class="toc-chip">實作流程</a>
          <a href="#/${escapeHtml(pageId)}#sec-examples" class="toc-chip">實務範例</a>
          <a href="#/${escapeHtml(pageId)}#sec-faq" class="toc-chip">常見問題</a>
          <a href="#/${escapeHtml(pageId)}#sec-sources" class="toc-chip">來源與查證</a>
        </div>
      </header>

      <section id="sec-concepts" class="section-block" aria-labelledby="concepts-title">
        <div class="section-header">
          <h2 id="concepts-title" class="section-title">核心概念</h2>
          <span class="section-en">Core Concepts</span>
        </div>
        <div class="cards-grid">${conceptsHtml}</div>
      </section>

      ${widgetSection}

      <section id="sec-comparison" class="section-block" aria-labelledby="comparison-title">
        <div class="section-header">
          <h2 id="comparison-title" class="section-title">${escapeHtml(page.comparison.title)}</h2>
          <span class="section-en">Structured Comparison</span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr>${tableHeaders}</tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </section>

      <section id="sec-process" class="section-block" aria-labelledby="process-title">
        <div class="section-header">
          <h2 id="process-title" class="section-title">${escapeHtml(page.process.title)}</h2>
          <span class="section-en">Workflow & Checkpoints</span>
        </div>
        <ol class="process-list">${processHtml}</ol>
      </section>

      <section id="sec-examples" class="section-block" aria-labelledby="examples-title">
        <div class="section-header">
          <h2 id="examples-title" class="section-title">實務範例</h2>
          <span class="section-en">Applied Examples</span>
        </div>
        <div class="cards-grid">${examplesHtml}</div>
      </section>

      <section id="sec-faq" class="section-block" aria-labelledby="faq-title">
        <div class="section-header">
          <h2 id="faq-title" class="section-title">常見問題</h2>
          <span class="section-en">FAQ</span>
        </div>
        <div class="accordion-list">${faqHtml}</div>
      </section>

      <section id="sec-sources" class="section-block" aria-labelledby="sources-title">
        <div class="section-header">
          <h2 id="sources-title" class="section-title">官方來源與查證狀態</h2>
          <span class="section-en">Sources & Verification</span>
        </div>
        <div class="sources-box">
          <div><strong>查證日期：</strong>${escapeHtml(verifiedDate)}</div>
          <ul class="sources-list">${sourcesHtml}</ul>
          <div class="unverified-banner">
            <strong>未確認／待查證事項：</strong>${escapeHtml(page.unverifiedNotes)}
          </div>
        </div>
      </section>

      <nav class="hero-actions" aria-label="頁面切換" style="justify-content:space-between;border-top:1px solid var(--border-light);padding-top:1.25rem;">
        <div>
          ${prevNode ? `<a href="#/${escapeHtml(prevNode.id)}" class="btn">← ${escapeHtml(prevNode.index)} ${escapeHtml(prevNode.title)}</a>` : `<a href="#/" class="btn">← 返回知識地圖首頁</a>`}
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <a href="#/" class="btn btn-subtle">回首頁地圖</a>
          ${nextNode ? `<a href="#/${escapeHtml(nextNode.id)}" class="btn btn-primary">${escapeHtml(nextNode.index)} ${escapeHtml(nextNode.title)} →</a>` : `<a href="#/competency" class="btn btn-primary">前往能力自我檢核 →</a>`}
        </div>
      </nav>
    `;
  }

  function bindAccordions() {
    document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const panelId = trigger.getAttribute('aria-controls');
        const panel = document.getElementById(panelId);
        trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ========================================================================
     Interactive Feature 2: Tool Comparator (#/tools#comparator)
     ======================================================================== */
  function renderToolComparator() {
    const toolsData = state.data.tools;
    const filtered =
      state.toolCategory === 'all'
        ? toolsData.tools
        : toolsData.tools.filter((t) => t.category === state.toolCategory);

    const selectedTools = state.comparedToolIds
      .map((id) => toolsData.tools.find((t) => t.id === id))
      .filter(Boolean);

    const categoryChips = toolsData.categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-chip ${state.toolCategory === cat.id ? 'is-active' : ''}"
          data-tool-cat="${escapeHtml(cat.id)}"
          aria-pressed="${state.toolCategory === cat.id ? 'true' : 'false'}"
        >${escapeHtml(cat.label)}</button>`
      )
      .join('');

    const pickerHtml = filtered
      .map((tool) => {
        const isSelected = state.comparedToolIds.includes(tool.id);
        return `
          <button
            type="button"
            class="tool-pick-btn ${isSelected ? 'is-selected' : ''}"
            data-pick-tool="${escapeHtml(tool.id)}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
          >
            <span class="tool-pick-name">${isSelected ? '✓ ' : ''}${escapeHtml(tool.name)}</span>
            <span class="tool-pick-cat">${escapeHtml(tool.categoryLabel)}</span>
          </button>`;
      })
      .join('');

    const selectedPills =
      selectedTools.length > 0
        ? selectedTools
            .map(
              (t) => `
            <span class="selected-pill">
              ${escapeHtml(t.name)}
              <button type="button" class="pill-remove" data-remove-tool="${escapeHtml(t.id)}" aria-label="移除 ${escapeHtml(t.name)}">×</button>
            </span>`
            )
            .join('')
        : `<span style="font-size:0.88rem;color:var(--text-muted);">尚未選取工具（請選擇 2–3 款進行比較）</span>`;

    let comparisonBody = '';
    if (selectedTools.length < 2) {
      comparisonBody = `
        <div class="alert-box alert-info" role="status">
          目前已選取 <strong>${selectedTools.length}</strong> 款工具。請至少再選取 <strong>${2 - selectedTools.length}</strong> 款（上限 3 款），即可展開並列比較表。
        </div>`;
    } else {
      const rows = [
        { label: '分類與簡介', fn: (t) => `${t.categoryLabel}｜${t.summary}` },
        { label: '核心適用任務', fn: (t) => t.tasks },
        { label: '輸入與輸出格式', fn: (t) => `輸入：${t.inputs}\n輸出：${t.outputs}` },
        { label: '執行環境與平台', fn: (t) => t.environment },
        { label: '權限與資料政策', fn: (t) => t.permissions },
        { label: '方案與使用額度', fn: (t) => t.planAndLimits },
        { label: '主要限制與提醒', fn: (t) => t.limitations },
        { label: '未確認／待查證', fn: (t) => t.unverifiedNotes },
        {
          label: '官方來源與查證日期',
          html: (t) =>
            `<div>查證日期：${escapeHtml(t.verifiedDate)}</div>` +
            t.sources
              .map(
                (s) =>
                  `<div><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)}</a></div>`
              )
              .join('')
        }
      ];

      comparisonBody = `
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col" style="width:155px;">比較維度</th>
                ${selectedTools.map((t) => `<th scope="col">${escapeHtml(t.name)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td><strong>${escapeHtml(r.label)}</strong></td>
                  ${selectedTools
                    .map((t) =>
                      r.html
                        ? `<td>${r.html(t)}</td>`
                        : `<td>${escapeHtml(r.fn(t)).replace(/\n/g, '<br>')}</td>`
                    )
                    .join('')}
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    }

    return `
      <div class="widget-panel" id="tool-comparator-root">
        <div class="widget-header">
          <div>
            <h2 id="comparator-heading" class="widget-title">互動工具：AI 工具比較器（選 2–3 款）</h2>
            <p class="widget-desc">${escapeHtml(toolsData.disclaimer)}</p>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-subtle btn-sm" id="comparator-default-btn">套用通用三款範例</button>
            <button type="button" class="btn btn-danger-outline btn-sm" id="comparator-clear-btn">清除選取</button>
          </div>
        </div>

        <div class="filter-bar" role="group" aria-label="工具類別篩選">${categoryChips}</div>

        <div class="selected-bar">
          <div class="selected-pills" aria-live="polite">
            <strong style="font-size:0.86rem;">已選（${selectedTools.length}/3）：</strong>
            ${selectedPills}
          </div>
        </div>

        ${
          state.comparatorNotice
            ? `<div class="alert-box alert-warning" role="alert" id="comparator-notice">${escapeHtml(state.comparatorNotice)}</div>`
            : ''
        }

        <div class="tool-picker-grid" role="group" aria-label="可選取比較之工具清單">
          ${pickerHtml}
        </div>

        ${comparisonBody}
      </div>
    `;
  }

  function bindToolComparatorEvents() {
    const container = document.getElementById('comparator');
    if (!container) return;

    function rerender() {
      container.innerHTML = renderToolComparator();
      bindToolComparatorEvents();
    }

    container.querySelectorAll('[data-tool-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.toolCategory = btn.dataset.toolCat;
        state.comparatorNotice = '';
        rerender();
      });
    });

    container.querySelectorAll('[data-pick-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pickTool;
        if (state.comparedToolIds.includes(id)) {
          state.comparedToolIds = state.comparedToolIds.filter((x) => x !== id);
          state.comparatorNotice = '';
        } else if (state.comparedToolIds.length >= 3) {
          state.comparatorNotice = '已達上限（最多同時比較 3 款工具）。請先點擊取消其中一款工具，再新增其他工具。';
        } else {
          state.comparedToolIds = [...state.comparedToolIds, id];
          state.comparatorNotice = '';
        }
        rerender();
      });
    });

    container.querySelectorAll('[data-remove-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.comparedToolIds = state.comparedToolIds.filter((x) => x !== btn.dataset.removeTool);
        state.comparatorNotice = '';
        rerender();
      });
    });

    const clearBtn = document.getElementById('comparator-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.comparedToolIds = [];
        state.comparatorNotice = '';
        rerender();
        showToast('已清除工具比較選取');
      });
    }

    const defaultBtn = document.getElementById('comparator-default-btn');
    if (defaultBtn) {
      defaultBtn.addEventListener('click', () => {
        state.toolCategory = 'all';
        state.comparedToolIds = ['chatgpt', 'gemini', 'claude'];
        state.comparatorNotice = '';
        rerender();
      });
    }
  }

  /* ========================================================================
     Interactive Feature 3: Deployment Decider (#/deployment#decider)
     ======================================================================== */
  function evaluateDeployment(ans) {
    const conflicts = [];
    const hasHeavyAppNeeds = ans.needsPersistentData || ans.needsLogin || ans.needsRealtimeSync || ans.needsBackend;

    if (ans.isPrototypeOnly && hasHeavyAppNeeds) {
      conflicts.push(
        '需求衝突提示：您同時勾選了「僅需快速原型」與「持久資料／登入／即時同步／後端邏輯」。AI 內建分享（Artifacts / Canvas）不適合正式保存資料或登入驗證；建議拆分為兩階段——第一階段以虛構資料做快速原型驗證介面，第二階段再正式採用 GAS 或 Firebase 部署。'
      );
    }
    if (ans.isPortalOnly && (ans.needsPersistentData || ans.needsRealtimeSync || ans.needsBackend)) {
      conflicts.push(
        '需求衝突提示：您同時勾選了「網站總入口」與「後端／持久資料／即時同步」。Google Sites 本身不提供後端或即時資料庫，建議由 Google Sites 擔任課程總入口，再將表單紀錄或同步應用分別託管於 GAS 或 Firebase 並透過連結整合。'
      );
    }
    if (ans.isPrototypeOnly && ans.isPortalOnly) {
      conflicts.push(
        '需求重疊提醒：「快速原型演示」偏向短期單次驗證，「網站總入口」偏向長期彙整導航；若需長期維護課程首頁，請改以入口架構規劃。'
      );
    }

    let primary;
    let reasons = [];
    let limits = [];
    let alternatives = [];

    if (ans.needsRealtimeSync || (ans.needsLogin && ans.needsPersistentData)) {
      primary = 'Firebase Hosting + Auth / Firestore';
      reasons = [
        '原生整合身分驗證（Firebase Auth）與雲端即時資料庫（Firestore），適合需要區分師生權限與多人同時在線同步的教學應用。',
        '前端靜態資源與資料同步在同一平台管理，可隨課堂規模調整。'
      ];
      limits = [
        '維運門檻較高：必須撰寫嚴謹的 Firestore Security Rules，否則極易造成全班資料外洩。',
        'Spark 免費方案有 10 GB Hosting 儲存上限與資料庫讀寫配額；若啟用 Cloud Functions 或超額需升級 Blaze 按量付費並設定預算警示。'
      ];
      alternatives = [
        '若人數少且不需毫秒級即時同步：可評估「Google Apps Script (GAS) + Sheets」降低開發負擔。',
        '若團隊熟悉自訂 API 開發：可採用「Netlify / Vercel + 外部資料庫與驗證服務」。'
      ];
    } else if (ans.needsPersistentData) {
      primary = 'Google Apps Script (GAS) + Google Sheets';
      reasons = [
        '不需自架伺服器即可讀寫雲端資料，教師可直接於 Google Sheets 檢視、整理與匯出共評或表單紀錄。',
        '與學校既有 Google Workspace 帳號相容性高，可限制僅校內網域存取。'
      ];
      limits = [
        '單次執行上限 6 分鐘，個人帳號每日觸發器總執行時間 90 分鐘（Workspace 6 小時）；多人高併發同時送出須加 LockService 避免覆寫。',
        '部署身分（「以部署者執行」或「以存取者執行」）務必用虛構名單測試，避免誤開名單讀取權限。'
      ];
      alternatives = [
        '若未來升級為多人即時同步或高併發搶答：改採「Firebase Hosting + Auth / Firestore」。',
        '若僅需輕量表單收集且不需回讀試算表：可評估「Netlify Forms」或標準 Google 表單。'
      ];
    } else if (ans.needsBackend || ans.needsLogin) {
      primary = 'Netlify / Vercel（含 Serverless / Edge Functions）';
      reasons = [
        '支援將私密 API Key 安全存放在伺服器端環境變數，透過無伺服器函式代理請求，避免金鑰外洩於公開前端程式碼。',
        '支援 Git 自動預覽部署（Deploy Previews），方便教師於公開前先核對修改畫面。'
      ];
      limits = [
        'Netlify 免費方案採每月 300 點（用罄暫停站台）；Vercel Hobby 免費方案明確限制僅供非商業個人使用。',
        '不含內建核心資料庫，若未來新增資料保存需另接外部資料庫服務。'
      ];
      alternatives = [
        '若為校內 Google 帳號登入與簡易後端邏輯：可改評估「GAS Web App」。',
        '若後續也需資料庫與完整登入系統：可直接規劃「Firebase」。'
      ];
    } else if (ans.isPortalOnly) {
      primary = 'Google Sites（或 GitHub Pages 自建入口首頁）';
      reasons = [
        '零程式碼即可拖放維護課程總入口，直接嵌入簡報、表單、影片與外部互動教材連結。',
        '可快速設定為公開，或限定僅學校 Google Workspace 網域內師生檢視。'
      ];
      limits = [
        '儲存計入 Google Drive 配額；單站最多 10,000 頁、單頁 15,000 字元、最多 5 層子頁、附件上限 20 MB。',
        '高度客製化排版與互動程式碼受限於 iframe 沙盒環境。'
      ];
      alternatives = [
        '若希望完全掌控視覺風格、版本紀錄與獨立深連結：改採「GitHub Pages 自建首頁」。'
      ];
    } else if (ans.isPrototypeOnly) {
      primary = 'AI 內建分享（Claude Artifacts / Gemini Canvas）';
      reasons = [
        '在對話視窗內即可即時生成、微調並以連結快速演示概念，省去開立專案與部署流程。',
        '適合先驗證教學互動點子是否符合課堂需求，再決定是否投入正式建置。'
      ];
      limits = [
        '不適合作為長期維護主站；連結權限、外部非登入訪客可見性與程式碼匯出可攜性須依平台最新規定查證。',
        '切勿在原型中貼入真實學生個資或私密資料。'
      ];
      alternatives = [
        '若原型確定要長期供學生使用：應匯出為獨立 HTML/CSS/JS 專案並部署至「GitHub Pages」。'
      ];
    } else {
      primary = 'GitHub Pages（純靜態互動優先）';
      reasons = [
        '完全免費且無須維護後端與資料庫，最適合純前端互動教材、知識導航網站與瀏覽器本機暫存工具。',
        '結合 Git 版本控管、相對路徑與 Hash 路由，具備完整版本紀錄、可回復性與最高可攜性。'
      ];
      limits = [
        '僅支援靜態檔案，無法執行伺服器端邏輯；單站上限 1 GB、建議 repo ≤ 1 GB、月流量軟上限 100 GB、不可用於商業電商或 SaaS。',
        '免費公開 repo 之所有檔案皆對外公開，嚴禁放入任何私密資料、學生名單或 API Key。'
      ];
      alternatives = [
        '若需要每次修改產生獨立預覽網址：可選「Netlify / Vercel」靜態託管。',
        '若希望零程式碼快速彙整連結：可搭配「Google Sites」作為外層入口。'
      ];
    }

    return { primary, reasons, limits, alternatives, conflicts };
  }

  function renderDeploymentDecider() {
    const dep = state.data.deployment;
    const ans = state.deployAnswers;
    const result = evaluateDeployment(ans);

    const presetsHtml = dep.presets
      .map(
        (p) =>
          `<button type="button" class="filter-chip" data-deploy-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`
      )
      .join('');

    const questionsHtml = dep.questions
      .map(
        (q) => `
        <label class="question-item">
          <input type="checkbox" data-deploy-q="${escapeHtml(q.id)}" ${ans[q.id] ? 'checked' : ''}>
          <span>
            <span class="question-label">${escapeHtml(q.label)}</span>
            <span class="question-hint">${escapeHtml(q.hint)}</span>
          </span>
        </label>`
      )
      .join('');

    const conflictsHtml = result.conflicts
      .map((c) => `<div class="alert-box alert-warning" role="alert">${escapeHtml(c)}</div>`)
      .join('');

    return `
      <div class="widget-panel" id="deployment-decider-root">
        <div class="widget-header">
          <div>
            <h2 id="decider-heading" class="widget-title">互動工具：部署平台決策器</h2>
            <p class="widget-desc">勾選您的實際專案需求（或點選五種常見情境快速帶入），即時產生候選平台、理由、限制、替代方案與衝突提醒。</p>
          </div>
          <button type="button" class="btn btn-danger-outline btn-sm" id="deploy-reset-btn">重設所有選項</button>
        </div>

        <div style="margin-bottom:0.45rem;font-size:0.84rem;font-weight:600;color:var(--text-muted);">快速情境測試：</div>
        <div class="presets-row" role="group" aria-label="常見部署情境預設">${presetsHtml}</div>

        <fieldset style="border:none;padding:0;margin:0;">
          <legend style="font-size:0.9rem;font-weight:700;margin-bottom:0.65rem;">請勾選專案必備需求（全不勾選代表純靜態互動網站）：</legend>
          <div class="question-list">${questionsHtml}</div>
        </fieldset>

        ${conflictsHtml}

        <div class="decision-result" aria-live="polite" id="deploy-result-box">
          <div style="font-size:0.8rem;font-weight:700;color:var(--cat-deployment-fg);letter-spacing:0.04em;">建議優先評估平台</div>
          <h3 id="deploy-primary-output">${escapeHtml(result.primary)}</h3>
          <div class="decision-meta-grid">
            <div class="decision-subcard">
              <h4>推薦理由</h4>
              <ul>${result.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
            </div>
            <div class="decision-subcard">
              <h4>方案與安全限制</h4>
              <ul>${result.limits.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
            </div>
            <div class="decision-subcard">
              <h4>替代方案</h4>
              <ul>${result.alternatives.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindDeploymentDeciderEvents() {
    const container = document.getElementById('decider');
    if (!container) return;

    function rerender() {
      container.innerHTML = renderDeploymentDecider();
      bindDeploymentDeciderEvents();
    }

    container.querySelectorAll('[data-deploy-q]').forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        state.deployAnswers[checkbox.dataset.deployQ] = checkbox.checked;
        rerender();
      });
    });

    container.querySelectorAll('[data-deploy-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = state.data.deployment.presets.find((p) => p.id === btn.dataset.deployPreset);
        if (!preset) return;
        state.deployAnswers = { ...preset.answers };
        rerender();
        showToast(`已套用「${preset.label}」`);
      });
    });

    const resetBtn = document.getElementById('deploy-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.deployAnswers = {
          needsPersistentData: false,
          needsLogin: false,
          needsRealtimeSync: false,
          needsBackend: false,
          isPrototypeOnly: false,
          isPortalOnly: false
        };
        rerender();
        showToast('已重設部署決策器選項');
      });
    }
  }

  /* ========================================================================
     Interactive Feature 4: Workflow Builder (#/workflow#builder)
     ======================================================================== */
  function buildWorkflowExportObject() {
    return {
      schema: 'ai-user-framework-workflow/v1',
      title: state.workflowTitle.trim() || '未命名跨工具協作流程',
      exported_at: new Date().toISOString(),
      step_count: state.workflowSteps.length,
      steps: state.workflowSteps.map((s, idx) => ({
        order: idx + 1,
        stage: s.type,
        stage_label: (state.data.workflows.stepTypes.find((t) => t.id === s.type) || {}).label || s.type,
        tool: s.tool,
        input: s.input,
        output: s.output,
        human_checkpoint: s.checkpoint
      }))
    };
  }

  function persistWorkflow() {
    saveStorage(STORAGE_KEYS.workflow, {
      title: state.workflowTitle,
      steps: state.workflowSteps
    });
  }

  function renderWorkflowBuilder() {
    const wf = state.data.workflows;
    const templateBtns = wf.templates
      .map(
        (tpl) =>
          `<button type="button" class="filter-chip" data-wf-template="${escapeHtml(tpl.id)}">${escapeHtml(tpl.title)}</button>`
      )
      .join('');

    const toolDatalist = wf.suggestedTools
      .map((tool) => `<option value="${escapeHtml(tool)}"></option>`)
      .join('');

    const stepsHtml =
      state.workflowSteps.length === 0
        ? `<div class="alert-box alert-info" role="status">目前流程為空。請點擊「＋ 新增步驟」或套用上方任一內建範例開始組合。</div>`
        : state.workflowSteps
            .map((step, idx) => {
              const typeOpts = wf.stepTypes
                .map(
                  (t) =>
                    `<option value="${escapeHtml(t.id)}" ${step.type === t.id ? 'selected' : ''}>${escapeHtml(t.label)}（${escapeHtml(t.desc)}）</option>`
                )
                .join('');
              return `
                <article class="builder-step-card" data-step-idx="${idx}" draggable="true">
                  <div class="builder-step-head">
                    <span class="builder-step-order">STEP ${idx + 1}</span>
                    <div class="builder-step-controls">
                      <button type="button" class="btn btn-subtle btn-sm" data-wf-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="將步驟 ${idx + 1} 往上移動">↑ 上移</button>
                      <button type="button" class="btn btn-subtle btn-sm" data-wf-down="${idx}" ${idx === state.workflowSteps.length - 1 ? 'disabled' : ''} aria-label="將步驟 ${idx + 1} 往下移動">↓ 下移</button>
                      <button type="button" class="btn btn-danger-outline btn-sm" data-wf-remove="${idx}" aria-label="移除步驟 ${idx + 1}">移除</button>
                    </div>
                  </div>
                  <div class="builder-fields">
                    <div class="field-group">
                      <label for="wf-type-${idx}">流程階段</label>
                      <select id="wf-type-${idx}" class="field-select" data-wf-field="type" data-idx="${idx}">
                        ${typeOpts}
                      </select>
                    </div>
                    <div class="field-group">
                      <label for="wf-tool-${idx}">使用工具（可選取或自行輸入）</label>
                      <input id="wf-tool-${idx}" class="field-input" list="wf-tools-datalist" value="${escapeHtml(step.tool)}" data-wf-field="tool" data-idx="${idx}" placeholder="例如：ChatGPT / Antigravity / GitHub Pages">
                    </div>
                    <div class="field-group">
                      <label for="wf-input-${idx}">輸入（Input）</label>
                      <input id="wf-input-${idx}" class="field-input" value="${escapeHtml(step.input)}" data-wf-field="input" data-idx="${idx}" placeholder="此步驟需要準備什麼素材或檔案？">
                    </div>
                    <div class="field-group">
                      <label for="wf-output-${idx}">輸出（Output）</label>
                      <input id="wf-output-${idx}" class="field-input" value="${escapeHtml(step.output)}" data-wf-field="output" data-idx="${idx}" placeholder="此步驟預期交付什麼格式？">
                    </div>
                    <div class="field-group full-width">
                      <label for="wf-check-${idx}">人工驗收點（Human Checkpoint）</label>
                      <input id="wf-check-${idx}" class="field-input" value="${escapeHtml(step.checkpoint)}" data-wf-field="checkpoint" data-idx="${idx}" placeholder="進入下一步前，人需要核對什麼重點？">
                    </div>
                  </div>
                </article>`;
            })
            .join('');

    const exportJson = JSON.stringify(buildWorkflowExportObject(), null, 2);

    return `
      <div class="widget-panel" id="workflow-builder-root">
        <div class="widget-header">
          <div>
            <h2 id="builder-heading" class="widget-title">互動工具：跨工具流程組合器</h2>
            <p class="widget-desc">可透過按鈕新增、移除、上下移動步驟（亦支援滑鼠拖曳，但非唯一方式），標註工具、輸入輸出與人工驗收點，並即時匯出可解析 JSON。</p>
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="wf-add-btn">＋ 新增步驟</button>
            <button type="button" class="btn btn-danger-outline btn-sm" id="wf-clear-btn">清空步驟</button>
          </div>
        </div>

        <div style="margin-bottom:0.45rem;font-size:0.84rem;font-weight:600;color:var(--text-muted);">載入內建實作範例：</div>
        <div class="presets-row">${templateBtns}</div>

        <div class="field-group" style="margin-bottom:1rem;">
          <label for="wf-title-input">流程名稱</label>
          <input id="wf-title-input" class="field-input" value="${escapeHtml(state.workflowTitle)}" placeholder="輸入您的跨工具流程名稱">
        </div>

        <datalist id="wf-tools-datalist">${toolDatalist}</datalist>

        <div class="builder-steps" id="wf-steps-container">${stepsHtml}</div>

        <div class="builder-toolbar">
          <button type="button" class="btn btn-primary btn-sm" id="wf-copy-json-btn">複製 JSON</button>
          <button type="button" class="btn btn-sm" id="wf-download-json-btn">匯出下載 .json</button>
          <button type="button" class="btn btn-subtle btn-sm" id="wf-reset-default-btn">還原範例 1</button>
        </div>

        <details open>
          <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">即時 JSON 預覽（標準可解析格式）</summary>
          <pre class="json-preview" id="wf-json-preview">${escapeHtml(exportJson)}</pre>
        </details>
      </div>
    `;
  }

  function bindWorkflowBuilderEvents() {
    const container = document.getElementById('builder');
    if (!container) return;

    function updatePreviewOnly() {
      const pre = document.getElementById('wf-json-preview');
      if (pre) pre.textContent = JSON.stringify(buildWorkflowExportObject(), null, 2);
      persistWorkflow();
    }

    function rerender() {
      persistWorkflow();
      container.innerHTML = renderWorkflowBuilder();
      bindWorkflowBuilderEvents();
    }

    const titleInput = document.getElementById('wf-title-input');
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        state.workflowTitle = titleInput.value;
        updatePreviewOnly();
      });
    }

    container.querySelectorAll('[data-wf-template]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = state.data.workflows.templates.find((t) => t.id === btn.dataset.wfTemplate);
        if (!tpl) return;
        state.workflowTitle = tpl.title;
        state.workflowSteps = tpl.steps.map((s) => ({ ...s }));
        rerender();
        showToast(`已載入「${tpl.title}」`);
      });
    });

    const addBtn = document.getElementById('wf-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        state.workflowSteps.push({
          type: 'generate',
          tool: 'ChatGPT',
          input: '',
          output: '',
          checkpoint: '人工檢查事實、格式與隱私邊界'
        });
        rerender();
      });
    }

    const clearBtn = document.getElementById('wf-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.workflowSteps = [];
        removeStorage(STORAGE_KEYS.workflow);
        rerender();
        showToast('已清空所有流程步驟');
      });
    }

    const resetBtn = document.getElementById('wf-reset-default-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const tpl = state.data.workflows.templates[0];
        state.workflowTitle = tpl.title;
        state.workflowSteps = tpl.steps.map((s) => ({ ...s }));
        rerender();
        showToast('已還原範例 1 流程');
      });
    }

    container.querySelectorAll('[data-wf-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.wfUp);
        if (i > 0) {
          [state.workflowSteps[i - 1], state.workflowSteps[i]] = [state.workflowSteps[i], state.workflowSteps[i - 1]];
          rerender();
        }
      });
    });

    container.querySelectorAll('[data-wf-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.wfDown);
        if (i < state.workflowSteps.length - 1) {
          [state.workflowSteps[i + 1], state.workflowSteps[i]] = [state.workflowSteps[i], state.workflowSteps[i + 1]];
          rerender();
        }
      });
    });

    container.querySelectorAll('[data-wf-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.wfRemove);
        state.workflowSteps.splice(i, 1);
        rerender();
      });
    });

    container.querySelectorAll('[data-wf-field]').forEach((input) => {
      const handler = () => {
        const i = Number(input.dataset.idx);
        const field = input.dataset.wfField;
        if (state.workflowSteps[i]) {
          state.workflowSteps[i][field] = input.value;
          updatePreviewOnly();
        }
      };
      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    });

    // Optional drag-and-drop reordering in addition to keyboard buttons
    let dragFrom = null;
    container.querySelectorAll('.builder-step-card').forEach((card) => {
      card.addEventListener('dragstart', () => {
        dragFrom = Number(card.dataset.stepIdx);
      });
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        const dropTo = Number(card.dataset.stepIdx);
        if (dragFrom !== null && dragFrom !== dropTo) {
          const [moved] = state.workflowSteps.splice(dragFrom, 1);
          state.workflowSteps.splice(dropTo, 0, moved);
          dragFrom = null;
          rerender();
        }
      });
    });

    const copyBtn = document.getElementById('wf-copy-json-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const jsonStr = JSON.stringify(buildWorkflowExportObject(), null, 2);
        copyText(jsonStr, '已複製流程 JSON 至剪貼簿！');
      });
    }

    const downloadBtn = document.getElementById('wf-download-json-btn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const jsonStr = JSON.stringify(buildWorkflowExportObject(), null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ai-user-workflow.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('已匯出 ai-user-workflow.json');
      });
    }
  }

  /* ========================================================================
     Additional Feature: Privacy Demo (#/tutorial#privacy-demo)
     ======================================================================== */
  function renderPrivacyDemo() {
    const priv = state.data.privacy;
    const mode = priv.modes.find((m) => m.id === state.privacyModeId) || priv.modes[0];

    const tabsHtml = priv.modes
      .map(
        (m) => `
        <button
          type="button"
          class="mode-tab ${m.id === mode.id ? 'is-active' : ''}"
          data-privacy-mode="${escapeHtml(m.id)}"
          aria-pressed="${m.id === mode.id ? 'true' : 'false'}"
        >${escapeHtml(m.label)}</button>`
      )
      .join('');

    const rowsHtml = mode.rows
      .map(
        (r) => `
        <tr>
          <td class="${mode.id === 'masked' ? 'mask-cell' : ''}">${escapeHtml(r.seat)}</td>
          <td class="${mode.id === 'masked' ? 'mask-cell' : ''}">${escapeHtml(r.name)}</td>
          <td class="${mode.id === 'masked' ? 'mask-cell' : ''}">${escapeHtml(r.email)}</td>
          <td>${escapeHtml(r.score)}</td>
          <td class="${mode.id === 'masked' ? 'mask-cell' : ''}">${escapeHtml(r.note)}</td>
        </tr>`
      )
      .join('');

    return `
      <div class="widget-panel" id="privacy-demo-root">
        <div class="widget-header">
          <div>
            <h2 id="privacy-demo-heading" class="widget-title">互動示範：教學影片四種隱私處理模式對比</h2>
            <p class="widget-desc">${escapeHtml(priv.disclaimer)}</p>
          </div>
        </div>

        <div class="mode-tabs" role="group" aria-label="切換隱私處理示範模式">${tabsHtml}</div>

        <div class="mock-screen" aria-live="polite">
          <div class="mock-screen-bar">
            <span>${escapeHtml(mode.tableTitle)}</span>
            <span class="status-badge badge-${escapeHtml(mode.badgeTone)}">${escapeHtml(mode.badge)}</span>
          </div>
          <div class="table-scroll" style="border:none;border-radius:0;box-shadow:none;">
            <table class="data-table">
              <thead>
                <tr>
                  <th scope="col">座號／編號</th>
                  <th scope="col">姓名顯示</th>
                  <th scope="col">聯絡信箱</th>
                  <th scope="col">成績示範</th>
                  <th scope="col">備註欄位</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>

        <div class="decision-meta-grid">
          <div class="decision-subcard">
            <h4>做法說明</h4>
            <p style="margin:0;color:var(--text-secondary);">${escapeHtml(mode.summary)}</p>
            <p style="margin:0.55rem 0 0;color:var(--text-secondary);">${escapeHtml(mode.methodExplanation)}</p>
          </div>
          <div class="decision-subcard">
            <h4>限制與風險提醒</h4>
            <ul>${mode.limitations.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="alert-box alert-safe" style="margin-top:1rem;margin-bottom:0;">
          <strong>錄製與發布前必查清單：</strong>
          <ul style="margin:0.45rem 0 0;padding-left:1.25rem;">
            ${priv.checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  function bindPrivacyDemoEvents() {
    const container = document.getElementById('privacy-demo');
    if (!container) return;

    container.querySelectorAll('[data-privacy-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.privacyModeId = btn.dataset.privacyMode;
        container.innerHTML = renderPrivacyDemo();
        bindPrivacyDemoEvents();
      });
    });
  }

  /* ========================================================================
     Additional Feature: Case Library Filter (#/cases#case-filter)
     ======================================================================== */
  function renderCasesLibrary() {
    const casesData = state.data.cases;
    const filtered =
      state.caseFilterId === 'all'
        ? casesData.cases
        : casesData.cases.filter((c) => c.taskTypes.includes(state.caseFilterId));

    const filtersHtml = casesData.filters
      .map(
        (f) => `
        <button
          type="button"
          class="filter-chip ${state.caseFilterId === f.id ? 'is-active' : ''}"
          data-case-filter="${escapeHtml(f.id)}"
          aria-pressed="${state.caseFilterId === f.id ? 'true' : 'false'}"
        >${escapeHtml(f.label)}</button>`
      )
      .join('');

    const cardsHtml = filtered
      .map((c) => {
        const isOpen = !!state.expandedCases[c.id];
        return `
          <article class="case-card" id="${escapeHtml(c.id)}">
            <div class="case-card-head">
              <div>
                <span class="page-badge cat-cases">${escapeHtml(c.code)} · ${escapeHtml(c.en)}</span>
                <h3 style="margin:0.45rem 0 0.25rem;font-size:1.12rem;">${escapeHtml(c.title)}</h3>
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-subtle btn-sm" data-copy-case="${escapeHtml(c.id)}">複製連結</button>
                <button type="button" class="btn btn-sm" data-toggle-case="${escapeHtml(c.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                  ${isOpen ? '收合詳情' : '展開流程詳情'}
                </button>
              </div>
            </div>
            <div class="case-tags">
              ${c.taskLabels.map((lbl) => `<span class="case-tag">${escapeHtml(lbl)}</span>`).join('')}
            </div>
            <p style="margin:0;color:var(--text-secondary);">${escapeHtml(c.summary)}</p>
            <p style="margin:0.5rem 0 0;font-size:0.9rem;"><strong>核心架構：</strong>${escapeHtml(c.architecture)}</p>

            <div class="case-details-body" ${isOpen ? '' : 'hidden'}>
              <p style="margin:0 0 0.75rem;"><strong>選型原因：</strong>${escapeHtml(c.whyThisChoice)}</p>
              <div class="decision-meta-grid">
                <div class="decision-subcard">
                  <h4>工作流程示意</h4>
                  <ul>
                    ${c.workflow.map((w) => `<li><strong>${escapeHtml(w.stage)}：</strong>${escapeHtml(w.detail)}</li>`).join('')}
                  </ul>
                </div>
                <div class="decision-subcard">
                  <h4>人工驗收與安全提醒</h4>
                  <ul>
                    ${c.humanCheckpoints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                    <li><strong>安全守則：</strong>${escapeHtml(c.safetyNotes)}</li>
                  </ul>
                </div>
              </div>
              <div style="margin-top:0.75rem;font-size:0.84rem;color:var(--text-muted);">
                <strong>狀態聲明：</strong>${escapeHtml(c.statusNote)}
              </div>
            </div>
          </article>`;
      })
      .join('');

    return `
      <div class="widget-panel" id="cases-library-root">
        <div class="widget-header">
          <div>
            <h2 id="case-filter-heading" class="widget-title">互動篩選：實踐案例工作流庫</h2>
            <p class="widget-desc">${escapeHtml(casesData.disclaimer)}</p>
          </div>
          <span class="verified-tag">目前顯示：${filtered.length} / ${casesData.cases.length} 則案例</span>
        </div>
        <div class="filter-bar" role="group" aria-label="依任務類型篩選案例">${filtersHtml}</div>
        <div>${cardsHtml}</div>
      </div>
    `;
  }

  function bindCasesLibraryEvents() {
    const container = document.getElementById('case-filter');
    if (!container) return;

    function rerender() {
      container.innerHTML = renderCasesLibrary();
      bindCasesLibraryEvents();
    }

    container.querySelectorAll('[data-case-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.caseFilterId = btn.dataset.caseFilter;
        rerender();
      });
    });

    container.querySelectorAll('[data-toggle-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleCase;
        state.expandedCases[id] = !state.expandedCases[id];
        rerender();
      });
    });

    container.querySelectorAll('[data-copy-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const base = `${window.location.origin}${window.location.pathname}`;
        copyText(`${base}#/cases#${btn.dataset.copyCase}`, '已複製案例深連結！');
      });
    });
  }

  /* ========================================================================
     Interactive Feature 5: Competency Self-Checklist (#/competency)
     ======================================================================== */
  function renderCompetencyView() {
    const comp = state.data.competency;
    let totalBehaviors = 0;
    let totalChecked = 0;
    const readyLevels = [];
    const nextSteps = [];

    comp.levels.forEach((lvl) => {
      totalBehaviors += lvl.behaviors.length;
      const checkedCount = lvl.behaviors.filter((b) => state.competencyChecked[b.id]).length;
      totalChecked += checkedCount;
      if (checkedCount >= 3) {
        readyLevels.push(`${lvl.code} ${lvl.title}（${checkedCount}/${lvl.behaviors.length}）`);
      } else {
        nextSteps.push({
          code: lvl.code,
          title: lvl.title,
          checkedCount,
          total: lvl.behaviors.length,
          page: lvl.recommendedPage,
          label: lvl.recommendedPageLabel
        });
      }
    });

    const levelsHtml = comp.levels
      .map((lvl) => {
        const checkedCount = lvl.behaviors.filter((b) => state.competencyChecked[b.id]).length;
        const behaviorsHtml = lvl.behaviors
          .map(
            (b) => `
            <label class="behavior-item">
              <input type="checkbox" data-comp-id="${escapeHtml(b.id)}" ${state.competencyChecked[b.id] ? 'checked' : ''}>
              <span>${escapeHtml(b.text)}</span>
            </label>`
          )
          .join('');

        return `
          <section class="level-card" id="level-${escapeHtml(lvl.id.toLowerCase())}">
            <div class="level-head">
              <div>
                <span class="level-code">${escapeHtml(lvl.code)} · ${escapeHtml(lvl.en)}</span>
                <h2 style="margin:0.4rem 0 0;font-size:1.15rem;">${escapeHtml(lvl.title)}</h2>
              </div>
              <span class="verified-tag">已勾選 ${checkedCount} / ${lvl.behaviors.length}</span>
            </div>
            <p style="margin:0.3rem 0 0;color:var(--text-secondary);font-size:0.93rem;">${escapeHtml(lvl.summary)}</p>
            <div class="behavior-list">${behaviorsHtml}</div>
            <div style="margin-top:0.85rem;">
              <a href="#/${escapeHtml(lvl.recommendedPage)}" class="btn btn-subtle btn-sm">${escapeHtml(lvl.recommendedPageLabel)} →</a>
            </div>
          </section>`;
      })
      .join('');

    return `
      <header class="page-header band-cat-agent">
        <div class="page-header-meta">
          <span class="page-badge cat-agent">L1–L6 · Competency Map</span>
          <span class="verified-tag">僅存於本機 localStorage・無個資收集</span>
        </div>
        <h1 class="hero-title">能力地圖與自我檢核</h1>
        <p class="hero-lead">${escapeHtml(comp.notice)}</p>
      </header>

      <section id="checklist" class="competency-summary" aria-live="polite">
        <div class="widget-header" style="margin-bottom:0.75rem;padding-bottom:0.65rem;">
          <div>
            <h2 class="widget-title">目前自我檢核導航摘要</h2>
            <p class="widget-desc">可依教學與工作情境自由跨級勾選，本摘要僅供自主學習參考，非正式評分或證照認證。</p>
          </div>
          <button type="button" class="btn btn-danger-outline btn-sm" id="comp-reset-btn">重設全部勾選</button>
        </div>

        <div class="summary-stats">
          <div class="stat-box">
            <div class="stat-value" id="comp-total-count">${totalChecked} / ${totalBehaviors}</div>
            <div class="stat-label">已勾選可觀察行為</div>
          </div>
          <div class="stat-box">
            <div class="stat-value">${readyLevels.length} / ${comp.levels.length}</div>
            <div class="stat-label">已穩定建立面向（勾選 ≥ 3 項）</div>
          </div>
        </div>

        <div class="decision-meta-grid">
          <div class="decision-subcard">
            <h4>已具備之核心面向</h4>
            ${
              readyLevels.length > 0
                ? `<ul>${readyLevels.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>`
                : `<p style="margin:0;color:var(--text-secondary);">尚未有面向達 3 項以上勾選。可從日常最常遇到的任務層級開始勾選與探索，不必從 L1 依序完成。</p>`
            }
          </div>
          <div class="decision-subcard">
            <h4>建議下一步探索方向</h4>
            ${
              nextSteps.length > 0
                ? `<ul>${nextSteps
                    .slice(0, 3)
                    .map(
                      (ns) =>
                        `<li><strong>${escapeHtml(ns.code)} ${escapeHtml(ns.title)}</strong>（目前 ${ns.checkedCount}/${ns.total}）— <a href="#/${escapeHtml(ns.page)}">${escapeHtml(ns.label)}</a></li>`
                    )
                    .join('')}</ul>`
                : `<p style="margin:0;color:var(--text-secondary);">六大面向皆已具備穩定實踐基礎！建議定期檢視「07 AI 安全素養」與「08 實踐案例庫」，持續演進團隊工作流。</p>`
            }
          </div>
        </div>
      </section>

      ${levelsHtml}
    `;
  }

  function bindCompetencyEvents() {
    const main = document.getElementById('main-content');
    if (!main) return;

    main.querySelectorAll('[data-comp-id]').forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        state.competencyChecked[checkbox.dataset.compId] = checkbox.checked;
        saveStorage(STORAGE_KEYS.competency, state.competencyChecked);
        renderCurrentRoute(false);
      });
    });

    const resetBtn = document.getElementById('comp-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.competencyChecked = {};
        removeStorage(STORAGE_KEYS.competency);
        renderCurrentRoute(false);
        showToast('已清除所有能力自我檢核紀錄');
      });
    }
  }

  /* ========================================================================
     Route Dispatcher
     ======================================================================== */
  function renderCurrentRoute(shouldScroll = true) {
    const main = document.getElementById('main-content');
    if (!main || !state.data.meta) return;

    const { route, anchor } = parseHash();
    updateActiveNav(route);
    updateBreadcrumb(route);
    closeMobileDrawer();

    if (route === 'home') {
      main.innerHTML = renderHome();
      bindHomeEvents();
    } else if (route === 'competency') {
      main.innerHTML = renderCompetencyView();
      bindCompetencyEvents();
    } else if (state.data.pages.pages[route]) {
      main.innerHTML = renderContentPage(route);
      bindAccordions();
      if (route === 'tools') bindToolComparatorEvents();
      if (route === 'workflow') bindWorkflowBuilderEvents();
      if (route === 'deployment') bindDeploymentDeciderEvents();
      if (route === 'tutorial') bindPrivacyDemoEvents();
      if (route === 'cases') bindCasesLibraryEvents();
    } else {
      main.innerHTML = `
        <section class="hero-banner">
          <h1 class="hero-title">找不到指定頁面</h1>
          <p class="hero-lead">您造訪的路徑（<code>#/${escapeHtml(route)}</code>）不存在或已異動，請返回八節點知識地圖首頁。</p>
          <div class="hero-actions">
            <a href="#/" class="btn btn-primary">返回知識地圖首頁</a>
          </div>
        </section>`;
    }

    if (shouldScroll) {
      scrollToAnchor(anchor);
    }
  }

  /* ========================================================================
     Bootstrap & Global Listeners
     ======================================================================== */
  async function loadAllData() {
    const files = [
      ['meta', './data/site_meta.json'],
      ['pages', './data/pages.json'],
      ['tools', './data/tools.json'],
      ['deployment', './data/deployment.json'],
      ['workflows', './data/workflow_templates.json'],
      ['competency', './data/competency.json'],
      ['privacy', './data/privacy_demo.json'],
      ['cases', './data/cases.json']
    ];

    const responses = await Promise.all(
      files.map(async ([key, path]) => {
        const res = await fetch(path);
        if (!res.ok) throw new Error(`無法載入 ${path}（HTTP ${res.status}）`);
        return [key, await res.json()];
      })
    );

    responses.forEach(([key, json]) => {
      state.data[key] = json;
    });

    // Hydrate localStorage states
    state.competencyChecked = loadStorage(STORAGE_KEYS.competency, {});
    const savedWf = loadStorage(STORAGE_KEYS.workflow, null);
    if (savedWf && Array.isArray(savedWf.steps)) {
      state.workflowTitle = savedWf.title || '我的跨工具協作流程';
      state.workflowSteps = savedWf.steps;
    } else {
      const firstTpl = state.data.workflows.templates[0];
      state.workflowTitle = firstTpl.title;
      state.workflowSteps = firstTpl.steps.map((s) => ({ ...s }));
    }

    // Update footer & sidebar version tags from JSON
    const verEl = document.getElementById('sidebar-version');
    const verDateEl = document.getElementById('sidebar-verified');
    const footerDateEl = document.getElementById('footer-verified');
    if (verEl) verEl.textContent = `v${state.data.meta.version}`;
    if (verDateEl) verDateEl.textContent = state.data.meta.lastVerifiedDate;
    if (footerDateEl) footerDateEl.textContent = state.data.meta.lastVerifiedDate;
  }

  function bindGlobalUI() {
    const toggle = document.getElementById('nav-toggle');
    const closeBtn = document.getElementById('nav-close');
    const backdrop = document.getElementById('nav-backdrop');

    if (toggle) {
      toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        if (isOpen) closeMobileDrawer();
        else openMobileDrawer();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileDrawer();
    });

    const shareHandler = () => {
      copyText(window.location.href, '已複製目前頁面深連結！');
    };
    const copyTop = document.getElementById('copy-deeplink-btn');
    const copyMob = document.getElementById('mobile-share-btn');
    if (copyTop) copyTop.addEventListener('click', shareHandler);
    if (copyMob) copyMob.addEventListener('click', shareHandler);

    window.addEventListener('hashchange', () => renderCurrentRoute(true));
  }

  async function init() {
    bindGlobalUI();
    try {
      await loadAllData();
      renderCurrentRoute(true);
    } catch (err) {
      const main = document.getElementById('main-content');
      if (main) {
        main.innerHTML = `
          <div class="alert-box alert-danger" role="alert">
            <strong>資料載入失敗：</strong>${escapeHtml(err.message)}<br>
            請確認您是透過本機 HTTP 伺服器預覽（而非直接以 file:// 開啟 index.html）。
          </div>`;
      }
      console.error(err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
