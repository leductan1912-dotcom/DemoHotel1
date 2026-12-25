// @ts-nocheck
/* eslint-disable */
const { useState, useEffect, useMemo, useRef } = window.React;

// Xoá dữ liệu cũ từng lưu trong localStorage để chỉ dùng duy nhất data.json
['luxstay_data_v3', 'luxstay_db_ready', 'luxstay_wish_v3', 'luxstay_auth_v4'].forEach(k => {
  try { localStorage.removeItem(k); } catch {}
});
         
const todayStr = () => new Date().toISOString().slice(0, 10);   
const addDays = (d, days) => {                          
  const dt = new Date(d);
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);   
};
const nightsBetween = (a, b) => {
  if (!a || !b) return 0;
  const diff = (new Date(b) - new Date(a)) / 86400000;
  return diff > 0 ? Math.round(diff) : 0;
};
const fmt = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + '₫';

const STATUS_LABELS = { available: 'Trống', occupied: 'Đang ở', cleaning: 'Dọn dẹp', maintenance: 'Bảo trì' };
const BOOKING_LABELS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', 'checked-in': 'Đang ở', 'checked-out': 'Đã trả phòng', cancelled: 'Đã huỷ' };

const Icon = ({ name, size = 18 }) => {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></>,
    bed: <><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></>,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    check: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>,
    chart: <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    wallet: <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
    home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    ticket: <><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    mapPin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,
    tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></>,
    printer: <><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    award: <><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></>
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.bed}
    </svg>
  );
};

function nextPrefixedId(prefix, items) {
  const nums = (items || []).map(x => parseInt(String(x.id || '').replace(prefix, ''), 10) || 0);
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
}

function normalizeData(raw, fallback = null) {
  const def = fallback || {
    hotel: { name: 'LuxStay Resort & Spa', slogan: '', address: '', phone: '', email: '', stars: 5 },
    addons: [],
    vouchers: [],
    rooms: [],
    users: [],
    profiles: [],
    payments: [],
    contacts: [],
    reviews: []
  };
  if (!raw || !Array.isArray(raw.rooms)) return JSON.parse(JSON.stringify(def));

  const today = todayStr();
  const reviews = Array.isArray(raw.reviews) ? raw.reviews : (def.reviews || []);
  const fallbackImages = (def.rooms && def.rooms[0] && def.rooms[0].images) || [
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85'
  ];

  const rooms = raw.rooms.map(r => {
    const roomReviews = reviews.filter(rv => rv.roomId === r.id);
    const computedRating = roomReviews.length
      ? Number((roomReviews.reduce((s, rv) => s + Number(rv.rating || 5), 0) / roomReviews.length).toFixed(1))
      : (typeof r.rating === 'number' ? r.rating : 4.8);
    return {
      oldPrice: (r.price || 500000) + 100000,
      bed: '1 giường đôi',
      size: 30,
      view: 'Hướng biển',
      images: r.image ? [r.image] : fallbackImages,
      ...r,
      rating: computedRating,
      reviewsCount: roomReviews.length
    };
  });

  const validRoomIds = new Set(rooms.map(r => r.id));
  const rawUsers = Array.isArray(raw.users) ? raw.users : (def.users || []);
  const rawProfiles = Array.isArray(raw.profiles) ? raw.profiles : (def.profiles || []);

  const adminUsers = rawUsers.filter(u => u && u.role === 'admin');
  if (adminUsers.length === 0) {
    adminUsers.push({
      id: 'U000',
      account: 'admin',
      role: 'admin',
      name: 'Quản trị viên',
      email: 'admin@luxstay.vn',
      phone: '0236 3888 999',
      password: 'admin123',
      createdAt: '2025-01-01'
    });
  }

  const customers = (raw.customers || []).map(c => {
    const existingProfile = rawProfiles.find(pf => pf && pf.customerId === c.id);
    const existingUser = rawUsers.find(u => u && u.customerId === c.id);
    const rawWish = Array.isArray(c.wishlist)
      ? c.wishlist
      : (Array.isArray(existingProfile?.wishlist) ? existingProfile.wishlist : []);
    const wishlist = [...new Set(rawWish.filter(id => validRoomIds.has(id)))];
    return {
      password: existingUser?.password || '123456',
      tier: 'Thành viên',
      points: 0,
      ...c,
      wishlist
    };
  });

  const usedUsers = [...adminUsers];
  const customerUsers = customers.map(c => {
    const existing = rawUsers.find(u => u && u.customerId === c.id);
    const id = existing?.id || nextPrefixedId('U', usedUsers);
    const userRecord = {
      id,
      customerId: c.id,
      account: c.email || c.phone || c.id,
      role: 'customer',
      name: c.name,
      email: c.email || '',
      phone: c.phone || '',
      password: c.password || existing?.password || '123456',
      createdAt: existing?.createdAt || c.createdAt || today
    };
    usedUsers.push(userRecord);
    return userRecord;
  });
  const users = [...adminUsers, ...customerUsers];

  const usedProfiles = [];
  const profiles = customers.map(c => {
    const existing = rawProfiles.find(pf => pf && pf.customerId === c.id);
    const linkedUser = customerUsers.find(u => u.customerId === c.id);
    const id = existing?.id || nextPrefixedId('PF', usedProfiles);
    const profileRecord = {
      id,
      customerId: c.id,
      userId: linkedUser?.id || '',
      name: c.name,
      phone: c.phone || '',
      email: c.email || '',
      idCard: c.idCard || '',
      address: c.address || '',
      tier: c.tier || 'Thành viên',
      points: Number(c.points || 0),
      wishlist: c.wishlist || [],
      updatedAt: existing?.updatedAt || c.createdAt || today
    };
    usedProfiles.push(profileRecord);
    return profileRecord;
  });

  const bookings = (raw.bookings || []).map(b => ({
    paymentStatus: ['checked-in', 'checked-out'].includes(b.status) ? 'paid' : 'unpaid',
    paymentMethod: 'Tiền mặt tại khách sạn',
    source: 'admin',
    roomTotal: b.totalPrice,
    addonsTotal: 0,
    tax: 0,
    discount: 0,
    addonsSelected: [],
    voucherCode: '',
    ...b
  }));

  const rawPayments = Array.isArray(raw.payments) ? raw.payments : (def.payments || []);
  const usedPayments = [...rawPayments];
  const payments = bookings.map(b => {
    const existing = rawPayments.find(pm => pm && pm.bookingId === b.id);
    const id = existing?.id || nextPrefixedId('PM', usedPayments);
    const isCancelled = b.status === 'cancelled';
    const status = isCancelled ? 'cancelled' : (b.paymentStatus === 'paid' ? 'paid' : 'unpaid');
    const paidAt = b.paymentStatus === 'paid' ? (existing?.paidAt || b.createdAt || today) : null;
    const paymentRecord = {
      id,
      bookingId: b.id,
      customerId: b.customerId,
      roomId: b.roomId,
      amount: Number(b.totalPrice || 0),
      method: b.paymentMethod || 'Tiền mặt tại khách sạn',
      status,
      createdAt: existing?.createdAt || b.createdAt || today,
      paidAt
    };
    usedPayments.push(paymentRecord);
    return paymentRecord;
  });

  return {
    hotel: raw.hotel || def.hotel,
    addons: raw.addons || def.addons,
    vouchers: raw.vouchers || def.vouchers,
    rooms,
    customers,
    users,
    profiles,
    bookings,
    payments,
    contacts: Array.isArray(raw.contacts) ? raw.contacts : (def.contacts || []),
    reviews
  };
}

function Modal({ title, children, onClose, footer, size = '' }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal ${size}`} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div>{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, hint }) {
  return (
    <div className="stat-card">
      <div>
        <div className="label">{label}</div>
        <div className="value" style={{ color }}>{value}</div>
        {hint && <div className="hint">{hint}</div>}
      </div>
      <div className="stat-icon" style={{ background: color + '18', color }}><Icon name={icon} /></div>
    </div>
  );
}

function Stars({ rating }) {
  const full = Math.round(rating || 5);
  return (
    <span className="stars-row">
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ opacity: i <= full ? 1 : 0.25 }}><Icon name="star" size={13} /></span>
      ))}
    </span>
  );
}

// ================= LOGIN =================
function LoginPage({ data, onLogin, onRegister }) {
  const [role, setRole] = useState('customer');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ account: '', password: '', name: '', phone: '', email: '', idCard: '', address: '' });
  const [error, setError] = useState('');
  const setF = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (role === 'admin') {
      const acc = form.account.trim().toLowerCase();
      const adminUser = (data.users || []).find(u =>
        u.role === 'admin' &&
        ((u.account && u.account.toLowerCase() === acc) || (u.email && u.email.toLowerCase() === acc))
      );
      if (adminUser && adminUser.password === form.password) {
        onLogin({ role: 'admin', userId: adminUser.id, name: adminUser.name || 'Quản trị viên', account: adminUser.account });
      } else setError('Sai tài khoản quản trị (mặc định: admin / admin123)');
      return;
    }
    if (mode === 'login') {
      const acc = form.account.trim().toLowerCase();
      const cust = data.customers.find(c =>
        (c.email && c.email.toLowerCase() === acc) || c.phone === form.account.trim()
      );
      if (!cust) return setError('Không tìm thấy tài khoản Email/SĐT này');
      const linkedUser = (data.users || []).find(u => u.customerId === cust.id);
      const validPass = (cust.password || '123456') === form.password || (linkedUser && linkedUser.password === form.password);
      if (!validPass) return setError('Mật khẩu không đúng');
      onLogin({ role: 'customer', customerId: cust.id, name: cust.name });
    } else {
      if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) return setError('Nhập đủ Họ tên, SĐT, Email');
      if (form.password.length < 4) return setError('Mật khẩu tối thiểu 4 ký tự');
      const dup = data.customers.find(c => c.email.toLowerCase() === form.email.trim().toLowerCase() || c.phone === form.phone.trim());
      if (dup) return setError('Email hoặc SĐT đã đăng ký');
      const newCust = onRegister({
        name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(),
        password: form.password, idCard: form.idCard.trim(), address: form.address.trim(),
        tier: 'Thành viên', points: 0
      });
      onLogin({ role: 'customer', customerId: newCust.id, name: newCust.name });
    }
  };

  const quick = (email) => {
    const c = data.customers.find(x => x.email === email);
    if (c) onLogin({ role: 'customer', customerId: c.id, name: c.name });
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="auth-brand">
          <div className="auth-brand-icon" style={{ background: 'none' }}><img src="logo.svg" alt="LuxStay" width="64" height="64" /></div>
          <span className="serif">LuxStay</span>
        </div>
        <div>
          <h1 className="serif">Kỳ nghỉ thượng lưu<br/>bên vịnh biển Đà Nẵng</h1>
          <p>Đặt phòng trực tuyến dễ dàng, xác nhận tức thì, tích điểm đổi quà và tận hưởng dịch vụ 5 sao.</p>
          <div className="auth-badges">
            <div className="auth-badge">⭐ 5 sao quốc tế</div>
            <div className="auth-badge">🏖️ View vịnh biển 180°</div>
            <div className="auth-badge">🛡️ Miễn phí huỷ trước 24h</div>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.65)' }}>© 2025 LuxStay Resort & Spa</div>
      </div>

      <div className="auth-panel">
        <div className="auth-box">
          <h2>{mode === 'register' && role === 'customer' ? 'Tạo tài khoản khách hàng' : 'Chào mừng trở lại'}</h2>
          <div className="auth-sub">Đăng nhập để đặt phòng hoặc quản lý hệ thống khách sạn</div>

          <div className="role-tabs">
            <button type="button" className={`role-tab ${role === 'customer' ? 'active' : ''}`} onClick={() => { setRole('customer'); setMode('login'); setError(''); }}>
              <Icon name="user" size={15}/> Khách hàng
            </button>
            <button type="button" className={`role-tab ${role === 'admin' ? 'active' : ''}`} onClick={() => { setRole('admin'); setMode('login'); setError(''); }}>
              <Icon name="bed" size={15}/> Quản trị viên
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {role === 'customer' && mode === 'register' ? (
              <>
                <div className="form-group"><label>Họ và tên *</label>
                  <input value={form.name} onChange={e => setF('name', e.target.value)} placeholder="Nguyễn Văn A" required />
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Số điện thoại *</label>
                    <input value={form.phone} onChange={e => setF('phone', e.target.value)} placeholder="09xxxxxxxx" required />
                  </div>
                  <div className="form-group"><label>CCCD / CMND</label>
                    <input value={form.idCard} onChange={e => setF('idCard', e.target.value)} placeholder="001..." />
                  </div>
                </div>
                <div className="form-group"><label>Email *</label>
                  <input type="email" value={form.email} onChange={e => setF('email', e.target.value)} placeholder="khach@email.com" required />
                </div>
                <div className="form-group"><label>Địa chỉ</label>
                  <input value={form.address} onChange={e => setF('address', e.target.value)} placeholder="Thành phố..." />
                </div>
                <div className="form-group"><label>Mật khẩu *</label>
                  <input type="password" value={form.password} onChange={e => setF('password', e.target.value)} placeholder="Tối thiểu 4 ký tự" required />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>{role === 'admin' ? 'Tên đăng nhập' : 'Email hoặc Số điện thoại'}</label>
                  <input value={form.account} onChange={e => setF('account', e.target.value)} placeholder={role === 'admin' ? 'admin' : 'an@email.com hoặc 0901234567'} required />
                </div>
                <div className="form-group">
                  <label>Mật khẩu</label>
                  <input type="password" value={form.password} onChange={e => setF('password', e.target.value)} placeholder={role === 'admin' ? 'admin123' : '123456'} required />
                </div>
              </>
            )}
            {error && <div style={{ background:'#fee2e2', color:'#991b1b', padding:'10px 12px', borderRadius:10, fontSize:13, fontWeight:600, marginBottom:14 }}>{error}</div>}
            <button type="submit" className="btn btn-gold btn-lg btn-block">
              {role === 'customer' && mode === 'register' ? 'Đăng ký & Đăng nhập' : 'Đăng nhập ngay'}
            </button>
          </form>

          {role === 'customer' && (
            <div className="auth-footer">
              {mode === 'login' ? (
                <>Chưa có tài khoản? <button className="link-btn" onClick={() => { setMode('register'); setError(''); }}>Đăng ký ngay</button></>
              ) : (
                <>Đã có tài khoản? <button className="link-btn" onClick={() => { setMode('login'); setError(''); }}>Đăng nhập</button></>
              )}
            </div>
          )}

          {role === 'admin' && (
            <div className="demo-box">
              <b>Tài khoản quản trị demo:</b> admin / admin123
              <div className="demo-btns">
                <button className="btn btn-outline btn-sm" type="button" onClick={() => setForm({ ...form, account: 'admin', password: 'admin123' })}>Điền nhanh Admin</button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ================= INVOICE =================
function InvoiceModal({ booking, room, customer, hotel, onClose }) {
  if (!booking) return null;
  return (
    <Modal title={`Hoá đơn ${booking.id}`} onClose={onClose} size="modal-lg"
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Đóng</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Icon name="printer" size={15}/> In hoá đơn</button>
      </>}
    >
      <div className="invoice-box">
        <div className="invoice-head">
          <div>
            <div className="serif" style={{ fontSize: 22, fontWeight: 800 }}>{hotel.name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>{hotel.address}</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>Hotline: {hotel.phone}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>HOÁ ĐƠN ĐẶT PHÒNG</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Mã: <b>{booking.id}</b></div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Ngày tạo: {booking.createdAt}</div>
          </div>
        </div>
        <div className="invoice-row"><span>Khách hàng:</span><b>{customer?.name} ({customer?.phone})</b></div>
        <div className="invoice-row"><span>Phòng:</span><b>Phòng {room?.number} — {room?.type}</b></div>
        <div className="invoice-row"><span>Thời gian lưu trú:</span><b>{booking.checkIn} → {booking.checkOut} ({nightsBetween(booking.checkIn, booking.checkOut)} đêm)</b></div>
        <div className="invoice-row"><span>Số khách:</span><b>{booking.guests} khách</b></div>
        <div className="invoice-row"><span>Phương thức thanh toán:</span><b>{booking.paymentMethod}</b></div>
        <div className="invoice-row"><span>Trạng thái thanh toán:</span>
          <span className={`badge badge-${booking.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>{booking.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</span>
        </div>
        <hr style={{ margin: '14px 0', border: 'none', borderTop: '1px dashed #cbd5e1' }} />
        <div className="invoice-row"><span>Tiền phòng ({nightsBetween(booking.checkIn, booking.checkOut)} đêm)</span><span>{fmt(booking.roomTotal)}</span></div>
        {booking.addonsTotal > 0 && <div className="invoice-row"><span>Dịch vụ thêm</span><span>{fmt(booking.addonsTotal)}</span></div>}
        <div className="invoice-row"><span>Thuế VAT (8%)</span><span>{fmt(booking.tax)}</span></div>
        {booking.discount > 0 && <div className="invoice-row" style={{ color: 'var(--emerald)' }}><span>Giảm giá {booking.voucherCode ? `(${booking.voucherCode})` : ''}</span><span>-{fmt(booking.discount)}</span></div>}
        <div className="invoice-row" style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)', borderTop: '1.5px solid #cbd5e1', paddingTop: 10, marginTop: 8 }}>
          <span>TỔNG CỘNG</span><span>{fmt(booking.totalPrice)}</span>
        </div>
        {booking.notes && <div style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>Ghi chú: {booking.notes}</div>}
      </div>
    </Modal>
  );
}

// ================= ROOM DETAIL MODAL =================
function RoomDetailModal({ room, reviews, onClose, onBook }) {
  const [activeImg, setActiveImg] = useState(0);
  if (!room) return null;
  const imgs = room.images || [];
  const roomReviews = (reviews || []).filter(r => r.roomId === room.id);
  return (
    <Modal title={`Phòng ${room.number} — ${room.type}`} onClose={onClose} size="modal-xl"
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Đóng</button>
        {onBook && <button className="btn btn-gold" onClick={() => onBook(room)}>Đặt phòng này</button>}
      </>}
    >
      <img className="gallery-main" src={imgs[activeImg] || imgs[0]} alt={room.number} />
      {imgs.length > 1 && (
        <div className="gallery-thumbs">
          {imgs.map((src, idx) => (
            <img key={idx} src={src} className={`gallery-thumb ${activeImg === idx ? 'active' : ''}`} onClick={() => setActiveImg(idx)} alt="" />
          ))}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
        <div>
          <span className="rating-pill"><Icon name="star" size={12}/> {room.rating}</span>
          <span style={{ fontSize: 13, color: 'var(--muted)', marginLeft: 8 }}>({room.reviewsCount} đánh giá)</span>
        </div>
        <div>
          <span className="room-old-price">{fmt(room.oldPrice)}</span>{' '}
          <span className="room-price">{fmt(room.price)}</span> <span className="room-unit">/ đêm</span>
        </div>
      </div>
      <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.65, marginBottom: 14 }}>{room.description}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, marginBottom: 14 }}>
        <div className="amenity-chip">🛏️ {room.bed}</div>
        <div className="amenity-chip">📐 {room.size} m²</div>
        <div className="amenity-chip">👥 Tối đa {room.capacity} khách</div>
        <div className="amenity-chip">🌅 {room.view}</div>
      </div>
      <div className="amenities" style={{ marginBottom: 16 }}>
        {(room.amenities || []).map(a => <span key={a} className="amenity-chip">{a}</span>)}
      </div>
      <div style={{ fontWeight: 800, marginBottom: 8 }}>Đánh giá khách hàng ({roomReviews.length})</div>
      {roomReviews.length === 0 ? <div className="empty" style={{ padding: 16 }}>Chưa có đánh giá</div> :
        roomReviews.map(rv => (
          <div key={rv.id} className="review-item">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <b>{rv.customerName}</b>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>{rv.date}</span>
            </div>
            <Stars rating={rv.rating} />
            <div style={{ fontSize: 13.5, color: '#334155', marginTop: 4 }}>{rv.comment}</div>
          </div>
        ))
      }
    </Modal>
  );
}

// ================= ADMIN APP =================
function AdminApp({ data, setData, onResetData, auth, onLogout, toast, confirmAction }) {
  const [page, setPage] = useState('dashboard');
  const today = todayStr();
  const tomorrow = addDays(today, 1);

  const [roomModal, setRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [roomForm, setRoomForm] = useState({ number:'', type:'Standard', floor:1, price:600000, oldPrice:750000, capacity:2, bed:'1 giường Queen', size:30, view:'Hướng biển', rating:4.8, status:'available', amenities:'', images:'', description:'' });

  const [custModal, setCustModal] = useState(false);
  const [editingCust, setEditingCust] = useState(null);
  const [custForm, setCustForm] = useState({ name:'', phone:'', email:'', password:'123456', idCard:'', address:'', tier:'Thành viên', points:0 });

  const [bookModal, setBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [bookForm, setBookForm] = useState({ customerId:'', roomId:'', checkIn: today, checkOut: tomorrow, guests:1, status:'pending', paymentStatus:'unpaid', paymentMethod:'Tiền mặt tại khách sạn', notes:'' });

  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [detailRoom, setDetailRoom] = useState(null);

  const [roomFilter, setRoomFilter] = useState('all');
  const [roomSearch, setRoomSearch] = useState('');
  const [bookFilter, setBookFilter] = useState('all');
  const [custSearch, setCustSearch] = useState('');

  const genId = (prefix, arr) => {
    const nums = arr.map(x => parseInt(String(x.id).replace(prefix, '')) || 0);
    const max = nums.length ? Math.max(...nums) : 0;
    return `${prefix}${String(max + 1).padStart(3, '0')}`;
  };

  const isRoomAvailable = (roomId, checkIn, checkOut, excludeId = null) => {
    return !data.bookings.some(b =>
      b.roomId === roomId && b.id !== excludeId &&
      !['cancelled','checked-out'].includes(b.status) &&
      new Date(b.checkIn) < new Date(checkOut) &&
      new Date(b.checkOut) > new Date(checkIn)
    );
  };

  // ROOMS
  const openAddRoom = () => {
    setEditingRoom(null);
    setRoomForm({ number:'', type:'Standard', floor:1, price:600000, oldPrice:750000, capacity:2, bed:'1 giường Queen', size:30, view:'Hướng biển', rating:4.8, status:'available', amenities:'WiFi tốc độ cao, Smart TV, Điều hoà', images:'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85', description:'' });
    setRoomModal(true);
  };
  const openEditRoom = (r) => {
    setEditingRoom(r);
    setRoomForm({ ...r, amenities: (r.amenities || []).join(', '), images: (r.images || []).join('\n') });
    setRoomModal(true);
  };
  const saveRoom = () => {
    if (!roomForm.number.trim()) return toast('Nhập số phòng', 'error');
    const images = String(roomForm.images || '').split('\n').map(s => s.trim()).filter(Boolean);
    const payload = {
      ...roomForm,
      floor: Number(roomForm.floor),
      price: Number(roomForm.price),
      oldPrice: Number(roomForm.oldPrice),
      capacity: Number(roomForm.capacity),
      size: Number(roomForm.size),
      rating: Number(roomForm.rating),
      amenities: String(roomForm.amenities || '').split(',').map(x => x.trim()).filter(Boolean),
      images: images.length ? images : ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85']
    };
    if (editingRoom) {
      setData(p => ({ ...p, rooms: p.rooms.map(r => r.id === editingRoom.id ? { ...r, ...payload } : r) }));
      toast('Đã cập nhật phòng');
    } else {
      const id = 'R' + payload.number.trim();
      if (data.rooms.some(r => r.id === id)) return toast('Số phòng đã tồn tại', 'error');
      setData(p => ({ ...p, rooms: [...p.rooms, { ...payload, id }] }));
      toast('Đã thêm phòng mới');
    }
    setRoomModal(false);
  };
  const deleteRoom = (id) => confirmAction('Xoá phòng này?', () => {
    setData(p => ({ ...p, rooms: p.rooms.filter(r => r.id !== id) }));
    toast('Đã xoá phòng');
  });
  const setRoomStatus = (id, status) => {
    setData(p => ({ ...p, rooms: p.rooms.map(r => r.id === id ? { ...r, status } : r) }));
    toast('Đã đổi trạng thái phòng');
  };

  // CUSTOMERS
  const openAddCust = () => { setEditingCust(null); setCustForm({ name:'', phone:'', email:'', password:'123456', idCard:'', address:'', tier:'Thành viên', points:0 }); setCustModal(true); };
  const openEditCust = (c) => { setEditingCust(c); setCustForm(c); setCustModal(true); };
  const saveCust = () => {
    if (!custForm.name.trim() || !custForm.phone.trim()) return toast('Nhập tên và SĐT', 'error');
    if (editingCust) {
      setData(p => ({ ...p, customers: p.customers.map(c => c.id === editingCust.id ? { ...c, ...custForm } : c) }));
      toast('Đã cập nhật khách hàng');
    } else {
      setData(p => ({ ...p, customers: [...p.customers, { ...custForm, points: Number(custForm.points||0), id: genId('C', p.customers), createdAt: today }] }));
      toast('Đã thêm khách hàng');
    }
    setCustModal(false);
  };
  const deleteCust = (id) => {
    if (data.bookings.some(b => b.customerId === id)) return toast('Không thể xoá: khách còn đặt phòng', 'error');
    confirmAction('Xoá khách hàng này?', () => {
      setData(p => ({ ...p, customers: p.customers.filter(c => c.id !== id) }));
      toast('Đã xoá khách hàng');
    });
  };

  // BOOKINGS
  const nights = nightsBetween(bookForm.checkIn, bookForm.checkOut);
  const selectedRoom = data.rooms.find(r => r.id === bookForm.roomId);
  const roomTotal = nights * (selectedRoom?.price || 0);
  const tax = Math.round(roomTotal * 0.08);
  const totalPrice = roomTotal + tax;

  const availableRooms = data.rooms.filter(r =>
    r.status !== 'maintenance' && isRoomAvailable(r.id, bookForm.checkIn, bookForm.checkOut, editingBook?.id)
  );

  const openAddBook = () => {
    setEditingBook(null);
    setBookForm({ customerId: data.customers[0]?.id || '', roomId:'', checkIn: today, checkOut: tomorrow, guests:1, status:'pending', paymentStatus:'unpaid', paymentMethod:'Tiền mặt tại khách sạn', notes:'' });
    setBookModal(true);
  };
  const openEditBook = (b) => { setEditingBook(b); setBookForm(b); setBookModal(true); };
  const saveBook = () => {
    if (!bookForm.customerId) return toast('Chọn khách hàng', 'error');
    if (!bookForm.roomId) return toast('Chọn phòng', 'error');
    if (nights <= 0) return toast('Ngày trả phải sau ngày nhận', 'error');
    if (editingBook) {
      setData(p => ({ ...p, bookings: p.bookings.map(b => b.id === editingBook.id ? { ...b, ...bookForm, guests: Number(bookForm.guests) } : b) }));
      toast('Đã cập nhật đặt phòng');
    } else {
      const payload = {
        ...bookForm, guests: Number(bookForm.guests),
        roomTotal, addonsTotal: 0, tax, discount: 0, totalPrice,
        addonsSelected: [], voucherCode: '',
        id: genId('BK', data.bookings), createdAt: today, source: 'admin'
      };
      setData(p => ({ ...p, bookings: [...p.bookings, payload] }));
      toast('Đã tạo đặt phòng');
    }
    setBookModal(false);
  };
  const deleteBook = (id) => confirmAction('Xoá đặt phòng này?', () => {
    setData(p => ({ ...p, bookings: p.bookings.filter(b => b.id !== id) }));
    toast('Đã xoá đặt phòng');
  });
  const cancelBook = (id) => confirmAction('Huỷ đặt phòng này?', () => {
    setData(p => {
      const b = p.bookings.find(x => x.id === id);
      const wasIn = b?.status === 'checked-in';
      return {
        ...p,
        bookings: p.bookings.map(x => x.id === id ? { ...x, status: 'cancelled' } : x),
        rooms: wasIn ? p.rooms.map(r => r.id === b.roomId ? { ...r, status: 'available' } : r) : p.rooms
      };
    });
    toast('Đã huỷ đặt phòng');
  });
  const doConfirm = (id) => confirmAction('Xác nhận đơn đặt phòng này?', () => {
    setData(p => ({ ...p, bookings: p.bookings.map(b => b.id === id ? { ...b, status: 'confirmed' } : b) }));
    toast('Đã xác nhận đặt phòng');
  });
  const doMarkPaid = (id) => {
    setData(p => ({ ...p, bookings: p.bookings.map(b => b.id === id ? { ...b, paymentStatus: 'paid' } : b) }));
    toast('Đã đánh dấu thanh toán');
  };
  const doCheckIn = (id) => confirmAction('Xác nhận Check-in cho đơn này?', () => {
    setData(p => {
      const b = p.bookings.find(x => x.id === id);
      return {
        ...p,
        bookings: p.bookings.map(x => x.id === id ? { ...x, status: 'checked-in', paymentStatus: 'paid' } : x),
        rooms: p.rooms.map(r => r.id === b.roomId ? { ...r, status: 'occupied' } : r)
      };
    });
    toast('Check-in thành công');
  });
  const doCheckOut = (id) => confirmAction('Xác nhận Check-out?', () => {
    setData(p => {
      const b = p.bookings.find(x => x.id === id);
      return {
        ...p,
        bookings: p.bookings.map(x => x.id === id ? { ...x, status: 'checked-out' } : x),
        rooms: p.rooms.map(r => r.id === b.roomId ? { ...r, status: 'cleaning' } : r)
      };
    });
    toast('Check-out thành công, phòng chuyển sang dọn dẹp');
  });

  const deleteReview = (id) => confirmAction('Xoá đánh giá này?', () => {
    setData(p => ({ ...p, reviews: (p.reviews || []).filter(r => r.id !== id) }));
    toast('Đã xoá đánh giá');
  });

  // JSON
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `luxstay-data-${today}.json`;
    a.click(); URL.revokeObjectURL(url);
    toast('Đã xuất file JSON');
  };
  const importJSON = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || !Array.isArray(parsed.rooms)) throw new Error('Invalid schema');
        setData(prev => normalizeData(parsed, prev));
        toast('Đã nhập và lưu trực tiếp vào data.json');
      } catch { toast('File JSON không hợp lệ', 'error'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  const resetData = () => confirmAction('Reset toàn bộ dữ liệu trong data.json về mặc định?', () => {
    onResetData();
  });

  const navItems = [
    { key: 'dashboard', label: 'Tổng quan', icon: 'dashboard', group: 'CHÍNH' },
    { key: 'rooms', label: 'Quản lý phòng', icon: 'bed', group: 'CHÍNH' },
    { key: 'bookings', label: 'Đặt phòng', icon: 'calendar', group: 'CHÍNH', badge: data.bookings.filter(b => b.status === 'pending').length },
    { key: 'customers', label: 'Khách hàng', icon: 'users', group: 'CHÍNH' },
    { key: 'checkinout', label: 'Check-in / out', icon: 'check', group: 'VẬN HÀNH' },
    { key: 'reviews', label: 'Đánh giá', icon: 'star', group: 'VẬN HÀNH' },
    { key: 'reports', label: 'Báo cáo', icon: 'chart', group: 'VẬN HÀNH' }
  ];
  const pageTitle = navItems.find(i => i.key === page)?.label || 'Tổng quan';

  const availableCount = data.rooms.filter(r => r.status === 'available').length;
  const occupiedCount = data.rooms.filter(r => r.status === 'occupied').length;
  const occupancyRate = data.rooms.length ? Math.round((occupiedCount / data.rooms.length) * 100) : 0;
  const month = today.slice(0, 7);
  const revenueMonth = data.bookings
    .filter(b => !['cancelled','pending'].includes(b.status) && b.checkOut.startsWith(month))
    .reduce((s, b) => s + b.totalPrice, 0);

  const monthlyRevenue = useMemo(() => {
    const map = {};
    data.bookings.filter(b => !['cancelled','pending'].includes(b.status)).forEach(b => {
      const m = (b.checkOut || b.createdAt || '').slice(0, 7);
      if (m) map[m] = (map[m] || 0) + b.totalPrice;
    });
    return Object.entries(map).sort().slice(-6);
  }, [data.bookings]);
  const maxRev = Math.max(...monthlyRevenue.map(([, v]) => v), 1);

  const totalRevenue = data.bookings.filter(b => !['cancelled','pending'].includes(b.status)).reduce((s, b) => s + b.totalPrice, 0);
  const totalValidBookings = data.bookings.filter(b => b.status !== 'cancelled').length;
  const avgRating = (data.reviews && data.reviews.length)
    ? (data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon" style={{ background: 'none' }}><img src="logo.svg" alt="LuxStay" width="38" height="38" /></div>
          <span className="serif">LuxStay</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div className="nav-group-label">CHÍNH</div>
          {navItems.filter(i => i.group === 'CHÍNH').map(i => (
            <div key={i.key} className={`nav-item ${page === i.key ? 'active' : ''}`} onClick={() => setPage(i.key)}>
              <Icon name={i.icon} /><span>{i.label}</span>
              {i.badge > 0 && <span className="nav-badge">{i.badge}</span>}
            </div>
          ))}
          <div className="nav-group-label">VẬN HÀNH</div>
          {navItems.filter(i => i.group === 'VẬN HÀNH').map(i => (
            <div key={i.key} className={`nav-item ${page === i.key ? 'active' : ''}`} onClick={() => setPage(i.key)}>
              <Icon name={i.icon} /><span>{i.label}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">AD</div>
            <div className="sidebar-user-info">
              <div className="name">{auth.name || 'Admin'}</div>
              <div className="role">Quản trị viên</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}><Icon name="logout" size={16}/><span>Đăng xuất</span></button>
        </div>
      </aside>

      <div className="main">
        <header className="header">
          <div className="header-left">
            <h1>{pageTitle}</h1>
            <div className="sub">Hôm nay: {today} • {data.rooms.length} phòng • {data.bookings.length} đặt phòng</div>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline btn-sm" onClick={exportJSON}><Icon name="download" size={14}/> Xuất JSON</button>
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Icon name="upload" size={14}/> Nhập JSON
              <input type="file" accept=".json" onChange={importJSON} style={{ display: 'none' }} />
            </label>
            <button className="btn btn-outline btn-sm" onClick={resetData}><Icon name="refresh" size={14}/> Reset</button>
          </div>
        </header>

        <div className="content">
          {page === 'dashboard' && (
            <>
              <div className="stats-grid">
                <StatCard label="Doanh thu tháng" value={fmt(revenueMonth)} icon="wallet" color="#059669" hint={`Tháng ${month}`} />
                <StatCard label="Tổng số phòng" value={data.rooms.length} icon="bed" color="#1d4ed8" hint={`${availableCount} phòng trống`} />
                <StatCard label="Đang có khách" value={occupiedCount} icon="users" color="#e11d48" hint={`${occupancyRate}% công suất`} />
                <StatCard label="Khách hàng" value={data.customers.length} icon="user" color="#8b5cf6" hint="Đã có tài khoản" />
                <StatCard label="Đánh giá TB" value={`${avgRating} / 5`} icon="star" color="#d97706" hint={`${(data.reviews || []).length} đánh giá`} />
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Tỉ lệ lấp phòng hiện tại</div>
                    <div className="card-sub">{occupiedCount} / {data.rooms.length} phòng đang có khách</div>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--primary)' }}>{occupancyRate}%</div>
                </div>
                <div className="progress-track"><div className="progress-fill" style={{ width: occupancyRate + '%' }} /></div>
                <div style={{ marginTop: 18 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>SƠ ĐỒ TRẠNG THÁI PHÒNG</div>
                  <div className="room-status-grid">
                    {data.rooms.map(r => (
                      <div key={r.id} className={`room-status-box rs-${r.status}`}>
                        P.{r.number}
                        <div style={{ fontSize: 10, fontWeight: 600, opacity: .85 }}>{STATUS_LABELS[r.status]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Đặt phòng gần đây</div>
                    <div className="card-sub">Hiển thị 6 đơn mới nhất</div>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => setPage('bookings')}>Xem tất cả</button>
                </div>
                <div className="table-wrap" style={{ boxShadow: 'none' }}>
                  <table>
                    <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Nhận / Trả</th><th>Tổng</th><th>Nguồn</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      {[...data.bookings].sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0,6).map(b => {
                        const c = data.customers.find(x => x.id === b.customerId);
                        const r = data.rooms.find(x => x.id === b.roomId);
                        return (
                          <tr key={b.id}>
                            <td><b>{b.id}</b></td>
                            <td>{c?.name || '—'}</td>
                            <td>P.{r?.number || b.roomId}</td>
                            <td>{b.checkIn} → {b.checkOut}</td>
                            <td><b>{fmt(b.totalPrice)}</b></td>
                            <td><span className="amenity-chip">{b.source === 'customer' ? 'Khách tự đặt' : 'Lễ tân'}</span></td>
                            <td><span className={`badge badge-${b.status}`}>{BOOKING_LABELS[b.status]}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {page === 'rooms' && (
            <>
              <div className="filters">
                <button className="btn btn-primary" onClick={openAddRoom}><Icon name="plus" size={15}/> Thêm phòng</button>
                <input placeholder="Tìm số phòng / loại..." value={roomSearch} onChange={e => setRoomSearch(e.target.value)} />
                <select value={roomFilter} onChange={e => setRoomFilter(e.target.value)}>
                  <option value="all">Tất cả trạng thái</option>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="rooms-grid">
                {data.rooms
                  .filter(r => (roomFilter === 'all' || r.status === roomFilter) && (r.number.includes(roomSearch) || r.type.toLowerCase().includes(roomSearch.toLowerCase())))
                  .map(r => (
                    <div className="room-card" key={r.id}>
                      <div className="room-img-wrap" onClick={() => setDetailRoom(r)} style={{ cursor: 'pointer' }}>
                        <img src={(r.images && r.images[0]) || r.image || 'https://via.placeholder.com/500x300'} alt={r.number} />
                        <span className="room-type-pill">{r.type}</span>
                        <span className={`badge badge-${r.status} room-status-pill`}>{STATUS_LABELS[r.status]}</span>
                      </div>
                      <div className="room-body">
                        <div className="room-head">
                          <h3>Phòng {r.number}</h3>
                          <span className="rating-pill"><Icon name="star" size={12}/> {r.rating}</span>
                        </div>
                        <div className="room-meta">{r.bed} • {r.size}m² • {r.view}</div>
                        <div className="room-price-row">
                          <span className="room-price">{fmt(r.price)}</span>
                          <span className="room-unit">/ đêm</span>
                        </div>
                        <div className="amenities">
                          {(r.amenities || []).slice(0,4).map(a => <span key={a} className="amenity-chip">{a}</span>)}
                        </div>
                        <div className="room-actions">
                          <button className="btn btn-outline btn-sm" onClick={() => openEditRoom(r)}>Sửa</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}>Xoá</button>
                          <select value={r.status} onChange={e => setRoomStatus(r.id, e.target.value)}>
                            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}

          {page === 'bookings' && (
            <>
              <div className="filters">
                <button className="btn btn-primary" onClick={openAddBook}><Icon name="plus" size={15}/> Đặt phòng mới</button>
                <select value={bookFilter} onChange={e => setBookFilter(e.target.value)}>
                  <option value="all">Tất cả trạng thái</option>
                  {Object.entries(BOOKING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Nhận</th><th>Trả</th><th>Tổng</th><th>Thanh toán</th><th>Trạng thái</th><th></th></tr></thead>
                  <tbody>
                    {data.bookings
                      .filter(b => bookFilter === 'all' || b.status === bookFilter)
                      .sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt)))
                      .map(b => {
                        const c = data.customers.find(x => x.id === b.customerId);
                        const r = data.rooms.find(x => x.id === b.roomId);
                        return (
                          <tr key={b.id}>
                            <td>
                              <b>{b.id}</b><br/>
                              <small style={{ color: '#64748b' }}>{b.source === 'customer' ? 'Khách tự đặt' : 'Lễ tân tạo'}</small>
                            </td>
                            <td>{c?.name || '—'}<br/><small style={{ color:'#94a3b8' }}>{c?.phone}</small></td>
                            <td>P.{r?.number || b.roomId}<br/><small style={{ color:'#94a3b8' }}>{r?.type}</small></td>
                            <td>{b.checkIn}</td>
                            <td>{b.checkOut}</td>
                            <td><b>{fmt(b.totalPrice)}</b></td>
                            <td>
                              <span className={`badge badge-${b.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>
                                {b.paymentStatus === 'paid' ? 'Đã TT' : 'Chưa TT'}
                              </span>
                            </td>
                            <td><span className={`badge badge-${b.status}`}>{BOOKING_LABELS[b.status]}</span></td>
                            <td>
                              <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                                <button className="btn btn-outline btn-sm" onClick={() => setInvoiceBooking(b)}>Hoá đơn</button>
                                <button className="btn btn-outline btn-sm" onClick={() => openEditBook(b)}>Sửa</button>
                                {b.status === 'pending' && (
                                  <button className="btn btn-success btn-sm" onClick={() => doConfirm(b.id)}>Xác nhận</button>
                                )}
                                {b.paymentStatus !== 'paid' && b.status !== 'cancelled' && (
                                  <button className="btn btn-primary btn-sm" onClick={() => doMarkPaid(b.id)}>Thu tiền</button>
                                )}
                                {['pending','confirmed'].includes(b.status) && (
                                  <button className="btn btn-warning btn-sm" onClick={() => cancelBook(b.id)}>Huỷ</button>
                                )}
                                <button className="btn btn-danger btn-sm" onClick={() => deleteBook(b.id)}>Xoá</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {page === 'customers' && (
            <>
              <div className="filters">
                <button className="btn btn-primary" onClick={openAddCust}><Icon name="plus" size={15}/> Thêm khách hàng</button>
                <input placeholder="Tìm tên, SĐT, email, CMND..." value={custSearch} onChange={e => setCustSearch(e.target.value)} style={{ minWidth: 260 }} />
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Mã</th><th>Họ tên</th><th>Liên hệ</th><th>Hạng</th><th>Điểm</th><th>CCCD</th><th>Đơn</th><th></th></tr></thead>
                  <tbody>
                    {data.customers
                      .filter(c =>
                        c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
                        c.phone.includes(custSearch) ||
                        (c.email || '').toLowerCase().includes(custSearch.toLowerCase())
                      )
                      .map(c => {
                        const count = data.bookings.filter(b => b.customerId === c.id).length;
                        return (
                          <tr key={c.id}>
                            <td><b>{c.id}</b></td>
                            <td><b>{c.name}</b></td>
                            <td>{c.phone}<br/><small style={{ color:'#64748b' }}>{c.email}</small></td>
                            <td><span className="amenity-chip">{c.tier || 'Thành viên'}</span></td>
                            <td>{c.points || 0}</td>
                            <td>{c.idCard || '—'}</td>
                            <td>{count}</td>
                            <td>
                              <div style={{ display:'flex', gap:4 }}>
                                <button className="btn btn-outline btn-sm" onClick={() => openEditCust(c)}>Sửa</button>
                                <button className="btn btn-danger btn-sm" onClick={() => deleteCust(c.id)}>Xoá</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {page === 'checkinout' && (
            <>
              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Khách chờ Check-in</div>
                    <div className="card-sub">Đơn đã xác nhận hoặc chờ xác nhận có ngày nhận ≤ hôm nay</div>
                  </div>
                </div>
                <div className="table-wrap" style={{ boxShadow:'none' }}>
                  <table>
                    <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Ngày nhận</th><th>Thanh toán</th><th>Trạng thái</th><th></th></tr></thead>
                    <tbody>
                      {data.bookings.filter(b => ['pending','confirmed'].includes(b.status) && b.checkIn <= today).map(b => {
                        const c = data.customers.find(x => x.id === b.customerId);
                        const r = data.rooms.find(x => x.id === b.roomId);
                        return (
                          <tr key={b.id}>
                            <td><b>{b.id}</b></td>
                            <td>{c?.name} <small style={{ color:'#94a3b8' }}>{c?.phone}</small></td>
                            <td>P.{r?.number || b.roomId}</td>
                            <td>{b.checkIn}</td>
                            <td><span className={`badge badge-${b.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>{b.paymentStatus === 'paid' ? 'Đã TT' : 'Chưa TT'}</span></td>
                            <td><span className={`badge badge-${b.status}`}>{BOOKING_LABELS[b.status]}</span></td>
                            <td><button className="btn btn-success btn-sm" onClick={() => doCheckIn(b.id)}>Check-in</button></td>
                          </tr>
                        );
                      })}
                      {data.bookings.filter(b => ['pending','confirmed'].includes(b.status) && b.checkIn <= today).length === 0 && (
                        <tr><td colSpan={7} className="empty">Không có khách chờ check-in</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Khách đang ở — Check-out</div>
                    <div className="card-sub">Sau khi check-out, phòng tự chuyển sang trạng thái Dọn dẹp</div>
                  </div>
                </div>
                <div className="table-wrap" style={{ boxShadow:'none' }}>
                  <table>
                    <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Ngày trả</th><th>Tổng</th><th></th></tr></thead>
                    <tbody>
                      {data.bookings.filter(b => b.status === 'checked-in').map(b => {
                        const c = data.customers.find(x => x.id === b.customerId);
                        const room = data.rooms.find(r => r.id === b.roomId);
                        return (
                          <tr key={b.id}>
                            <td><b>{b.id}</b></td>
                            <td>{c?.name}</td>
                            <td>P.{room?.number} ({room?.type})</td>
                            <td>{b.checkOut}</td>
                            <td><b>{fmt(b.totalPrice)}</b></td>
                            <td><button className="btn btn-warning btn-sm" onClick={() => doCheckOut(b.id)}>Check-out</button></td>
                          </tr>
                        );
                      })}
                      {data.bookings.filter(b => b.status === 'checked-in').length === 0 && (
                        <tr><td colSpan={6} className="empty">Không có khách đang ở</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {page === 'reviews' && (
            <div className="card">
              <div className="card-head">
                <div>
                  <div className="card-title">Quản lý đánh giá ({ (data.reviews || []).length })</div>
                  <div className="card-sub">Xem và xoá đánh giá không phù hợp</div>
                </div>
              </div>
              <div className="table-wrap" style={{ boxShadow:'none' }}>
                <table>
                  <thead><tr><th>Mã</th><th>Khách</th><th>Phòng</th><th>Sao</th><th>Nội dung</th><th>Ngày</th><th></th></tr></thead>
                  <tbody>
                    {(data.reviews || []).map(rv => {
                      const room = data.rooms.find(r => r.id === rv.roomId);
                      return (
                        <tr key={rv.id}>
                          <td><b>{rv.id}</b></td>
                          <td>{rv.customerName}</td>
                          <td>P.{room?.number || rv.roomId}</td>
                          <td><Stars rating={rv.rating} /></td>
                          <td style={{ maxWidth: 300 }}>{rv.comment}</td>
                          <td>{rv.date}</td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deleteReview(rv.id)}>Xoá</button></td>
                        </tr>
                      );
                    })}
                    {(data.reviews || []).length === 0 && <tr><td colSpan={7} className="empty">Chưa có đánh giá</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'reports' && (
            <>
              <div className="stats-grid">
                <StatCard label="Tổng doanh thu" value={fmt(totalRevenue)} icon="wallet" color="#059669" />
                <StatCard label="Tổng đặt phòng hợp lệ" value={totalValidBookings} icon="calendar" color="#1d4ed8" />
                <StatCard label="Trung bình / booking" value={fmt(totalValidBookings ? Math.round(totalRevenue / totalValidBookings) : 0)} icon="chart" color="#8b5cf6" />
              </div>
              <div className="card">
                <div className="card-head">
                  <div>
                    <div className="card-title">Doanh thu theo tháng</div>
                    <div className="card-sub">6 tháng gần nhất (không tính đơn huỷ / chờ)</div>
                  </div>
                </div>
                <div className="chart">
                  {monthlyRevenue.map(([m, v]) => (
                    <div className="chart-bar" key={m}>
                      <div style={{ fontSize:11.5, fontWeight:700, color:'#1d4ed8' }}>{fmt(v)}</div>
                      <div className="bar" style={{ height: `${Math.max(10, (v / maxRev) * 140)}px` }} />
                      <div className="bar-label">{m}</div>
                    </div>
                  ))}
                  {monthlyRevenue.length === 0 && <div className="empty">Chưa có dữ liệu</div>}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL PHÒNG */}
      {roomModal && (
        <Modal
          title={editingRoom ? `Sửa phòng ${editingRoom.number}` : 'Thêm phòng mới'}
          onClose={() => setRoomModal(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setRoomModal(false)}>Huỷ</button>
            <button className="btn btn-primary" onClick={saveRoom}>Lưu phòng</button>
          </>}
        >
          <div className="form-row">
            <div className="form-group"><label>Số phòng *</label>
              <input value={roomForm.number} onChange={e => setRoomForm({ ...roomForm, number: e.target.value })} disabled={!!editingRoom} />
            </div>
            <div className="form-group"><label>Loại phòng</label>
              <select value={roomForm.type} onChange={e => setRoomForm({ ...roomForm, type: e.target.value })}>
                {['Standard','Deluxe','Suite','VIP','Family'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Tầng</label>
              <input type="number" value={roomForm.floor} onChange={e => setRoomForm({ ...roomForm, floor: +e.target.value })} />
            </div>
            <div className="form-group"><label>Sức chứa (khách)</label>
              <input type="number" min="1" value={roomForm.capacity} onChange={e => setRoomForm({ ...roomForm, capacity: +e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Giá / đêm (VNĐ)</label>
              <input type="number" value={roomForm.price} onChange={e => setRoomForm({ ...roomForm, price: +e.target.value })} />
            </div>
            <div className="form-group"><label>Giá gốc gạch ngang</label>
              <input type="number" value={roomForm.oldPrice} onChange={e => setRoomForm({ ...roomForm, oldPrice: +e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Giường</label>
              <input value={roomForm.bed} onChange={e => setRoomForm({ ...roomForm, bed: e.target.value })} />
            </div>
            <div className="form-group"><label>Diện tích (m²)</label>
              <input type="number" value={roomForm.size} onChange={e => setRoomForm({ ...roomForm, size: +e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>View</label>
              <input value={roomForm.view} onChange={e => setRoomForm({ ...roomForm, view: e.target.value })} />
            </div>
            <div className="form-group"><label>Trạng thái</label>
              <select value={roomForm.status} onChange={e => setRoomForm({ ...roomForm, status: e.target.value })}>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>URL ảnh (mỗi dòng 1 ảnh)</label>
            <textarea rows={3} value={roomForm.images} onChange={e => setRoomForm({ ...roomForm, images: e.target.value })} placeholder="https://..." />
          </div>
          <div className="form-group"><label>Tiện nghi (cách nhau dấu phẩy)</label>
            <input value={roomForm.amenities} onChange={e => setRoomForm({ ...roomForm, amenities: e.target.value })} />
          </div>
          <div className="form-group"><label>Mô tả</label>
            <textarea rows={2} value={roomForm.description} onChange={e => setRoomForm({ ...roomForm, description: e.target.value })} />
          </div>
        </Modal>
      )}

      {/* MODAL KHÁCH HÀNG */}
      {custModal && (
        <Modal
          title={editingCust ? `Sửa khách hàng ${editingCust.id}` : 'Thêm khách hàng'}
          onClose={() => setCustModal(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setCustModal(false)}>Huỷ</button>
            <button className="btn btn-primary" onClick={saveCust}>Lưu khách hàng</button>
          </>}
        >
          <div className="form-group"><label>Họ tên *</label>
            <input value={custForm.name} onChange={e => setCustForm({ ...custForm, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group"><label>SĐT *</label>
              <input value={custForm.phone} onChange={e => setCustForm({ ...custForm, phone: e.target.value })} />
            </div>
            <div className="form-group"><label>CCCD/CMND</label>
              <input value={custForm.idCard} onChange={e => setCustForm({ ...custForm, idCard: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Email</label>
              <input value={custForm.email} onChange={e => setCustForm({ ...custForm, email: e.target.value })} />
            </div>
            <div className="form-group"><label>Mật khẩu đăng nhập</label>
              <input value={custForm.password || ''} onChange={e => setCustForm({ ...custForm, password: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Hạng thành viên</label>
              <select value={custForm.tier || 'Thành viên'} onChange={e => setCustForm({ ...custForm, tier: e.target.value })}>
                {['Thành viên','Bạc','Vàng','Kim cương'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Điểm tích luỹ</label>
              <input type="number" value={custForm.points || 0} onChange={e => setCustForm({ ...custForm, points: +e.target.value })} />
            </div>
          </div>
          <div className="form-group"><label>Địa chỉ</label>
            <input value={custForm.address} onChange={e => setCustForm({ ...custForm, address: e.target.value })} />
          </div>
        </Modal>
      )}

      {/* MODAL ĐẶT PHÒNG */}
      {bookModal && (
        <Modal
          title={editingBook ? `Sửa đặt phòng ${editingBook.id}` : 'Tạo đặt phòng mới'}
          onClose={() => setBookModal(false)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setBookModal(false)}>Huỷ</button>
            <button className="btn btn-primary" onClick={saveBook}>Lưu đặt phòng</button>
          </>}
        >
          <div className="form-group"><label>Khách hàng</label>
            <select value={bookForm.customerId} onChange={e => setBookForm({ ...bookForm, customerId: e.target.value })}>
              <option value="">-- Chọn khách --</option>
              {data.customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Ngày nhận</label>
              <input type="date" value={bookForm.checkIn} onChange={e => setBookForm({ ...bookForm, checkIn: e.target.value })} />
            </div>
            <div className="form-group"><label>Ngày trả</label>
              <input type="date" value={bookForm.checkOut} onChange={e => setBookForm({ ...bookForm, checkOut: e.target.value })} />
            </div>
          </div>
          <div className="form-group"><label>Phòng còn trống ({availableRooms.length})</label>
            <select value={bookForm.roomId} onChange={e => setBookForm({ ...bookForm, roomId: e.target.value })}>
              <option value="">-- Chọn phòng --</option>
              {availableRooms.map(r => (
                <option key={r.id} value={r.id}>P.{r.number} — {r.type} — {fmt(r.price)}/đêm</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Số khách</label>
              <input type="number" min="1" value={bookForm.guests} onChange={e => setBookForm({ ...bookForm, guests: +e.target.value })} />
            </div>
            <div className="form-group"><label>Trạng thái đơn</label>
              <select value={bookForm.status} onChange={e => setBookForm({ ...bookForm, status: e.target.value })}>
                {Object.entries(BOOKING_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Thanh toán</label>
              <select value={bookForm.paymentStatus || 'unpaid'} onChange={e => setBookForm({ ...bookForm, paymentStatus: e.target.value })}>
                <option value="unpaid">Chưa thanh toán</option>
                <option value="paid">Đã thanh toán</option>
              </select>
            </div>
            <div className="form-group"><label>Phương thức</label>
              <select value={bookForm.paymentMethod || 'Tiền mặt tại khách sạn'} onChange={e => setBookForm({ ...bookForm, paymentMethod: e.target.value })}>
                {['Tiền mặt tại khách sạn','Chuyển khoản','Thẻ tín dụng','VNPay','Ví MoMo'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>Ghi chú</label>
            <textarea rows={2} value={bookForm.notes} onChange={e => setBookForm({ ...bookForm, notes: e.target.value })} />
          </div>
          <div className="price-box">
            <div className="price-row"><span>{nights} đêm × {fmt(selectedRoom?.price || 0)}</span><span>{fmt(roomTotal)}</span></div>
            <div className="price-row"><span>Thuế VAT 8%</span><span>{fmt(tax)}</span></div>
            <div className="price-row total"><span>Tổng cộng</span><span>{fmt(totalPrice)}</span></div>
          </div>
        </Modal>
      )}

      {invoiceBooking && (
        <InvoiceModal
          booking={invoiceBooking}
          room={data.rooms.find(r => r.id === invoiceBooking.roomId)}
          customer={data.customers.find(c => c.id === invoiceBooking.customerId)}
          hotel={data.hotel}
          onClose={() => setInvoiceBooking(null)}
        />
      )}

      {detailRoom && (
        <RoomDetailModal room={detailRoom} reviews={data.reviews} onClose={() => setDetailRoom(null)} />
      )}
    </div>
  );
}

// ================= CUSTOMER APP =================
function CustomerApp({ data, setData, auth, onLogout, toast, confirmAction }) {
  const [tab, setTab] = useState('home');
  const today = todayStr();
  const tomorrow = addDays(today, 1);

  const [search, setSearch] = useState({ checkIn: today, checkOut: tomorrow, guests: 1, type: 'all' });
  const [sortBy, setSortBy] = useState('popular');
  const [bookingRoom, setBookingRoom] = useState(null);
  const [detailRoom, setDetailRoom] = useState(null);
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  const [bookForm, setBookForm] = useState({
    checkIn: today, checkOut: tomorrow, guests: 1,
    paymentMethod: 'Tiền mặt tại khách sạn', notes: '',
    addonsSelected: [], voucherCode: ''
  });

  const [profileForm, setProfileForm] = useState({});
  const [passForm, setPassForm] = useState({ old: '', next: '' });
  const [reviewForm, setReviewForm] = useState({ bookingId: '', rating: 5, comment: '' });

  const customer = data.customers.find(c => c.id === auth.customerId);
  const wishlist = Array.isArray(customer?.wishlist) ? customer.wishlist : [];

  useEffect(() => {
    if (customer) {
      setProfileForm({
        name: customer.name || '', phone: customer.phone || '',
        email: customer.email || '', idCard: customer.idCard || '',
        address: customer.address || ''
      });
    }
  }, [customer?.id]);

  const isRoomAvailable = (roomId, checkIn, checkOut) => {
    return !data.bookings.some(b =>
      b.roomId === roomId &&
      !['cancelled','checked-out'].includes(b.status) &&
      new Date(b.checkIn) < new Date(checkOut) &&
      new Date(b.checkOut) > new Date(checkIn)
    );
  };

  const toggleWish = (roomId) => {
    if (!customer) return;
    const nextWish = wishlist.includes(roomId)
      ? wishlist.filter(x => x !== roomId)
      : [...wishlist, roomId];
    setData(p => ({
      ...p,
      customers: p.customers.map(c => c.id === customer.id ? { ...c, wishlist: nextWish } : c),
      profiles: (p.profiles || []).map(pf => pf.customerId === customer.id ? { ...pf, wishlist: nextWish, updatedAt: today } : pf)
    }));
  };

  const searchNights = nightsBetween(search.checkIn, search.checkOut);

  const availableForSearch = useMemo(() => {
    let list = data.rooms.filter(r => {
      if (r.status === 'maintenance') return false;
      if (search.type !== 'all' && r.type !== search.type) return false;
      if (r.capacity < Number(search.guests || 1)) return false;
      if (searchNights <= 0) return true;
      return isRoomAvailable(r.id, search.checkIn, search.checkOut);
    });
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [data.rooms, data.bookings, search, sortBy]);

  // Booking price calc
  const bookNights = nightsBetween(bookForm.checkIn, bookForm.checkOut);
  const bookRoomTotal = bookNights * (bookingRoom?.price || 0);

  const addonsTotal = (bookForm.addonsSelected || []).reduce((sum, id) => {
    const a = data.addons.find(x => x.id === id);
    if (!a) return sum;
    if (a.unit === 'per_guest_night') return sum + a.price * Number(bookForm.guests || 1) * bookNights;
    if (a.unit === 'per_night') return sum + a.price * bookNights;
    return sum + a.price;
  }, 0);

  const subtotal = bookRoomTotal + addonsTotal;
  const appliedVoucher = data.vouchers.find(v => v.code === bookForm.voucherCode);
  let discount = 0;
  if (appliedVoucher && subtotal >= appliedVoucher.minSpend) {
    discount = Math.min(Math.round(subtotal * appliedVoucher.value / 100), appliedVoucher.maxDiscount || Infinity);
  }
  const bookTax = Math.round((subtotal - discount) * 0.08);
  const bookTotal = subtotal - discount + bookTax;

  const openBookingModal = (room) => {
    setDetailRoom(null);
    setBookingRoom(room);
    setBookForm({
      checkIn: search.checkIn >= today ? search.checkIn : today,
      checkOut: search.checkOut > search.checkIn ? search.checkOut : addDays(today, 1),
      guests: Math.min(room.capacity, Number(search.guests) || 1),
      paymentMethod: 'Tiền mặt tại khách sạn',
      notes: '',
      addonsSelected: [],
      voucherCode: ''
    });
  };

  const toggleAddon = (id) => {
    setBookForm(p => ({
      ...p,
      addonsSelected: p.addonsSelected.includes(id)
        ? p.addonsSelected.filter(x => x !== id)
        : [...p.addonsSelected, id]
    }));
  };

  const confirmCustomerBooking = () => {
    if (!bookingRoom) return;
    if (bookNights <= 0) return toast('Ngày trả phải sau ngày nhận', 'error');
    if (!isRoomAvailable(bookingRoom.id, bookForm.checkIn, bookForm.checkOut)) {
      return toast('Rất tiếc, phòng đã có người đặt trong khoảng ngày này', 'error');
    }
    const nums = data.bookings.map(x => parseInt(String(x.id).replace('BK', '')) || 0);
    const max = nums.length ? Math.max(...nums) : 0;
    const newId = 'BK' + String(max + 1).padStart(3, '0');
    const isPaid = bookForm.paymentMethod !== 'Tiền mặt tại khách sạn';
    const pointsEarned = Math.floor(bookTotal / 100000) * 5;

    const newBooking = {
      id: newId,
      customerId: customer.id,
      roomId: bookingRoom.id,
      checkIn: bookForm.checkIn,
      checkOut: bookForm.checkOut,
      guests: Number(bookForm.guests),
      status: 'confirmed',
      paymentStatus: isPaid ? 'paid' : 'unpaid',
      paymentMethod: bookForm.paymentMethod,
      source: 'customer',
      roomTotal: bookRoomTotal,
      addonsTotal,
      tax: bookTax,
      discount,
      voucherCode: bookForm.voucherCode || '',
      addonsSelected: bookForm.addonsSelected,
      totalPrice: bookTotal,
      createdAt: today,
      notes: bookForm.notes
    };

    setData(p => ({
      ...p,
      bookings: [...p.bookings, newBooking],
      customers: p.customers.map(c => c.id === customer.id ? {
        ...c,
        points: (c.points || 0) + pointsEarned,
        tier: ((c.points || 0) + pointsEarned) >= 300 ? 'Vàng' : ((c.points || 0) + pointsEarned) >= 100 ? 'Bạc' : 'Thành viên'
      } : c)
    }));

    setBookingRoom(null);
    toast(`Đặt phòng ${bookingRoom.number} thành công! Mã đơn: ${newId} (+${pointsEarned} điểm)`);
    setTab('bookings');
  };

  const myBookings = data.bookings
    .filter(b => b.customerId === customer.id)
    .sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const cancelMyBooking = (id) => confirmAction('Bạn chắc chắn muốn huỷ đơn đặt phòng này?', () => {
    setData(p => ({ ...p, bookings: p.bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b) }));
    toast('Đã huỷ đơn đặt phòng');
  });

  const saveProfile = (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.phone.trim()) return toast('Nhập họ tên và SĐT', 'error');
    setData(p => ({
      ...p,
      customers: p.customers.map(c => c.id === customer.id ? { ...c, ...profileForm } : c),
      profiles: (p.profiles || []).map(pf => pf.customerId === customer.id ? { ...pf, ...profileForm, updatedAt: today } : pf)
    }));
    toast('Đã cập nhật thông tin cá nhân vào data.json');
  };

  const changePassword = (e) => {
    e.preventDefault();
    if ((customer.password || '123456') !== passForm.old) return toast('Mật khẩu hiện tại không đúng', 'error');
    if (passForm.next.length < 4) return toast('Mật khẩu mới tối thiểu 4 ký tự', 'error');
    setData(p => ({
      ...p,
      customers: p.customers.map(c => c.id === customer.id ? { ...c, password: passForm.next } : c)
    }));
    setPassForm({ old: '', next: '' });
    toast('Đổi mật khẩu thành công');
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!reviewForm.bookingId) return toast('Chọn đơn đã ở để đánh giá', 'error');
    const bk = myBookings.find(b => b.id === reviewForm.bookingId);
    if (!bk) return toast('Đơn không hợp lệ', 'error');
    const nums = (data.reviews || []).map(x => parseInt(String(x.id).replace('RV', '')) || 0);
    const max = nums.length ? Math.max(...nums) : 0;
    const id = 'RV' + String(max + 1).padStart(3, '0');
    setData(p => ({
      ...p,
      reviews: [...(p.reviews || []), {
        id, roomId: bk.roomId, customerId: customer.id, customerName: customer.name,
        rating: Number(reviewForm.rating), comment: reviewForm.comment.trim(), date: today
      }]
    }));
    setReviewForm({ bookingId: '', rating: 5, comment: '' });
    toast('Cảm ơn bạn đã gửi đánh giá!');
  };

  const wishRooms = data.rooms.filter(r => wishlist.includes(r.id));

  return (
    <>
      <nav className="cust-navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 18 }}>
          <img src="logo.svg" alt="LuxStay" width="36" height="36" />
          <span className="serif">LuxStay</span>
        </div>
        <div className="cust-nav-links">
          <button className={`cust-nav-link ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}><Icon name="home" size={15}/> Trang chủ</button>
          <button className={`cust-nav-link ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}><Icon name="ticket" size={15}/> Đơn của tôi ({myBookings.length})</button>
          <button className={`cust-nav-link ${tab === 'wishlist' ? 'active' : ''}`} onClick={() => setTab('wishlist')}><Icon name="heart" size={15}/> Yêu thích ({wishlist.length})</button>
          <button className={`cust-nav-link ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}><Icon name="user" size={15}/> Tài khoản</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.1)', padding: '5px 12px 5px 6px', borderRadius: 99 }}>
            <div className="avatar" style={{ width: 28, height: 28, borderRadius: 99, fontSize: 12 }}>{customer.name.charAt(0)}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{customer.name}</div>
            <span style={{ fontSize: 11, background: '#f59e0b', color: '#fff', padding: '2px 7px', borderRadius: 99, fontWeight: 700 }}>{customer.tier || 'Thành viên'}</span>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onLogout}>Đăng xuất</button>
        </div>
      </nav>

      {tab === 'home' && (
        <>
          <section className="cust-hero">
            <div className="cust-hero-inner">
              <div className="cust-hero-tag">✨ {data.hotel.name} — {data.hotel.stars} sao</div>
              <h2 className="serif">Xin chào, {customer.name} 👋<br/>Bạn muốn nghỉ dưỡng ở đâu?</h2>
              <p>{data.hotel.slogan}. Chọn ngày, số khách và loại phòng để xem phòng trống ngay lập tức.</p>
            </div>
          </section>

          <div className="search-bar">
            <div className="search-card">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Ngày nhận phòng</label>
                <input type="date" value={search.checkIn} min={today} onChange={e => setSearch({ ...search, checkIn: e.target.value, checkOut: e.target.value >= search.checkOut ? addDays(e.target.value, 1) : search.checkOut })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Ngày trả phòng</label>
                <input type="date" value={search.checkOut} min={addDays(search.checkIn, 1)} onChange={e => setSearch({ ...search, checkOut: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Số khách</label>
                <input type="number" min="1" max="10" value={search.guests} onChange={e => setSearch({ ...search, guests: +e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Loại phòng</label>
                <select value={search.type} onChange={e => setSearch({ ...search, type: e.target.value })}>
                  <option value="all">Tất cả loại phòng</option>
                  {['Standard','Deluxe','Suite','VIP','Family'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Sắp xếp</label>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="popular">Phổ biến</option>
                  <option value="price-asc">Giá thấp → cao</option>
                  <option value="price-desc">Giá cao → thấp</option>
                  <option value="rating">Đánh giá cao</option>
                </select>
              </div>
              <button className="btn btn-gold btn-lg" onClick={() => toast(`Tìm thấy ${availableForSearch.length} phòng trống (${searchNights} đêm)`)}>
                <Icon name="search" size={16}/> Tìm phòng
              </button>
            </div>
          </div>

          <div className="voucher-strip">
            {data.vouchers.map(v => (
              <div key={v.code} className="voucher-card" onClick={() => toast(`Mã ${v.code}: ${v.desc}`, 'info')}>
                <span className="voucher-code">{v.code}</span>
                <div>
                  <div className="voucher-desc">{v.desc}</div>
                  <div className="voucher-sub">Đơn tối thiểu {fmt(v.minSpend)}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="cust-container">
            <div className="section-head">
              <div>
                <h3>Phòng trống phù hợp ({availableForSearch.length})</h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                  {search.checkIn} → {search.checkOut} ({searchNights} đêm) • {search.guests} khách
                </div>
              </div>
            </div>

            {availableForSearch.length === 0 ? (
              <div className="card empty">Không có phòng trống phù hợp. Hãy thử đổi ngày hoặc bộ lọc.</div>
            ) : (
              <div className="rooms-grid">
                {availableForSearch.map(r => {
                  const discountPct = r.oldPrice > r.price ? Math.round((1 - r.price / r.oldPrice) * 100) : 0;
                  return (
                    <div className="room-card" key={r.id}>
                      <div className="room-img-wrap" onClick={() => setDetailRoom(r)} style={{ cursor: 'pointer' }}>
                        <img src={(r.images && r.images[0]) || r.image || 'https://via.placeholder.com/500x300'} alt={r.number} />
                        <span className="room-type-pill">{r.type}</span>
                        <span className="badge badge-available room-status-pill">Còn trống</span>
                        {discountPct > 0 && <span className="room-discount-pill">-{discountPct}%</span>}
                        {r.images && r.images.length > 1 && <span className="gallery-count">📷 {r.images.length} ảnh</span>}
                        <button className={`wish-btn ${wishlist.includes(r.id) ? 'active' : ''}`} onClick={e => { e.stopPropagation(); toggleWish(r.id); }} title="Yêu thích">
                          <Icon name="heart" size={16}/>
                        </button>
                      </div>
                      <div className="room-body">
                        <div className="room-head">
                          <h3>Phòng {r.number}</h3>
                          <span className="rating-pill"><Icon name="star" size={12}/> {r.rating}</span>
                        </div>
                        <div className="room-meta">🛏️ {r.bed} • 📐 {r.size}m² • 👥 {r.capacity} khách</div>
                        <div className="room-meta">🌅 {r.view}</div>
                        <div className="room-price-row">
                          {discountPct > 0 && <span className="room-old-price">{fmt(r.oldPrice)}</span>}
                          <span className="room-price">{fmt(r.price)}</span>
                          <span className="room-unit">/ đêm</span>
                        </div>
                        <div className="amenities">
                          {(r.amenities || []).slice(0,3).map(a => <span key={a} className="amenity-chip">{a}</span>)}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#475569', marginBottom: 12 }}>
                          Tạm tính {searchNights} đêm: <b style={{ color: 'var(--primary)' }}>{fmt(r.price * searchNights)}</b>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-outline" onClick={() => setDetailRoom(r)}>Chi tiết</button>
                          <button className="btn btn-gold" style={{ flex: 1 }} onClick={() => openBookingModal(r)}>Đặt phòng ngay</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'bookings' && (
        <div className="cust-container" style={{ paddingTop: 28 }}>
          <div className="section-head">
            <div>
              <h3>Đơn đặt phòng của tôi</h3>
              <div className="card-sub">Quản lý, xem hoá đơn và huỷ đơn</div>
            </div>
            <button className="btn btn-gold btn-sm" onClick={() => setTab('home')}><Icon name="plus" size={14}/> Đặt thêm phòng</button>
          </div>

          {myBookings.length === 0 ? (
            <div className="card empty">Bạn chưa có đơn đặt phòng nào.</div>
          ) : (
            <div className="rooms-grid">
              {myBookings.map(b => {
                const r = data.rooms.find(x => x.id === b.roomId);
                return (
                  <div className="room-card" key={b.id}>
                    <div className="room-img-wrap" style={{ height: 165 }}>
                      <img src={(r?.images && r.images[0]) || 'https://via.placeholder.com/500x300'} alt={b.roomId} />
                      <span className="room-type-pill">{b.id}</span>
                      <span className={`badge badge-${b.status} room-status-pill`}>{BOOKING_LABELS[b.status]}</span>
                    </div>
                    <div className="room-body">
                      <div className="room-head">
                        <h3>Phòng {r?.number || b.roomId} — {r?.type}</h3>
                      </div>
                      <div className="room-meta">📅 {b.checkIn} → {b.checkOut} ({nightsBetween(b.checkIn, b.checkOut)} đêm)</div>
                      <div className="room-meta">👥 {b.guests} khách • 💳 {b.paymentMethod}</div>
                      {b.notes && <div className="room-meta">📝 {b.notes}</div>}
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', margin:'8px 0 12px' }}>
                        <b style={{ color:'var(--primary)', fontSize: 17 }}>{fmt(b.totalPrice)}</b>
                        <span className={`badge badge-${b.paymentStatus === 'paid' ? 'paid' : 'unpaid'}`}>
                          {b.paymentStatus === 'paid' ? 'Đã TT' : 'Chưa TT'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setInvoiceBooking(b)}>Hoá đơn</button>
                        {['pending','confirmed'].includes(b.status) && (
                          <button className="btn btn-danger btn-sm" onClick={() => cancelMyBooking(b.id)}>Huỷ đơn</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Form đánh giá */}
          <div className="card" style={{ marginTop: 26 }}>
            <div className="card-title" style={{ marginBottom: 14 }}>Viết đánh giá trải nghiệm</div>
            <form onSubmit={submitReview}>
              <div className="form-row">
                <div className="form-group"><label>Chọn đơn đã lưu trú</label>
                  <select value={reviewForm.bookingId} onChange={e => setReviewForm({ ...reviewForm, bookingId: e.target.value })}>
                    <option value="">-- Chọn đơn --</option>
                    {myBookings.filter(b => ['checked-out','checked-in'].includes(b.status)).map(b => (
                      <option key={b.id} value={b.id}>{b.id} — Phòng {b.roomId}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group"><label>Đánh giá sao</label>
                  <select value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: +e.target.value })}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n} sao)</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Nhận xét của bạn</label>
                <textarea rows={2} value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Chia sẻ trải nghiệm của bạn..." required />
              </div>
              <button type="submit" className="btn btn-primary">Gửi đánh giá</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="cust-container" style={{ paddingTop: 28 }}>
          <div className="section-head">
            <h3>Phòng yêu thích của tôi ({wishRooms.length})</h3>
          </div>
          {wishRooms.length === 0 ? (
            <div className="card empty">Chưa có phòng yêu thích. Nhấn ❤️ trên thẻ phòng để lưu lại.</div>
          ) : (
            <div className="rooms-grid">
              {wishRooms.map(r => (
                <div className="room-card" key={r.id}>
                  <div className="room-img-wrap">
                    <img src={(r.images && r.images[0]) || 'https://via.placeholder.com/500x300'} alt={r.number} />
                    <span className="room-type-pill">{r.type}</span>
                    <button className="wish-btn active" onClick={() => toggleWish(r.id)}><Icon name="heart" size={16}/></button>
                  </div>
                  <div className="room-body">
                    <div className="room-head"><h3>Phòng {r.number}</h3><span className="rating-pill"><Icon name="star" size={12}/> {r.rating}</span></div>
                    <div className="room-meta">{r.bed} • {r.size}m² • {r.view}</div>
                    <div className="room-price-row"><span className="room-price">{fmt(r.price)}</span><span className="room-unit">/ đêm</span></div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button className="btn btn-outline" onClick={() => setDetailRoom(r)}>Chi tiết</button>
                      <button className="btn btn-gold" style={{ flex: 1 }} onClick={() => openBookingModal(r)}>Đặt ngay</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <div className="cust-container" style={{ paddingTop: 28, maxWidth: 760 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Thông tin tài khoản</div>
                <div className="card-sub">Mã: {customer.id} • Hạng: {customer.tier || 'Thành viên'} • Điểm tích luỹ: {customer.points || 0} điểm</div>
              </div>
            </div>
            <form onSubmit={saveProfile}>
              <div className="form-row">
                <div className="form-group"><label>Họ và tên *</label>
                  <input value={profileForm.name || ''} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} />
                </div>
                <div className="form-group"><label>Số điện thoại *</label>
                  <input value={profileForm.phone || ''} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Email</label>
                  <input value={profileForm.email || ''} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} />
                </div>
                <div className="form-group"><label>CCCD / CMND</label>
                  <input value={profileForm.idCard || ''} onChange={e => setProfileForm({ ...profileForm, idCard: e.target.value })} />
                </div>
              </div>
              <div className="form-group"><label>Địa chỉ</label>
                <input value={profileForm.address || ''} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary">Lưu thay đổi</button>
            </form>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 14 }}>Đổi mật khẩu</div>
            <form onSubmit={changePassword}>
              <div className="form-row">
                <div className="form-group"><label>Mật khẩu hiện tại</label>
                  <input type="password" value={passForm.old} onChange={e => setPassForm({ ...passForm, old: e.target.value })} required />
                </div>
                <div className="form-group"><label>Mật khẩu mới</label>
                  <input type="password" value={passForm.next} onChange={e => setPassForm({ ...passForm, next: e.target.value })} required />
                </div>
              </div>
              <button type="submit" className="btn btn-outline">Cập nhật mật khẩu</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ĐẶT PHÒNG */}
      {bookingRoom && (
        <Modal
          title={`Đặt phòng ${bookingRoom.number} — ${bookingRoom.type}`}
          onClose={() => setBookingRoom(null)}
          size="modal-lg"
          footer={<>
            <button className="btn btn-outline" onClick={() => setBookingRoom(null)}>Huỷ</button>
            <button className="btn btn-gold" onClick={confirmCustomerBooking}>Xác nhận đặt phòng</button>
          </>}
        >
          <div style={{ display: 'flex', gap: 14, marginBottom: 16, background: '#f8fafc', padding: 12, borderRadius: 12, border: '1px solid var(--border)' }}>
            <img src={(bookingRoom.images && bookingRoom.images[0]) || bookingRoom.image} alt={bookingRoom.number} style={{ width: 110, height: 82, objectFit: 'cover', borderRadius: 10 }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Phòng {bookingRoom.number}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{bookingRoom.type} • {bookingRoom.bed} • Tối đa {bookingRoom.capacity} khách</div>
              <div style={{ fontWeight: 800, color: 'var(--primary)', marginTop: 6 }}>{fmt(bookingRoom.price)} / đêm</div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group"><label>Ngày nhận phòng</label>
              <input type="date" min={today} value={bookForm.checkIn} onChange={e => setBookForm({ ...bookForm, checkIn: e.target.value, checkOut: e.target.value >= bookForm.checkOut ? addDays(e.target.value, 1) : bookForm.checkOut })} />
            </div>
            <div className="form-group"><label>Ngày trả phòng</label>
              <input type="date" min={addDays(bookForm.checkIn, 1)} value={bookForm.checkOut} onChange={e => setBookForm({ ...bookForm, checkOut: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Số khách</label>
              <input type="number" min="1" max={bookingRoom.capacity} value={bookForm.guests} onChange={e => setBookForm({ ...bookForm, guests: +e.target.value })} />
            </div>
            <div className="form-group"><label>Phương thức thanh toán</label>
              <select value={bookForm.paymentMethod} onChange={e => setBookForm({ ...bookForm, paymentMethod: e.target.value })}>
                <option value="Tiền mặt tại khách sạn">Tiền mặt tại khách sạn (chưa TT)</option>
                <option value="Chuyển khoản">Chuyển khoản ngân hàng (đã TT)</option>
                <option value="Thẻ tín dụng">Thẻ tín dụng (đã TT)</option>
                <option value="VNPay">VNPay (đã TT)</option>
                <option value="Ví MoMo">Ví MoMo (đã TT)</option>
              </select>
            </div>
          </div>

          <div style={{ fontWeight: 800, fontSize: 13.5, margin: '14px 0 8px' }}>Dịch vụ thêm (tuỳ chọn)</div>
          {data.addons.map(a => {
            const selected = bookForm.addonsSelected.includes(a.id);
            return (
              <div key={a.id} className={`addon-item ${selected ? 'selected' : ''}`} onClick={() => toggleAddon(a.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={selected} onChange={() => {}} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{a.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{a.desc}</div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="form-group" style={{ marginTop: 14 }}>
            <label>Mã giảm giá (Voucher)</label>
            <select value={bookForm.voucherCode} onChange={e => setBookForm({ ...bookForm, voucherCode: e.target.value })}>
              <option value="">Không dùng voucher</option>
              {data.vouchers.map(v => (
                <option key={v.code} value={v.code}>{v.code} — {v.desc}</option>
              ))}
            </select>
          </div>

          <div className="form-group"><label>Yêu cầu / Ghi chú thêm</label>
            <textarea rows={2} value={bookForm.notes} onChange={e => setBookForm({ ...bookForm, notes: e.target.value })} placeholder="Ví dụ: nhận phòng muộn, tầng cao..." />
          </div>

          <div className="price-box">
            <div className="price-row"><span>Tiền phòng ({bookNights} đêm × {fmt(bookingRoom.price)})</span><span>{fmt(bookRoomTotal)}</span></div>
            {addonsTotal > 0 && <div className="price-row"><span>Dịch vụ thêm</span><span>{fmt(addonsTotal)}</span></div>}
            {discount > 0 && <div className="price-row discount"><span>Giảm giá ({bookForm.voucherCode})</span><span>-{fmt(discount)}</span></div>}
            <div className="price-row"><span>Thuế VAT (8%)</span><span>{fmt(bookTax)}</span></div>
            <div className="price-row total"><span>Tổng thanh toán</span><span>{fmt(bookTotal)}</span></div>
          </div>
        </Modal>
      )}

      {detailRoom && (
        <RoomDetailModal
          room={detailRoom}
          reviews={data.reviews}
          onClose={() => setDetailRoom(null)}
          onBook={openBookingModal}
        />
      )}

      {invoiceBooking && (
        <InvoiceModal
          booking={invoiceBooking}
          room={data.rooms.find(r => r.id === invoiceBooking.roomId)}
          customer={customer}
          hotel={data.hotel}
          onClose={() => setInvoiceBooking(null)}
        />
      )}
    </>
  );
}

// ================= ROOT APP =================
function App() {
  const [data, setDataState] = useState(null);
  const [auth, setAuthState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState('');
  const [storageMode, setStorageMode] = useState('checking'); // 'server' | 'file'
  const [fileConnected, setFileConnected] = useState(false);
  const [pendingUnsaved, setPendingUnsaved] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const dataRef = useRef(null);
  const apiBaseRef = useRef('');
  const fileHandleRef = useRef(null);
  const initialDefaultRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());

  const toast = (msg, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3400);
  };

  const writeViaFileHandle = async (handle, payload) => {
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify(payload, null, 2) + '\n');
    await writable.close();
  };

  const connectDataJsonFile = async (autoSaveCurrent = true) => {
    try {
      let handle = fileHandleRef.current;
      if (!handle) {
        if (window.showOpenFilePicker) {
          const [picked] = await window.showOpenFilePicker({
            multiple: false,
            types: [{ description: 'JSON File (data.json)', accept: { 'application/json': ['.json'] } }]
          });
          handle = picked;
        } else if (window.showSaveFilePicker) {
          handle = await window.showSaveFilePicker({
            suggestedName: 'data.json',
            types: [{ description: 'JSON File (data.json)', accept: { 'application/json': ['.json'] } }]
          });
        } else {
          toast('Trình duyệt không hỗ trợ ghi file trực tiếp. Hãy chạy "npm start" trong Terminal!', 'error');
          return false;
        }
      }
      const perm = await handle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        toast('Bạn chưa cấp quyền ghi vào file data.json', 'error');
        return false;
      }
      fileHandleRef.current = handle;
      setFileConnected(true);
      if (autoSaveCurrent && dataRef.current) {
        await writeViaFileHandle(handle, dataRef.current);
        setPendingUnsaved(false);
        toast('Đã kết nối và lưu trực tiếp vào data.json!');
      } else {
        toast('Đã kết nối file data.json thành công!');
      }
      return true;
    } catch (err) {
      if (err?.name !== 'AbortError') {
        toast('Không thể kết nối file data.json: ' + (err.message || ''), 'error');
      }
      return false;
    }
  };

  const loadFromServer = async () => {
    setLoading(true);
    setServerError('');
    try {
      // Bước 1: Kiểm tra xem trang có đang mở trực tiếp từ Node server.js hay không
      let detectedBase = null;
      if (window.location.protocol !== 'file:') {
        try {
          const sameOriginInfo = await fetch('/api/info', { cache: 'no-store' });
          if (sameOriginInfo.ok) {
            const info = await sameOriginInfo.json();
            if (info && info.instanceId) detectedBase = '';
          }
        } catch {}
      }

      // Bước 2: Nếu đang mở qua VS Code Live Server, đối chiếu .runtime.json của ĐÚNG thư mục này
      // để tránh ghi nhầm sang tiến trình server.js cũ đang chạy ở thư mục khác!
      if (detectedBase === null && window.location.protocol !== 'file:') {
        try {
          const rtRes = await fetch(`./.runtime.json?t=${Date.now()}`, { cache: 'no-store' });
          if (rtRes.ok) {
            const rt = await rtRes.json();
            if (rt && rt.instanceId && rt.port) {
              const candidateBase = `http://localhost:${rt.port}`;
              const infoRes = await fetch(`${candidateBase}/api/info`, { cache: 'no-store' });
              if (infoRes.ok) {
                const info = await infoRes.json();
                if (info && info.instanceId === rt.instanceId) {
                  detectedBase = candidateBase;
                }
              }
            }
          }
        } catch {}
      }

      // Chế độ 1 & 2: Kết nối trực tiếp tới server.js của đúng thư mục hiện tại
      if (detectedBase !== null) {
        apiBaseRef.current = detectedBase;
        setStorageMode('server');
        const [dataRes, sessionRes] = await Promise.all([
          fetch(`${detectedBase}/api/data`, { credentials: 'include', cache: 'no-store' }),
          fetch(`${detectedBase}/api/session`, { credentials: 'include', cache: 'no-store' }).catch(() => null)
        ]);
        if (!dataRes.ok) throw new Error(`HTTP ${dataRes.status}`);
        const raw = await dataRes.json();
        const normalized = normalizeData(raw);
        dataRef.current = normalized;
        initialDefaultRef.current = JSON.parse(JSON.stringify(normalized));
        setDataState(normalized);

        if (sessionRes && sessionRes.ok) {
          const sess = await sessionRes.json();
          setAuthState(sess.auth || null);
        }
        return;
      }

      // Chế độ 3: Đang mở bằng Live Server mà chưa chạy "npm start" trong thư mục này
      // -> Đọc trực tiếp ./data.json của đúng thư mục này và cho phép ghi thẳng qua File System Access API
      const localJsonRes = await fetch(`./data.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!localJsonRes.ok) throw new Error('Không đọc được ./data.json');
      const raw = await localJsonRes.json();
      const normalized = normalizeData(raw);
      dataRef.current = normalized;
      initialDefaultRef.current = JSON.parse(JSON.stringify(normalized));
      setStorageMode('file');
      setDataState(normalized);
    } catch (err) {
      console.error('Lỗi nạp dữ liệu từ data.json:', err);
      setServerError('Không đọc được file data.json. Hãy mở dự án bằng lệnh "npm start" trong Terminal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFromServer();
  }, []);

  const enqueueSave = (nextData) => {
    saveQueueRef.current = saveQueueRef.current
      .then(async () => {
        if (storageMode === 'server') {
          const res = await fetch(`${apiBaseRef.current}/api/data`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(nextData)
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return;
        }

        // Chế độ Live Server ghi trực tiếp vào file data.json
        const handle = fileHandleRef.current;
        if (handle && (await handle.queryPermission({ mode: 'readwrite' })) === 'granted') {
          await writeViaFileHandle(handle, nextData);
          setPendingUnsaved(false);
        } else {
          setPendingUnsaved(true);
          toast('Hãy bấm nút "Kết nối data.json" ở góc trái dưới (hoặc chạy npm start) để ghi vào data.json!', 'info');
        }
      })
      .catch((err) => {
        console.error('Lỗi ghi data.json:', err);
        toast('Không lưu được vào data.json! Hãy kiểm tra server.js hoặc quyền ghi file.', 'error');
      });
  };

  const setData = (updater) => {
    const base = dataRef.current;
    const rawNext = typeof updater === 'function' ? updater(base) : updater;
    const synced = normalizeData(rawNext, base);
    dataRef.current = synced;
    setDataState(synced);
    enqueueSave(synced);
  };

  const handleLogin = (nextAuth) => {
    setAuthState(nextAuth);
    if (storageMode === 'server') {
      fetch(`${apiBaseRef.current}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ auth: nextAuth })
      }).catch(() => {});
    }
  };

  const handleLogout = () => {
    setAuthState(null);
    if (storageMode === 'server') {
      fetch(`${apiBaseRef.current}/api/logout`, {
        method: 'POST',
        credentials: 'include'
      }).catch(() => {});
    }
  };

  const handleResetData = async () => {
    if (storageMode === 'server') {
      try {
        const res = await fetch(`${apiBaseRef.current}/api/reset`, {
          method: 'POST',
          credentials: 'include'
        });
        if (!res.ok) throw new Error('Reset failed');
        const json = await res.json();
        const normalized = normalizeData(json.data);
        dataRef.current = normalized;
        setDataState(normalized);
        toast('Đã reset toàn bộ dữ liệu trong data.json');
      } catch (err) {
        toast('Không thể reset data.json! Hãy kiểm tra server.js.', 'error');
      }
      return;
    }

    const base = initialDefaultRef.current || dataRef.current;
    const resetPayload = normalizeData({
      hotel: base.hotel,
      addons: base.addons,
      vouchers: base.vouchers,
      rooms: (base.rooms || []).map(r => ({ ...r, status: 'available', reviewsCount: 0 })),
      customers: [],
      users: (base.users || []).filter(u => u.role === 'admin'),
      profiles: [],
      bookings: [],
      payments: [],
      contacts: [],
      reviews: []
    });
    dataRef.current = resetPayload;
    setDataState(resetPayload);
    enqueueSave(resetPayload);
    toast('Đã reset dữ liệu');
  };

  const confirmAction = (message, onConfirm) => {
    setConfirmState({ message, onConfirm });
  };

  const handleRegister = (newCust) => {
    const base = dataRef.current;
    const nums = base.customers.map(x => parseInt(String(x.id).replace('C', '')) || 0);
    const max = nums.length ? Math.max(...nums) : 0;
    const id = 'C' + String(max + 1).padStart(3, '0');
    const cust = { ...newCust, wishlist: [], id, createdAt: todayStr() };
    setData(p => ({ ...p, customers: [...p.customers, cust] }));
    toast('Đăng ký tài khoản thành công!');
    return cust;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: '#334155' }}>
        <img src="logo.svg" alt="LuxStay" width="52" height="52" />
        <div style={{ fontWeight: 700, fontSize: 15 }}>Đang tải dữ liệu trực tiếp từ data.json...</div>
      </div>
    );
  }

  if (serverError || !data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div className="card" style={{ maxWidth: 500, textAlign: 'center', marginBottom: 0 }}>
          <img src="logo.svg" alt="LuxStay" width="56" height="56" style={{ margin: '0 auto 12px' }} />
          <div className="card-title" style={{ marginBottom: 8 }}>Không thể mở trực tiếp bằng đường dẫn file://</div>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 16 }}>
            Vui lòng mở Terminal trong VS Code và chạy lệnh <code>npm start</code> (hoặc <code>node server.js</code>), sau đó truy cập địa chỉ hiển thị trong Terminal.
          </p>
          <button className="btn btn-primary" onClick={loadFromServer}>Thử lại</button>
        </div>
      </div>
    );
  }

  const activeCustomer = auth?.role === 'customer'
    ? data.customers.find(c => c.id === auth.customerId)
    : null;
  const effectiveAuth = (auth?.role === 'customer' && !activeCustomer) ? null : auth;

  return (
    <>
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type || 'info'}`}>{t.msg}</div>
        ))}
      </div>

      {storageMode === 'file' && (
        <div style={{
          position: 'fixed', left: 14, bottom: 14, zIndex: 9999,
          display: 'flex', alignItems: 'center', gap: 8,
          background: fileConnected ? '#065f46' : (pendingUnsaved ? '#b91c1c' : '#0f172a'),
          color: '#fff', padding: '10px 14px', borderRadius: 12,
          boxShadow: '0 10px 25px rgba(0,0,0,.25)', fontSize: 12.5, fontWeight: 700
        }}>
          {fileConnected ? (
            <span>✅ Live Server: Đang lưu trực tiếp vào data.json</span>
          ) : (
            <>
              <span>{pendingUnsaved ? '⚠️ Có thay đổi chưa ghi vào data.json:' : '📂 Đang mở bằng Live Server:'}</span>
              <button
                type="button"
                onClick={() => connectDataJsonFile(true)}
                style={{
                  background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 8,
                  padding: '6px 10px', fontWeight: 800, fontSize: 12, cursor: 'pointer'
                }}
              >
                Chọn data.json để lưu trực tiếp
              </button>
            </>
          )}
        </div>
      )}

      {!effectiveAuth ? (
        <LoginPage data={data} onLogin={handleLogin} onRegister={handleRegister} />
      ) : effectiveAuth.role === 'admin' ? (
        <AdminApp data={data} setData={setData} onResetData={handleResetData} auth={effectiveAuth} onLogout={handleLogout} toast={toast} confirmAction={confirmAction} />
      ) : (
        <CustomerApp data={data} setData={setData} auth={effectiveAuth} onLogout={handleLogout} toast={toast} confirmAction={confirmAction} />
      )}

      {confirmState && (
        <Modal
          title="Xác nhận"
          onClose={() => setConfirmState(null)}
          footer={<>
            <button className="btn btn-outline" onClick={() => setConfirmState(null)}>Huỷ</button>
            <button className="btn btn-danger" onClick={() => { const fn = confirmState.onConfirm; setConfirmState(null); fn && fn(); }}>Đồng ý</button>
          </>}
        >
          <div style={{ fontSize: 14.5, lineHeight: 1.6 }}>{confirmState.message}</div>
        </Modal>
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
