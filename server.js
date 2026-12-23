const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const BASE_PORT = Number(process.env.PORT) || 3001;
const DATA_FILE = path.join(__dirname, "data.json");
const RUNTIME_FILE = path.join(__dirname, ".runtime.json");
const INSTANCE_ID = crypto.randomBytes(8).toString("hex");

let activePort = BASE_PORT;
const sessions = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jsx": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon"
};

const todayStr = () => new Date().toISOString().slice(0, 10);

const DEFAULT_DATA = {
  hotel: {
    name: "LuxStay Resort & Spa",
    slogan: "Nghỉ dưỡng đẳng cấp 5 sao bên vịnh biển",
    address: "128 Võ Nguyên Giáp, Mỹ Khê, Đà Nẵng",
    phone: "0236 3888 999",
    email: "booking@luxstay.vn",
    stars: 5
  },
  addons: [
    { id: "A1", name: "Buffet sáng hải sản", price: 150000, unit: "per_guest_night", desc: "150.000đ / khách / đêm" },
    { id: "A2", name: "Đưa đón sân bay VIP", price: 350000, unit: "per_booking", desc: "Xe 7 chỗ đời mới, 350.000đ / lượt" },
    { id: "A3", name: "Gói Spa thư giãn 60 phút", price: 450000, unit: "per_booking", desc: "Massage đá nóng, 450.000đ / khách" },
    { id: "A4", name: "Trang trí sinh nhật / kỷ niệm", price: 500000, unit: "per_booking", desc: "Hoa tươi + bánh kem + nến, 500.000đ" },
    { id: "A5", name: "Thuê xe máy tự lái", price: 180000, unit: "per_night", desc: "180.000đ / đêm" }
  ],
  vouchers: [
    { code: "WELCOME10", type: "percent", value: 10, maxDiscount: 300000, minSpend: 1000000, desc: "Giảm 10% tối đa 300K cho đơn từ 1 triệu" },
    { code: "VIP20", type: "percent", value: 20, maxDiscount: 600000, minSpend: 2000000, desc: "Giảm 20% tối đa 600K cho đơn từ 2 triệu" },
    { code: "LONGSTAY", type: "percent", value: 15, maxDiscount: 500000, minSpend: 1500000, desc: "Giảm 15% cho kỳ nghỉ từ 3 đêm" }
  ],
  rooms: [
    {
      id: "R101", number: "101", type: "Standard", floor: 1, price: 550000, oldPrice: 650000,
      capacity: 2, bed: "1 giường Queen", size: 26, view: "Hướng vườn nhiệt đới", status: "available",
      rating: 4.7, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 55\"", "Điều hoà", "Minibar", "Ấm siêu tốc"],
      description: "Phòng Standard ấm cúng, thiết kế gỗ tự nhiên, ban công nhìn vườn nhiệt đới.",
      images: [
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R102", number: "102", type: "Standard", floor: 1, price: 550000, oldPrice: 650000,
      capacity: 2, bed: "1 giường Queen", size: 26, view: "Hướng phố biển", status: "available",
      rating: 4.6, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 55\"", "Điều hoà", "Minibar"],
      description: "Phòng tiêu chuẩn hướng phố, cửa sổ lớn đón nắng sáng.",
      images: [
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R103", number: "103", type: "Standard", floor: 1, price: 580000, oldPrice: 680000,
      capacity: 2, bed: "2 giường đơn", size: 28, view: "Hướng hồ bơi", status: "available",
      rating: 4.8, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 55\"", "Điều hoà", "Ấm siêu tốc", "Két an toàn"],
      description: "Phòng 2 giường đơn thoáng mát, phù hợp bạn bè hoặc đồng nghiệp công tác.",
      images: [
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R201", number: "201", type: "Deluxe", floor: 2, price: 890000, oldPrice: 1100000,
      capacity: 3, bed: "1 giường King", size: 34, view: "Ban công hướng biển", status: "available",
      rating: 4.9, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 65\"", "Điều hoà", "Minibar", "Ban công rộng", "Bồn tắm"],
      description: "Phòng Deluxe sang trọng với ban công rộng hướng biển Mỹ Khê, nội thất hiện đại.",
      images: [
        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R202", number: "202", type: "Deluxe", floor: 2, price: 890000, oldPrice: 1100000,
      capacity: 3, bed: "1 giường King", size: 34, view: "Hướng vườn", status: "available",
      rating: 4.8, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 65\"", "Điều hoà", "Minibar", "Ban công", "Bồn tắm"],
      description: "Phòng Deluxe yên tĩnh hướng vườn, ánh sáng tự nhiên chan hoà.",
      images: [
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R203", number: "203", type: "Deluxe", floor: 2, price: 950000, oldPrice: 1150000,
      capacity: 3, bed: "1 giường King + sofa bed", size: 38, view: "Hướng hồ bơi vô cực", status: "available",
      rating: 4.9, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 65\"", "Điều hoà", "Minibar", "Ban công", "Bồn tắm"],
      description: "Phòng Deluxe hướng hồ bơi vô cực, view hoàng hôn cực đẹp.",
      images: [
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R301", number: "301", type: "Suite", floor: 3, price: 1350000, oldPrice: 1650000,
      capacity: 4, bed: "1 giường King + phòng khách", size: 52, view: "Toàn cảnh vịnh Đà Nẵng", status: "available",
      rating: 5, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 75\"", "Điều hoà", "Minibar", "Phòng khách riêng", "Bồn tắm nằm", "Máy pha cà phê"],
      description: "Suite cao cấp với phòng khách riêng, bồn tắm nằm cạnh cửa kính ngắm vịnh.",
      images: [
        "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R302", number: "302", type: "Suite", floor: 3, price: 1350000, oldPrice: 1650000,
      capacity: 4, bed: "1 giường King + phòng khách", size: 52, view: "Hướng biển", status: "available",
      rating: 4.9, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 75\"", "Điều hoà", "Minibar", "Bồn tắm nằm"],
      description: "Suite đang bảo trì nâng cấp nội thất định kỳ.",
      images: [
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R401", number: "401", type: "VIP", floor: 4, price: 2200000, oldPrice: 2800000,
      capacity: 4, bed: "1 giường Super King", size: 68, view: "Panorama vịnh biển 180°", status: "available",
      rating: 5, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 85\"", "Điều hoà", "Minibar cao cấp", "Jacuzzi riêng", "Butler 24/7", "Phòng khách", "Ban công 180°"],
      description: "Phòng VIP Tổng thống với Jacuzzi riêng, quản gia phục vụ 24/7 và tầm nhìn 180° vịnh biển.",
      images: [
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R402", number: "402", type: "VIP", floor: 4, price: 2200000, oldPrice: 2800000,
      capacity: 4, bed: "1 giường Super King", size: 68, view: "Thành phố lấp lánh về đêm", status: "available",
      rating: 4.9, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 85\"", "Điều hoà", "Minibar cao cấp", "Jacuzzi riêng", "Butler 24/7"],
      description: "Phòng VIP view thành phố Đà Nẵng rực rỡ về đêm.",
      images: [
        "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R403", number: "403", type: "VIP", floor: 4, price: 2400000, oldPrice: 3000000,
      capacity: 4, bed: "1 giường Super King", size: 72, view: "Trực diện vịnh biển", status: "available",
      rating: 5, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 85\"", "Điều hoà", "Minibar cao cấp", "Jacuzzi riêng", "Butler 24/7"],
      description: "Phòng VIP trực diện vịnh biển, nội thất đá cẩm thạch Ý.",
      images: [
        "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=85"
      ]
    },
    {
      id: "R404", number: "404", type: "Family", floor: 4, price: 1450000, oldPrice: 1700000,
      capacity: 5, bed: "1 King + 2 giường đơn", size: 55, view: "Hướng vườn", status: "available",
      rating: 4.8, reviewsCount: 0,
      amenities: ["WiFi tốc độ cao", "Smart TV 65\"", "Điều hoà", "Minibar", "Khu vui chơi trẻ em", "Bồn tắm"],
      description: "Phòng Family rộng rãi dành cho gia đình có trẻ nhỏ, đầy đủ tiện ích.",
      images: [
        "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85"
      ]
    }
  ],
  customers: [],
  users: [
    {
      id: "U000",
      account: "admin",
      role: "admin",
      name: "Quản trị viên",
      email: "admin@luxstay.vn",
      phone: "0236 3888 999",
      password: "admin123",
      createdAt: "2025-01-01"
    }
  ],
  profiles: [],
  bookings: [],
  payments: [],
  contacts: [],
  reviews: []
};

function nextPrefixedId(prefix, items) {
  const nums = (items || []).map(x => parseInt(String(x.id || "").replace(prefix, ""), 10) || 0);
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

function normalizeAndSyncData(raw, prev = null) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.rooms)) {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  const today = todayStr();
  const reviews = Array.isArray(raw.reviews) ? raw.reviews : [];

  const rooms = raw.rooms.map(r => {
    const roomReviews = reviews.filter(rv => rv.roomId === r.id);
    const computedRating = roomReviews.length
      ? Number((roomReviews.reduce((s, rv) => s + Number(rv.rating || 5), 0) / roomReviews.length).toFixed(1))
      : (typeof r.rating === "number" ? r.rating : 4.8);
    return {
      oldPrice: (r.price || 500000) + 100000,
      bed: "1 giường đôi",
      size: 30,
      view: "Hướng biển",
      images: r.image ? [r.image] : DEFAULT_DATA.rooms[0].images,
      ...r,
      rating: computedRating,
      reviewsCount: roomReviews.length
    };
  });

  const validRoomIds = new Set(rooms.map(r => r.id));
  const rawUsers = Array.isArray(raw.users) ? raw.users : (prev?.users || []);
  const rawProfiles = Array.isArray(raw.profiles) ? raw.profiles : (prev?.profiles || []);

  const adminUsers = rawUsers.filter(u => u && u.role === "admin");
  if (adminUsers.length === 0) {
    adminUsers.push({ ...DEFAULT_DATA.users[0] });
  }

  const customers = (Array.isArray(raw.customers) ? raw.customers : []).map(c => {
    const existingProfile = rawProfiles.find(pf => pf && pf.customerId === c.id);
    const existingUser = rawUsers.find(u => u && u.customerId === c.id);
    const rawWish = Array.isArray(c.wishlist)
      ? c.wishlist
      : (Array.isArray(existingProfile?.wishlist) ? existingProfile.wishlist : []);
    const wishlist = [...new Set(rawWish.filter(id => validRoomIds.has(id)))];
    return {
      password: existingUser?.password || "123456",
      tier: "Thành viên",
      points: 0,
      ...c,
      wishlist
    };
  });

  const usedUsers = [...adminUsers];
  const customerUsers = customers.map(c => {
    const existing = rawUsers.find(u => u && u.customerId === c.id);
    const id = existing?.id || nextPrefixedId("U", usedUsers);
    const userRecord = {
      id,
      customerId: c.id,
      account: c.email || c.phone || c.id,
      role: "customer",
      name: c.name,
      email: c.email || "",
      phone: c.phone || "",
      password: c.password || existing?.password || "123456",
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
    const id = existing?.id || nextPrefixedId("PF", usedProfiles);
    const profileRecord = {
      id,
      customerId: c.id,
      userId: linkedUser?.id || "",
      name: c.name,
      phone: c.phone || "",
      email: c.email || "",
      idCard: c.idCard || "",
      address: c.address || "",
      tier: c.tier || "Thành viên",
      points: Number(c.points || 0),
      wishlist: c.wishlist || [],
      updatedAt: existing?.updatedAt || c.createdAt || today
    };
    usedProfiles.push(profileRecord);
    return profileRecord;
  });

  const bookings = (Array.isArray(raw.bookings) ? raw.bookings : []).map(b => ({
    paymentStatus: ["checked-in", "checked-out"].includes(b.status) ? "paid" : "unpaid",
    paymentMethod: "Tiền mặt tại khách sạn",
    source: "admin",
    roomTotal: b.totalPrice,
    addonsTotal: 0,
    tax: 0,
    discount: 0,
    addonsSelected: [],
    voucherCode: "",
    ...b
  }));

  const rawPayments = Array.isArray(raw.payments) ? raw.payments : (prev?.payments || []);
  const usedPayments = [...rawPayments];
  const payments = bookings.map(b => {
    const existing = rawPayments.find(pm => pm && pm.bookingId === b.id);
    const id = existing?.id || nextPrefixedId("PM", usedPayments);
    const isCancelled = b.status === "cancelled";
    const status = isCancelled ? "cancelled" : (b.paymentStatus === "paid" ? "paid" : "unpaid");
    const paidAt = b.paymentStatus === "paid" ? (existing?.paidAt || b.createdAt || today) : null;
    const paymentRecord = {
      id,
      bookingId: b.id,
      customerId: b.customerId,
      roomId: b.roomId,
      amount: Number(b.totalPrice || 0),
      method: b.paymentMethod || "Tiền mặt tại khách sạn",
      status,
      createdAt: existing?.createdAt || b.createdAt || today,
      paidAt
    };
    usedPayments.push(paymentRecord);
    return paymentRecord;
  });

  const contacts = Array.isArray(raw.contacts) ? raw.contacts : (prev?.contacts || []);

  return {
    hotel: raw.hotel || DEFAULT_DATA.hotel,
    addons: Array.isArray(raw.addons) ? raw.addons : DEFAULT_DATA.addons,
    vouchers: Array.isArray(raw.vouchers) ? raw.vouchers : DEFAULT_DATA.vouchers,
    rooms,
    customers,
    users,
    profiles,
    bookings,
    payments,
    contacts,
    reviews
  };
}

function writeRawToDisk(data) {
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmpFile, DATA_FILE);
}

function readDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const seeded = normalizeAndSyncData(DEFAULT_DATA);
    writeRawToDisk(seeded);
    return seeded;
  }
  const text = fs.readFileSync(DATA_FILE, "utf8").trim();
  if (!text || text === "{}") {
    const seeded = normalizeAndSyncData(DEFAULT_DATA);
    writeRawToDisk(seeded);
    return seeded;
  }
  return normalizeAndSyncData(JSON.parse(text));
}

function saveDataFile(incoming) {
  let prev = null;
  if (fs.existsSync(DATA_FILE)) {
    try { prev = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); } catch {}
  }
  const normalized = normalizeAndSyncData(incoming, prev);
  writeRawToDisk(normalized);
  console.log(`✅ [${new Date().toLocaleTimeString()}] Đã lưu trực tiếp vào: ${DATA_FILE}`);
  return normalized;
}

try {
  writeRawToDisk(readDataFile());
} catch (err) {
  console.error("⚠️ Không thể chuẩn hoá data.json khi khởi động:", err.message);
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || "";
  raw.split(";").forEach(part => {
    const idx = part.indexOf("=");
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > 15 * 1024 * 1024) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  const allHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": body.length,
    ...extraHeaders
  };
  Object.entries(allHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.writeHead(statusCode);
  res.end(body);
}

function writeRuntimeStamp(port) {
  try {
    fs.writeFileSync(
      RUNTIME_FILE,
      JSON.stringify({
        instanceId: INSTANCE_ID,
        port,
        dataFile: DATA_FILE,
        startedAt: new Date().toISOString()
      }, null, 2),
      "utf8"
    );
  } catch {}
}

function removeRuntimeStamp() {
  try {
    if (fs.existsSync(RUNTIME_FILE)) {
      const cur = JSON.parse(fs.readFileSync(RUNTIME_FILE, "utf8"));
      if (cur && cur.instanceId === INSTANCE_ID) {
        fs.unlinkSync(RUNTIME_FILE);
      }
    }
  } catch {}
}

async function handleRequest(req, res) {
  const origin = req.headers.origin;
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-LuxStay-Takeover");
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);

  // Thông tin định danh thư mục & server hiện tại
  if (req.method === "GET" && reqPath === "/api/info") {
    return sendJson(res, 200, {
      ok: true,
      instanceId: INSTANCE_ID,
      port: activePort,
      dataFile: DATA_FILE,
      folderName: path.basename(path.dirname(DATA_FILE))
    });
  }

  // Cho phép server LuxStay mới trên cùng máy tự động tắt tiến trình cũ bị treo cổng
  if (req.method === "POST" && reqPath === "/api/shutdown") {
    const remote = req.socket?.remoteAddress || "";
    const isLocal = remote === "127.0.0.1" || remote === "::1" || remote === "::ffff:127.0.0.1";
    if (!isLocal || req.headers["x-luxstay-takeover"] !== "1") {
      return sendJson(res, 403, { error: "Forbidden" });
    }
    sendJson(res, 200, { ok: true, closedInstance: INSTANCE_ID });
    removeRuntimeStamp();
    setTimeout(() => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 200);
    }, 50);
    return;
  }

  // Quản lý phiên đăng nhập bằng Cookie (không dùng localStorage)
  if (req.method === "GET" && reqPath === "/api/session") {
    try {
      const sid = parseCookies(req)["luxstay.sid"];
      const auth = sid ? (sessions.get(sid) || null) : null;
      if (!auth) return sendJson(res, 200, { auth: null });
      const data = readDataFile();
      if (auth.role === "customer") {
        const cust = data.customers.find(c => c.id === auth.customerId);
        if (!cust) {
          sessions.delete(sid);
          return sendJson(res, 200, { auth: null });
        }
        return sendJson(res, 200, { auth: { ...auth, name: cust.name } });
      }
      return sendJson(res, 200, { auth });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (req.method === "POST" && reqPath === "/api/login") {
    try {
      const body = await readJsonBody(req);
      const auth = body?.auth;
      if (!auth || !auth.role) {
        return sendJson(res, 400, { error: "Thông tin đăng nhập không hợp lệ" });
      }
      const existingSid = parseCookies(req)["luxstay.sid"];
      const sid = existingSid || crypto.randomBytes(18).toString("hex");
      sessions.set(sid, auth);
      const cookie = `luxstay.sid=${encodeURIComponent(sid)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800`;
      return sendJson(res, 200, { ok: true, auth }, { "Set-Cookie": cookie });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && reqPath === "/api/logout") {
    const sid = parseCookies(req)["luxstay.sid"];
    if (sid) sessions.delete(sid);
    const clearCookie = "luxstay.sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0";
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": clearCookie });
  }

  // Đọc trực tiếp data.json từ đĩa
  if (req.method === "GET" && reqPath === "/api/data") {
    try {
      return sendJson(res, 200, readDataFile());
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Ghi trực tiếp xuống data.json trên đĩa
  if ((req.method === "PUT" || req.method === "POST") && (reqPath === "/api/data" || reqPath === "/save")) {
    try {
      const body = await readJsonBody(req);
      if (!body || !Array.isArray(body.rooms)) {
        return sendJson(res, 400, { error: "Dữ liệu không hợp lệ (thiếu danh sách rooms)" });
      }
      const saved = saveDataFile(body);
      return sendJson(res, 200, { ok: true, data: saved });
    } catch (err) {
      console.error("❌ Lỗi ghi data.json:", err.message);
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Reset data.json về mặc định
  if (req.method === "POST" && reqPath === "/api/reset") {
    try {
      const fresh = saveDataFile(JSON.parse(JSON.stringify(DEFAULT_DATA)));
      const sid = parseCookies(req)["luxstay.sid"];
      if (sid && sessions.get(sid)?.role === "customer") {
        sessions.delete(sid);
      }
      return sendJson(res, 200, { ok: true, data: fresh });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Phục vụ giao diện tĩnh
  let relPath = reqPath === "/" ? "/index.html" : reqPath;
  const fullPath = path.resolve(__dirname, "." + relPath);
  if (!fullPath.startsWith(__dirname + path.sep) || path.basename(fullPath).toLowerCase() === "server.js") {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }

  const ext = path.extname(fullPath).toLowerCase();
  const mime = MIME_TYPES[ext];
  if (!mime || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }

  const buf = fs.readFileSync(fullPath);
  res.writeHead(200, {
    "Content-Type": mime,
    "Cache-Control": "no-store",
    "Content-Length": buf.length
  });
  res.end(buf);
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch(err => {
    console.error("❌ Server error:", err);
    if (!res.headersSent) sendJson(res, 500, { error: err.message });
  });
});

function requestOldServerShutdown(port) {
  return new Promise(resolve => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: "/api/shutdown",
        method: "POST",
        headers: { "X-LuxStay-Takeover": "1" },
        timeout: 600
      },
      res => {
        res.resume();
        resolve(res.statusCode === 200);
      }
    );
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
    req.end();
  });
}

async function startServer(port = BASE_PORT, triedTakeover = false) {
  server.once("error", async err => {
    if (err.code === "EADDRINUSE") {
      if (!triedTakeover && port === BASE_PORT) {
        const closedOld = await requestOldServerShutdown(port);
        if (closedOld) {
          console.log("🔄 Đã tự động tắt server LuxStay cũ ở thư mục khác để chuyển sang thư mục hiện tại...");
          setTimeout(() => startServer(port, true), 300);
          return;
        }
      }
      if (port < BASE_PORT + 15) {
        startServer(port + 1, true);
        return;
      }
    }
    console.error("❌ Không thể khởi động server:", err.message);
    process.exit(1);
  });

  server.listen(port, () => {
    activePort = port;
    writeRuntimeStamp(port);
    if (port !== BASE_PORT) {
      console.log(`⚠️ Cổng ${BASE_PORT} đang bận bởi tiến trình cũ.`);
    }
    console.log(`🚀 LuxStay Server đang chạy tại: http://localhost:${port}`);
    console.log(`📂 Toàn bộ dữ liệu đọc/ghi trực tiếp tại: ${DATA_FILE}`);
  });
}

process.on("SIGINT", () => { removeRuntimeStamp(); process.exit(0); });
process.on("SIGTERM", () => { removeRuntimeStamp(); process.exit(0); });
process.on("exit", removeRuntimeStamp);

if (!process.env.LUXSTAY_NO_LISTEN) {
  startServer();
}

module.exports = { server, handleRequest };
