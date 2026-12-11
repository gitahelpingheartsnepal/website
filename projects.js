// Renders projects from data/projects.json (edited through Pages CMS).
(function () {
  var list = document.getElementById('projectList');
  var filters = document.getElementById('filters');
  var dialog = document.getElementById('projectDialog');
  var body = document.getElementById('dialogBody');
  var projects = [];
  var active = 'All';

  var CAT_NE = {
    'All': 'सबै', 'Blood donation': 'रक्तदान', 'Health': 'स्वास्थ्य',
    'Education': 'शिक्षा', 'Culture': 'संस्कृति', 'Social service': 'सामाजिक सेवा', 'Other': 'अन्य'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function bi(en, ne) {
    return '<span class="en">' + esc(en) + '</span><span class="ne">' + esc(ne || en) + '</span>';
  }
  function fmtDate(d) {
    if (!d) return '';
    var dt = new Date(d);
    return isNaN(dt) ? esc(d) : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function photosOf(p) {
    var arr = [];
    if (p.cover) arr.push(p.cover);
    (p.photos || []).forEach(function (x) {
      var src = typeof x === 'string' ? x : (x && (x.image || x.src));
      if (src && arr.indexOf(src) < 0) arr.push(src);
    });
    return arr;
  }
  function videoEmbed(url) {
    if (!url) return '';
    var m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
    if (m) return '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" title="Video" allowfullscreen loading="lazy"></iframe></div>';
    if (/facebook\.com|fb\.watch/.test(url)) {
      return '<div class="video"><iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(url) + '&show_text=false" title="Video" allowfullscreen loading="lazy"></iframe></div>';
    }
    return '<p><a class="btn btn-ghost" href="' + esc(url) + '" target="_blank" rel="noopener">▶ Watch video</a></p>';
  }

  function renderFilters() {
    var cats = ['All'];
    projects.forEach(function (p) { if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category); });
    if (cats.length < 3) { filters.innerHTML = ''; return; }
    filters.innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (c === active ? ' on' : '') + '" data-cat="' + esc(c) + '">' + bi(c, CAT_NE[c]) + '</button>';
    }).join('');
  }

  function renderList() {
    var shown = projects.filter(function (p) { return active === 'All' || p.category === active; });
    if (!shown.length) { list.innerHTML = '<p class="center muted">' + bi('Projects coming soon.', 'परियोजनाहरू छिट्टै।') + '</p>'; return; }
    list.innerHTML = shown.map(function (p) {
      var i = projects.indexOf(p), pics = photosOf(p), hasVideo = p.video_link || p.video_file;
      return '<article class="project" tabindex="0" data-i="' + i + '">' +
        '<div class="project-img">' + (pics[0] ? '<img src="' + esc(pics[0]) + '" alt="" loading="lazy">' : '<div class="noimg">❤</div>') +
        (hasVideo ? '<span class="badge">▶ Video</span>' : '') +
        (pics.length > 1 ? '<span class="badge right">' + pics.length + ' photos</span>' : '') + '</div>' +
        '<div class="project-body">' +
        (p.category ? '<p class="tag">' + bi(p.category, CAT_NE[p.category]) + '</p>' : '') +
        '<h3>' + bi(p.title, p.title_ne) + '</h3>' +
        '<p class="meta">' + [fmtDate(p.date), esc(p.location)].filter(Boolean).join(' · ') + '</p>' +
        '<p>' + bi(p.summary, p.summary_ne) + '</p>' +
        '</div></article>';
    }).join('');
  }

  function open(i) {
    var p = projects[i], pics = photosOf(p);
    body.innerHTML =
      (p.category ? '<p class="tag">' + bi(p.category, CAT_NE[p.category]) + '</p>' : '') +
      '<h2>' + bi(p.title, p.title_ne) + '</h2>' +
      '<p class="meta">' + [fmtDate(p.date), esc(p.location)].filter(Boolean).join(' · ') + '</p>' +
      '<p>' + bi(p.details || p.summary, p.details_ne || p.summary_ne) + '</p>' +
      videoEmbed(p.video_link) +
      (p.video_file ? '<div class="video"><video src="' + esc(p.video_file) + '" controls preload="metadata"></video></div>' : '') +
      (pics.length ? '<div class="dialog-photos">' + pics.map(function (s) {
        return '<a href="' + esc(s) + '" target="_blank" rel="noopener"><img src="' + esc(s) + '" alt="" loading="lazy"></a>';
      }).join('') + '</div>' : '');
    dialog.showModal();
  }

  list.addEventListener('click', function (e) {
    var card = e.target.closest('.project'); if (card) open(+card.dataset.i);
  });
  list.addEventListener('keydown', function (e) {
    var card = e.target.closest('.project'); if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+card.dataset.i); }
  });
  filters.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    active = b.dataset.cat; renderFilters(); renderList();
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog || e.target.hasAttribute('data-close')) dialog.close();
  });
  dialog.addEventListener('close', function () { body.innerHTML = ''; });

  fetch('data/projects.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      projects = (d.projects || []).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
      renderFilters(); renderList();
    })
    .catch(function () { list.innerHTML = '<p class="center muted">Could not load projects.</p>'; });
})();
