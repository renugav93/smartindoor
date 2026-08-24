import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  MapPin, Building2, QrCode, Search, Bell, User, Menu, X, ArrowRight,
  Navigation2, Camera, Zap, ZapOff, Upload, Clock, ChevronRight, Layers,
  DoorOpen, FlaskConical, Ruler, Timer, AlertTriangle, ShieldAlert,
  Footprints, ZoomIn, ZoomOut, CheckCircle2, ScanLine, ArrowUpRight,
  BookOpen, Users2, Building, ChevronDown, Info, Phone, HelpCircle,
  Lock, ArrowLeft, Compass, CornerDownRight, MoveUp,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  SmartIndoor — MIT Anna University indoor navigation frontend       */
/*  Design language: "Wayfinding glass" — a white, light-filled UI    */
/*  built around one signature object (the glowing locator pin) and   */
/*  a blueprint-style indoor map that behaves like real wayfinding.   */
/* ------------------------------------------------------------------ */

const FONT_IMPORT_ID = "smartindoor-fonts";

function useGoogleFonts() {
  useEffect(() => {
    if (document.getElementById(FONT_IMPORT_ID)) return;
    const link = document.createElement("link");
    link.id = FONT_IMPORT_ID;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap";
    document.head.appendChild(link);
  }, []);
}

/* ---------------------------- Demo data ---------------------------- */

const BUILDINGS = [
  { id: "MIT_MAIN", name: "MIT Main Block", floors: 4 },
  { id: "MIT_ECE", name: "ECE Block", floors: 3 },
  { id: "MIT_CSE", name: "CSE Block", floors: 3 },
  { id: "MIT_LIB", name: "Central Library", floors: 2 },
];

const DESTINATIONS = [
  { id: 1, name: "Data Structures Lab", type: "Laboratory", building: "MIT Main Block", floor: "First Floor", room: "104", dept: "Computer Science & Engineering", dist: "140 m", time: "2 min" },
  { id: 2, name: "Computer Science Department", type: "Department", building: "MIT Main Block", floor: "Second Floor", room: "HOD Office", dept: "Computer Science & Engineering", dist: "210 m", time: "3 min" },
  { id: 3, name: "Central Library", type: "Facility", building: "Central Library", floor: "Ground Floor", room: "—", dept: "Academic Services", dist: "320 m", time: "4 min" },
  { id: 4, name: "Seminar Hall", type: "Facility", building: "MIT Main Block", floor: "Ground Floor", room: "G-12", dept: "Administration", dist: "90 m", time: "1 min" },
  { id: 5, name: "Digital Electronics Lab", type: "Laboratory", building: "ECE Block", floor: "First Floor", room: "E-108", dept: "Electronics & Communication", dist: "260 m", time: "3 min" },
  { id: 6, name: "Room 212", type: "Classroom", building: "MIT Main Block", floor: "Second Floor", room: "212", dept: "General", dist: "230 m", time: "3 min" },
  { id: 7, name: "Vice Principal Office", type: "Office", building: "MIT Main Block", floor: "First Floor", room: "111", dept: "Administration", dist: "150 m", time: "2 min" },
  { id: 8, name: "Networks Lab", type: "Laboratory", building: "CSE Block", floor: "Second Floor", room: "C-204", dept: "Computer Science & Engineering", dist: "300 m", time: "4 min" },
];

const STEPS_FLOW = [
  { icon: QrCode, title: "Scan QR", desc: "Scan the SmartIndoor code at any building entrance." },
  { icon: MapPin, title: "Detect Location", desc: "We pinpoint your building, floor and starting point." },
  { icon: Search, title: "Search Destination", desc: "Find any room, lab or department in seconds." },
  { icon: Compass, title: "Follow Indoor Route", desc: "Turn-by-turn guidance to your exact door." },
];

const ROUTE_STEPS = [
  { title: "Start at Main Entrance", icon: MapPin },
  { title: "Walk straight through Corridor A", icon: Footprints },
  { title: "Take Staircase 2", icon: MoveUp },
  { title: "Go to First Floor", icon: Layers },
  { title: "Arrive at Room 104", icon: CornerDownRight },
];

/* ----------------------------- Helpers ------------------------------ */

function parseQrPayload(payload) {
  // building=MIT_MAIN&floor=1&location=ENTRANCE_A
  const params = new URLSearchParams(payload);
  const buildingId = params.get("building") || "MIT_MAIN";
  const floor = params.get("floor") || "0";
  const location = params.get("location") || "ENTRANCE_A";
  const building = BUILDINGS.find((b) => b.id === buildingId) || BUILDINGS[0];
  const floorLabel =
    floor === "0" ? "Ground Floor" : floor === "1" ? "First Floor" : floor === "2" ? "Second Floor" : `Floor ${floor}`;
  const locationLabel = location.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return { building: building.name, floor: floorLabel, location: locationLabel, raw: payload };
}

/* ------------------------------ Navbar ------------------------------ */

function Navbar({ onSearchFocus, query, setQuery, onOpenMenu, page, goHome }) {
  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/70 px-3 py-2.5 shadow-lg shadow-blue-900/5 backdrop-blur-xl sm:px-4">
          <button onClick={goHome} className="flex items-center gap-2 shrink-0 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 shadow-md shadow-blue-500/40 transition-transform group-hover:scale-105">
              <MapPin className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="hidden font-poppins text-[17px] font-bold tracking-tight text-slate-800 sm:block">
              Smart<span className="text-blue-600">Indoor</span>
            </span>
          </button>

          <div className="relative mx-1 hidden flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={onSearchFocus}
              placeholder="Search rooms, labs, departments..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none ring-blue-400/40 transition-all placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4"
            />
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
            <button className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600" onClick={onSearchFocus}>
              <Search className="h-5 w-5 sm:hidden" />
            </button>
            <button className="relative rounded-xl p-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-500" />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors hover:bg-blue-100">
              <User className="h-4.5 w-4.5" />
            </button>
            <button onClick={onOpenMenu} className="rounded-xl p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600 sm:hidden">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/* --------------------------- SmartIndoor logo ------------------------ */

function SmartIndoorLogo() {
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48">
        {/* pulsing rings */}
        <span className="absolute h-full w-full animate-[pulseRing_3s_ease-out_infinite] rounded-full border border-blue-400/40" />
        <span className="absolute h-[80%] w-[80%] animate-[pulseRing_3s_ease-out_infinite_0.7s] rounded-full border border-blue-400/40" />
        <span className="absolute h-[60%] w-[60%] animate-[pulseRing_3s_ease-out_infinite_1.4s] rounded-full border border-blue-300/50" />

        {/* particles */}
        {[...Array(6)].map((_, i) => (
          <span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full bg-blue-400/70"
            style={{
              top: `${50 + 42 * Math.sin((i / 6) * 2 * Math.PI)}%`,
              left: `${50 + 42 * Math.cos((i / 6) * 2 * Math.PI)}%`,
              animation: `orbit 8s linear infinite`,
              animationDelay: `${i * -1.3}s`,
            }}
          />
        ))}

        {/* glow core */}
        <div className="absolute h-28 w-28 rounded-full bg-blue-400/30 blur-2xl sm:h-32 sm:w-32" />

        {/* pin */}
        <div className="relative animate-[floatY_4.5s_ease-in-out_infinite]">
          <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 shadow-2xl shadow-blue-500/50 ring-4 ring-white transition-transform duration-300 hover:scale-105 sm:h-28 sm:w-28">
            <Building2 className="h-10 w-10 text-white/90 sm:h-12 sm:w-12" strokeWidth={1.75} />
          </div>
          <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-blue-100">
            <MapPin className="h-5 w-5 text-blue-600" strokeWidth={2.5} fill="currentColor" fillOpacity={0.15} />
          </div>
        </div>
      </div>

      <h1 className="mt-6 font-poppins text-4xl font-bold tracking-tight text-slate-800 sm:text-5xl">
        Smart<span className="text-blue-600">Indoor</span>
      </h1>
      <p className="mt-2 font-inter text-base text-slate-500 sm:text-lg">
        Navigate Smarter. <span className="text-blue-500">Explore Better.</span>
      </p>
    </div>
  );
}

/* --------------------------- QR Scan card ---------------------------- */

function ScanCard({ onScan }) {
  return (
    <div className="relative mx-auto mt-10 max-w-md overflow-hidden rounded-3xl border border-blue-100 bg-white/80 p-7 text-center shadow-xl shadow-blue-900/5 backdrop-blur-xl">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-sky-100/60 blur-3xl" />

      <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <QrCode className="h-7 w-7" />
      </div>
      <h3 className="relative font-poppins text-xl font-semibold text-slate-800">Scan QR to Start</h3>
      <p className="relative mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
        Scan the QR code inside your MIT building to detect your location automatically.
      </p>

      <button
        onClick={onScan}
        className="relative mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3.5 font-inter text-[15px] font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-500/40 active:scale-[0.98]"
      >
        <Camera className="h-5 w-5" />
        Scan QR Code
      </button>
      <p className="relative mt-3 text-xs text-slate-400">No signal? You can also enter a location code manually.</p>
    </div>
  );
}

/* --------------------------- Flow steps ------------------------------ */

function FlowSteps() {
  return (
    <div className="mx-auto mt-16 max-w-5xl px-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-0">
        {STEPS_FLOW.map((s, i) => (
          <div key={s.title} className="relative flex flex-col items-center px-2 text-center">
            {i < STEPS_FLOW.length - 1 && (
              <span className="absolute left-1/2 top-7 hidden h-px w-full bg-gradient-to-r from-blue-200 via-blue-300 to-blue-200 sm:block" />
            )}
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-md shadow-blue-900/5 ring-1 ring-blue-100">
              <s.icon className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <span className="mt-3 font-inter text-xs font-semibold uppercase tracking-wide text-blue-500">Step {i + 1}</span>
            <h4 className="mt-1 font-poppins text-sm font-semibold text-slate-800">{s.title}</h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Section shell ------------------------ */

function SectionCard({ children, className = "" }) {
  return (
    <div className={`rounded-3xl border border-blue-100 bg-white/80 p-6 shadow-lg shadow-blue-900/5 backdrop-blur-xl sm:p-7 ${className}`}>
      {children}
    </div>
  );
}

/* --------------------------- Recent searches -------------------------- */

const ICON_BY_TYPE = { Laboratory: FlaskConical, Department: Users2, Facility: BookOpen, Classroom: DoorOpen, Office: Building };

function RecentSearches({ items, onSelect, onViewAll }) {
  return (
    <SectionCard>
      <div className="flex items-center justify-between">
        <h3 className="font-poppins text-lg font-semibold text-slate-800">Most Recently Searched</h3>
        <button onClick={onViewAll} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700">
          View All <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-4 divide-y divide-slate-100">
        {items.map((d) => {
          const Icon = ICON_BY_TYPE[d.type] || MapPin;
          return (
            <button
              key={d.id}
              onClick={() => onSelect(d)}
              className="flex w-full items-center gap-3.5 py-3 text-left transition-colors hover:bg-blue-50/50 -mx-2 px-2 rounded-xl"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-inter text-sm font-semibold text-slate-800">{d.name}</p>
                <p className="truncate text-xs text-slate-500">{d.building} • {d.floor}</p>
              </div>
              <div className="hidden shrink-0 items-center gap-1 text-xs text-slate-400 sm:flex">
                <Clock className="h-3.5 w-3.5" /> {d.recentLabel || "recently"}
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}

/* ---------------------------- Campus stats ---------------------------- */

function useCountUp(target, active, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    let raf;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return val;
}

function CampusStats({ onViewAll }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const stats = [
    { label: "Buildings", value: 12, icon: Building2 },
    { label: "Floors", value: 42, icon: Layers },
    { label: "Rooms", value: 245, icon: DoorOpen },
    { label: "Laboratories", value: 37, icon: FlaskConical },
  ];

  return (
    <SectionCard className="!bg-gradient-to-br !from-blue-600 !to-blue-500 !border-none">
      <div ref={ref} className="flex items-center justify-between">
        <h3 className="font-poppins text-lg font-semibold text-white">MIT Campus Overview</h3>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-blue-50">Live demo data</span>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
        {stats.map((s) => {
          const StatCounter = () => {
            const v = useCountUp(s.value, visible);
            return <span>{v}</span>;
          };
          return (
            <div key={s.label} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
              <s.icon className="h-5 w-5 text-blue-100" strokeWidth={1.75} />
              <p className="mt-2 font-poppins text-3xl font-bold text-white"><StatCounter /></p>
              <p className="text-xs font-medium text-blue-100">{s.label}</p>
            </div>
          );
        })}
      </div>
      <button onClick={onViewAll} className="mt-6 flex items-center gap-1.5 text-sm font-semibold text-white hover:text-blue-100">
        View All Buildings <ArrowRight className="h-4 w-4" />
      </button>
    </SectionCard>
  );
}

/* ----------------------------- Indoor map ----------------------------- */

const FLOORS = ["Ground", "1", "2", "3"];

function IndoorMap({ floor, setFloor, hasRoute, destinationRoom, currentLabel }) {
  const [zoom, setZoom] = useState(1);

  return (
    <SectionCard className="!p-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 p-5 sm:p-6">
        <div>
          <h3 className="font-poppins text-lg font-semibold text-slate-800">Explore MIT Indoors</h3>
          <p className="text-xs text-slate-500">MIT Main Block • sample floor plan — replace with verified map data</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {FLOORS.map((f) => (
            <button
              key={f}
              onClick={() => setFloor(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                floor === f ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="relative bg-gradient-to-br from-blue-50/60 via-white to-sky-50/50 p-4 sm:p-6">
        <div className="absolute right-6 top-6 z-10 flex flex-col gap-1.5">
          <button onClick={() => setZoom((z) => Math.min(z + 0.2, 1.8))} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-md ring-1 ring-slate-100 hover:text-blue-600">
            <ZoomIn className="h-4 w-4" />
          </button>
          <button onClick={() => setZoom((z) => Math.max(z - 0.2, 0.8))} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-md ring-1 ring-slate-100 hover:text-blue-600">
            <ZoomOut className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-auto w-full max-w-2xl transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
          <svg viewBox="0 0 600 420" className="h-auto w-full">
            <rect x="10" y="10" width="580" height="400" rx="18" fill="#ffffff" stroke="#bfdbfe" strokeWidth="2" />

            {/* Rooms */}
            {[
              { x: 30, y: 30, w: 130, h: 90, label: "Room 101" },
              { x: 170, y: 30, w: 130, h: 90, label: "Room 102" },
              { x: 310, y: 30, w: 130, h: 90, label: "Data Structures Lab", highlight: true },
              { x: 450, y: 30, w: 130, h: 90, label: "Room 104" },
              { x: 30, y: 300, w: 130, h: 90, label: "Room 108" },
              { x: 170, y: 300, w: 130, h: 90, label: "Seminar Hall" },
              { x: 450, y: 300, w: 130, h: 90, label: "Staff Room" },
            ].map((r) => (
              <g key={r.label}>
                <rect
                  x={r.x} y={r.y} width={r.w} height={r.h} rx="10"
                  fill={r.highlight && destinationRoom ? "#dbeafe" : "#ffffff"}
                  stroke={r.highlight && destinationRoom ? "#3b82f6" : "#93c5fd"}
                  strokeWidth={r.highlight && destinationRoom ? 2.5 : 1.5}
                />
                <text x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle" fontSize="11" fill="#1e40af" fontFamily="Inter, sans-serif" fontWeight="600">
                  {r.label}
                </text>
              </g>
            ))}

            {/* Corridor */}
            <rect x="30" y="140" width="550" height="140" rx="8" fill="#eff6ff" stroke="#bfdbfe" strokeWidth="1.5" />
            <text x="305" y="212" textAnchor="middle" fontSize="10" fill="#60a5fa" letterSpacing="2" fontFamily="Inter, sans-serif">CORRIDOR A</text>

            {/* Staircase */}
            <g transform="translate(280,150)">
              <rect x="0" y="0" width="45" height="70" rx="6" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3 3" />
              {[0, 1, 2, 3, 4].map((i) => (
                <line key={i} x1="5" y1={10 + i * 12} x2="40" y2={10 + i * 12} stroke="#93c5fd" strokeWidth="1.5" />
              ))}
              <text x="22" y="-8" textAnchor="middle" fontSize="9" fill="#1e40af" fontFamily="Inter, sans-serif">Staircase 2</text>
            </g>

            {/* Elevator */}
            <g transform="translate(500,155)">
              <rect x="0" y="0" width="40" height="55" rx="6" fill="#1e40af" opacity="0.08" stroke="#1e40af" strokeWidth="1.5" />
              <text x="20" y="32" textAnchor="middle" fontSize="9" fill="#1e40af" fontFamily="Inter, sans-serif" fontWeight="600">LIFT</text>
            </g>

            {/* Entrance */}
            <g transform="translate(30,190)">
              <rect x="-12" y="-4" width="12" height="30" fill="#3b82f6" />
              <text x="8" y="-10" fontSize="9" fill="#1e40af" fontFamily="Inter, sans-serif">Main Entrance</text>
            </g>

            {/* Exit */}
            <g transform="translate(580,190)">
              <rect x="0" y="-4" width="12" height="30" fill="#16a34a" />
              <text x="-46" y="-10" fontSize="9" fill="#15803d" fontFamily="Inter, sans-serif">Exit</text>
            </g>

            {/* Route */}
            {hasRoute && (
              <path
                d="M 30 205 L 280 205 L 300 205 L 300 150 L 320 120 L 375 75"
                fill="none"
                stroke="#2563eb"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="10 8"
                className="animate-[dash_1.6s_linear_infinite]"
              />
            )}

            {/* Current location marker */}
            <g transform="translate(30,205)">
              <circle r="9" fill="#2563eb" opacity="0.18" className="animate-[pulseRing_2s_ease-out_infinite]" />
              <circle r="5" fill="#2563eb" stroke="white" strokeWidth="2" />
            </g>

            {/* Destination marker */}
            {hasRoute && (
              <g transform="translate(375,75)">
                <circle r="9" fill="#f59e0b" opacity="0.2" className="animate-[pulseRing_2s_ease-out_infinite]" />
                <path d="M0,-11 C6,-11 10,-7 10,-2 C10,4 0,13 0,13 C0,13 -10,4 -10,-2 C-10,-7 -6,-11 0,-11 Z" fill="#f59e0b" stroke="white" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> {currentLabel || "You are here"}</span>
          {hasRoute && <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Destination</span>}
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-1 rounded bg-blue-600" /> Route</span>
        </div>
      </div>
    </SectionCard>
  );
}

/* ------------------------------ QR Scanner ----------------------------- */

function QRScannerModal({ onClose, onDetected }) {
  const videoRef = useRef(null);
  const [streamOn, setStreamOn] = useState(false);
  const [torch, setTorch] = useState(false);
  const [scanning, setScanning] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setStreamOn(true);
        }
      } catch (e) {
        setError("Camera not available in this preview — use simulate scan or manual entry below.");
      }
    })();
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);

  const simulateScan = () => {
    setScanning(false);
    setTimeout(() => onDetected("building=MIT_MAIN&floor=1&location=ENTRANCE_A"), 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
        <button onClick={onClose} className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
          <X className="h-5 w-5" />
        </button>

        <div className="relative flex aspect-[3/4] items-center justify-center bg-slate-950">
          {streamOn ? (
            <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover opacity-70" />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.25),transparent_70%)]" />
          )}

          <div className="relative h-52 w-52">
            <div className="absolute inset-0 rounded-2xl border-2 border-blue-400/70" />
            {["-top-1 -left-1 border-t-4 border-l-4", "-top-1 -right-1 border-t-4 border-r-4", "-bottom-1 -left-1 border-b-4 border-l-4", "-bottom-1 -right-1 border-b-4 border-r-4"].map((c, i) => (
              <span key={i} className={`absolute h-7 w-7 rounded-sm border-blue-400 ${c}`} />
            ))}
            {scanning && (
              <span className="absolute left-0 right-0 h-0.5 bg-blue-400 shadow-[0_0_12px_2px_rgba(96,165,250,0.9)] animate-[scanLine_2.2s_ease-in-out_infinite]" />
            )}
          </div>

          <p className="absolute bottom-6 left-0 right-0 text-center font-inter text-sm text-blue-100">
            Point your camera at the SmartIndoor QR code
          </p>
        </div>

        <div className="space-y-3 bg-white p-5">
          {error && <p className="rounded-xl bg-amber-50 p-2.5 text-center text-xs text-amber-700">{error}</p>}
          <div className="flex gap-2">
            <button onClick={() => setTorch((t) => !t)} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
              {torch ? <ZapOff className="h-4 w-4" /> : <Zap className="h-4 w-4" />} {torch ? "Torch Off" : "Torch"}
            </button>
            <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
              <Upload className="h-4 w-4" /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={simulateScan} />
            </label>
          </div>
          <button
            onClick={simulateScan}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/30"
          >
            <ScanLine className="h-4 w-4" /> Simulate Scan (Demo)
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Location detected -------------------------- */

function LocationDetectedModal({ location, onClose, onStart }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm animate-[popIn_0.35s_ease-out] rounded-3xl bg-white p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-8 ring-blue-50/60">
          <CheckCircle2 className="h-8 w-8" strokeWidth={2} />
        </div>
        <h3 className="mt-4 font-poppins text-lg font-bold text-slate-800">Location Detected ✓</h3>

        <div className="mt-5 space-y-2.5 rounded-2xl bg-slate-50 p-4 text-left">
          <div className="flex items-center gap-3">
            <Building2 className="h-4 w-4 text-blue-500" />
            <span className="font-inter text-sm font-semibold text-slate-700">{location.building}</span>
          </div>
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-blue-500" />
            <span className="font-inter text-sm text-slate-600">{location.floor}</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span className="font-inter text-sm text-slate-600">Near {location.location}</span>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50">
            Close
          </button>
          <button onClick={onStart} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/30">
            Start Navigation <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------- Search overlay/autocomplete ------------------ */

function SearchOverlay({ query, setQuery, onClose, onSelect }) {
  const results = useMemo(() => {
    if (!query.trim()) return DESTINATIONS;
    const q = query.toLowerCase();
    return DESTINATIONS.filter((d) => [d.name, d.dept, d.building, d.room, d.type].join(" ").toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-20 backdrop-blur-sm sm:pt-28">
      <div className="w-full max-w-lg animate-[popIn_0.3s_ease-out] overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-100 p-4">
          <Search className="h-5 w-5 text-blue-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rooms, labs, departments..."
            className="flex-1 bg-transparent font-inter text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 && <p className="p-6 text-center text-sm text-slate-400">No matches — try “Lab”, “Library”, or a department name.</p>}
          {results.map((d) => {
            const Icon = ICON_BY_TYPE[d.type] || MapPin;
            return (
              <button key={d.id} onClick={() => onSelect(d)} className="flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-blue-50/60">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-inter text-sm font-semibold text-slate-800">{d.name}</p>
                  <p className="truncate text-xs text-slate-500">{d.building} • {d.floor}</p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">{d.type}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Destination details ------------------------ */

function DestinationDetailsModal({ destination, onClose, onNavigate }) {
  const Icon = ICON_BY_TYPE[destination.type] || MapPin;
  const rows = [
    { label: "Room Number", value: destination.room, icon: DoorOpen },
    { label: "Building", value: destination.building, icon: Building2 },
    { label: "Floor", value: destination.floor, icon: Layers },
    { label: "Department", value: destination.dept, icon: Users2 },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm animate-[popIn_0.35s_ease-out] overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-br from-blue-600 to-blue-500 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25">
            <Icon className="h-7 w-7" strokeWidth={1.75} />
          </div>
          <h3 className="mt-3 font-poppins text-lg font-bold text-white">{destination.name}</h3>
          <span className="mt-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-50">{destination.type}</span>
        </div>

        <div className="space-y-3 p-6">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between border-b border-slate-50 pb-2.5 last:border-0">
              <span className="flex items-center gap-2 text-xs text-slate-500"><r.icon className="h-3.5 w-3.5" /> {r.label}</span>
              <span className="font-inter text-sm font-medium text-slate-700">{r.value}</span>
            </div>
          ))}
          <div className="flex gap-4 rounded-2xl bg-blue-50 p-3.5">
            <div className="flex flex-1 items-center gap-2">
              <Ruler className="h-4 w-4 text-blue-500" />
              <div><p className="text-[10px] text-blue-400">Distance</p><p className="text-sm font-semibold text-blue-700">{destination.dist}</p></div>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <Timer className="h-4 w-4 text-blue-500" />
              <div><p className="text-[10px] text-blue-400">Est. Time</p><p className="text-sm font-semibold text-blue-700">{destination.time}</p></div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 border-t border-slate-100 p-4">
          <button onClick={onClose} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50">Back</button>
          <button onClick={onNavigate} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/30">
            Navigate Here <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Navigation page --------------------------- */

function NavigationPage({ destination, onExit, onEmergency }) {
  const [activeStep, setActiveStep] = useState(0);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <button onClick={onExit} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-4 w-4" /> Exit navigation
      </button>

      <SectionCard className="!p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-blue-50 p-5">
          <div>
            <p className="text-xs text-slate-400">Navigating to</p>
            <h2 className="font-poppins text-lg font-bold text-slate-800">{destination.name}</h2>
          </div>
          <button onClick={onEmergency} className="flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 ring-1 ring-red-100 hover:bg-red-100">
            <ShieldAlert className="h-4 w-4" /> Emergency Exit
          </button>
        </div>

        <IndoorMap floor="1" setFloor={() => {}} hasRoute destinationRoom currentLabel="You are here — Main Entrance" />

        <div className="grid grid-cols-2 gap-3 border-t border-blue-50 p-5 sm:grid-cols-4">
          <Stat icon={Ruler} label="Distance" value={destination.dist} />
          <Stat icon={Timer} label="Est. Time" value={destination.time} />
          <Stat icon={Layers} label="Floor Change" value="G → 1" />
          <Stat icon={DoorOpen} label="Room" value={destination.room} />
        </div>

        <div className="space-y-1 p-5">
          <p className="mb-3 font-poppins text-sm font-semibold text-slate-700">Step-by-step instructions</p>
          {ROUTE_STEPS.map((s, i) => (
            <button
              key={s.title}
              onClick={() => setActiveStep(i)}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${
                activeStep === i ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-slate-50"
              }`}
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${activeStep === i ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                <s.icon className="h-4.5 w-4.5" strokeWidth={1.75} />
              </div>
              <span className={`text-sm ${activeStep === i ? "font-semibold text-blue-700" : "text-slate-600"}`}>{s.title}</span>
              {i === ROUTE_STEPS.length - 1 && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-500" />}
            </button>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-3">
      <Icon className="h-4 w-4 text-blue-500" />
      <p className="mt-1.5 font-poppins text-sm font-bold text-slate-800">{value}</p>
      <p className="text-[10px] text-slate-400">{label}</p>
    </div>
  );
}

/* ------------------------------ Emergency panel ---------------------------- */

function EmergencyPanel({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm animate-[popIn_0.3s_ease-out] overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-br from-red-600 to-red-500 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h3 className="mt-3 font-poppins text-lg font-bold text-white">Emergency Exit Route</h3>
          <p className="mt-1 text-xs text-red-50">Nearest safe exit from your current location</p>
        </div>
        <div className="p-6">
          <svg viewBox="0 0 300 180" className="w-full rounded-2xl bg-red-50/50">
            <rect x="10" y="10" width="280" height="160" rx="12" fill="#fff" stroke="#fecaca" strokeWidth="2" />
            <path d="M 40 90 L 200 90 L 260 90" stroke="#dc2626" strokeWidth="4" strokeDasharray="8 6" fill="none" className="animate-[dash_1.4s_linear_infinite]" />
            <circle cx="40" cy="90" r="6" fill="#2563eb" stroke="white" strokeWidth="2" />
            <g transform="translate(255,80)"><rect width="12" height="24" fill="#16a34a" /></g>
            <text x="260" y="65" fontSize="9" fill="#15803d" fontFamily="Inter, sans-serif">Exit</text>
          </svg>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
            <Info className="h-4 w-4 shrink-0" /> Demo route — connect to verified fire-safety data before real deployment.
          </div>
        </div>
        <div className="border-t border-slate-100 p-4">
          <button onClick={onClose} className="w-full rounded-xl bg-slate-800 py-3 text-sm font-semibold text-white hover:bg-slate-900">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Footer ---------------------------------- */

function Footer() {
  return (
    <footer className="mt-20 border-t border-blue-100 bg-white/60 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600"><MapPin className="h-4 w-4 text-white" /></div>
          <span className="font-poppins text-sm font-semibold text-slate-700">SmartIndoor <span className="text-slate-400 font-normal">– MIT Campus</span></span>
        </div>
        <div className="flex items-center gap-6 text-xs text-slate-500">
          <a href="#" className="flex items-center gap-1 hover:text-blue-600"><Info className="h-3.5 w-3.5" /> About</a>
          <a href="#" className="flex items-center gap-1 hover:text-blue-600"><HelpCircle className="h-3.5 w-3.5" /> Help</a>
          <a href="#" className="flex items-center gap-1 hover:text-blue-600"><Phone className="h-3.5 w-3.5" /> Contact</a>
          <a href="#" className="flex items-center gap-1 hover:text-blue-600"><Lock className="h-3.5 w-3.5" /> Privacy</a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------- Mobile menu -------------------------------- */

function MobileMenu({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm sm:hidden">
      <div className="absolute right-0 top-0 h-full w-72 animate-[slideIn_0.25s_ease-out] bg-white p-5 shadow-2xl">
        <button onClick={onClose} className="mb-6 rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        {["Home", "Buildings", "Recent Searches", "Emergency", "Help", "About"].map((m) => (
          <a key={m} href="#" className="block rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600">{m}</a>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- App -------------------------------------- */

export default function SmartIndoorApp() {
  useGoogleFonts();

  const [page, setPage] = useState("home"); // home | navigation
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [floor, setFloor] = useState("1");
  const [recent, setRecent] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("smartindoor_recent") || "null");
      return stored || DESTINATIONS.slice(0, 5).map((d) => ({ ...d, recentLabel: "2h ago" }));
    } catch {
      return DESTINATIONS.slice(0, 5).map((d) => ({ ...d, recentLabel: "2h ago" }));
    }
  });

  const pushRecent = (dest) => {
    setRecent((prev) => {
      const next = [{ ...dest, recentLabel: "just now" }, ...prev.filter((d) => d.id !== dest.id)].slice(0, 5);
      try { localStorage.setItem("smartindoor_recent", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const handleQrDetected = (payload) => {
    const loc = parseQrPayload(payload);
    setDetectedLocation(loc);
    setShowScanner(false);
    setShowLocationModal(true);
  };

  const openDestination = (dest) => {
    setSelectedDestination(dest);
    setShowSearch(false);
    setShowDestinationModal(true);
  };

  const startNavigation = () => {
    if (!selectedDestination) return;
    pushRecent(selectedDestination);
    setShowDestinationModal(false);
    setShowLocationModal(false);
    setPage("navigation");
  };

  return (
    <div className="min-h-screen w-full bg-white font-inter text-slate-800" style={{ fontFamily: "Inter, sans-serif" }}>
      <style>{`
        .font-poppins { font-family: 'Poppins', sans-serif; }
        .font-inter { font-family: 'Inter', sans-serif; }
        @keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes pulseRing { 0% { transform: scale(0.85); opacity: 0.8; } 100% { transform: scale(1.15); opacity: 0; } }
        @keyframes orbit { from { transform: rotate(0deg) translateX(0) rotate(0deg); } to { transform: rotate(360deg) translateX(0) rotate(-360deg); } }
        @keyframes scanLine { 0% { top: 4%; } 50% { top: 94%; } 100% { top: 4%; } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.94) translateY(8px);} to { opacity: 1; transform: scale(1) translateY(0);} }
        @keyframes slideIn { from { transform: translateX(100%);} to { transform: translateX(0);} }
        @keyframes dash { to { stroke-dashoffset: -36; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; }
        }
      `}</style>

      {/* ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-100/40 blur-3xl" />
      </div>

      <Navbar
        query={query}
        setQuery={setQuery}
        onSearchFocus={() => setShowSearch(true)}
        onOpenMenu={() => setShowMobileMenu(true)}
        page={page}
        goHome={() => setPage("home")}
      />

      {page === "home" && (
        <main>
          <section className="px-4 pt-14 sm:pt-20">
            <SmartIndoorLogo />
            <ScanCard onScan={() => setShowScanner(true)} />
            <FlowSteps />
          </section>

          <section className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <RecentSearches items={recent} onSelect={openDestination} onViewAll={() => setShowSearch(true)} />
            <CampusStats onViewAll={() => {}} />
          </section>

          <section className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
            <IndoorMap floor={floor} setFloor={setFloor} hasRoute={false} destinationRoom={false} currentLabel={detectedLocation ? `You are here — ${detectedLocation.location}` : "You are here — Main Entrance"} />
          </section>

          <div className="mx-auto mt-6 flex max-w-6xl justify-center px-4 sm:justify-end sm:px-6">
            <button onClick={() => setShowEmergency(true)} className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50/70 px-4 py-2.5 text-sm font-semibold text-red-600 shadow-sm hover:bg-red-100">
              <ShieldAlert className="h-4 w-4" /> Emergency Exit
            </button>
          </div>

          <Footer />
        </main>
      )}

      {page === "navigation" && selectedDestination && (
        <NavigationPage destination={selectedDestination} onExit={() => setPage("home")} onEmergency={() => setShowEmergency(true)} />
      )}

      {showScanner && <QRScannerModal onClose={() => setShowScanner(false)} onDetected={handleQrDetected} />}
      {showLocationModal && detectedLocation && (
        <LocationDetectedModal
          location={detectedLocation}
          onClose={() => setShowLocationModal(false)}
          onStart={() => {
            setShowLocationModal(false);
            setShowSearch(true);
          }}
        />
      )}
      {showSearch && <SearchOverlay query={query} setQuery={setQuery} onClose={() => setShowSearch(false)} onSelect={openDestination} />}
      {showDestinationModal && selectedDestination && (
        <DestinationDetailsModal destination={selectedDestination} onClose={() => setShowDestinationModal(false)} onNavigate={startNavigation} />
      )}
      {showEmergency && <EmergencyPanel onClose={() => setShowEmergency(false)} />}
      {showMobileMenu && <MobileMenu onClose={() => setShowMobileMenu(false)} />}
    </div>
  );
}
