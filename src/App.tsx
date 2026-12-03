import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Role = "customer" | "partner" | "courier" | "admin";
type Screen = "landing" | "onboarding" | "login" | "register" | "app";
type OrderStatus =
  | "Menunggu Konfirmasi"
  | "Dijadwalkan"
  | "Dijemput Kurir"
  | "Diterima Laundry"
  | "Sedang Dicuci"
  | "Siap Diantar"
  | "Dalam Pengantaran"
  | "Selesai";

type Order = {
  id: string;
  customer: string;
  service: string;
  weight: number;
  total: number;
  status: OrderStatus;
  date: string;
  address: string;
  payment: "Belum dibayar" | "Lunas";
  items?: number;
  note?: string;
  photo?: string;
  rating?: number;
};

const roleNames: Record<Role, string> = {
  customer: "Customer",
  partner: "Mitra Laundry",
  courier: "Kurir",
  admin: "Admin",
};

const initialOrders: Order[] = [
  {
    id: "LI-240801",
    customer: "Rani Pratiwi",
    service: "Cuci Kering Lipat",
    weight: 4,
    total: 48000,
    status: "Sedang Dicuci",
    date: "08 Agu 2025",
    address: "Jl. Melati No. 24, Bandung",
    payment: "Lunas",
    items: 12,
  },
  {
    id: "LI-240802",
    customer: "Dimas Saputra",
    service: "Cuci Setrika",
    weight: 6,
    total: 90000,
    status: "Dijadwalkan",
    date: "08 Agu 2025",
    address: "Jl. Sukajadi No. 18, Bandung",
    payment: "Belum dibayar",
  },
  {
    id: "LI-240799",
    customer: "Nadia Putri",
    service: "Express",
    weight: 3,
    total: 60000,
    status: "Siap Diantar",
    date: "07 Agu 2025",
    address: "Jl. Cihampelas No. 71, Bandung",
    payment: "Lunas",
    items: 8,
  },
  {
    id: "LI-240795",
    customer: "Rani Pratiwi",
    service: "Cuci Kering Lipat",
    weight: 5,
    total: 60000,
    status: "Selesai",
    date: "04 Agu 2025",
    address: "Jl. Melati No. 24, Bandung",
    payment: "Lunas",
    rating: 5,
  },
];

const statusSteps: OrderStatus[] = [
  "Menunggu Konfirmasi",
  "Dijadwalkan",
  "Dijemput Kurir",
  "Diterima Laundry",
  "Sedang Dicuci",
  "Siap Diantar",
  "Dalam Pengantaran",
  "Selesai",
];

const services = [
  { name: "Cuci Kering Lipat", price: 12000, time: "2–3 hari", icon: "shirt" },
  { name: "Cuci Setrika", price: 15000, time: "2–3 hari", icon: "iron" },
  { name: "Express", price: 20000, time: "24 jam", icon: "bolt" },
  { name: "Dry Cleaning", price: 30000, time: "3–4 hari", icon: "sparkle" },
];

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    order: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6" /></>,
    logout: <><path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" /></>,
    shirt: <><path d="m8 4-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3c-.5 2-1.8 3-4 3S8.5 6 8 4Z" /></>,
    iron: <><path d="M4 15h16l-2-6H9c-3 0-5 2-5 6ZM7 9V6h7v3M4 18h16" /></>,
    bolt: <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />,
    sparkle: <><path d="m12 2 1.4 5.6L19 9l-5.6 1.4L12 16l-1.4-5.6L5 9l5.6-1.4L12 2Z" /><path d="m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16Z" /></>,
    truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    wallet: <><path d="M3 6h16v13H3z" /><path d="M3 8V5h13M15 11h6v4h-6z" /></>,
    star: <path d="m12 2 3 6 7 .9-5 4.8 1.3 6.8L12 17l-6.3 3.5L7 13.7 2 8.9 9 8l3-6Z" />,
    users: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M2 20c.6-4 3-6 7-6s6.4 2 7 6M15 15c3.5 0 5.5 1.7 6 5" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    camera: <><path d="M4 7h4l2-3h4l2 3h4v13H4z" /><circle cx="12" cy="13" r="4" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    check: <path d="m4 12 5 5L20 6" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7M10 20h4" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] || paths.order}
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`logo ${light ? "logo-light" : ""}`}>
      <span className="logo-mark"><span /><span /></span>
      <strong>Laundry<span>In</span></strong>
    </div>
  );
}

function Button({ children, variant = "primary", onClick, type = "button", disabled = false }: {
  children: ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger"; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean;
}) {
  return <button className={`btn btn-${variant}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>;
}

function Landing({ onStart, onLogin }: { onStart: () => void; onLogin: () => void }) {
  return (
    <main className="landing">
      <nav className="public-nav">
        <Logo />
        <div className="nav-links"><a href="#cara">Cara Kerja</a><a href="#layanan">Layanan</a><a href="#mitra">Jadi Mitra</a></div>
        <div className="nav-actions"><Button variant="ghost" onClick={onLogin}>Masuk</Button><Button onClick={onStart}>Mulai Sekarang</Button></div>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span />Solusi laundry modern untuk semua</div>
          <h1>Laundry lebih mudah, <span>hidup lebih ringan.</span></h1>
          <p>Jemput, cuci, dan antar kembali pakaianmu dengan layanan laundry terpercaya di sekitar kamu.</p>
          <div className="hero-actions"><Button onClick={onStart}>Pesan Laundry <Icon name="arrow" size={18} /></Button><button className="play-btn"><span>▶</span> Lihat cara kerja</button></div>
          <div className="hero-proof">
            <div className="avatars"><i>RP</i><i>DS</i><i>NP</i><i>+</i></div>
            <div><div className="stars">★★★★★</div><small>Dipercaya 2.000+ pelanggan</small></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="bubble bubble-one" />
          <div className="bubble bubble-two" />
          <div className="machine">
            <div className="machine-panel"><span /><span /><span /></div>
            <div className="machine-door"><div className="clothes"><i /><i /><i /></div></div>
            <div className="machine-base" />
          </div>
          <div className="float-card card-pickup"><span className="float-icon"><Icon name="truck" /></span><div><b>Gratis Jemput</b><small>Langsung dari rumah</small></div></div>
          <div className="float-card card-done"><span className="success-icon"><Icon name="check" /></span><div><b>Laundry Selesai</b><small>Siap diantar kembali</small></div></div>
        </div>
      </section>
      <section className="trust-bar"><span>Lebih dari <b>50+ mitra laundry</b> telah bergabung</span><i>LaundryKita</i><i>BERSIH.</i><i>Wash&Go</i><i>Klin Laundry</i></section>
      <section className="how" id="cara">
        <div className="section-heading"><span>MUDAH & PRAKTIS</span><h2>Laundry selesai dalam 3 langkah</h2><p>Kami mengurus semua prosesnya agar kamu punya lebih banyak waktu.</p></div>
        <div className="steps">
          {[["01", "Pesan dari rumah", "Pilih layanan, jadwal penjemputan, dan isi detail pesanan."], ["02", "Kami jemput & proses", "Kurir menjemput dan mitra terbaik kami mencuci pakaianmu."], ["03", "Diantar kembali", "Pantau prosesnya dan terima pakaian bersih di depan pintu."]].map(([n, t, d], i) => (
            <div className="step-card" key={n}><span className="step-number">{n}</span><div className="step-icon"><Icon name={i === 0 ? "order" : i === 1 ? "shirt" : "truck"} size={28} /></div><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Onboarding({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const data = [
    ["Penjemputan tanpa ribet", "Atur jadwal penjemputan langsung dari rumah. Kurir kami akan datang tepat waktu.", "truck"],
    ["Pantau setiap proses", "Dapatkan pembaruan status sejak pakaian dijemput hingga selesai dicuci.", "order"],
    ["Bersih, aman, terpercaya", "Mitra pilihan dengan standar kualitas dan pelayanan terbaik untuk pakaianmu.", "sparkle"],
  ];
  const [title, desc, icon] = data[step];
  return (
    <div className="onboarding">
      <div className="onboard-brand"><Logo light /></div>
      <div className="onboard-art"><div className="onboard-circle"><Icon name={icon} size={100} /></div><div className="orbit o1" /><div className="orbit o2" /></div>
      <div className="onboard-copy"><span className="onboard-count">0{step + 1} / 03</span><h1>{title}</h1><p>{desc}</p><div className="dots">{data.map((_, i) => <i className={i === step ? "active" : ""} key={i} />)}</div><Button onClick={() => step < 2 ? setStep(step + 1) : onDone()}>{step < 2 ? "Selanjutnya" : "Mulai Laundry"} <Icon name="arrow" size={18} /></Button>{step < 2 && <button className="skip" onClick={onDone}>Lewati</button>}</div>
    </div>
  );
}

function Auth({ mode, onBack, onSuccess, onSwitch }: {
  mode: "login" | "register"; onBack: () => void; onSuccess: (role: Role) => void; onSwitch: () => void;
}) {
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "register" && name.trim().length < 3) return setError("Nama minimal terdiri dari 3 karakter.");
    if (!email.includes("@")) return setError("Masukkan alamat email yang valid.");
    if (password.length < 6) return setError("Kata sandi minimal 6 karakter.");
    localStorage.setItem("laundryin_user", JSON.stringify({ role, name: name || roleNames[role], email }));
    onSuccess(role);
  };
  return (
    <div className="auth">
      <aside className="auth-side">
        <button className="back-link" onClick={onBack}>← Kembali</button><Logo light />
        <div className="auth-quote"><span>“</span><h2>Pakaian bersih, waktu luang lebih banyak.</h2><p>LaundryIn menghubungkanmu dengan layanan laundry terbaik secara mudah dan transparan.</p></div>
        <div className="auth-stat"><b>2.000+</b><span>Pelanggan aktif</span><b>4.9/5</b><span>Rating layanan</span></div>
      </aside>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <div className="mobile-logo"><Logo /></div>
          <span className="form-kicker">{mode === "login" ? "SELAMAT DATANG KEMBALI" : "BUAT AKUN BARU"}</span>
          <h1>{mode === "login" ? "Masuk ke LaundryIn" : "Daftar LaundryIn"}</h1>
          <p>{mode === "login" ? "Masukkan detail akunmu untuk melanjutkan." : "Lengkapi data diri untuk mulai menggunakan layanan."}</p>
          <label>Masuk sebagai</label>
          <div className="role-grid">{(Object.keys(roleNames) as Role[]).map((r) => <button type="button" key={r} onClick={() => setRole(r)} className={role === r ? "selected" : ""}><Icon name={r === "courier" ? "truck" : r === "admin" ? "chart" : r === "partner" ? "shirt" : "user"} size={18} />{roleNames[r]}</button>)}</div>
          {mode === "register" && <><label>Nama lengkap</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Rani Pratiwi" /></>}
          <label>Email</label><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" type="email" />
          <label>Kata sandi</label><input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" type="password" />
          {error && <div className="form-error">{error}</div>}
          <Button type="submit">{mode === "login" ? "Masuk" : "Buat Akun"} <Icon name="arrow" size={18} /></Button>
          <p className="auth-switch">{mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"} <button type="button" onClick={onSwitch}>{mode === "login" ? "Daftar sekarang" : "Masuk di sini"}</button></p>
          <div className="demo-note">Mode demo: gunakan email apa pun dan kata sandi minimal 6 karakter.</div>
        </form>
      </section>
    </div>
  );
}

const menus: Record<Role, { key: string; label: string; icon: string }[]> = {
  customer: [
    { key: "dashboard", label: "Beranda", icon: "home" }, { key: "booking", label: "Pesan Laundry", icon: "shirt" },
    { key: "tracking", label: "Lacak Pesanan", icon: "pin" }, { key: "history", label: "Riwayat", icon: "order" },
    { key: "payment", label: "Pembayaran", icon: "wallet" }, { key: "profile", label: "Profil", icon: "user" },
  ],
  partner: [
    { key: "dashboard", label: "Ringkasan", icon: "home" }, { key: "orders", label: "Pesanan Masuk", icon: "order" },
    { key: "processing", label: "Proses Laundry", icon: "shirt" }, { key: "profile", label: "Profil Bisnis", icon: "user" },
  ],
  courier: [
    { key: "dashboard", label: "Ringkasan", icon: "home" }, { key: "pickup", label: "Tugas Penjemputan", icon: "order" },
    { key: "delivery", label: "Tugas Pengantaran", icon: "truck" }, { key: "profile", label: "Profil Kurir", icon: "user" },
  ],
  admin: [
    { key: "dashboard", label: "Dashboard", icon: "chart" }, { key: "orders", label: "Kelola Pesanan", icon: "order" },
    { key: "customers", label: "Pelanggan", icon: "users" }, { key: "partners", label: "Mitra Laundry", icon: "shirt" },
  ],
};

function Sidebar({ role, page, setPage, logout }: { role: Role; page: string; setPage: (p: string) => void; logout: () => void }) {
  return <aside className="sidebar"><Logo light /><div className="role-pill">{roleNames[role]} Portal</div><nav>{menus[role].map((m) => <button key={m.key} className={page === m.key ? "active" : ""} onClick={() => setPage(m.key)}><Icon name={m.icon} />{m.label}</button>)}</nav><div className="sidebar-help"><span><Icon name="sparkle" /></span><b>Butuh bantuan?</b><p>Tim kami siap membantu setiap hari.</p><button>Hubungi Bantuan</button></div><button className="logout" onClick={logout}><Icon name="logout" /> Keluar</button></aside>;
}

function Header({ role, title }: { role: Role; title: string }) {
  const names: Record<Role, string> = { customer: "Rani Pratiwi", partner: "Laundry Bersih", courier: "Arif Setiawan", admin: "Admin LaundryIn" };
  return <header className="app-header"><div><p>{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p><h1>{title}</h1></div><div className="header-user"><button className="notification"><Icon name="bell" /><i /></button><div className="avatar">{names[role].split(" ").map((n) => n[0]).slice(0, 2)}</div><div><b>{names[role]}</b><span>{roleNames[role]}</span></div><span>⌄</span></div></header>;
}

function StatCard({ label, value, note, icon, tone = "blue" }: { label: string; value: string; note: string; icon: string; tone?: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon name={icon} /></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}

function Status({ value }: { value: OrderStatus }) {
  const tone = value === "Selesai" ? "green" : value.includes("Menunggu") ? "orange" : "blue";
  return <span className={`status ${tone}`}><i />{value}</span>;
}

function OrderTable({ orders, action }: { orders: Order[]; action?: (o: Order) => ReactNode }) {
  return <div className="table-wrap"><table><thead><tr><th>ID PESANAN</th><th>PELANGGAN</th><th>LAYANAN</th><th>TANGGAL</th><th>TOTAL</th><th>STATUS</th>{action && <th>AKSI</th>}</tr></thead><tbody>{orders.map((o) => <tr key={o.id}><td><b>{o.id}</b></td><td>{o.customer}</td><td>{o.service}<small>{o.weight} kg</small></td><td>{o.date}</td><td><b>{rupiah(o.total)}</b></td><td><Status value={o.status} /></td>{action && <td>{action(o)}</td>}</tr>)}</tbody></table>{orders.length === 0 && <div className="empty">Belum ada pesanan pada kategori ini.</div>}</div>;
}

function CustomerDashboard({ orders, navigate }: { orders: Order[]; navigate: (p: string) => void }) {
  const mine = orders.filter((o) => o.customer === "Rani Pratiwi");
  const active = mine.find((o) => o.status !== "Selesai");
  return <>
    <div className="welcome-banner"><div><span>SELAMAT DATANG, RANI</span><h2>Laundry hari ini? Biar kami yang urus.</h2><p>Pesan sekarang dan dapatkan gratis biaya jemput untuk pesanan pertama.</p><Button onClick={() => navigate("booking")}>Pesan Sekarang <Icon name="arrow" size={18} /></Button></div><div className="mini-machine"><Icon name="shirt" size={60} /></div></div>
    <div className="stats-grid three"><StatCard label="Pesanan Aktif" value={`${mine.filter((o) => o.status !== "Selesai").length}`} note="Sedang diproses" icon="order" /><StatCard label="Total Laundry" value={`${mine.length}`} note="Sejak bergabung" icon="shirt" tone="cyan" /><StatCard label="Poin Reward" value="280" note="Tukar dengan diskon" icon="star" tone="purple" /></div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-title"><div><h3>Pesanan Aktif</h3><p>Pantau status laundry terbarumu</p></div><button onClick={() => navigate("tracking")}>Lihat detail</button></div>{active ? <div className="active-order"><div className="order-summary"><span className="service-icon"><Icon name="shirt" /></span><div><small>{active.id}</small><h3>{active.service}</h3><p>{active.weight} kg • {active.date}</p></div><Status value={active.status} /></div><div className="progress-line">{statusSteps.slice(1, 7).map((s, i) => <div key={s} className={i <= statusSteps.indexOf(active.status) - 1 ? "done" : ""}><i>{i <= statusSteps.indexOf(active.status) - 1 ? "✓" : ""}</i><span>{s.replace("Dijemput Kurir", "Dijemput").replace("Diterima Laundry", "Diterima")}</span></div>)}</div></div> : <div className="empty">Tidak ada pesanan aktif.</div>}</section>
      <section className="panel"><div className="panel-title"><div><h3>Layanan Favorit</h3><p>Pesan kembali dengan cepat</p></div></div>{services.slice(0, 3).map((s) => <button className="service-row" key={s.name} onClick={() => navigate("booking")}><span><Icon name={s.icon} /></span><div><b>{s.name}</b><small>Mulai {rupiah(s.price)}/kg</small></div><Icon name="arrow" size={18} /></button>)}</section></div>
  </>;
}

function Booking({ addOrder, navigate }: { addOrder: (o: Order) => void; navigate: (p: string) => void }) {
  const [selected, setSelected] = useState(services[0]);
  const [weight, setWeight] = useState(3);
  const [address, setAddress] = useState("Jl. Melati No. 24, Bandung");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const submit = () => {
    if (!address.trim() || !date) return setError("Alamat dan tanggal penjemputan wajib diisi.");
    setError(""); setConfirm(true);
  };
  const create = () => {
    addOrder({ id: `LI-${Date.now().toString().slice(-6)}`, customer: "Rani Pratiwi", service: selected.name, weight, total: selected.price * weight, status: "Menunggu Konfirmasi", date: new Date(date).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), address, payment: "Belum dibayar", note });
    setConfirm(false); navigate("tracking");
  };
  return <><section className="booking-layout"><div><div className="panel booking-panel"><div className="form-section"><span className="section-no">1</span><div><h3>Pilih layanan</h3><p>Harga dihitung berdasarkan estimasi berat.</p></div></div><div className="service-grid">{services.map((s) => <button key={s.name} onClick={() => setSelected(s)} className={selected.name === s.name ? "selected" : ""}><span><Icon name={s.icon} /></span><b>{s.name}</b><small>{rupiah(s.price)}/kg</small><em>{s.time}</em></button>)}</div>
      <div className="form-section"><span className="section-no">2</span><div><h3>Detail penjemputan</h3><p>Kurir akan datang sesuai jadwal pilihanmu.</p></div></div><div className="form-grid"><label className="full">Alamat penjemputan<textarea value={address} onChange={(e) => setAddress(e.target.value)} /></label><label>Tanggal<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label><label>Estimasi berat (kg)<input type="number" min="1" max="30" value={weight} onChange={(e) => setWeight(Math.max(1, Number(e.target.value)))} /></label><label className="full">Catatan untuk kurir<textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: titip ke satpam jika tidak ada orang" /></label></div>{error && <div className="form-error">{error}</div>}</div></div>
      <aside className="panel summary-card"><h3>Ringkasan Pesanan</h3><div className="summary-service"><span><Icon name={selected.icon} /></span><div><b>{selected.name}</b><small>{weight} kg × {rupiah(selected.price)}</small></div></div><dl><div><dt>Subtotal</dt><dd>{rupiah(selected.price * weight)}</dd></div><div><dt>Biaya jemput</dt><dd className="free">Gratis</dd></div><div><dt>Total estimasi</dt><dd>{rupiah(selected.price * weight)}</dd></div></dl><p className="sim-note">Harga akhir akan disesuaikan setelah penimbangan oleh mitra laundry.</p><Button onClick={submit}>Konfirmasi Pesanan</Button></aside></section>
    {confirm && <Modal title="Konfirmasi pesanan?" onClose={() => setConfirm(false)}><p>Pastikan layanan, alamat, dan jadwal penjemputan sudah benar.</p><div className="modal-actions"><Button variant="secondary" onClick={() => setConfirm(false)}>Periksa lagi</Button><Button onClick={create}>Ya, buat pesanan</Button></div></Modal>}</>;
}

function Tracking({ orders, navigate }: { orders: Order[]; navigate: (p: string) => void }) {
  const active = orders.filter((o) => o.customer === "Rani Pratiwi" && o.status !== "Selesai")[0];
  if (!active) return <EmptyState title="Belum ada pesanan aktif" text="Buat pesanan laundry pertamamu sekarang." action={() => navigate("booking")} />;
  const current = statusSteps.indexOf(active.status);
  return <div className="tracking-grid"><section className="panel"><div className="tracking-head"><div><span>ID PESANAN</span><h2>{active.id}</h2><p>{active.service} • {active.weight} kg</p></div><Status value={active.status} /></div><div className="timeline">{statusSteps.map((s, i) => <div className={i <= current ? "complete" : ""} key={s}><span>{i < current ? "✓" : i === current ? "●" : ""}</span><div><b>{s}</b><p>{i <= current ? (i === current ? "Pesanan berada pada tahap ini" : "Tahap selesai") : "Menunggu proses sebelumnya"}</p></div></div>)}</div></section><aside><div className="panel courier-card"><span className="courier-avatar">AS</span><div><small>KURIR BERTUGAS</small><h3>Arif Setiawan</h3><p>Honda Beat • D 4123 QZ</p></div><button>Hubungi</button></div><div className="panel address-card"><h3><Icon name="pin" /> Alamat Pengantaran</h3><p>{active.address}</p><div className="fake-map"><Icon name="pin" size={32} /><span>GPS disimulasikan</span></div></div></aside></div>;
}

function History({ orders }: { orders: Order[] }) {
  const mine = orders.filter((o) => o.customer === "Rani Pratiwi");
  const [feedback, setFeedback] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  return <><section className="panel"><div className="panel-title"><div><h3>Riwayat Pesanan</h3><p>Semua transaksi laundry kamu</p></div><div className="search">⌕ Cari pesanan...</div></div><OrderTable orders={mine} action={(o) => o.status === "Selesai" && !o.rating ? <button className="table-action" onClick={() => setFeedback(o)}>Beri ulasan</button> : <button className="table-action">Detail</button>} /></section>{feedback && <Modal title="Bagaimana layanan kami?" onClose={() => setFeedback(null)}><p>Berikan penilaian untuk pesanan {feedback.id}.</p><div className="rating">{[1, 2, 3, 4, 5].map((n) => <button className={n <= rating ? "active" : ""} onClick={() => setRating(n)} key={n}>★</button>)}</div><textarea className="modal-textarea" placeholder="Ceritakan pengalamanmu..." /><div className="modal-actions"><Button variant="secondary" onClick={() => setFeedback(null)}>Batal</Button><Button onClick={() => setFeedback(null)}>Kirim Ulasan</Button></div></Modal>}</>;
}

function Payment({ orders, update }: { orders: Order[]; update: (id: string, p: Partial<Order>) => void }) {
  const unpaid = orders.filter((o) => o.customer === "Rani Pratiwi" && o.payment === "Belum dibayar");
  const [paying, setPaying] = useState<Order | null>(null);
  const [success, setSuccess] = useState(false);
  const pay = () => { if (!paying) return; update(paying.id, { payment: "Lunas" }); setPaying(null); setSuccess(true); setTimeout(() => setSuccess(false), 2800); };
  return <><div className="notice"><Icon name="wallet" /><div><b>Pembayaran simulasi</b><p>Tidak ada transaksi uang nyata pada aplikasi MVP akademik ini.</p></div></div><section className="panel"><div className="panel-title"><div><h3>Tagihan Belum Dibayar</h3><p>Selesaikan pembayaran agar pesanan dapat diproses.</p></div></div>{unpaid.map((o) => <div className="payment-row" key={o.id}><div><small>{o.id}</small><b>{o.service}</b><span>{o.date}</span></div><strong>{rupiah(o.total)}</strong><Button onClick={() => setPaying(o)}>Bayar Sekarang</Button></div>)}{unpaid.length === 0 && <div className="empty">Semua tagihan sudah dibayar.</div>}</section>{paying && <Modal title="Pilih metode pembayaran" onClose={() => setPaying(null)}><div className="payment-methods"><button className="selected">Transfer Bank <span>Virtual Account</span></button><button>Dompet Digital <span>Simulasi QR</span></button><button>Bayar di Tempat <span>Cash on delivery</span></button></div><div className="modal-total"><span>Total pembayaran</span><b>{rupiah(paying.total)}</b></div><Button onClick={pay}>Simulasikan Pembayaran</Button></Modal>}{success && <Toast message="Pembayaran simulasi berhasil." />}</>;
}

function Profile({ role }: { role: Role }) {
  const profiles: Record<Role, { title: string; name: string; email: string; extra: string }> = {
    customer: { title: "Data Pribadi", name: "Rani Pratiwi", email: "rani@email.com", extra: "0812 3456 7890" },
    partner: { title: "Informasi Bisnis", name: "Laundry Bersih", email: "halo@laundrybersih.id", extra: "08.00 – 20.00 WIB" },
    courier: { title: "Data Kurir", name: "Arif Setiawan", email: "arif@kurir.id", extra: "Honda Beat • D 4123 QZ" },
    admin: { title: "Akun Admin", name: "Admin LaundryIn", email: "admin@laundryin.id", extra: "Super Admin" },
  };
  const p = profiles[role]; const [saved, setSaved] = useState(false);
  return <div className="profile-grid"><section className="panel profile-card"><div className="profile-cover" /><div className="profile-avatar">{p.name.split(" ").map((n) => n[0]).slice(0, 2)}</div><h2>{p.name}</h2><p>{roleNames[role]}</p><span className="verified">✓ Akun terverifikasi</span></section><section className="panel profile-form"><div className="panel-title"><div><h3>{p.title}</h3><p>Perbarui informasi akun dan kontak.</p></div></div><div className="form-grid"><label>Nama<input defaultValue={p.name} /></label><label>Email<input defaultValue={p.email} /></label><label className="full">{role === "partner" ? "Jam operasional" : role === "courier" ? "Kendaraan" : "Nomor telepon"}<input defaultValue={p.extra} /></label><label className="full">Alamat<textarea defaultValue={role === "partner" ? "Jl. Sukajadi No. 55, Bandung" : "Jl. Melati No. 24, Bandung"} /></label></div><Button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}>Simpan Perubahan</Button></section>{saved && <Toast message="Profil berhasil diperbarui." />}</div>;
}

function PartnerView({ page, orders, update }: { page: string; orders: Order[]; update: (id: string, p: Partial<Order>) => void }) {
  const [manage, setManage] = useState<Order | null>(null);
  const action = (o: Order) => <button className="table-action" onClick={() => setManage(o)}>Kelola</button>;
  if (page === "profile") return <Profile role="partner" />;
  if (page === "dashboard") return <><div className="stats-grid four"><StatCard label="Pesanan Hari Ini" value="18" note="+12% dari kemarin" icon="order" /><StatCard label="Sedang Diproses" value={`${orders.filter((o) => ["Diterima Laundry", "Sedang Dicuci"].includes(o.status)).length}`} note="Perlu dipantau" icon="shirt" tone="cyan" /><StatCard label="Siap Diantar" value={`${orders.filter((o) => o.status === "Siap Diantar").length}`} note="Menunggu kurir" icon="truck" tone="purple" /><StatCard label="Pendapatan" value="Rp1,24 jt" note="Hari ini" icon="wallet" tone="green" /></div><section className="panel"><div className="panel-title"><div><h3>Pesanan Terbaru</h3><p>Pesanan yang membutuhkan perhatianmu</p></div></div><OrderTable orders={orders.slice(0, 4)} action={action} /></section></>;
  const filtered = page === "orders" ? orders.filter((o) => ["Menunggu Konfirmasi", "Dijadwalkan", "Diterima Laundry"].includes(o.status)) : orders.filter((o) => ["Diterima Laundry", "Sedang Dicuci", "Siap Diantar"].includes(o.status));
  return <><section className="panel"><div className="panel-title"><div><h3>{page === "orders" ? "Pesanan Masuk" : "Proses Laundry"}</h3><p>Kelola pesanan, jumlah item, dokumentasi, dan status.</p></div></div><OrderTable orders={filtered} action={action} /></section>{manage && <ManageOrder order={manage} close={() => setManage(null)} update={update} role="partner" />}</>;
}

function ManageOrder({ order, close, update, role }: { order: Order; close: () => void; update: (id: string, p: Partial<Order>) => void; role: "partner" | "courier" }) {
  const [items, setItems] = useState(order.items || 0);
  const [photo, setPhoto] = useState(order.photo || "");
  const allowed: OrderStatus[] = role === "partner" ? ["Diterima Laundry", "Sedang Dicuci", "Siap Diantar"] : order.status === "Dijadwalkan" ? ["Dijemput Kurir", "Diterima Laundry"] : ["Dalam Pengantaran", "Selesai"];
  const [status, setStatus] = useState<OrderStatus>(allowed.includes(order.status) ? order.status : allowed[0]);
  return <Modal title={`Kelola ${order.id}`} onClose={close}><div className="manage-summary"><b>{order.customer}</b><span>{order.service} • {order.weight} kg</span><p><Icon name="pin" size={16} /> {order.address}</p></div>{role === "partner" && <><label className="modal-label">Jumlah item pakaian<input type="number" min="0" value={items} onChange={(e) => setItems(Number(e.target.value))} /></label><label className="upload"><Icon name="camera" size={28} /><b>{photo || "Unggah dokumentasi foto"}</b><span>Simulasi unggah JPG/PNG</span><input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0]?.name || "")} /></label></>}<label className="modal-label">Perbarui status<select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>{allowed.map((s) => <option key={s}>{s}</option>)}</select></label><div className="modal-actions"><Button variant="secondary" onClick={close}>Batal</Button><Button onClick={() => { update(order.id, { status, items, photo }); close(); }}>Simpan Perubahan</Button></div></Modal>;
}

function CourierView({ page, orders, update }: { page: string; orders: Order[]; update: (id: string, p: Partial<Order>) => void }) {
  const [task, setTask] = useState<Order | null>(null);
  if (page === "profile") return <Profile role="courier" />;
  const pickups = orders.filter((o) => ["Dijadwalkan", "Dijemput Kurir"].includes(o.status));
  const deliveries = orders.filter((o) => ["Siap Diantar", "Dalam Pengantaran"].includes(o.status));
  if (page === "dashboard") return <><div className="courier-banner"><div><span>STATUS HARI INI</span><h2>Siap bertugas, Arif?</h2><p>Kamu memiliki {pickups.length + deliveries.length} tugas terjadwal hari ini.</p></div><div className="online"><i /> Aktif menerima tugas</div></div><div className="stats-grid three"><StatCard label="Penjemputan" value={`${pickups.length}`} note="Tugas hari ini" icon="order" /><StatCard label="Pengantaran" value={`${deliveries.length}`} note="Tugas hari ini" icon="truck" tone="cyan" /><StatCard label="Tugas Selesai" value="8" note="Performa sangat baik" icon="check" tone="green" /></div><TaskList title="Tugas Berikutnya" orders={[...pickups, ...deliveries]} onTask={setTask} />{task && <ManageOrder order={task} close={() => setTask(null)} update={update} role="courier" />}</>;
  const list = page === "pickup" ? pickups : deliveries;
  return <><TaskList title={page === "pickup" ? "Tugas Penjemputan" : "Tugas Pengantaran"} orders={list} onTask={setTask} />{task && <ManageOrder order={task} close={() => setTask(null)} update={update} role="courier" />}</>;
}

function TaskList({ title, orders, onTask }: { title: string; orders: Order[]; onTask: (o: Order) => void }) {
  return <section className="panel"><div className="panel-title"><div><h3>{title}</h3><p>GPS dan navigasi ditampilkan sebagai simulasi.</p></div></div><div className="task-list">{orders.map((o, i) => <div className="task-card" key={o.id}><span className="task-number">{String(i + 1).padStart(2, "0")}</span><div className="task-main"><small>{o.id}</small><h3>{o.customer}</h3><p><Icon name="pin" size={15} /> {o.address}</p></div><div className="task-meta"><span>{o.service}</span><b>{o.weight} kg</b></div><Status value={o.status} /><Button onClick={() => onTask(o)}>Buka Tugas</Button></div>)}</div>{orders.length === 0 && <div className="empty">Tidak ada tugas aktif saat ini.</div>}</section>;
}

function AdminView({ page, orders, update }: { page: string; orders: Order[]; update: (id: string, p: Partial<Order>) => void }) {
  const [selected, setSelected] = useState<Order | null>(null);
  if (page === "dashboard") return <><div className="stats-grid four"><StatCard label="Total Pesanan" value="1.284" note="+14,2% bulan ini" icon="order" /><StatCard label="Pelanggan Aktif" value="892" note="+8,4% bulan ini" icon="users" tone="cyan" /><StatCard label="Mitra Aktif" value="54" note="48 sedang buka" icon="shirt" tone="purple" /><StatCard label="Nilai Transaksi" value="Rp84,6 jt" note="+18,7% bulan ini" icon="wallet" tone="green" /></div><div className="admin-grid"><section className="panel"><div className="panel-title"><div><h3>Pertumbuhan Transaksi</h3><p>Nilai transaksi 7 bulan terakhir</p></div></div><div className="chart-area"><div className="chart-labels"><span>100 jt</span><span>75 jt</span><span>50 jt</span><span>25 jt</span><span>0</span></div><div className="bars">{[42, 55, 48, 65, 72, 68, 88].map((h, i) => <div key={i}><i style={{ height: `${h}%` }} /><span>{["Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu"][i]}</span></div>)}</div></div></section><section className="panel"><div className="panel-title"><div><h3>Status Pesanan</h3><p>Distribusi semua pesanan</p></div></div><div className="donut"><div><b>1.284</b><span>Total</span></div></div><ul className="legend"><li><i className="blue" />Diproses <b>42%</b></li><li><i className="green" />Selesai <b>38%</b></li><li><i className="orange" />Dijemput <b>20%</b></li></ul></section></div><section className="panel"><div className="panel-title"><div><h3>Pesanan Terbaru</h3><p>Aktivitas terbaru di platform</p></div></div><OrderTable orders={orders} /></section></>;
  if (page === "orders") return <><section className="panel"><div className="panel-title"><div><h3>Kelola Semua Pesanan</h3><p>Pantau dan sesuaikan status pesanan platform.</p></div></div><OrderTable orders={orders} action={(o) => <button className="table-action" onClick={() => setSelected(o)}>Ubah status</button>} /></section>{selected && <Modal title={`Ubah status ${selected.id}`} onClose={() => setSelected(null)}><label className="modal-label">Status pesanan<select defaultValue={selected.status} id="admin-status">{statusSteps.map((s) => <option key={s}>{s}</option>)}</select></label><div className="modal-actions"><Button variant="secondary" onClick={() => setSelected(null)}>Batal</Button><Button onClick={() => { const el = document.getElementById("admin-status") as HTMLSelectElement; update(selected.id, { status: el.value as OrderStatus }); setSelected(null); }}>Simpan</Button></div></Modal>}</>;
  if (page === "customers") return <EntityTable title="Manajemen Pelanggan" subtitle="Kelola akun pelanggan LaundryIn." rows={[["Rani Pratiwi", "rani@email.com", "12 pesanan", "Aktif"], ["Dimas Saputra", "dimas@email.com", "8 pesanan", "Aktif"], ["Nadia Putri", "nadia@email.com", "21 pesanan", "Aktif"], ["Fajar Ramadhan", "fajar@email.com", "3 pesanan", "Ditangguhkan"]]} />;
  return <EntityTable title="Manajemen Mitra" subtitle="Pantau bisnis dan performa mitra laundry." rows={[["Laundry Bersih", "Sukajadi, Bandung", "386 pesanan", "Aktif"], ["Wash & Go", "Dago, Bandung", "241 pesanan", "Aktif"], ["Klin Laundry", "Cimahi", "194 pesanan", "Verifikasi"], ["Laundry Kita", "Antapani, Bandung", "328 pesanan", "Aktif"]]} />;
}

function EntityTable({ title, subtitle, rows }: { title: string; subtitle: string; rows: string[][] }) {
  return <section className="panel"><div className="panel-title"><div><h3>{title}</h3><p>{subtitle}</p></div><Button>+ Tambah Data</Button></div><div className="table-wrap"><table><thead><tr><th>NAMA</th><th>KONTAK / LOKASI</th><th>AKTIVITAS</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{rows.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td><span className={`status ${r[3] === "Aktif" ? "green" : "orange"}`}><i />{r[3]}</span></td><td><button className="table-action">Lihat detail</button></td></tr>)}</tbody></table></div></section>;
}

function EmptyState({ title, text, action }: { title: string; text: string; action: () => void }) {
  return <div className="panel empty-state"><span><Icon name="shirt" size={40} /></span><h2>{title}</h2><p>{text}</p><Button onClick={action}>Pesan Laundry</Button></div>;
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(e) => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}</div></div>;
}

function Toast({ message }: { message: string }) {
  return <div className="toast"><span><Icon name="check" /></span><div><b>Berhasil</b><p>{message}</p></div></div>;
}

function AppShell({ role, orders, setOrders, logout }: { role: Role; orders: Order[]; setOrders: (o: Order[]) => void; logout: () => void }) {
  const [page, setPage] = useState("dashboard");
  const titles: Record<string, string> = { dashboard: role === "customer" ? "Beranda" : "Ringkasan Aktivitas", booking: "Pesan Laundry", tracking: "Lacak Pesanan", history: "Riwayat Pesanan", payment: "Pembayaran", profile: role === "partner" ? "Profil Bisnis" : "Profil Saya", orders: "Kelola Pesanan", processing: "Proses Laundry", pickup: "Tugas Penjemputan", delivery: "Tugas Pengantaran", customers: "Manajemen Pelanggan", partners: "Manajemen Mitra" };
  const update = (id: string, data: Partial<Order>) => setOrders(orders.map((o) => o.id === id ? { ...o, ...data } : o));
  const add = (o: Order) => setOrders([o, ...orders]);
  let content: ReactNode;
  if (role === "customer") {
    content = page === "dashboard" ? <CustomerDashboard orders={orders} navigate={setPage} /> : page === "booking" ? <Booking addOrder={add} navigate={setPage} /> : page === "tracking" ? <Tracking orders={orders} navigate={setPage} /> : page === "history" ? <History orders={orders} /> : page === "payment" ? <Payment orders={orders} update={update} /> : <Profile role="customer" />;
  } else if (role === "partner") content = <PartnerView page={page} orders={orders} update={update} />;
  else if (role === "courier") content = <CourierView page={page} orders={orders} update={update} />;
  else content = <AdminView page={page} orders={orders} update={update} />;
  return <div className="app-shell"><Sidebar role={role} page={page} setPage={setPage} logout={logout} /><main className="app-main"><Header role={role} title={titles[page] || "LaundryIn"} /><div className="page-content">{content}</div></main></div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [role, setRole] = useState<Role>("customer");
  const [orders, setOrdersState] = useState<Order[]>(() => {
    try { return JSON.parse(localStorage.getItem("laundryin_orders") || "") || initialOrders; } catch { return initialOrders; }
  });
  useEffect(() => { localStorage.setItem("laundryin_orders", JSON.stringify(orders)); }, [orders]);
  const setOrders = (next: Order[]) => setOrdersState(next);
  const login = (r: Role) => { setRole(r); setScreen("app"); };
  if (screen === "landing") return <Landing onStart={() => setScreen("onboarding")} onLogin={() => setScreen("login")} />;
  if (screen === "onboarding") return <Onboarding onDone={() => setScreen("login")} />;
  if (screen === "login" || screen === "register") return <Auth mode={screen} onBack={() => setScreen("landing")} onSuccess={login} onSwitch={() => setScreen(screen === "login" ? "register" : "login")} />;
  return <AppShell role={role} orders={orders} setOrders={setOrders} logout={() => setScreen("landing")} />;
}
