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
    return ps.length ? 'Từ ' + fmt(Math.min.apply(null, ps)) + ' / ' + vs[0].unit : 'Chờ công bố giá';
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
  function selSize() { var s = document.querySelector('input[name=size]:checked'), pe = document.querySelector('.pd .price'); if (s && pe && P[s.value]) pe.textContent = priceText(P[s.value]); }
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
  document.querySelectorAll('[data-zalo]').forEach(function (e) { e.textContent = D.site.zalo ? 'TROVA' : 'Đang cập nhật'; if (D.site.zalo) e.closest('a') && (e.closest('a').href = D.site.zalo); });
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
  // Form báo giá
  var q = document.getElementById('quote');
  if (q) q.addEventListener('submit', function (e) {
    e.preventDefault(); if (!q.checkValidity()) { q.reportValidity(); return; }
    q.outerHTML = '<div class="done"><h3>Đã ghi nhận yêu cầu báo giá</h3><p>TROVA sẽ liên hệ lại qua số điện thoại bạn để lại.</p><p class="warn">Bản chạy thử: yêu cầu chưa được gửi đi.</p></div>';
  });
  badge();
})();
