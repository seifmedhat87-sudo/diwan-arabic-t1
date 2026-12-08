/* ==========================================================================
   الديوان — سلوك الموقع
   ========================================================================== */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); };
  var D = window.DIWAN || {};
  D.units = window.DIWAN_UNITS || D.units || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var DASH = '<span class="dash">—</span>';

  /* ---------- السمة ---------- */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('diwan-theme', t); } catch (e) {}
    $$('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark');
      b.setAttribute('aria-label', t === 'dark' ? 'التبديل إلى الطبعة النهارية' : 'التبديل إلى الطبعة الليلية');
    });
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#121A21' : '#FAF5EA');
  }
  $$('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
  if ($('[data-theme-toggle]')) setTheme(document.documentElement.getAttribute('data-theme') || 'light');

  /* ---------- الظهور الهادئ ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- الموجة ---------- */
  function buildWave(el, played) {
    if (!el) return;
    el.innerHTML = '';
    for (var i = 0; i < 164; i++) {
      var b = document.createElement('i');
      var h = Math.abs(Math.sin(i * 1.9) + Math.sin(i * 0.57) + 0.6) * 11;
      b.style.height = Math.max(3, Math.min(38, h)) + 'px';
      if (played && i < 46) b.className = 'p';
      el.appendChild(b);
    }
  }

  /* ======================================================================
     المكوّنات
     كل مكوّن يقبل بيانات فارغة فيرسم إطاره بشرطات: هذا هو السكيلتون.
     ====================================================================== */
  function blkHead(t, hint) {
    return '<div class="blk-head"><h3 class="blk-t">' + esc(t) + '</h3>' +
      (hint ? '<span class="blk-hint">' + esc(hint) + '</span>' : '') + '</div>';
  }
  function blk(type, title, hint, inner, empty) {
    return '<section class="blk blk--' + type + (empty ? ' blk--empty' : '') + '" data-block="' + type + '">' +
      blkHead(title, hint) + inner + '</section>';
  }

  /* ١ · الشعر: شطران بالتشكيل الكامل */
  function rPoetry(b) {
    var verses = b.verses || [];
    var empty = !verses.length || !verses[0].sadr;
    var inner = '<div class="poetry">';
    (empty ? [{ sadr: null, ajuz: null }] : verses).forEach(function (v) {
      inner += '<div class="v"><div class="h">' + (v.sadr ? esc(v.sadr) : DASH) + '</div>' +
        '<div class="sep"></div><div class="h">' + (v.ajuz ? esc(v.ajuz) : DASH) + '</div></div>';
    });
    inner += '</div>';
    if (b.credit) inner += '<p class="poet">' + esc(b.credit) + '</p>';
    return blk('poetry', b.title || 'الشاهد الشعري', b.hint || 'شطران، التشكيل كامل', inner, empty);
  }

  /* ٢ · بطاقة الإعراب: الكلمة ← نوعها، وظيفتها، حالتها، علامة إعرابها */
  function rIrabCard(b) {
    var ws = b.words || [];
    var empty = !ws.length || !ws[0].w;
    var words = empty ? [{ w: '—', type: null, role: null, state: null, sign: null, note: null, r: 'harf' }] : ws;
    var inner = '<div class="irab">' +
      '<div class="ib-head"><h4>بطاقة الإعراب</h4><span>' + esc(b.hint || 'اضغط على الكلمة') + '</span></div>' +
      '<div class="ib-verse">';
    words.forEach(function (w, i) {
      inner += '<button class="w' + (i === words.length - 1 ? ' on' : '') + '" data-r="' + (w.r || 'harf') +
        '" data-i="' + i + '"' + (empty ? ' disabled' : '') + '>' + esc(w.w) + '</button>';
    });
    inner += '</div><div class="ib-panel">' +
      '<div class="ip-cell ip-word"><span>الكلمة</span><b data-f="w">' + esc(words[words.length - 1].w) + '</b></div>' +
      '<div class="ip-cell"><span>نوعها</span><p data-f="type">—</p></div>' +
      '<div class="ip-cell"><span>وظيفتها</span><p data-f="role">—</p></div>' +
      '<div class="ip-cell"><span>حالتها</span><p data-f="state">—</p></div>' +
      '<div class="ip-cell"><span>علامة إعرابها</span><p data-f="sign">—</p></div>' +
      '<div class="ip-note"><span>ملاحظة</span><p data-f="note">—</p></div>' +
      '</div></div>';
    return blk('irab-card', b.title || 'الإعراب التفاعلي', 'الكلمة · نوعها · وظيفتها · حالتها · علامة إعرابها', inner, empty);
  }

  /* ٣ · جدول الإعراب */
  function rIrabTable(b) {
    var rows = b.rows || [];
    var empty = !rows.length || !rows[0].w;
    var head = '<tr><th>الكلمة</th><th>نوعها</th><th>وظيفتها</th><th>حالتها</th><th>علامة إعرابها</th></tr>';
    var body = (empty ? [{}] : rows).map(function (r) {
      return '<tr><td class="iw">' + (r.w ? esc(r.w) : DASH) + '</td>' +
        '<td>' + (r.type ? esc(r.type) : DASH) + '</td>' +
        '<td>' + (r.role ? esc(r.role) : DASH) + '</td>' +
        '<td>' + (r.state ? esc(r.state) : DASH) + '</td>' +
        '<td>' + (r.sign ? esc(r.sign) : DASH) + '</td></tr>';
    }).join('');
    var inner = '<div class="tbl-wrap"><table class="irab-t"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
    return blk('irab-table', b.title || 'جدول الإعراب', b.hint || 'الكلمة · نوعها · وظيفتها · حالتها · علامة إعرابها', inner, empty);
  }

  /* ٤ · جدول عام (صيغ المبالغة ونحوها) */
  function rTable(b) {
    var cols = b.cols || ['—', '—', '—'];
    var rows = b.rows || [];
    var empty = !rows.length;
    var inner = '<div class="tbl-wrap"><table class="irab-t"><thead><tr>' +
      cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (empty ? ['<tr>' + cols.map(function () { return '<td>' + DASH + '</td>'; }).join('') + '</tr>'] : rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + (c ? esc(c) : DASH) + '</td>'; }).join('') + '</tr>';
      }).join('')) + '</tbody></table></div>';
    return blk('table', b.title || 'جدول', b.hint || '', inner, empty);
  }

  /* ٥ · البلاغة: أركان + تصنيف + تعليل */
  function rBalagha(b) {
    var a = b.arkan || {};
    var empty = !a.moshabbah;
    var arks = [['المشبه', a.moshabbah], ['المشبه به', a.moshabbahBih], ['الأداة', a.adah], ['وجه الشبه', a.wajh]];
    var inner = '<div class="arkan">' + arks.map(function (x) {
      return '<div class="ark"><span>' + x[0] + '</span><b>' + (x[1] ? esc(x[1]) : DASH) + '</b></div>';
    }).join('') + '</div>';
    if (b.classify) {
      inner += '<div class="blk-sub"><span class="blk-sub-t">التصنيف</span><p>' + esc(b.classify) + '</p></div>';
    }
    if (b.reason) {
      inner += '<div class="blk-sub"><span class="blk-sub-t">التعليل</span><p>' + esc(b.reason) + '</p></div>';
    }
    return blk('balagha', b.title || 'أركان الصورة', b.hint || 'مشبه · مشبه به · أداة · وجه شبه', inner, empty);
  }

  /* ٦ · الأدب: الخط الزمني */
  function rTimeline(b) {
    var eras = b.eras || [{ name: 'العصر الجاهلي' }, { name: 'صدر الإسلام' }, { name: 'العصر الأموي' }];
    var empty = !b.current;
    var inner = '<ol class="tl">' + eras.map(function (e) {
      var on = b.current && e.name === b.current;
      return '<li class="tl-item' + (on ? ' on' : '') + '"><span class="tl-dot"></span>' +
        '<b>' + esc(e.name) + '</b><span class="tl-note">' + (e.note ? esc(e.note) : DASH) + '</span></li>';
    }).join('') + '</ol>';
    return blk('timeline', b.title || 'الخط الزمني', b.hint || 'الجاهلي ← صدر الإسلام ← الأموي', inner, empty);
  }

  /* ٧ · حدّد في النص */
  function pickHTML(text, targets, ask) {
    var toks = String(text || '').split(/\s+/);
    var strip = function (s) {
      return String(s).replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, '');
    };
    var want = [];
    (targets || []).forEach(function (t) {
      var tt = t.split(/\s+/).map(strip);
      for (var i = 0; i + tt.length <= toks.length; i++) {
        var ok = true;
        for (var j = 0; j < tt.length; j++) { if (strip(toks[i + j]) !== tt[j]) { ok = false; break; } }
        if (ok) { for (var k = 0; k < tt.length; k++) want.push(i + k); }
      }
    });
    var html = '<div class="pick" data-pick data-want="' + want.join(',') + '">' +
      (ask ? '<p class="pick-ask">' + esc(ask) + '</p>' : '') +
      '<p class="pick-text">' + toks.map(function (t, i) {
        return '<button class="pw" type="button" data-i="' + i + '">' + esc(t) + '</button>';
      }).join(' ') + '</p>' +
      '<div class="pick-foot"><span class="pick-hint">اضغط الكلمات لتظليلها، ثم تحقّق</span>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-check>تحقّق</button>' +
      '<span class="pick-res" data-res></span></div></div>';
    return html;
  }
  function rHighlight(b) {
    var empty = !b.text;
    var text = b.text || '— — — — — — — — — —';
    var inner = pickHTML(text, b.targets, b.ask);
    return blk('highlight', b.title || 'حدّد في النص', b.hint || 'تظليل داخل فقرة مرقّمة، التصحيح بمطابقة النص',
      '<div class="para"><span class="para-n">' + (b.n ? ar(b.n) : '—') + '</span>' + inner + '</div>', empty);
  }

  /* ٨ · فقرات مرقّمة */
  function rParagraphs(b) {
    var items = b.items || [];
    var empty = !items.length || !items[0].text;
    var inner = '<div class="body">' + (empty ? [{ n: 1, text: null }] : items).map(function (p) {
      return '<p class="para"><span class="para-n">' + ar(p.n) + '</span>' +
        (p.text ? esc(p.text) : DASH) + '</p>';
    }).join('') + '</div>';
    return blk('paragraphs', b.title || 'النص', b.hint || 'فقرات مرقّمة', inner, empty);
  }

  /* ٩ · تنبيه */
  function rNote(b) {
    return '<div class="note note--wide"><h5>' + esc(b.h || 'تنبيه') + '</h5><p>' + esc(b.text || '—') + '</p></div>';
  }

  var RENDER = {
    poetry: rPoetry, 'irab-card': rIrabCard, 'irab-table': rIrabTable, table: rTable,
    balagha: rBalagha, timeline: rTimeline, highlight: rHighlight, paragraphs: rParagraphs, note: rNote
  };
  function renderBlocks(list) {
    return (list || []).map(function (b) { return (RENDER[b.type] || rNote)(b); }).join('');
  }

  /* ---------- تشغيل المكوّنات بعد الحقن ---------- */
  function wire(root) {
    // بطاقة الإعراب
    $$('[data-block="irab-card"]', root).forEach(function (panel) {
      var data = panel.__data;
      var btn0 = $('.ib-verse .w.on', panel);
      function show(w) {
        if (!w) return;
        $('[data-f="w"]', panel).textContent = w.w || '—';
        ['type', 'role', 'state', 'sign', 'note'].forEach(function (f) {
          var el = $('[data-f="' + f + '"]', panel);
          if (el) el.textContent = w[f] || '—';
        });
      }
      if (data && data.words && data.words.length) show(data.words[data.words.length - 1]);
      $$('.ib-verse .w', panel).forEach(function (btn) {
        btn.addEventListener('click', function () {
          $$('.ib-verse .w', panel).forEach(function (x) { x.classList.remove('on'); });
          btn.classList.add('on');
          show((data.words || [])[+btn.dataset.i]);
        });
      });
    });
    // التظليل
    $$('[data-pick]', root).forEach(function (box) {
      var want = (box.dataset.want || '').split(',').filter(function (x) { return x !== ''; }).map(Number);
      var res = $('[data-res]', box);
      $$('.pw', box).forEach(function (b) {
        b.addEventListener('click', function () {
          b.classList.toggle('on');
          $$('.pw', box).forEach(function (x) { x.classList.remove('ok', 'no'); });
          if (res) res.textContent = '';
        });
      });
      var chk = $('[data-check]', box);
      if (chk) chk.addEventListener('click', function () {
        var picked = $$('.pw.on', box).map(function (b) { return +b.dataset.i; });
        if (!want.length) { if (res) res.textContent = 'مطلوب التظليل غير محدَّد في بيانات الدرس'; return; }
        if (!picked.length) { if (res) res.textContent = 'ظلّل كلمة واحدة على الأقل'; return; }
        var right = picked.filter(function (i) { return want.indexOf(i) > -1; }).length;
        var wrong = picked.length - right;
        var done = right === want.length && wrong === 0;
        $$('.pw', box).forEach(function (b) {
          var i = +b.dataset.i;
          if (b.classList.contains('on')) b.classList.add(want.indexOf(i) > -1 ? 'ok' : 'no');
        });
        if (res) res.textContent = done ? 'صحيح' : 'راجع التظليل: ' + ar(right) + ' من ' + ar(want.length);
        if (res) res.className = 'pick-res ' + (done ? 'ok' : 'no');
      });
    });
  }

  /* ======================================================================
     صفحة الدرس
     ====================================================================== */
  var lessonRoot = $('#lessonRoot');
  if (lessonRoot) {
    var id = new URLSearchParams(location.search).get('id') || 'u1-l1';
    var unit = null, lesson = null;
    (D.units || []).forEach(function (u) {
      (u.lessons || []).forEach(function (l) { if (l.id === id) { unit = u; lesson = l; } });
    });

    var prog = $('.lh-prog i');
    if (prog) setTimeout(function () {
      var ids = [];
      (D.units || []).forEach(function (u) { (u.lessons || []).forEach(function (l) { ids.push(l.id); }); });
      var k = ids.indexOf(id);
      prog.style.width = (k > -1 ? Math.round((k + 1) / ids.length * 100) : 6) + '%';
    }, 250);

    if (lesson) {
      fetch('content/lessons/' + id + '.json', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { render(mergeMeta(j)); })
        .catch(function () { render(mergeMeta({})); });
    } else {
      render(mergeMeta({}));
    }

    function mergeMeta(j) {
      var o = { id: id, blocks: j.blocks || emptyBlocks(), questions: j.questions || [],
        margin: j.margin || [],
        title: (lesson && lesson.title) || j.title || 'الدرس',
        kind: (lesson && lesson.kind) || j.kind || '',
        author: (lesson && lesson.author) || j.author || null,
        pages: (lesson && lesson.pages) || j.pages || '—',
        unitLabel: unit ? 'الوحدة ' + unit.n + ' · ' + unit.title : 'الدرس',
        skills: (lesson && lesson.skills) || j.skills || [], isSample: false,
        lead: j.lead || null, status: j.status || 'empty' };
      return o;
    }

    function emptyBlocks() {
      var out = [];
      var k = (lesson && lesson.kind) || '';
      if (k === 'شعر') out.push({ type: 'poetry', verses: [{ sadr: null, ajuz: null }] });
      else out.push({ type: 'paragraphs', items: [{ n: 1, text: null }, { n: 2, text: null }] });
      ((lesson && lesson.skills) || []).forEach(function (s) {
        if (s.type === 'قواعد') out.push({ type: 'irab-table', rows: [] });
        if (s.type === 'بلاغة') out.push({ type: 'balagha', arkan: {} });
        if (s.type === 'أدب') out.push({ type: 'timeline', eras: [{ name: 'العصر الجاهلي' }, { name: 'صدر الإسلام' }, { name: 'العصر الأموي' }] });
      });
      out.push({ type: 'highlight', n: 1, text: null, targets: [] });
      return out;
    }

    function renderNav() {
      var all = [];
      (D.units || []).forEach(function (u) { (u.lessons || []).forEach(function (l) { all.push({ u: u, l: l }); }); });
      var idx = -1;
      all.forEach(function (x, i) { if (x.l.id === id) idx = i; });
      var steps = $('#lSteps');
      if (steps) steps.innerHTML = all.map(function (x, i) {
        return '<i class="' + (idx > -1 && i < idx ? 'done' : i === idx ? 'now' : '') + '"></i>';
      }).join('');
      var nav = $('#lNav');
      if (!nav) return;
      var prev = idx > 0 ? all[idx - 1] : null;
      var next = idx > -1 && idx < all.length - 1 ? all[idx + 1] : null;
      function link(kind, obj, label, emptyLabel) {
        var cls = 'lnav lnav--' + kind;
        if (!obj) return '<span class="' + cls + '" aria-disabled="true"><span>' + label + '</span><b>' + emptyLabel + '</b></span>';
        return '<a class="' + cls + '" href="lesson.html?id=' + obj.l.id + '"><span>' + label + '</span><b>' +
          esc(obj.l.title) + '</b></a>';
      }
      nav.innerHTML = link('prev', prev, 'الدرس السابق', 'لا يوجد درس سابق') +
        link('next', next, 'الدرس التالي', idx === -1 ? '—' : 'لا يوجد درس تالٍ');
    }

    function render(d) {
      document.title = d.title + ' · الديوان';
      $('.lh-title').textContent = d.unitLabel;
      var allL = [];
      (D.units || []).forEach(function (u) { (u.lessons || []).forEach(function (l) { allL.push(l.id); }); });
      var gi = allL.indexOf(id);
      $('.lh-step').textContent = d.isSample ? 'عيّنة تصميم'
        : (gi > -1 ? 'الدرس ' + ar(gi + 1) + ' من ' + ar(allL.length) : '');
      var back = $('.lh-back');
      if (back) back.href = unit ? 'unit-' + unit.id + '.html' : 'index.html';

      $('#lEyebrow').textContent = d.unitLabel;
      $('#lTitle').textContent = d.title;
      var meta = [];
      if (d.isSample) meta.push('<span class="chip chip--gold">عيّنة تصميم</span>');
      else if (d.status === 'ready') meta.push('<span class="chip chip--gold">محتوى الكتاب</span>');
      else if (d.status === 'partial') meta.push('<span class="chip chip--muted">محتوى جزئي</span>');
      else meta.push('<span class="chip chip--muted">بانتظار المحتوى</span>');
      if (d.kind) meta.push('<span class="chip">' + esc(d.kind) + '</span>');
      if (d.author) meta.push('<span>' + esc(d.author) + '</span>');
      meta.push('<span>ص ' + esc(d.pages) + '</span>');
      if (d.readMinutes) meta.push('<span>قراءة ' + ar(d.readMinutes) + ' دقائق</span>');
      if (d.skills && d.skills.length) {
        d.skills.forEach(function (s) {
          meta.push('<span class="chip chip--muted">' + esc(s.type) + ' · ص ' + esc(s.pages) + '</span>');
        });
      }
      $('#lMeta').innerHTML = meta.join('');

      // الهوامش
      var notes = d.margin && d.margin.length ? d.margin : [{ h: 'الهوامش', items: ['مفردات، تنبيه بلاغي، وعلامات يُخطئ فيها الطلاب. تُملأ من الكتاب.'] }];
      $('#lMargin').innerHTML = notes.map(function (n) {
        var inner = n.text ? '<p>' + n.text + '</p>'
          : '<p class="d">' + (n.items || ['—']).map(function (i) { return '<span>' + i + '</span>'; }).join('') + '</p>';
        return '<div class="note"><h5>' + esc(n.h) + '</h5>' + inner + '</div>';
      }).join('');

      // المكوّنات
      $('#lBlocks').innerHTML = (d.lead ? '<p class="l-lead">' + esc(d.lead) + '</p>' : '') + renderBlocks(d.blocks);
      $$('[data-block="irab-card"]').forEach(function (p, i) {
        p.__data = (d.blocks.filter(function (b) { return b.type === 'irab-card'; })[i] || {});
      });
      wire(lessonRoot);
      renderNav();

      // الأسئلة
      var qs = d.questions || [];
      var head = '<div class="qs-head"><h3>الأسئلة</h3><span>' +
        (qs.length ? ar(qs.length) + ' أسئلة' + (d.isSample ? ' · نموذج' : '') : 'لم تُستورد بعد') + '</span></div>';
      if (!qs.length) {
        $('#lQs').innerHTML = head + '<div class="empty" style="margin-top:var(--s5)"><div class="empty-d"></div>' +
          '<h3>الأسئلة تأتي من الكتاب</h3><p>لا يُكتب سؤال من خارج المصدر. تصل مع ملف الدرس: <code>content/lessons/' +
          esc(id) + '.json</code></p></div>';
        return;
      }
      var html = head;
      qs.forEach(function (q, qi) {
        html += '<div class="q" data-q="' + qi + '"><span class="q-num">' + ar(qi + 1) + '</span><div class="q-body">' +
          '<h4>' + esc(q.stem) + '</h4><span class="q-type">' + qTypeName(q.type) + '</span>';
        if (q.type === 'mcq' || q.type === 'vocalize') {
          html += '<div class="opts' + (q.type === 'vocalize' ? ' opts--verse' : '') + '">';
          q.options.forEach(function (o, oi) {
            html += '<button class="opt" type="button" data-q="' + qi + '" data-o="' + oi + '"><i></i>' + esc(o) + '</button>';
          });
          html += '</div>';
        } else if (q.type === 'irab-fields') {
          html += '<div class="fq">' + q.fields.map(function (f, fi) {
            return '<div class="fq-cell"><span class="fq-label">' + esc(f.label) + '</span><div class="fq-chips">' +
              f.options.map(function (o, oi) {
                return '<button class="fq-chip" type="button" data-q="' + qi + '" data-f="' + fi + '" data-o="' + oi + '">' + esc(o) + '</button>';
              }).join('') + '</div></div>';
          }).join('') + '</div>' +
            '<div class="q-foot"><button class="btn btn--ghost btn--sm" type="button" data-fcheck="' + qi + '">تحقّق</button>' +
            '<span class="q-res" data-fres="' + qi + '"></span></div>';
        } else {
          html += '<div class="short"><textarea rows="3" placeholder="اكتب إجابتك…" aria-label="إجابتك"></textarea></div>' +
            '<div class="q-foot"><button class="btn btn--ghost btn--sm" type="button" data-scheck="' + qi + '">تحقّق من الإجابة</button>' +
            '<span class="q-res" data-sres="' + qi + '"></span></div>' +
            '<p class="q-foot">إجابة قصيرة · تُراجع مع معايير التصحيح</p>';
        }
        html += '</div></div>';
      });
      html += '<div class="qs-submit"><p>راجع إجاباتك قبل التسليم. التسليم يسجّل المحاولة في «تقدمي».</p>' +
        '<div style="display:flex;align-items:center;gap:var(--s4);flex-wrap:wrap">' +
        '<span class="qs-result" data-subres></span>' +
        '<button class="btn btn--gold" type="button" id="submitQs">تسليم الإجابات</button></div></div>';
      $('#lQs').innerHTML = html;

      $$('.opt[data-q]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var qi = +btn.dataset.q, oi = +btn.dataset.o;
          $$('.opt[data-q="' + qi + '"]').forEach(function (x) {
            x.classList.remove('sel', 'ok', 'no');
            var old = $('.opt-tag', x); if (old) old.remove();
          });
          btn.classList.add('sel');
          var ans = qs[qi].answer;
          if (ans != null) {
            var good = oi === ans;
            btn.classList.add(good ? 'ok' : 'no');
            var tag = document.createElement('span');
            tag.className = 'opt-tag ' + (good ? 'ok' : 'no');
            tag.textContent = good ? 'إجابة صحيحة' : 'إجابة غير صحيحة';
            btn.appendChild(tag);
          }
        });
      });
      $$('[data-fcheck]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var qi = +btn.dataset.fcheck, q = qs[qi], right = 0;
          q.fields.forEach(function (f, fi) {
            var chosen = $('.fq-chip[data-q="' + qi + '"][data-f="' + fi + '"].sel');
            if (chosen && +chosen.dataset.o === f.answer) { right++; chosen.classList.add('ok'); chosen.classList.remove('no'); }
            else if (chosen) { chosen.classList.add('no'); chosen.classList.remove('ok'); }
          });
          var res = $('[data-fres="' + qi + '"]');
          res.textContent = ar(right) + ' من ' + ar(q.fields.length) + ' حقول صحيحة';
          res.className = 'q-res ' + (right === q.fields.length ? 'ok' : 'no');
        });
      });
      $$('.fq-chip').forEach(function (c) {
        c.addEventListener('click', function () {
          $$('.fq-chip[data-q="' + c.dataset.q + '"][data-f="' + c.dataset.f + '"]').forEach(function (x) {
            x.classList.remove('sel', 'ok', 'no');
          });
          c.classList.add('sel');
        });
      });
      $$('[data-scheck]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var box = btn.closest('.q'), ta = $('textarea', box), res = $('[data-sres="' + btn.dataset.scheck + '"]');
          if (!ta.value.trim()) { res.textContent = 'اكتب إجابتك أولًا'; res.className = 'q-res no'; return; }
          res.textContent = 'تم الحفظ · هتُراجع على معايير التصحيح';
          res.className = 'q-res ok';
        });
      });
      var submit = $('#submitQs');
      if (submit) submit.addEventListener('click', function () {
        var answered = 0;
        qs.forEach(function (q, qi) {
          if ($('.opt[data-q="' + qi + '"].sel') || $('.fq-chip[data-q="' + qi + '"].sel')) answered++;
          else {
            var ta = $$('.q')[qi] && $('textarea', $$('.q')[qi]);
            if (ta && ta.value.trim()) answered++;
          }
        });
        var res = $('[data-subres]');
        res.textContent = 'أجبت ' + ar(answered) + ' من ' + ar(qs.length) + ' · التصحيح الآلي للأسئلة الموضوعية';
        submit.textContent = 'تم التسليم ✓';
        submit.disabled = true;
        var bar = $('.lh-prog i');
        if (bar) bar.style.width = '100%';
      });
    }

    function qTypeName(t) {
      return { mcq: 'اختيار من متعدد', vocalize: 'ضبط', 'irab-fields': 'إعراب · مطابقة حقول', short: 'إجابة قصيرة', highlight: 'تظليل' }[t] || 'سؤال';
    }
  }

  /* ======================================================================
     بنك الأسئلة
     ====================================================================== */
  var bankRoot = $('[data-page="bank"]');
  if (bankRoot) {
    var fEl = $('#filters');
    if (fEl) {
      var groups = [['unit', 'الوحدة'], ['type', 'النوع'], ['level', 'المستوى']];
      fEl.innerHTML = groups.map(function (g) {
        return '<div class="f-group"><span class="f-label">' + g[1] + '</span>' +
          D.bank.filters[g[0]].map(function (v, i) {
            return '<button class="f-btn" type="button" data-g="' + g[0] + '" data-v="' + v + '" aria-pressed="' + (i === 0) + '">' + v + '</button>';
          }).join('') + '</div>';
      }).join('') + '<span class="f-count" id="fCount">٠ سؤال</span>';
      $$('.f-btn', fEl).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.f-btn[data-g="' + b.dataset.g + '"]', fEl).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
        });
      });
    }
    var pv = $('#preview');
    if (pv) pv.addEventListener('click', function () {
      var rows = $('#skeleton');
      var on = rows.hasAttribute('hidden');
      if (on) rows.removeAttribute('hidden'); else rows.setAttribute('hidden', '');
      pv.textContent = on ? 'إخفاء الهيكل' : 'معاينة الهيكل';
    });
    fetch('content/bank.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var items = j.items || [];
      var n = items.length;
      var el = $('#bankCount'); if (el) el.textContent = ar(n);
      var fc = $('#fCount'); if (fc) fc.textContent = ar(n) + ' سؤال';
      var st = $('#qStat'); if (st && !n) st.textContent = 'بنك الأسئلة قيد الإدخال';
      if (!n) return;
      var box = $('.bank-list', bankRoot);
      if (!box) return;
      box.innerHTML = items.map(function (it, i) {
        var chips = [(it.unit ? 'الوحدة ' + ar(it.unit) : ''), it.type, it.level].filter(Boolean)
          .map(function (c) { return '<span class="chip chip--muted">' + esc(c) + '</span>'; }).join('');
        return '<div class="bank-row"><span class="bank-n">' + ar(i + 1) + '</span>' +
          '<span class="bank-stem">' + esc(it.stem || '—') + '</span>' +
          '<span class="bank-meta">' + chips + '</span></div>';
      }).join('');
    }).catch(function () {});
  }

  /* عدّاد البنك على الصفحات اللي مش صفحة البنك */
  if (!bankRoot && ($('#qCount') || $('#qStat'))) {
    fetch('content/bank.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var n = (j.items || []).length;
      var qc = $('#qCount'); if (qc) qc.textContent = ar(n);
      var st = $('#qStat'); if (st && !n) st.textContent = 'بنك الأسئلة قيد الإدخال';
    }).catch(function () {});
  }

  /* ======================================================================
     المعجم النحوي
     ====================================================================== */
  var gRoot = $('[data-page="glossary"]');
  if (gRoot) {
    fetch('content/glossary.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var terms = j.terms || [];
      if (!terms.length) return;
      var list = $('#gList'), cnt = $('#gCount'), q = $('#gSearch');
      function paint() {
        var s = (q && q.value || '').trim();
        var show = terms.filter(function (t) {
          return !s || (t.term + ' ' + (t.def || '') + ' ' + (t.example || '')).indexOf(s) > -1;
        });
        cnt.textContent = ar(show.length) + ' مصطلح';
        list.innerHTML = show.map(function (t) {
          return '<article class="g-term"><h3>' + esc(t.term) + '</h3>' +
            '<p class="g-def">' + esc(t.def || '—') + '</p>' +
            (t.example ? '<p class="g-ex"><span>مثال</span>' + esc(t.example) + '</p>' : '') +
            (t.where ? '<p class="g-where">' + esc(t.where) + '</p>' : '') + '</article>';
        }).join('') || '<div class="empty"><h3>لا نتيجة</h3><p>جرّب كلمة أخرى.</p></div>';
      }
      if (q) q.addEventListener('input', paint);
      paint();
    }).catch(function () {});
  }

  /* ======================================================================
     سجل التقدم
     ====================================================================== */
  var progRoot = $('[data-page="progress"]');
  if (progRoot) {
    var P = D.progress, demo = false;
    var all = [];
    (D.units || []).forEach(function (u) {
      (u.lessons || []).forEach(function (l) { all.push({ id: l.id, label: l.title, unit: u.n, kind: l.kind }); });
    });
    function paint() {
      var d = demo ? P.demo : P.empty;
      $('#stMinutes').textContent = ar(d.minutes);
      $('#stLessons').textContent = ar(d.lessonsRead) + ' / ' + ar(all.length);
      $('#stQuestions').textContent = ar(d.questions);
      $('#stAccuracy').textContent = d.accuracy ? ar(d.accuracy) + '٪' : '—';
      $('#stStreak').textContent = ar(d.streak);
      (D.units || []).forEach(function (u, i) {
        var v = d.units[i] || 0;
        var bar = $('#bar' + u.id + ' i'), val = $('#val' + u.id);
        if (bar) bar.style.width = v + '%';
        if (val) val.textContent = ar(v) + '٪';
      });
      var list = $('#lsList');
      if (!demo) {
        list.innerHTML = '<div class="empty" style="padding:var(--s6) var(--s5)"><div class="empty-d"></div>' +
          '<h3>لسه مفيش قراءة</h3><p>أول ما تفتح درس وتخلّصه، هيظهر هنا: الوقت، الدروس المكتملة، ودقة الأسئلة.</p></div>';
      } else {
        var states = ['done', 'done', 'part', 'none', 'none', 'none', 'none', 'none', 'none'];
        list.innerHTML = all.map(function (l, i) {
          var st = states[i] || 'none';
          return '<a class="ls-row" href="lesson.html?id=' + l.id + '"><span><b>' + esc(l.label) + '</b>' +
            '<em>الوحدة ' + l.unit + ' · ' + esc(l.kind) + '</em></span>' +
            '<span class="ls-st">' + (st === 'done' ? 'مكتمل' : st === 'part' ? 'قيد التقدم' : 'لم يبدأ') +
            '<i class="ls-dot ' + (st === 'none' ? '' : st) + '"></i></span></a>';
        }).join('');
      }
      var note = $('#demoNote');
      if (note) note.style.visibility = demo ? 'visible' : 'hidden';
    }
    var sw = $('#demoSwitch');
    if (sw) sw.addEventListener('click', function () { demo = !demo; sw.setAttribute('aria-pressed', demo); paint(); });
    paint();
  }

  /* ---------- أدوات الدرس: حجم الخط، المفضلة، الملاحظة ---------- */
  var fsBtns = $$('[data-fs-btn]');
  if (fsBtns.length) {
    var setFs = function (v) {
      document.documentElement.setAttribute('data-fs', v);
      try { localStorage.setItem('diwan-fs', v); } catch (e) {}
      fsBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.fsBtn === v); });
    };
    var savedFs = 'md';
    try { savedFs = localStorage.getItem('diwan-fs') || 'md'; } catch (e) {}
    setFs(savedFs);
    fsBtns.forEach(function (b) { b.addEventListener('click', function () { setFs(b.dataset.fsBtn); }); });
  }
  var favBtn = $('#favBtn');
  if (favBtn) {
    var favKey = 'diwan-fav-' + (new URLSearchParams(location.search).get('id') || 'u1-l1');
    try { if (localStorage.getItem(favKey)) { favBtn.setAttribute('aria-pressed', 'true'); favBtn.textContent = '\u2605'; } } catch (e) {}
    favBtn.addEventListener('click', function () {
      var on = favBtn.getAttribute('aria-pressed') !== 'true';
      favBtn.setAttribute('aria-pressed', on);
      favBtn.textContent = on ? '\u2605' : '\u2606';
      try { if (on) localStorage.setItem(favKey, '1'); else localStorage.removeItem(favKey); } catch (e) {}
    });
  }
  var noteBtn = $('#noteBtn'), notePanel = $('#notePanel'), noteText = $('#noteText');
  if (noteBtn && notePanel && noteText) {
    var nKey = 'diwan-note-' + (new URLSearchParams(location.search).get('id') || 'u1-l1');
    try { noteText.value = localStorage.getItem(nKey) || ''; } catch (e) {}
    noteBtn.addEventListener('click', function () {
      var open = notePanel.hasAttribute('hidden');
      if (open) notePanel.removeAttribute('hidden'); else notePanel.setAttribute('hidden', '');
      noteBtn.setAttribute('aria-pressed', open);
      if (open) noteText.focus();
    });
    noteText.addEventListener('input', function () { try { localStorage.setItem(nKey, noteText.value); } catch (e) {} });
  }

  /* ---------- مشروعي ---------- */  var projDone = $('#projDone');
  if (projDone) projDone.addEventListener('click', function () {
    projDone.classList.toggle('is-done');
    projDone.textContent = projDone.classList.contains('is-done') ? 'تم ✓' : 'تم · أنهيت المشروع';
  });

})();
