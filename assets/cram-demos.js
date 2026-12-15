/* ===== 考前速查 · 交互演示（KMP / 表达式 / 败者树 / 外部排序） ===== */
(function () {
  const $ = s => document.querySelector(s);
  const { svgEl } = window.Site;

  function makePlayer(prefix, steps, render, delay) {
    const prev = $('#' + prefix + 'Prev'), next = $('#' + prefix + 'Next');
    const autoBtn = $('#' + prefix + 'Auto'), reset = $('#' + prefix + 'Reset'), info = $('#' + prefix + 'Info');
    let idx = 0, timer = null, touched = false;
    const updateBtn = () => {
      if (!autoBtn) return;
      autoBtn.textContent = timer ? '暂停' : (idx >= steps.length - 1 ? '重播' : '自动播放');
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } updateBtn(); };
    const show = i => {
      idx = Math.max(0, Math.min(steps.length - 1, i));
      render(steps[idx], idx);
      info.textContent = `步骤 ${idx + 1} / ${steps.length}`;
      updateBtn();
    };
    const play = () => {
      if (timer) { stop(); return; }
      if (idx >= steps.length - 1) show(0);
      timer = setInterval(() => {
        if (idx >= steps.length - 1) { stop(); return; }
        show(idx + 1);
        if (idx >= steps.length - 1) stop();
      }, delay);
      updateBtn();
    };
    prev.onclick = () => { touched = true; stop(); show(idx - 1); };
    next.onclick = () => { touched = true; stop(); show(idx + 1); };
    autoBtn.onclick = () => { touched = true; play(); };
    reset.onclick = () => { touched = true; stop(); show(0); };
    show(0);
    if ('IntersectionObserver' in window) {
      const target = autoBtn.closest('.lab') || autoBtn;
      let started = false;
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting && !started && !touched) {
            started = true;
            setTimeout(() => { if (!touched && !timer) play(); }, 450);
          }
          if (!e.isIntersecting && timer) stop();
        });
      }, { threshold: 0.12 });
      io.observe(target);
    }
    return { show, stop };
  }

  /* ---------- KMP next / nextval ---------- */
  function computeNext(p) {
    const m = p.length, next = new Array(m + 1).fill(0);
    let i = 1, j = 0;
    while (i < m) {
      if (j === 0 || p[i - 1] === p[j - 1]) { i++; j++; next[i] = j; }
      else j = next[j];
    }
    const nextval = new Array(m + 1).fill(0);
    for (let k = 2; k <= m; k++) nextval[k] = (p[k - 1] === p[next[k] - 1]) ? nextval[next[k]] : next[k];
    return { next, nextval };
  }
  function kmpNextSteps(p) {
    const m = p.length, steps = [], next = new Array(m + 1).fill(null);
    let i = 1, j = 0;
    next[1] = 0;
    steps.push({ i, j, next: next.slice(), note: '初始化：i=1，j=0，next[1]=0。i 指向当前字符，j 表示已经匹配上的前缀末尾位置。' });
    while (i < m) {
      if (j === 0) {
        const ci = i;
        i++; j++; next[i] = j;
        steps.push({ i, j, next: next.slice(), cmp: [ci, 0], note: `j=0：没有可继续回退的前缀，i、j 同时加 1，得到 next[${i}]=${j}。` });
      } else if (p[i - 1] === p[j - 1]) {
        const ci = i, cj = j;
        i++; j++; next[i] = j;
        steps.push({ i, j, next: next.slice(), cmp: [ci, cj], note: `比较 P[${ci}]=${p[ci - 1]} 与 P[${cj}]=${p[cj - 1]}：相等。i、j 同时加 1，得到 next[${i}]=${j}。` });
      } else {
        const ci = i, cj = j, nj = next[j];
        j = nj;
        steps.push({ i, j, next: next.slice(), cmp: [ci, cj], note: `比较 P[${ci}]=${p[ci - 1]} 与 P[${cj}]=${p[cj - 1]}：不相等。i 不动，j 回退到 next[${cj}]=${nj}。` });
      }
    }
    steps.push({ i, j, next: next.slice(), done: true, note: `i=${i} 到达模式串末尾，计算结束。最终 next（1 下标）= [${next.slice(1).join(', ')}]。` });
    return { steps, next: next.slice(1), m };
  }
  function renderKmnTable(p) {
    const { next, nextval } = computeNext(p);
    let h = '<div class="table-wrap" style="margin-top:12px"><table class="tbl-compact"><thead><tr><th>j</th>';
    for (let j = 1; j <= p.length; j++) h += `<th>${j}</th>`;
    h += '</tr></thead><tbody><tr><td>P[j]</td>' + [...p].map(c => `<td class="mono">${c}</td>`).join('') + '</tr><tr><td>next[j]</td>' + next.slice(1).map(v => `<td class="mono" style="color:var(--accent)">${v}</td>`).join('') + '</tr><tr><td>nextval[j]</td>' + nextval.slice(1).map(v => `<td class="mono" style="color:var(--green)">${v}</td>`).join('') + '</tr></tbody></table></div>';
    $('#kmnTable').innerHTML = h;
  }
  const KMN_P = 'ABABCABAB';
  function renderKmn(step) {
    const p = KMN_P;
    $('#kmnPattern').innerHTML = [...p].map((ch, idx) => {
      const k = idx + 1;
      let cls = 'cell';
      if (step.j >= 1 && k === step.j) cls += ' hl';
      if (k === step.i) cls += ' good';
      return `<div class="${cls}"><span class="idx">${k}</span>${ch}</div>`;
    }).join('');
    let pointer = `<span class="chip">i = <b>${step.i}</b></span><span class="chip">j = <b>${step.j}</b></span>`;
    if (step.cmp && step.cmp[1] >= 1) pointer += `<span class="chip">比较 P[${step.cmp[0]}]=${p[step.cmp[0] - 1]} 与 P[${step.cmp[1]}]=${p[step.cmp[1] - 1]}</span>`;
    $('#kmnPointers').innerHTML = pointer;
    $('#kmnNextRow').innerHTML = Array.from({ length: p.length }, (_, idx) => {
      const k = idx + 1, v = step.next[k], filled = v !== null && v !== undefined;
      const cls = 'cell' + (filled ? (k === step.i && !step.done ? ' good' : ' filled') : ' dim');
      return `<div class="${cls}"><span class="idx">next[${k}]</span>${filled ? v : '?'}</div>`;
    }).join('');
    $('#kmnNote').textContent = step.note;
  }

  /* ---------- KMP match ---------- */
  function kmpMatchSteps(p, t) {
    const { next } = computeNext(p);
    const m = p.length, n = t.length, steps = [];
    let i = 1, j = 1, cmp = 0;
    steps.push({ i, j, align: 0, cmp, note: '初始化：i=1，j=1，从主串第 1 位和模式串第 1 位开始比较。' });
    while (i <= n && j <= m) {
      const align = i - j;
      if (t[i - 1] === p[j - 1]) {
        cmp++;
        steps.push({ i, j, align, cmp, status: 'match', note: `比较 S[${i}]=${t[i - 1]} 与 P[${j}]=${p[j - 1]}：相等，i、j 同时加 1。` });
        i++; j++;
      } else {
        cmp++;
        const nj = next[j];
        steps.push({ i, j, align, cmp, status: 'mismatch', note: `比较 S[${i}]=${t[i - 1]} 与 P[${j}]=${p[j - 1]}：不相等。i 不动，令 j = next[${j}] = ${nj}${nj === 0 ? '；下一步 i 右移一位、j 回到 1' : ''}。` });
        if (nj === 0) { i++; j = 1; }
        else j = nj;
      }
    }
    if (j > m) {
      const start = i - m;
      steps.push({ i, j, align: start - 1, cmp, found: start, note: `j > m：匹配成功！模式串 P 出现在主串第 ${start} 个位置，共比较 ${cmp} 次。` });
    } else {
      steps.push({ i, j, align: Math.max(0, Math.min(Math.max(1, n - m + 1), i - j)), cmp, fail: true, note: `i 已经超过主串长度，匹配失败，共比较 ${cmp} 次。` });
    }
    return { steps, next, p, t, m, n };
  }
  const KMM = kmpMatchSteps('ABABC', 'ABABABCAABABC');
  function renderKmm(step) {
    const { p, t, m, n } = KMM;
    const align = step.found ? step.found - 1 : Math.max(0, step.align);
    $('#kmmTextRow').innerHTML = [...t].map((ch, idx) => {
      const k = idx + 1;
      let cls = 'cell';
      if (step.found && k >= step.found && k <= step.found + m - 1) cls += ' good';
      else if (k === step.i && !step.found) cls += (step.status === 'mismatch' ? ' bad' : ' hl');
      return `<div class="${cls}"><span class="idx">${k}</span>${ch}</div>`;
    }).join('');
    let html = '';
    for (let k = 0; k < align; k++) html += '<div class="cell" style="visibility:hidden">·</div>';
    html += [...p].map((ch, idx) => {
      const k = idx + 1;
      let cls = 'cell';
      if (step.found) cls += ' good';
      else if (k === step.j) cls += (step.status === 'mismatch' ? ' bad' : ' hl');
      return `<div class="${cls}"><span class="idx">${k}</span>${ch}</div>`;
    }).join('');
    $('#kmmPatRow').innerHTML = html;
    let chips = `<span class="chip">i = <b>${step.i}</b></span><span class="chip">j = <b>${step.j}</b></span><span class="chip">比较次数 <b>${step.cmp}</b></span>`;
    if (step.i - step.j + 1 >= 1 && step.j <= m) chips += `<span class="chip">尝试位置：主串第 <b>${step.i - step.j + 1}</b> 位</span>`;
    if (step.found) chips += `<span class="chip" style="color:var(--green)">匹配成功：第 ${step.found} 位</span>`;
    $('#kmmChips').innerHTML = chips;
    $('#kmmNote').textContent = step.note;
  }

  /* ---------- 中缀转后缀 ---------- */
  const IFX_TOKENS = ['A', '+', 'B', '*', '(', 'C', '-', 'D', ')', '-', 'E', '/', 'F'];
  function infixSteps() {
    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    let stack = [], out = [], steps = [];
    steps.push({ idx: -1, stack: [], out: [], note: '初始化：输出队列为空，运算符栈为空。从左到右读入中缀表达式 A+B*(C-D)-E/F。' });
    for (let t = 0; t < IFX_TOKENS.length; t++) {
      const ch = IFX_TOKENS[t];
      let note = '';
      if (/[A-Z]/.test(ch)) { out.push(ch); note = `读到操作数 ${ch}：直接进入输出队列（后缀表达式）。`; }
      else if (ch === '(') { stack.push(ch); note = '读到左括号 (：直接入栈，等待右括号配对。'; }
      else if (ch === ')') {
        const popped = [];
        while (stack.length && stack[stack.length - 1] !== '(') { const op = stack.pop(); popped.push(op); out.push(op); }
        if (stack.length) stack.pop();
        note = `读到右括号 )：把栈顶运算符 ${popped.length ? popped.join('、') : '（无）'} 依次弹出并输出，然后弹出左括号。`;
      } else {
        const popped = [];
        while (stack.length && stack[stack.length - 1] !== '(' && prec[stack[stack.length - 1]] >= prec[ch]) {
          const op = stack.pop(); popped.push(op); out.push(op);
        }
        stack.push(ch);
        note = `读到运算符 ${ch}：先弹出栈顶所有优先级 ≥ ${ch} 的运算符${popped.length ? '（' + popped.join('、') + '）' : '（没有）'}，再把 ${ch} 入栈。`;
      }
      steps.push({ idx: t, stack: stack.slice(), out: out.slice(), note });
    }
    const popped = [];
    while (stack.length) { const op = stack.pop(); popped.push(op); out.push(op); }
    steps.push({ idx: IFX_TOKENS.length, stack: [], out: out.slice(), note: `输入结束：把栈中剩余的运算符 ${popped.length ? popped.join('、') : '（无）'} 依次弹出并输出。最终后缀表达式：${out.join(' ')}。` });
    return { steps, tokens: IFX_TOKENS, postfix: out };
  }
  function renderIfx(step) {
    $('#ifxTokens').innerHTML = IFX_TOKENS.map((ch, idx) => {
      let cls = 'cell';
      if (idx === step.idx) cls += ' current';
      else if (idx < step.idx) cls += ' past';
      return `<div class="${cls}"><span class="idx">${idx + 1}</span>${ch === '(' ? '（' : ch === ')' ? '）' : ch}</div>`;
    }).join('');
    $('#ifxOut').innerHTML = step.out.length ? step.out.map((ch, idx) => `<div class="cell ${idx === step.out.length - 1 ? 'good' : 'filled'}">${ch}</div>`).join('') : '<span class="empty-hint">（空）</span>';
    $('#ifxStack').innerHTML = step.stack.length ? step.stack.map((ch, idx) => `<div class="cell ${idx === step.stack.length - 1 ? 'hl' : 'filled'}">${ch === '(' ? '（' : ch}</div>`).join('') : '<span class="empty-hint">（空）</span>';
    $('#ifxNote').textContent = step.note;
  }

  /* ---------- 后缀表达式求值 ---------- */
  const PFE_MAP = { A: 3, B: 4, C: 2, D: 1, E: 6, F: 2 };
  function postfixEvalSteps(tokens) {
    const stack = [], steps = [];
    steps.push({ idx: -1, stack: [], note: '初始化：操作数栈为空。后缀表达式为 A B C D - * + E F / -；已知 A=3、B=4、C=2、D=1、E=6、F=2。' });
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      let note = '';
      if (/[A-Z]/.test(tok)) {
        const v = PFE_MAP[tok];
        stack.push(v);
        note = `读到操作数 ${tok}（值为 ${v}）：入栈。`;
      } else {
        const b = stack.pop(), a = stack.pop();
        let res;
        if (tok === '+') res = a + b;
        else if (tok === '-') res = a - b;
        else if (tok === '*') res = a * b;
        else res = Math.trunc(a / b);
        stack.push(res);
        note = `读到运算符 ${tok}：先弹出栈顶 ${b} 作为右操作数，再弹出 ${a} 作为左操作数，计算 ${a} ${tok} ${b} = ${res}，再把 ${res} 压回栈。`;
      }
      steps.push({ idx: i, stack: stack.slice(), note });
    }
    steps.push({ idx: tokens.length, stack: stack.slice(), done: true, note: `扫描结束，栈中剩下的唯一一个数就是结果：${stack[0]}。` });
    return { steps, tokens };
  }
  function renderPfe(step) {
    const tokens = PFE_DATA.tokens;
    $('#pfeTokens').innerHTML = tokens.map((tok, idx) => {
      let cls = 'cell';
      if (idx === step.idx) cls += ' current';
      else if (idx < step.idx) cls += ' past';
      else if (!step.done && idx === step.idx) cls += ' current';
      if (/[A-Z]/.test(tok)) cls += ' filled';
      return `<div class="${cls}"><span class="idx">${idx + 1}</span>${tok}</div>`;
    }).join('');
    $('#pfeStack').innerHTML = step.stack.length ? step.stack.map((v, idx) => `<div class="cell ${idx === step.stack.length - 1 ? 'hl' : 'filled'}">${v}</div>`).join('') : '<span class="empty-hint">（空）</span>';
    $('#pfeNote').textContent = step.note;
  }

  /* ---------- 败者树 ---------- */
  const LOSER_RUNS = [[10, 30], [20, 40], [15, 25], [5, 35]];
  function loserTreeFor(vals) {
    const match = (a, b) => vals[a] <= vals[b] ? { w: a, l: b } : { w: b, l: a };
    const p1 = match(0, 1), p2 = match(2, 3), rt = match(p1.w, p2.w);
    return { p1, p2, rt, ch: rt.w };
  }
  function loserSteps() {
    const pos = [0, 0, 0, 0], output = [], steps = [];
    const snap = () => {
      const vals = LOSER_RUNS.map((r, i) => pos[i] < r.length ? r[pos[i]] : Infinity);
      return { vals, tree: loserTreeFor(vals), output: output.slice() };
    };
    let s = snap();
    s.note = '建树：4 个归并段的首记录为 R1=10、R2=20、R3=15、R4=5。两两比较：R1 与 R2 中 R2 败，R3 与 R4 中 R3 败；胜者 R1 与 R4 再比，R4 是冠军。';
    steps.push(s);
    while (pos.some((p, i) => p < LOSER_RUNS[i].length)) {
      const before = snap();
      const ch = before.tree.ch, val = before.vals[ch];
      output.push(val); pos[ch]++;
      const after = snap();
      const nextVal = pos[ch] < LOSER_RUNS[ch].length ? LOSER_RUNS[ch][pos[ch]] : Infinity;
      const newChamp = after.vals[after.tree.ch];
      const allDone = pos.every((p, i) => p >= LOSER_RUNS[i].length);
      after.note = allDone
        ? `输出冠军 ${val}（来自 R${ch + 1}），所有记录已取完，归并结束。4 路归并的结果是 5、10、15、20、25、30、35、40。`
        : `输出冠军 ${val}（来自 R${ch + 1}）；R${ch + 1} 换入下一个记录 ${nextVal === Infinity ? '∞（该段已空）' : nextVal}。沿 R${ch + 1} 到根的路径重新比较 2 次，新的冠军是 R${after.tree.ch + 1}=${newChamp}。`;
      steps.push(after);
    }
    return steps;
  }
  function fmtVal(v) { return v === Infinity ? '∞' : v; }
  function renderLoser(step) {
    const svg = $('#loserSvg'); svg.innerHTML = '';
    const vals = step.vals, tree = step.tree, champ = tree.ch;
    const leaves = [[90, 300], [270, 300], [450, 300], [630, 300]];
    const p1 = [180, 195], p2 = [540, 195], rt = [360, 100], champPos = [360, 32];
    const line = (x1, y1, x2, y2, hi) => svg.appendChild(svgEl('line', { x1, y1, x2, y2, stroke: hi ? 'var(--accent2)' : 'var(--line-strong)', 'stroke-width': hi ? 2.2 : 1.5 }));
    for (let i = 0; i < 4; i++) {
      const target = i < 2 ? p1 : p2;
      line(leaves[i][0], leaves[i][1] - 24, target[0], target[1] + 19, i === champ);
    }
    line(p1[0], p1[1] - 20, rt[0], rt[1] + 20, champ < 2);
    line(p2[0], p2[1] - 20, rt[0], rt[1] + 20, champ >= 2);
    line(rt[0], rt[1] - 20, champPos[0], champPos[1] + 18, true);
    const box = (cx, cy, w, h, text, hi, sub) => {
      svg.appendChild(svgEl('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 8, fill: hi ? 'var(--accent2-soft)' : 'var(--panel)', stroke: hi ? 'var(--accent2)' : 'var(--line-strong)', 'stroke-width': hi ? 2.2 : 1.5 }));
      const t = svgEl('text', { x: cx, y: cy + (sub ? -3 : 4), 'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--text)', 'font-family': hi ? 'var(--sans)' : 'var(--mono)', 'font-weight': hi ? 700 : 400 }, text);
      svg.appendChild(t);
      if (sub) svg.appendChild(svgEl('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--muted)' }, sub));
    };
    for (let i = 0; i < 4; i++) {
      const isEmpty = vals[i] === Infinity;
      box(leaves[i][0], leaves[i][1], 88, 46, 'R' + (i + 1), i === champ, '当前值 ' + fmtVal(vals[i]));
    }
    box(p1[0], p1[1], 118, 38, '败者 R' + (tree.p1.l + 1) + ' = ' + fmtVal(vals[tree.p1.l]), champ < 2);
    box(p2[0], p2[1], 118, 38, '败者 R' + (tree.p2.l + 1) + ' = ' + fmtVal(vals[tree.p2.l]), champ >= 2);
    box(rt[0], rt[1], 118, 38, '败者 R' + (tree.rt.l + 1) + ' = ' + fmtVal(vals[tree.rt.l]), true);
    const done = vals.every(v => v === Infinity);
    box(champPos[0], champPos[1], 170, 34, done ? '归并结束' : `冠军 R${champ + 1} = ${fmtVal(vals[champ])}`, true);
    $('#loserOut').innerHTML = step.output.length ? step.output.map((v, idx) => `<div class="cell ${idx === step.output.length - 1 ? 'good' : 'filled'}">${v}</div>`).join('') : '<span class="empty-hint">（还没有输出）</span>';
    $('#loserNote').textContent = step.note;
  }

  /* ---------- 置换-选择排序 ---------- */
  const RS_INPUT = [15, 6, 24, 8, 12, 3, 20, 9], RS_W = 3;
  function replacementSteps() {
    const input = RS_INPUT, W = RS_W, steps = [];
    let mem = [], ptr = 0, last = -Infinity, run = [], done = [];
    for (let i = 0; i < W && ptr < input.length; i++) mem.push({ v: input[ptr++], frozen: false });
    const snap = (note, extra) => {
      steps.push(Object.assign({
        mem: mem.map(x => x ? { v: x.v, frozen: x.frozen } : null),
        next: ptr, last, run: run.slice(), done: done.map(r => r.slice()), note
      }, extra || {}));
    };
    snap('初始：从输入读入前 3 个记录填满工作区 [15, 6, 24]。当前归并段为空，last = -∞（所有记录都满足 ≥ last）。');
    while (mem.some(Boolean)) {
      if (!mem.some(x => x && x.v >= last)) {
        const finished = run.slice(); done.push(finished); run = []; last = -Infinity;
        mem.forEach(x => { if (x) x.frozen = false; });
        snap(`工作区中没有 ≥ last 的记录：第 ${done.length} 段 [${finished.join(', ')}] 结束。解冻所有记录，last 重置为 -∞，开始下一段。`, { boundary: true });
        continue;
      }
      let bi = -1;
      for (let i = 0; i < mem.length; i++) {
        const x = mem[i];
        if (x && x.v >= last && (bi < 0 || x.v < mem[bi].v)) bi = i;
      }
      const val = mem[bi].v;
      run.push(val); last = val;
      let loaded = null;
      if (ptr < input.length) { loaded = input[ptr++]; mem[bi] = { v: loaded, frozen: false }; }
      else mem[bi] = null;
      mem.forEach(x => { if (x) x.frozen = x.v < last; });
      snap(`选出可用记录中最小的 ${val}，追加到当前归并段，last = ${val}。` + (loaded !== null ? `从输入读入 ${loaded} 补位；` : '输入已读完，工作区空出一格；') + `小于 ${last} 的记录被冻结，留给下一段。`);
    }
    if (run.length) { done.push(run.slice()); run = []; }
    snap(`所有记录处理完毕。最终得到 ${done.length} 个初始归并段：${done.map(r => '[' + r.join(', ') + ']').join('、')}。第 1 段有 6 个记录，比工作区 3 还长，这就是置换-选择排序的价值。`, { finished: true });
    return { steps, input, W };
  }
  function renderRs(step, idx) {
    $('#rsInput').innerHTML = RS_INPUT.map((v, i) => {
      let cls = 'cell';
      if (i < step.next) cls += ' dim';
      else if (i === step.next) cls += ' good';
      return `<div class="${cls}">${v}${i === step.next ? '<span class="idx">下一个</span>' : ''}</div>`;
    }).join('');
    $('#rsMem').innerHTML = step.mem.map(slot => {
      if (!slot) return '<div class="cell dim">空</div>';
      return `<div class="cell ${slot.frozen ? 'hl' : 'filled'}">${slot.v}${slot.frozen ? '<div style="font-size:10px;line-height:1.2;color:var(--muted);font-family:var(--sans)">冻结</div>' : ''}</div>`;
    }).join('');
    $('#rsRun').innerHTML = step.run.length ? step.run.map(v => `<div class="cell filled">${v}</div>`).join('') : '<span class="empty-hint">（本段还没有输出）</span>';
    $('#rsDone').innerHTML = step.done.length ? step.done.map((r, i) => `<div class="hier-row"><span class="hlabel">段 ${i + 1}</span><div class="cells">${r.map(v => `<div class="cell">${v}</div>`).join('')}</div></div>`).join('') : '<span class="empty-hint">（暂无）</span>';
    $('#rsLast').textContent = step.last === -Infinity ? '-∞' : step.last;
    $('#rsNote').textContent = step.note;
  }

  /* ---------- 最佳归并树 ---------- */
  function bmtData() {
    const k = 3, weights = [9, 12, 18, 25, 30, 40], steps = [];
    const need = ((k - 1) - (weights.length - 1) % (k - 1)) % (k - 1);
    let forest = weights.map(w => ({ w, children: [], virtual: false }));
    for (let i = 0; i < need; i++) forest.push({ w: 0, children: [], virtual: true });
    forest.sort((a, b) => a.w - b.w);
    let wpl = 0;
    const makeStep = (note, extra) => Object.assign({ forest: forest.slice(), wpl, note }, extra || {});
    steps.push(makeStep(`初始：6 个归并段长度 ${weights.join(', ')}。3 路归并要求 (r-1) mod (k-1)=0；这里 (6-1) mod 2 = 1 ≠ 0，补 ${need} 个权值为 0 的虚段。森林按权值排序：0*（虚段）, 9, 12, 18, 25, 30, 40。`));
    while (forest.length > 1) {
      const take = forest.splice(0, k);
      const sum = take.reduce((s, n) => s + n.w, 0);
      wpl += sum;
      const parent = { w: sum, children: take, virtual: false };
      forest.push(parent); forest.sort((a, b) => a.w - b.w);
      const expr = take.map(n => n.virtual ? '0*' : n.w).join(' + ') + ` = ${sum}`;
      const done = forest.length === 1;
      steps.push(makeStep(done ? `最后合并 ${expr}。归并树构造完成，WPL = 各次合并新结点权值之和 = ${wpl}（21 + 64 + 134 = 219）。` : `合并当前最小的 3 个结点：${expr}。当前累计 WPL = ${wpl}。`, { eq: expr, done, finalTree: done ? parent : null }));
    }
    return { steps, k, weights };
  }
  function drawBmt(root) {
    const svg = $('#bmtSvg'); svg.innerHTML = '';
    if (!root) {
      svg.setAttribute('viewBox', '0 0 600 120'); svg.setAttribute('width', 600); svg.setAttribute('height', 120);
      svg.appendChild(svgEl('text', { x: 300, y: 62, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 13 }, '完成合并后在这里显示归并树'));
      return;
    }
    const gap = 62, R = 17; let leafX = 0, maxD = 0; const nodes = [];
    (function place(n, d) {
      n._d = d; n._y = 34 + d * 64;
      if (!n.children || !n.children.length) { n._x = 40 + leafX * gap; leafX++; }
      else { n.children.forEach(c => place(c, d + 1)); n._x = (n.children[0]._x + n.children[n.children.length - 1]._x) / 2; }
      maxD = Math.max(maxD, d); nodes.push(n);
    })(root, 0);
    const W = Math.max(520, 40 + leafX * gap + 40), H = (maxD + 1) * 64 + 40;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    (function edges(n) {
      for (const c of (n.children || [])) {
        svg.appendChild(svgEl('line', { x1: n._x, y1: n._y + R, x2: c._x, y2: c._y - R, stroke: 'var(--line-strong)', 'stroke-width': 1.6 }));
        edges(c);
      }
    })(root);
    for (const n of nodes) {
      const virtual = n.virtual && (!n.children || !n.children.length);
      svg.appendChild(svgEl('circle', { cx: n._x, cy: n._y, r: R, fill: virtual ? 'var(--panel)' : 'var(--panel2)', stroke: virtual ? 'var(--muted)' : 'var(--accent)', 'stroke-width': 1.8, 'stroke-dasharray': virtual ? '4 3' : '0' }));
      svg.appendChild(svgEl('text', { x: n._x, y: n._y + 4.5, 'text-anchor': 'middle', 'font-size': 13, fill: virtual ? 'var(--muted)' : 'var(--text)', 'font-family': 'var(--mono)' }, String(n.w)));
      if (virtual) svg.appendChild(svgEl('text', { x: n._x, y: n._y + 33, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--muted)' }, '虚段'));
    }
  }
  let BMT = null;
  function renderBmt(step) {
    $('#bmtForest').innerHTML = step.forest.map(n => `<div class="cell ${n.virtual ? 'dim' : 'filled'}">${n.w}${n.virtual ? '*' : ''}</div>`).join('');
    $('#bmtEq').innerHTML = step.eq ? `<span class="chip">${step.eq}</span>` : '<span class="small">等待第一次合并。</span>';
    if (step.finalTree) drawBmt(step.finalTree);
    else drawBmt(null);
    $('#bmtNote').textContent = step.note;
  }

  /* ---------- 初始化 ---------- */
  const KMN = kmpNextSteps(KMN_P);
  renderKmnTable(KMN_P);
  makePlayer('kmn', KMN.steps, renderKmn, 1400);
  makePlayer('kmm', KMM.steps, renderKmm, 1300);
  const IFX = infixSteps();
  makePlayer('ifx', IFX.steps, renderIfx, 1400);
  const PFE_DATA = postfixEvalSteps(IFX.postfix);
  makePlayer('pfe', PFE_DATA.steps, renderPfe, 1400);
  makePlayer('loser', loserSteps(), renderLoser, 1300);
  const RS = replacementSteps();
  makePlayer('rs', RS.steps, renderRs, 1500);
  BMT = bmtData();
  makePlayer('bmt', BMT.steps, renderBmt, 1600);
})();
