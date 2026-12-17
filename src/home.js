import { topics } from './topics.js';
const icon = (name, size = 20) => {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  const paths = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h7"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="m15 18-6-6 6-6M9 12h10"/>',
    replay: '<path d="M4 11a8 8 0 1 1 2.3 5.7M4 4v7h7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l1 2.5 2.5 1-2.5 1L19 23l-1-2.5-2.5-1 2.5-1z"/>',
    bulb: '<path d="M9 18h6M10 22h4M8 14c-1.2-1-2-2.5-2-4a6 6 0 0 1 12 0c0 1.5-.8 3-2 4-.7.6-1 1.1-1 2h-6c0-.9-.3-1.4-1-2z"/>',
  };
  return `<svg ${common}>${paths[name] ?? ''}</svg>`;
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function pencilSvg(label = '') {
  return `<svg class="pencil-illustration" viewBox="0 0 56 112" role="img" aria-label="${escapeHtml(label || '一支铅笔')}">
    <path d="M17 14a11 11 0 0 1 22 0v70H17z" fill="#f2bd66" stroke="#342d2b" stroke-width="3"/>
    <path d="M17 23h22M17 72h22" stroke="#342d2b" stroke-width="2"/>
    <path d="M17 84h22l-11 20z" fill="#f4dfb7" stroke="#342d2b" stroke-width="3"/>
    <path d="m25 99 3 7 3-7" fill="#342d2b"/>
    <path d="M17 11c0-5 5-9 11-9s11 4 11 9" fill="#e98372" stroke="#342d2b" stroke-width="3"/>
  </svg>`;
}

function renderHeader(knowledgeView = false, javaCourseView = false) {
  const headerAction = knowledgeView ? (javaCourseView ? 'java-home' : 'home') : 'catalogue';
  const headerActionLabel = knowledgeView ? (javaCourseView ? 'Java 知识分类' : '回到首页') : '课程目录';
  const headerArrow = knowledgeView ? '←' : '↗';
  return `<header class="site-header ${knowledgeView ? 'is-java-header' : ''}">
    <a class="brand" href="#home" data-action="home" aria-label="慢慢学首页"><span class="brand-mark">${icon('book', 21)}</span><span>慢慢<span class="brand-accent">学</span></span></a>
    <div class="header-meta"><span class="grade-pill">${knowledgeView ? 'Java 技术' : '三年级'}</span><span class="header-divider"></span><span>${knowledgeView ? '知识专栏' : '应用题小课堂'}</span></div>
    <a class="header-help" href="${knowledgeView ? (javaCourseView ? '#java' : '#home') : '#course'}" data-action="${headerAction}">${knowledgeView ? `<span aria-hidden="true">${headerArrow}</span> ${headerActionLabel}` : `${headerActionLabel} <span aria-hidden="true">${headerArrow}</span>`}</a>
  </header>`;
}

function renderHome() {
  return `${renderHeader()}<main class="home-page">
    <section class="home-hero">
      <div class="hero-copy">
        <p class="eyebrow"><span></span> 小学三年级 · 数量关系课</p>
        <h1>把应用题，<br><em>一步一步</em>看懂。</h1>
        <p class="hero-description">先找到题目里的数量关系，再用图和算式慢慢解开。每一步都看得见，也想得明白。</p>
        <button class="primary-button hero-button" data-action="start">开始今天的学习 ${icon('arrow', 19)}</button>
        <div class="hero-footnote"><span class="tiny-spark">${icon('spark', 15)}</span> 今天只学会一个方法，也很棒</div>
      </div>
      <div class="hero-art" aria-label="归一问题学习路线图">
        <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
        <div class="art-paper-note note-left"><span>先求</span><b>一份</b></div>
        <div class="art-paper-note note-right"><span>再求</span><b>几份</b></div>
        <div class="art-main-card"><div class="art-pencil-row">${Array.from({ length: 3 }, () => pencilSvg()).join('')}</div><div class="art-card-line"></div><div class="art-card-bottom"><span>3 支</span><b>18 元</b></div></div>
        <div class="art-sticker">先看懂<br>再列式</div>
        <div class="art-scribble">18 ÷ 3 → 6</div>
      </div>
    </section>

    <section class="learning-path" id="course">
      <div class="section-heading"><div><p class="eyebrow">STEP BY STEP</p><h2>选一个专题，慢慢学会</h2></div><span class="lesson-length">${topics.length} 个专题 · ${topics.reduce((n,t)=>n+t.lessons.length,0)} 道精讲例题</span></div>
      <div class="topic-card-grid">${topics.map((topic,index)=>`<button class="topic-card topic-${topic.id}" data-action="select-topic" data-topic-id="${topic.id}"><span class="topic-card-kicker">专题 0${index+1} <i>${topic.lessons.length}道精讲</i></span><span class="topic-card-art" aria-hidden="true">${topic.id === 'ratio' ? '<span class="mini-ratio"><i>1份</i><span><b>1份</b><b>1份</b><b>1份</b></span></span>' : topic.id === 'sum-multiple' ? '<span class="mini-ratio mini-sum"><i>总和</i><span><b>1份</b><b>2份</b><b>3份</b></span></span>' : topic.id === 'geometry' ? '<span class="mini-geometry"><svg viewBox="0 0 220 64"><path d="M18 44 Q48 16 78 44" fill="none" stroke="#8bb4d9" stroke-width="2" stroke-dasharray="4 3"/><path d="M18 44 Q33 28 48 44" fill="none" stroke="#4f7da8" stroke-width="2.2"/><path d="M48 44 Q63 28 78 44" fill="none" stroke="#4f7da8" stroke-width="2.2"/><line x1="14" y1="44" x2="82" y2="44" stroke="#365f85" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="44" r="4" fill="#4f7da8" stroke="#fffefa" stroke-width="1.5"/><circle cx="48" cy="44" r="4" fill="#4f7da8" stroke="#fffefa" stroke-width="1.5"/><circle cx="78" cy="44" r="4" fill="#4f7da8" stroke="#fffefa" stroke-width="1.5"/><text x="18" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="#4f7da8">A</text><text x="48" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="#4f7da8">B</text><text x="78" y="58" text-anchor="middle" font-size="9" font-weight="700" fill="#4f7da8">C</text><line x1="108" y1="12" x2="108" y2="54" stroke="#cfe0ef" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M136 50 L182 50 A46 46 0 0 0 169 18 Z" fill="#d7e8f7" fill-opacity="0.72"/><path d="M163 50 A27 27 0 0 0 156 31" fill="none" stroke="#4f7da8" stroke-width="2"/><line x1="136" y1="50" x2="198" y2="50" stroke="#365f85" stroke-width="2.4" stroke-linecap="round"/><line x1="136" y1="50" x2="186" y2="24" stroke="#4f7da8" stroke-width="2.2" stroke-linecap="round"/><line x1="136" y1="50" x2="162" y2="11" stroke="#365f85" stroke-width="2.4" stroke-linecap="round"/><circle cx="136" cy="50" r="3.8" fill="#4f7da8" stroke="#fffefa" stroke-width="1.5"/><text x="127" y="54" text-anchor="end" font-size="9" font-weight="700" fill="#4f7da8">O</text></svg></span>' : topic.id === 'unitary' ? '<span class="mini-pencil">✎</span><span class="mini-blocks"><i>1份</i><b>→</b><i>几份</i></span>' : '<span class="mini-candy"><svg viewBox="0 0 76 60"><path d="m21 23-16-11v36l16-11m34-14 16-11v36L55 37"/><rect x="19" y="13" width="38" height="34" rx="12"/><path d="m31 16 13 28" fill="none" stroke="#eef8eb" stroke-width="6"/></svg></span><span class="mini-balance"><i>剩 +</i><b>⇄</b><i>缺 −</i></span>'}</span><strong>${topic.title}</strong><span class="topic-card-subtitle">${topic.subtitle}</span><span class="topic-card-description">${topic.description}</span>${topic.sections ? `<span class="topic-card-chapters">${topic.sections.map(s=>`<i>${s.title}</i>`).join('')}</span>` : ''}<span class="topic-card-footer">母题入门 · 逐层变式<span>进入专题 ${icon('arrow',16)}</span></span></button>`).join('')}</div>
      <div class="path-steps"><span class="path-step is-done"><i>01</i>看懂题意</span><span class="path-line"></span><span class="path-step"><i>02</i>求出一份</span><span class="path-line"></span><span class="path-step"><i>03</i>求出几份</span><span class="path-line"></span><span class="path-step"><i>04</i>逐层深入</span></div>
    </section>
    <section class="knowledge-entry" aria-labelledby="knowledge-entry-title">
      <div class="knowledge-entry-copy">
        <p class="eyebrow"><span></span> 另一个学习方向</p>
        <h2 id="knowledge-entry-title">也来学点 Java 技术</h2>
        <p>为 Java 程序员整理常见后端与数据工程知识，同样用图解一步步拆清核心原理。</p>
      </div>
      <button class="knowledge-entry-card" data-action="java-home" aria-label="进入 Java 技术知识专栏">
        <span class="knowledge-entry-icon" aria-hidden="true">J</span>
        <span class="knowledge-entry-card-copy">
          <strong>Java 技术知识</strong>
          <span>数据仓库 · Netty 核心原理 · 大模型底层原理</span>
          <span class="knowledge-entry-pills" aria-hidden="true"><i>数据仓库 8 课</i><i>Netty 6 课</i><i>大模型原理 7 课</i><i>交互图解</i></span>
        </span>
        <span class="knowledge-entry-arrow" aria-hidden="true">↗</span>
      </button>
    </section>
    <footer class="home-footer"><span>慢慢来，每一步都算数。</span><span>为好奇的小小解题家准备 ✳</span></footer>
  </main>`;
}


export { renderHome, renderHeader, icon, escapeHtml };
