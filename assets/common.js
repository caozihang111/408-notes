/* ===== 408 Notes · 公共脚本 ===== */
(function () {
  const PAGES = [
    { id: 'index', href: 'index.html', label: '首页' },
    { id: 'ds-linear', href: 'ds-linear.html', label: '线性表 · 栈 · 队列 · 串', g: '数据结构' },
    { id: 'ds-tree', href: 'ds-tree.html', label: '树与二叉树', g: '数据结构' },
    { id: 'ds-graph', href: 'ds-graph.html', label: '图：存储 / 遍历 / 最短路', g: '数据结构' },
    { id: 'ds-search-sort', href: 'ds-search-sort.html', label: '查找与排序', g: '数据结构' },
    { id: 'ds-code', href: 'ds-code.html', label: '算法题代码框架', g: '数据结构' },
    { id: 'cn-overview', href: 'cn-overview.html', label: '计网体系结构 · 思维导图', g: '计算机网络' },
    { id: 'cn-link', href: 'cn-link.html', label: '物理层与数据链路层', g: '计算机网络' },
    { id: 'cn-network', href: 'cn-network.html', label: '网络层', g: '计算机网络' },
    { id: 'cn-transport', href: 'cn-transport.html', label: '传输层', g: '计算机网络' },
    { id: 'cn-app', href: 'cn-app.html', label: '应用层 · 协议端口', g: '计算机网络' },
  ];

  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('dz-theme', theme);
    const btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = theme === 'light' ? '深色' : '浅色';
  }
  function initTheme() {
    const saved = localStorage.getItem('dz-theme');
    const theme = saved === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    if (!document.querySelector('link[rel="icon"]')) {
      const icon = document.createElement('link');
      icon.rel = 'icon'; icon.type = 'image/jpeg'; icon.href = 'assets/caozihang-avatar.jpg';
      document.head.appendChild(icon);
    }
    if (!document.querySelector('meta[name="author"]')) {
      const meta = document.createElement('meta');
      meta.name = 'author'; meta.content = '曹梓航';
      document.head.appendChild(meta);
    }
  }

  function renderChrome() {
    const cur = document.body.dataset.page || '';
    const header = document.getElementById('topbar');
    if (header) {
      const link = p => `<a href="${p.href}" class="${p.id === cur ? 'active' : ''}">${p.label}</a>`;
      const groups = ['数据结构', '计算机网络'];
      const dd = g => {
        const pages = PAGES.filter(p => p.g === g);
        const active = pages.some(p => p.id === cur);
        return `<div class="dropdown"><button class="drop-btn" style="${active ? 'color:var(--accent);font-weight:600' : ''}">${g} ▾</button>
          <div class="drop-menu">${pages.map(link).join('')}</div></div>`;
      };
      header.className = 'topbar';
      header.innerHTML = `<div class="topbar-inner">
        <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true"></span><span>曹梓航 · 408 Notes<small>数据结构 · 计算机网络</small></span></a>
        <nav class="nav">
          ${link(PAGES[0])}
          <a href="guide.html" class="${cur === 'guide' ? 'active' : ''}">考前速查</a>
          ${dd(groups[0])}
          ${dd(groups[1])}
          <a href="cn-app.html#ports">端口速查</a>
        </nav>
        <button class="icon-btn" id="themeBtn" title="切换浅色 / 深色">${currentTheme() === 'light' ? '深色' : '浅色'}</button>
      </div>`;
      const btn = document.getElementById('themeBtn');
      btn.onclick = () => applyTheme(currentTheme() === 'light' ? 'dark' : 'light');
      // 触屏设备：点击展开 / 收起导航菜单
      header.querySelectorAll('.drop-btn').forEach(b => {
        b.addEventListener('click', e => {
          e.stopPropagation();
          const dd = b.closest('.dropdown');
          header.querySelectorAll('.dropdown.open').forEach(x => { if (x !== dd) x.classList.remove('open'); });
          dd.classList.toggle('open');
        });
      });
      header.querySelectorAll('.drop-menu a').forEach(a => a.addEventListener('click', () => {
        header.querySelectorAll('.dropdown.open').forEach(x => x.classList.remove('open'));
      }));
      document.addEventListener('click', e => {
        if (!e.target.closest('#topbar .dropdown')) header.querySelectorAll('.dropdown.open').forEach(x => x.classList.remove('open'));
      });
    }
    const foot = document.getElementById('sitefoot');
    if (foot) {
      foot.className = 'site-foot';
      foot.innerHTML = '© 曹梓航 · 408 Notes · 数据结构与计算机网络 · 静态站点，所有交互均在本地浏览器运行，可离线使用';
    }
  }

  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(box => {
      const btns = box.querySelectorAll(':scope > .tabs > button');
      const panes = box.querySelectorAll(':scope > .tab-pane');
      btns.forEach(b => b.addEventListener('click', () => {
        const key = b.dataset.tab;
        btns.forEach(x => x.classList.toggle('active', x === b));
        panes.forEach(p => p.classList.toggle('active', p.dataset.pane === key));
      }));
      if (btns.length) btns[0].click();
    });
  }

  function initQuiz() {
    document.querySelectorAll('.quiz').forEach(q => {
      const ans = q.dataset.answer;
      const exp = q.querySelector('.explain');
      q.querySelectorAll('.opt').forEach(opt => {
        opt.addEventListener('click', () => {
          if (q.dataset.done) return;
          q.dataset.done = '1';
          const k = opt.dataset.k;
          opt.classList.add(k === ans ? 'right' : 'wrong');
          const right = q.querySelector(`.opt[data-k="${ans}"]`);
          if (right) right.classList.add('right');
          if (exp) exp.classList.add('show');
        });
      });
    });
  }

  // 嵌套列表式思维导图（计网总览页用）：数据 {t, d, href, c:[...]}
  function buildMindmap(rootEl, data, detailEl) {
    function node(nd, level) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'mnode ' + (level === 0 ? 'root' : level === 1 ? 'lv1' : 'lv2');
      btn.innerHTML = nd.t + (nd.c && nd.c.length ? ` <span class="cnt">${nd.c.length}</span>` : '');
      li.appendChild(btn);
      if (nd.c && nd.c.length) {
        const ul = document.createElement('ul');
        nd.c.forEach(ch => ul.appendChild(node(ch, level + 1)));
        li.appendChild(ul);
        btn.addEventListener('click', () => {
          li.classList.toggle('collapsed');
          if (detailEl) detailEl.innerHTML = detailHtml(nd);
        });
      } else if (detailEl) {
        btn.addEventListener('click', () => detailEl.innerHTML = detailHtml(nd));
      }
      return li;
    }
    function detailHtml(nd) {
      const desc = nd.d ? `<div style="margin-top:3px">${nd.d}</div>` : '';
      const link = nd.href ? `<div style="margin-top:6px"><a href="${nd.href}">进入本节详解 →</a></div>` : '';
      const kids = nd.c && nd.c.length ? `<div class="small" style="margin-top:5px">包含：${nd.c.map(c => c.t).join('、')}</div>` : '';
      return `<b>${nd.t}</b>${desc}${kids}${link}`;
    }
    const ul = document.createElement('ul');
    ul.appendChild(node(data, 0));
    rootEl.innerHTML = '';
    rootEl.appendChild(ul);
    if (detailEl) detailEl.innerHTML = detailHtml(data);
  }

  // 横向树形章节思维导图（每章开头用，SVG）
  function chapterMap(el, data, detailEl) {
    if (!el) return;
    const PADX = 10, GAP = 46, H = 24, ROW = 28, PADY = 14;
    const COL = [
      { x: PADX, w: 144 },
      { x: PADX + 144 + GAP, w: 172 },
      { x: PADX + 144 + GAP + 172 + GAP, w: 214 },
    ];
    let row = 0;
    const all = [];
    (function walk(n, depth) {
      n._d = Math.min(depth, 2);
      if (n.c && n.c.length) {
        n.c.forEach(ch => walk(ch, depth + 1));
        n._row = (n.c[0]._row + n.c[n.c.length - 1]._row) / 2;
      } else {
        n._row = row++;
      }
      all.push(n);
    })(data, 0);
    all.forEach((n, i) => { n._idx = i; });
    const rows = Math.max(row, 1);
    const height = rows * ROW + PADY * 2;
    const width = COL[2].x + COL[2].w + PADX;
    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, width, height, class: 'cm-svg', role: 'img', 'aria-label': '本章思维导图' });
    const yOf = n => PADY + n._row * ROW + H / 2;

    (function links(n) {
      if (!n.c) return;
      for (const ch of n.c) {
        const x1 = COL[n._d].x + COL[n._d].w, y1 = yOf(n);
        const x2 = COL[ch._d].x, y2 = yOf(ch);
        const mx = (x1 + x2) / 2;
        svg.appendChild(svgEl('path', { d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, class: 'cm-link' }));
        links(ch);
      }
    })(data);

    const groupByIndex = new Map();
    (function draw(n) {
      const d = n._d, col = COL[d];
      const x = col.x, y = yOf(n) - H / 2;
      const g = svgEl('g', { class: `cm-node cm-d${d}`, 'data-i': String(n._idx) });
      g.appendChild(svgEl('title', {}, n.t));
      g.appendChild(svgEl('rect', { x, y, width: col.w, height: H, rx: 7 }));
      const maxChars = d === 0 ? 10 : d === 1 ? 12 : 16;
      const label = n.t.length > maxChars ? n.t.slice(0, maxChars - 1) + '…' : n.t;
      g.appendChild(svgEl('text', { x: x + (d === 0 ? col.w / 2 : 12), y: yOf(n) + 4.2, 'text-anchor': d === 0 ? 'middle' : 'start' }, label));
      g._node = n;
      groupByIndex.set(n._idx, g);
      svg.appendChild(g);
      (n.c || []).forEach(draw);
    })(data);

    const wrap = document.createElement('div');
    wrap.className = 'cm-scroll';
    wrap.appendChild(svg);
    el.replaceChildren(wrap);

    const detailHtml = n => {
      const kids = n.c && n.c.length ? `<div class="small" style="margin-top:4px">包含：${n.c.map(c => c.t).join('、')}</div>` : '';
      const link = n.href ? `<div style="margin-top:6px"><a href="${n.href}">进入本节详解 →</a></div>` : '';
      return `<b>${esc(n.t)}</b><div style="margin-top:3px">${n.d || ''}</div>${kids}${link}`;
    };
    function select(n) {
      groupByIndex.forEach(g => g.classList.remove('sel'));
      const g = groupByIndex.get(n._idx);
      if (g) g.classList.add('sel');
      if (detailEl) detailEl.innerHTML = detailHtml(n);
    }
    svg.querySelectorAll('.cm-node').forEach(g => {
      g.addEventListener('click', () => select(g._node));
    });
    if (detailEl) detailEl.innerHTML = detailHtml(data);
  }

  const NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  window.Site = { PAGES, buildMindmap, chapterMap, svgEl, $, $$, sleep, esc, NS };

  // 核心演示滚动到可见区域时自动播放一次（用户点过按钮则不打扰）
  function autoPlayOnView() {
    if (!('IntersectionObserver' in window)) return;
    const items = [
      ['#travAuto', 500], ['#primAuto', 500], ['#kruskalAuto', 500], ['#dijkAuto', 500],
      ['#floydAuto', 500], ['#topoAuto', 500], ['#sortAuto', 500], ['#kmpRun', 500],
      ['#bsRun', 500], ['[data-trav="pre"]', 500]
    ];
    items.forEach(([sel, delay]) => {
      const btn = document.querySelector(sel);
      if (!btn || btn.disabled) return;
      const target = btn.closest('.lab') || btn;
      let touched = false;
      btn.addEventListener('click', () => { touched = true; }, { capture: true, once: true });
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            obs.disconnect();
            setTimeout(() => { if (!touched && !btn.disabled) btn.click(); }, delay);
          }
        });
      }, { threshold: 0.18 });
      io.observe(target);
    });
  }

  initTheme();
  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    initTabs();
    initQuiz();
    autoPlayOnView();
  });
})();
