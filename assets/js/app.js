/* TROVA – giỏ hàng, đặt hàng (bản chạy thử, lưu trên trình duyệt, chưa có máy chủ) */
(function () {
  var D = window.TROVA || { products: [], site: {} };
  var P = {}; D.products.forEach(function (p) { P[p.code] = p; });
  var KEY = 'trova_cart', OKEY = 'trova_orders';
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function cart() { return load(KEY, {}); }
  function fmt(n) { return n.toLocaleString('vi-VN') + ' đ'; }
  function priceText(p) { return p.price ? fmt(p.price) + ' / ' + p.unit : 'Chờ công bố giá'; }
  // Mã có nhiều cỡ (vd WP01-5, WP01-20): giá hiển thị «Từ …» theo cỡ rẻ nhất
  function baseText(code) {
    var vs = D.products.filter(function (x) { return x.base === code; }); if (!vs.length) return null;
    var ps = vs.filter(function (x) { return x.price; }).map(function (x) { return x.price; });
    return ps.length ? (vs.length > 1 ? 'Từ ' : '') + fmt(Math.min.apply(null, ps)) + ' / ' + vs[0].unit : 'Chờ công bố giá';
  }
  function count() { var c = cart(), n = 0; for (var k in c) n += c[k]; return n; }
  function badge() { document.querySelectorAll('[data-cart-count]').forEach(function (e) { e.textContent = count(); }); }
  function toast(t) {
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 10);
    setTimeout(function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 300); }, 2200);
  }
  window.trovaAdd = function (code, qty) {
    qty = parseInt(qty || 1, 10); if (!(qty > 0)) qty = 1;
    var c = cart(); c[code] = (c[code] || 0) + qty; save(KEY, c); badge();
    toast('Đã thêm ' + qty + ' ' + P[code].unit + ' ' + (P[code].base ? P[code].pack.toLowerCase() + ' ' + P[code].base : code) + ' vào giỏ');
  };
  // Giá trên thẻ, trang sản phẩm
  document.querySelectorAll('[data-price]').forEach(function (e) { var k = e.getAttribute('data-price'), p = P[k]; if (p) e.textContent = priceText(p); else { var t = baseText(k); if (t) e.textContent = t; } });
  // Trang SP nhiều cỡ: giá chính theo cỡ đang chọn
  function face() { var b = document.querySelector('.thb button.on'); return b ? b.getAttribute('data-face') : 'truoc'; }
  function selSize() {
    var s = document.querySelector('input[name=size]:checked'), pe = document.querySelector('.pd .price'), im = document.querySelector('.pd-img2 img');
    if (s && pe && P[s.value]) pe.textContent = priceText(P[s.value]);
    if (!s || !im) return;
    var fs = {}; try { fs = JSON.parse(s.getAttribute('data-faces') || '{}'); } catch (e) {}
    var tb = document.querySelectorAll('.thb button'), cur = face(), keep = false;
    tb.forEach(function (x) { var u = fs[x.getAttribute('data-face')]; x.hidden = !u; if (u) { x.setAttribute('data-src', u); x.querySelector('img').src = u; if (x.getAttribute('data-face') === cur) keep = true; } });
    if (!keep) { cur = 'truoc'; tb.forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-face') === 'truoc'); }); }
    if (fs[cur]) im.src = fs[cur];
  }
  document.querySelectorAll('.thb button').forEach(function (b) { b.addEventListener('click', function () {
    document.querySelectorAll('.thb button').forEach(function (x) { x.classList.toggle('on', x === b); });
    var im = document.querySelector('.pd-img2 img'); if (im) im.src = b.getAttribute('data-src');
  }); });
  document.querySelectorAll('input[name=size]').forEach(function (i) { i.addEventListener('change', selSize); }); selSize();
  document.querySelectorAll('[data-add]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      var q = b.getAttribute('data-qty-from'); var qty = q ? document.querySelector(q).value : 1;
      var s = b.getAttribute('data-add-from'), se = s && document.querySelector(s);
      window.trovaAdd(se ? se.value : b.getAttribute('data-add'), qty);
    });
  });
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = document.querySelector(b.getAttribute('data-target')); var v = (parseInt(i.value, 10) || 1) + parseInt(b.getAttribute('data-step'), 10);
      i.value = Math.max(1, v);
    });
  });
  // Liên hệ
  document.querySelectorAll('[data-hotline]').forEach(function (e) { e.textContent = D.site.hotline || 'Đang cập nhật'; if (D.site.hotline) e.closest('a') && (e.closest('a').href = 'tel:' + D.site.hotline.replace(/\s/g, '')); });
  document.querySelectorAll('[data-zalo]').forEach(function (e) { e.textContent = D.site.zalo ? (D.site.hotline || 'TROVA') : 'Đang cập nhật'; if (D.site.zalo) e.closest('a') && (e.closest('a').href = D.site.zalo); });
  // Thanh tab trang SP: dính dưới đầu trang, tô tab của mục đang xem
  var pt = document.querySelector('.ptab');
  if (pt) {
    var hd = document.querySelector('header.site');
    var setH = function () { if (hd) document.documentElement.style.setProperty('--hh', hd.offsetHeight + 'px'); };
    setH(); window.addEventListener('resize', setH);
    var links = pt.querySelectorAll('a'), secs = [].map.call(links, function (l) { return document.querySelector(l.getAttribute('href')); });
    var onS = function () {
      var y = window.scrollY + (hd ? hd.offsetHeight : 0) + pt.offsetHeight + 20, k = -1;
      secs.forEach(function (s, i) { if (s && s.offsetTop <= y) k = i; });
      links.forEach(function (l, i) { l.classList.toggle('on', i === k); });
      if (k >= 0) { var a = links[k]; if (a.offsetLeft < pt.firstElementChild.scrollLeft || a.offsetLeft + a.offsetWidth > pt.firstElementChild.scrollLeft + pt.firstElementChild.clientWidth) pt.firstElementChild.scrollLeft = a.offsetLeft - 16; }
    };
    window.addEventListener('scroll', onS, { passive: true }); onS();
  }
  // Công cụ tính vật tư (trang chủ). Định mức theo TDS, mỗi hạng mục một số, chưa cộng hao hụt.
  var cl = document.getElementById('calc'), CD = window.TROVA_CALC;
  if (cl && CD) {
    var $ = function (i) { return document.getElementById(i); }, nf = function (x) { return (Math.round(x * 100) / 100).toLocaleString('vi-VN'); };
    $('cp').innerHTML = CD.map(function (d, i) { return '<option value="' + i + '">' + d.n + ' · ' + d.s + '</option>'; }).join('');
    var setP = function () {
      var d = CD[$('cp').value];
      $('co').innerHTML = d.o.map(function (o, i) { return '<option value="' + i + '">' + o[0] + '</option>'; }).join('');
      $('cow').style.display = d.o.length > 1 ? '' : 'none';
      $('ctw').style.display = d.t ? '' : 'none';
      if (d.t) { $('ct').value = d.t[2]; $('ct').min = d.t[0]; $('ct').max = d.t[1]; }
      if (!$('cg').hasAttribute('data-keep')) $('cg').href = 'san-pham/' + ({ TA: 'vua-dan-gach', WP: 'chong-tham', MOTA: 'vua-xay-to', FINI: 'bot-tret', SL: 'vua-tu-san-phang' })[d.c.replace(/\d+$/, '')] + '/' + d.c.toLowerCase() + '/index.html';
      run();
    };
    // 15/12: thành tiền theo giá niêm yết (data.js); thiếu giá một cỡ → giữ câu chờ giá
    var money = function (items) {
      var m = $('cm'); if (!m) return; var t = 0, ok = true;
      items.forEach(function (it) { if (!it[0]) return; var pr = (P[it[1]] || P[it[1].replace(/-[\d,]+$/, '')] || {}).price; if (pr) t += it[0] * pr; else ok = false; });
      m.textContent = ok && t ? 'Thành tiền tạm tính: ' + t.toLocaleString('vi-VN') + ' đ (đã gồm VAT, chưa gồm phí giao)' : 'Thành tiền: hiện khi TROVA công bố giá.';
    };
    var run = function () {
      var d = CD[$('cp').value], A = parseFloat($('ca').value) || 0, T = parseFloat($('ct').value) || 0, o = d.o[$('co').value || 0], hi, how;  // 23/12 (Tín): mỗi hạng mục MỘT số định mức (số giữa khoảng TDS, tính ở gen.py calc_data)
      if (!(A > 0)) { $('cr').textContent = '…'; $('cd').textContent = 'Nhập diện tích'; return; }
      if (d.m === 'vol') {
        var L = A * T;
        var n = Math.ceil(L / d.y);
        $('cr').textContent = n + ' ' + d.u + ' ' + d.p[0] + ' kg';
        $('cd').textContent = nf(L) + ' lít vữa (' + nf(A) + ' m² × ' + nf(T) + ' mm), mỗi bao ~' + nf(d.y) + ' lít vữa. Chưa tính hao hụt.';
        money([[n, d.c]]);
        return;
      }
      var f = d.m === 'mm' ? T : 1; hi = A * o[1] * f;
      how = 'định mức ' + (Math.round(o[1] * 1000) / 1000).toLocaleString('vi-VN') + ' kg/m²' + (d.m === 'mm' ? '/mm × ' + nf(T) + ' mm' : '') + (d.o.length > 1 ? ' cho ' + o[0] : '');
      var big = d.p[0], sm = d.p[1], txt;
      if (sm) { var nb = Math.floor(hi / big), ns = Math.ceil((hi - nb * big) / sm - 1e-9); if (ns * sm >= big) { nb++; ns = 0; } txt = [nb ? nb + ' ' + d.u + ' ' + big + ' kg' : '', ns ? ns + ' ' + d.u + ' ' + sm + ' kg' : ''].filter(Boolean).join(' + ') || '1 ' + d.u + ' ' + sm + ' kg'; }
      else txt = Math.max(1, Math.ceil(hi / big - 1e-9)) + ' ' + d.u + ' ' + big + ' kg';
      $('cr').textContent = txt;
      if (sm) money([[nb, d.c + '-' + big], [ns, d.c + '-' + sm]]); else money([[Math.max(1, Math.ceil(hi / big - 1e-9)), d.k || d.c]]);
      $('cd').textContent = 'Cần ' + nf(hi) + ' kg (' + how + '). Chưa cộng hao hụt.';
    };
    $('cp').addEventListener('change', setP); ['co', 'ca', 'ct'].forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
    setP();
  }
  // Menu thả ngang: Sản phẩm, Theo hạng mục (rê chuột hoặc bấm lần 1 để mở, bấm lần 2 để vào trang)
  var mlinks = document.querySelectorAll('header nav a[data-mega]'), mT;
  if (mlinks.length) {
    var hdr = document.querySelector('header.site');
    var closeM = function () { document.querySelectorAll('.mega.open').forEach(function (m) { m.classList.remove('open'); }); mlinks.forEach(function (l) { l.setAttribute('aria-expanded', 'false'); l.classList.remove('mo'); }); };
    var openM = function (l) { clearTimeout(mT); closeM(); var m = document.getElementById(l.getAttribute('data-mega')); if (m) { m.classList.add('open'); l.setAttribute('aria-expanded', 'true'); l.classList.add('mo'); } };
    mlinks.forEach(function (l) {
      l.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) openM(l); });
      l.addEventListener('click', function (ev) { if (l.getAttribute('aria-expanded') !== 'true') { ev.preventDefault(); openM(l); } });
    });
    document.querySelectorAll('header nav a:not([data-mega])').forEach(function (l) { l.addEventListener('mouseenter', closeM); });
    hdr.addEventListener('mouseleave', function () { mT = setTimeout(closeM, 250); });
    hdr.addEventListener('mouseenter', function () { clearTimeout(mT); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeM(); });
    document.addEventListener('click', function (ev) { if (!hdr.contains(ev.target)) closeM(); });
  }
  // Menu điện thoại
  var bg = document.querySelector('.burger');
  if (bg) bg.addEventListener('click', function () { document.body.classList.toggle('menu-on'); });

  // Trang giỏ hàng
  function renderCart(box) {
    var c = cart(), rows = '', sub = 0, unknown = false, n = 0;
    Object.keys(c).forEach(function (k) {
      var p = P[k]; if (!p) return; n++;
      var line = p.price ? p.price * c[k] : null; if (line === null) unknown = true; else sub += line;
      rows += '<tr><td><b class="code">' + k + '</b><br>' + p.name + '<br><small>' + (p.pack || 'Quy cách đang cập nhật') + '</small></td>' +
        '<td>' + priceText(p) + '</td>' +
        '<td><div class="qty"><button data-d="' + k + '" data-v="-1" aria-label="Giảm">−</button><span>' + c[k] + '</span><button data-d="' + k + '" data-v="1" aria-label="Tăng">+</button></div></td>' +
        '<td>' + (line === null ? 'Chờ giá' : fmt(line)) + '</td><td><button class="rm" data-rm="' + k + '" aria-label="Xóa">✕</button></td></tr>';
    });
    if (!n) { box.innerHTML = '<div class="empty"><p>Giỏ hàng đang trống.</p><a class="btn p" href="' + box.getAttribute('data-shop') + '">Xem sản phẩm</a></div>'; return; }
    box.innerHTML = '<table class="cart-t"><thead><tr><th>Sản phẩm</th><th>Đơn giá</th><th>Số lượng</th><th>Thành tiền</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="cart-sum"><div><span>Tạm tính</span><b>' + (unknown ? (sub ? fmt(sub) + ' + mã chờ giá' : 'Chờ công bố giá') : fmt(sub)) + '</b></div>' +
      '<div><span>Phí giao hàng</span><b>TROVA báo theo địa chỉ</b></div>' +
      '<a class="btn p" href="' + box.getAttribute('data-checkout') + '">Tiến hành đặt hàng</a></div>';
    box.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { var c = cart(), k = b.getAttribute('data-d'); c[k] = Math.max(1, c[k] + parseInt(b.getAttribute('data-v'), 10)); save(KEY, c); badge(); renderCart(box); }; });
    box.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { var c = cart(); delete c[b.getAttribute('data-rm')]; save(KEY, c); badge(); renderCart(box); }; });
  }
  var cb = document.getElementById('cart'); if (cb) renderCart(cb);

  // Trang thanh toán
  var co = document.getElementById('checkout');
  if (co) {
    var c = cart(), list = '', n = 0;
    Object.keys(c).forEach(function (k) { if (P[k]) { n++; list += '<li><span>' + k + ' · ' + P[k].name + ' × ' + c[k] + '</span><b>' + (P[k].price ? fmt(P[k].price * c[k]) : 'Chờ giá') + '</b></li>'; } });
    document.getElementById('co-items').innerHTML = n ? list : '<li>Giỏ hàng trống.</li>';
    co.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!n) { toast('Giỏ hàng đang trống'); return; }
      if (!co.checkValidity()) { co.reportValidity(); return; }
      var d = new Date(), id = 'TV' + String(d.getFullYear()).slice(2) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '-' + Math.floor(1000 + Math.random() * 9000);
      var f = new FormData(co), o = { id: id, at: d.toISOString(), items: c, status: 'Chờ TROVA xác nhận phí giao' };
      f.forEach(function (v, k) { o[k] = v; });
      var os = load(OKEY, []); os.push(o); save(OKEY, os); save(KEY, {}); badge();
      document.getElementById('co-wrap').innerHTML = '<div class="done"><div class="eyebrow">Đã ghi nhận đơn</div><h2>Mã đơn ' + id + '</h2>' +
        '<p>TROVA sẽ liên hệ số ' + o.phone + ' để xác nhận phí giao và thời gian giao trước khi bạn thanh toán.</p>' +
        '<p class="warn">Bản chạy thử: đơn chỉ lưu trên trình duyệt này, chưa gửi tới TROVA.</p></div>';
      window.scrollTo(0, 0);
    });
  }
  // Tra cứu đơn
  var tc = document.getElementById('track');
  if (tc) tc.addEventListener('submit', function (e) {
    e.preventDefault(); var id = tc.id_.value.trim().toUpperCase(), ph = tc.phone.value.replace(/\s/g, '');
    var o = load(OKEY, []).filter(function (x) { return x.id === id && x.phone.replace(/\s/g, '') === ph; })[0];
    document.getElementById('track-r').innerHTML = o ? '<div class="done"><b>Đơn ' + o.id + '</b><p>Trạng thái: ' + o.status + '</p><p>Đặt lúc ' + new Date(o.at).toLocaleString('vi-VN') + '</p></div>'
      : '<p class="warn">Không tìm thấy đơn. Kiểm tra lại mã đơn và số điện thoại.</p>';
  });
  // 15/12: gửi form về Google Trang tính (Apps Script); lỗi mạng hoặc chưa cấu hình → mở email soạn sẵn
  var sendForm = function (fields, subject, body, done) {
    var mail = function () { location.href = 'mailto:trovavietnam@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); done(false); };
    if (!window.TROVA_FORM || !window.fetch) return mail();
    fields.page = location.href;
    fetch(window.TROVA_FORM, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(fields) }).then(function () { done(true); }, mail);
  };
  // Form báo giá
  var q = document.getElementById('quote');
  if (q) q.addEventListener('submit', function (e) {
    e.preventDefault(); if (!q.checkValidity()) { q.reportValidity(); return; }
    // Web tĩnh không có máy chủ nhận form (11/12): mở thư soạn sẵn gửi trovavietnam@gmail.com
    var v = function (n) { var x = q.querySelector('[name=' + n + ']'); return x ? x.value : ''; };
    var body = 'Họ tên: ' + v('name') + '\nĐiện thoại/Zalo: ' + v('phone') + '\nKhách hàng: ' + v('type') + '\nTỉnh/thành giao hàng: ' + v('province') + '\nSản phẩm quan tâm: ' + v('group') + '\n\n' + v('msg');
    var btn = q.querySelector('button'); if (btn) { btn.disabled = true; btn.textContent = 'Đang gửi…'; }
    sendForm({ loai: 'Liên hệ', name: v('name'), phone: v('phone'), type: v('type'), province: v('province'), group: v('group'), msg: v('msg'), web: v('web') }, 'Yêu cầu báo giá TROVA – ' + v('name'), body, function (ok) {
      q.outerHTML = ok ? '<div class="done"><h3>TROVA đã nhận yêu cầu</h3><p>Nhân viên tư vấn sẽ gọi lại cho bạn trong giờ làm việc (Thứ 2 – Thứ 7, 8:00 – 17:30). Cần gấp, gọi <a href="tel:0914765778"><b>0914 765 778</b></a>.</p></div>'
        : '<div class="done"><h3>Gửi email yêu cầu báo giá</h3><p>Ứng dụng email của bạn đã mở sẵn nội dung, bấm Gửi để TROVA nhận yêu cầu. Nếu không thấy email mở ra, gọi <a href="tel:0914765778"><b>0914 765 778</b></a> hoặc gửi tới <b>trovavietnam@gmail.com</b>.</p></div>';
    });
  });
  // Form «Yêu cầu tư vấn» trang SP (13/12): web tĩnh → mở thư soạn sẵn
  document.querySelectorAll('form.tvf').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
      var v = function (n) { return f.querySelector('[name=' + n + ']').value; }, sp = f.getAttribute('data-sp');
      var b = f.querySelector('button'); b.disabled = true; b.textContent = 'Đang gửi…';
      sendForm({ loai: 'Yêu cầu tư vấn', sp: sp, name: v('name'), phone: v('phone'), web: v('web') }, 'Yêu cầu tư vấn ' + sp, 'Sản phẩm: ' + sp + '\nHọ tên: ' + v('name') + '\nĐiện thoại: ' + v('phone') + '\nTrang: ' + location.href, function (ok) {
        f.innerHTML = ok ? '<b>TROVA đã nhận yêu cầu</b><span>Nhân viên tư vấn sẽ gọi lại trong giờ làm việc (Thứ 2 – Thứ 7, 8:00 – 17:30). Cần gấp, gọi <a href="tel:0914765778"><b>0914 765 778</b></a>.</span>'
          : '<b>Đã mở email yêu cầu tư vấn</b><span>Bấm Gửi trong ứng dụng email để TROVA nhận yêu cầu. Cần gấp, gọi <a href="tel:0914765778"><b>0914 765 778</b></a>.</span>';
      });
    });
  });
  badge();
  // Bộ đếm lượt truy cập chân trang (23/12): 1 lượt = 1 trình duyệt trong 30 phút; chỉ cộng trên trova.vn; lỗi thì ẩn ô đếm
  (function () {
    var box = document.querySelector('[data-vc]'); if (!box || !window.TROVA_FORM || navigator.webdriver) return;
    var live = /^(www\.)?trova\.vn$/.test(location.hostname), now = Date.now(), last = 0;
    try { last = +localStorage.getItem('trova_vc') || 0; } catch (e) { }
    var moi = live && now - last > 18e5;
    if (live) try { localStorage.setItem('trova_vc', now); } catch (e) { }
    fetch(window.TROVA_FORM + '?dem=' + (!live ? 'doc' : moi ? 'moi' : 'xem')).then(function (r) { return r.json(); }).then(function (d) {
      if (!(d.tong >= 0)) return;
      ['ngay', 'thang', 'tong'].forEach(function (k) { box.querySelector('[data-vc-' + k + ']').textContent = Number(d[k]).toLocaleString('vi-VN'); });
      box.hidden = false;
    }).catch(function () { });
  })();
})();
