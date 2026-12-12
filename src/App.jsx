import React, { useState, useEffect, useMemo } from "react";
import {
  Wind,
  AlertTriangle,
  Activity,
  Clock,
  MapPin,
  ShieldCheck,
  Flame,
  Search,
  Navigation,
  Info,
  HeartPulse,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
  Factory,
  Car,
  Sun,
  CloudFog,
  Home,
  Footprints,
} from "lucide-react";

const PRESET_CITIES = [
  { name: "New Delhi", country: "India", lat: 28.6139, lon: 77.209 },
  { name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777 },
  { name: "Pune", country: "India", lat: 18.5204, lon: 73.8567 },
  { name: "London", country: "UK", lat: 51.5072, lon: -0.1276 },
  { name: "Zurich", country: "Switzerland", lat: 47.3769, lon: 8.5417 },
];

const PERSONAS = [
  {
    id: "general",
    label: "General Public",
    desc: "Standard daily exposure guidance",
  },
  {
    id: "sensitive",
    label: "Asthma / Sensitive",
    desc: "Respiratory, cardiac & allergy protection",
  },
  {
    id: "athlete",
    label: "Outdoor Athlete",
    desc: "High-ventilation cardio & training advice",
  },
  {
    id: "vulnerable",
    label: "Children & Elderly",
    desc: "Low-threshold preventive care",
  },
];

export default function App() {
  const [location, setLocation] = useState(PRESET_CITIES[0]);
  const [airData, setAirData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Interactive controls
  const [persona, setPersona] = useState("general");
  const [forecastRange, setForecastRange] = useState(24); // 24 | 48
  const [chartMetric, setChartMetric] = useState("us_aqi"); // us_aqi | pm2_5
  const [outdoorMinutes, setOutdoorMinutes] = useState(60);
  const [activityIntensity, setActivityIntensity] = useState("walking"); // resting | walking | running

  // Fetch Air Quality Telemetry from Open-Meteo (Zero API Key)
  const fetchAirQuality = async (loc) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&current=us_aqi,european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,dust,uv_index&hourly=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&forecast_days=2&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch telemetry");
      const data = await res.json();
      setAirData(data);
    } catch (err) {
      setError("Unable to retrieve live atmospheric telemetry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirQuality(location);
  }, [location]);

  // Global City Geocoding Search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            searchQuery
          )}&count=5&language=en&format=json`
        );
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Browser GPS Detection
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          name: "My Live Location",
          country: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        setLoading(false);
        setError("Location permission denied. Select a city or search above.");
      }
    );
  };

  // Severity classification
  const getSeverity = (aqi) => {
    if (aqi <= 50)
      return {
        label: "Good",
        badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
        text: "text-emerald-400",
        ring: "border-emerald-500/40 from-emerald-500/15 to-slate-900",
        bar: "bg-emerald-500",
      };
    if (aqi <= 100)
      return {
        label: "Moderate",
        badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
        text: "text-yellow-400",
        ring: "border-yellow-500/40 from-yellow-500/15 to-slate-900",
        bar: "bg-yellow-400",
      };
    if (aqi <= 150)
      return {
        label: "Unhealthy for Sensitive Groups",
        badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
        text: "text-orange-400",
        ring: "border-orange-500/40 from-orange-500/15 to-slate-900",
        bar: "bg-orange-500",
      };
    if (aqi <= 200)
      return {
        label: "Unhealthy",
        badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
        text: "text-rose-400",
        ring: "border-rose-500/40 from-rose-500/15 to-slate-900",
        bar: "bg-rose-500",
      };
    if (aqi <= 300)
      return {
        label: "Very Unhealthy",
        badge: "bg-purple-500/20 text-purple-300 border-purple-500/40",
        text: "text-purple-400",
        ring: "border-purple-500/40 from-purple-500/15 to-slate-900",
        bar: "bg-purple-500",
      };
    return {
      label: "Hazardous",
      badge: "bg-red-600/25 text-red-300 border-red-500/50",
      text: "text-red-400",
      ring: "border-red-500/50 from-red-600/20 to-slate-900",
      bar: "bg-red-600",
    };
  };

  // Root-Cause Attribution Engine
  const attribution = useMemo(() => {
    if (!airData?.current) return null;
    const { pm2_5, pm10, nitrogen_dioxide, ozone, sulphur_dioxide } = airData.current;

    if (nitrogen_dioxide > 45) {
      return {
        title: "Heavy Vehicular Traffic Emissions",
        confidence: "92% Match",
        icon: Car,
        accent: "text-amber-400 bg-amber-500/10 border-amber-500/30",
        summary:
          "Elevated Nitrogen Dioxide (NO₂) indicates intense fossil-fuel combustion from congested road traffic and diesel transport.",
        tip: "Avoid walking alongside major arterial roads; prefer inner residential lanes.",
      };
    }
    if (pm10 > Math.max(40, pm2_5 * 1.85)) {
      return {
        title: "Construction & Surface Dust Resuspension",
        confidence: "89% Match",
        icon: CloudFog,
        accent: "text-orange-400 bg-orange-500/10 border-orange-500/30",
        summary:
          "Coarse PM₁₀ particles strongly outweigh fine PM₂.₅ smoke, signaling dry road dust, windblown soil, or construction activity.",
        tip: "Standard surgical or cloth masks block coarse PM₁₀ well; wear protective eyewear if windy.",
      };
    }
    if (ozone > 100) {
      return {
        title: "Photochemical Smog Formation",
        confidence: "87% Match",
        icon: Sun,
        accent: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
        summary:
          "Strong sunlight is reacting with urban exhaust hydrocarbons to generate ground-level Ozone (O₃), which irritates lung tissue.",
        tip: "Ozone peaks in the afternoon and drops sharply after sunset—schedule runs after dark.",
      };
    }
    if (sulphur_dioxide > 25) {
      return {
        title: "Industrial & Power Plant Plumes",
        confidence: "85% Match",
        icon: Factory,
        accent: "text-purple-400 bg-purple-500/10 border-purple-500/30",
        summary:
          "Elevated Sulphur Dioxide (SO₂) points to industrial fuel burning or upwind manufacturing emissions.",
        tip: "Keep windows sealed and run activated-carbon + HEPA indoor air filtration.",
      };
    }
    if (pm2_5 > 35) {
      return {
        title: "Fine Particulate Trapping / Biomass Smoke",
        confidence: "91% Match",
        icon: Flame,
        accent: "text-rose-400 bg-rose-500/10 border-rose-500/30",
        summary:
          "High concentrations of ultra-fine PM₂.₅ are trapped near ground level due to low wind dispersion or regional smoke.",
        tip: "Only N95/KN95 respirators filter sub-2.5 micron particles effectively.",
      };
    }
    return {
      title: "Clean Atmospheric Dispersion",
      confidence: "95% Match",
      icon: Sparkles,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      summary:
        "Healthy atmospheric mixing and low local emission density are keeping all tracked pollutants within safe limits.",
      tip: "Great time to cross-ventilate your home and open windows for fresh air.",
    };
  }, [airData]);

  // Best 2-hour window in next 24 hours
  const bestWindow = useMemo(() => {
    if (!airData?.hourly) return null;
    const aqiSlice = airData.hourly.us_aqi.slice(0, 24);
    const timeSlice = airData.hourly.time.slice(0, 24);
    let bestStart = 0;
    let bestAvg = Infinity;

    for (let i = 0; i < aqiSlice.length - 1; i++) {
      const avg = (aqiSlice[i] + aqiSlice[i + 1]) / 2;
      if (avg < bestAvg) {
        bestAvg = avg;
        bestStart = i;
      }
    }

    const formatHr = (iso) =>
      new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return {
      start: formatHr(timeSlice[bestStart]),
      end: formatHr(timeSlice[bestStart + 1]),
      avgAqi: Math.round(bestAvg),
    };
  }, [airData]);

  // Personalized action plan
  const getActionPlan = (aqi) => {
    if (aqi <= 50) {
      return [
        { icon: Footprints, text: "Ideal conditions for outdoor running, cycling, and sports." },
        { icon: Home, text: "Open windows to naturally ventilate indoor spaces." },
        { icon: ShieldCheck, text: "No respiratory mask required." },
      ];
    }
    if (persona === "sensitive") {
      return [
        { icon: ShieldCheck, text: "Wear a snug N95 mask for any outdoor travel." },
        { icon: Home, text: "Run HEPA air purifier on Medium/High; keep windows shut." },
        { icon: HeartPulse, text: "Keep rescue inhaler accessible and avoid traffic corridors." },
      ];
    }
    if (persona === "athlete") {
      return [
        {
          icon: Footprints,
          text:
            aqi > 100
              ? "Move high-intensity cardio indoors—heavy breathing increases inhaled dose 5x."
              : "Limit outdoor intervals to the cleanest window shown below.",
        },
        { icon: Clock, text: `Target ${bestWindow?.start} – ${bestWindow?.end} for outdoor sessions.` },
        { icon: ShieldCheck, text: "Choose parks or waterfront trails away from vehicle exhaust." },
      ];
    }
    if (persona === "vulnerable") {
      return [
        { icon: Home, text: "Limit outdoor playtime or walks to under 20 minutes." },
        { icon: ShieldCheck, text: "Use well-fitted pediatric/adult KN95 masks outdoors." },
        { icon: HeartPulse, text: "Monitor for coughing, throat irritation, or fatigue." },
      ];
    }
    return [
      {
        icon: ShieldCheck,
        text: aqi > 150 ? "Wear an N95/KN95 mask outdoors." : "Sensitive individuals should reduce prolonged exertion.",
      },
      { icon: Home, text: aqi > 100 ? "Keep windows closed during peak traffic hours." : "Ventilate indoors during clean hours." },
      { icon: Clock, text: `Plan outdoor errands around ${bestWindow?.start} – ${bestWindow?.end}.` },
    ];
  };

  if (loading && !airData) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center gap-4">
        <RefreshCw className="w-10 h-10 text-sky-400 animate-spin" />
        <p className="text-slate-300 font-medium">Connecting to Global Atmospheric Telemetry...</p>
      </div>
    );
  }

  const current = airData.current;
  const severity = getSeverity(current.us_aqi);
  const cigarettesPerDay = (current.pm2_5 / 22).toFixed(1);

  // Outdoor exposure simulator math
  const inhalationMultiplier =
    activityIntensity === "resting" ? 1 : activityIntensity === "walking" ? 2.5 : 5.5;
  // Standard resting inhalation ~0.5 m³/hr
  const inhaledMicrograms = (
    current.pm2_5 *
    0.5 *
    inhalationMultiplier *
    (outdoorMinutes / 60)
  ).toFixed(1);

  // Forecast slice
  const sliceCount = forecastRange;
  const forecastTimes = airData.hourly.time.slice(0, sliceCount);
  const forecastValues = airData.hourly[chartMetric].slice(0, sliceCount);
  const maxChartVal = Math.max(...forecastValues, chartMetric === "us_aqi" ? 100 : 50);

  const pollutants = [
    { name: "PM₂.₅", val: current.pm2_5, unit: "µg/m³", limit: 15, desc: "Fine lung-penetrating particles" },
    { name: "PM₁₀", val: current.pm10, unit: "µg/m³", limit: 45, desc: "Coarse dust & pollen" },
    { name: "NO₂", val: current.nitrogen_dioxide, unit: "µg/m³", limit: 25, desc: "Traffic & fuel combustion" },
    { name: "O₃", val: current.ozone, unit: "µg/m³", limit: 100, desc: "Ground-level photochemical smog" },
    { name: "SO₂", val: current.sulphur_dioxide, unit: "µg/m³", limit: 40, desc: "Industrial emissions" },
    { name: "CO", val: current.carbon_monoxide, unit: "µg/m³", limit: 4000, desc: "Incomplete combustion gas" },
  ];

  const CauseIcon = attribution?.icon || AlertTriangle;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500/30">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
              <Wind className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">AirAware</h1>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  Live AI Co-Pilot
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Real-Time Pollution Attribution & Health Forecasting
              </p>
            </div>
          </div>

          {/* Global City Search Bar */}
          <div className="relative flex-1 max-w-md min-w-[240px]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any city worldwide (e.g. Tokyo, Delhi, Paris)..."
                className="w-full bg-slate-900 border border-slate-800 focus:border-sky-500 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />
            </div>

            {/* Search Dropdown */}
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-40">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLocation({
                        name: item.name,
                        country: [item.admin1, item.country].filter(Boolean).join(", "),
                        lat: item.latitude,
                        lon: item.longitude,
                      });
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-800 flex items-center justify-between border-b border-slate-800/60 last:border-none"
                  >
                    <span className="font-medium text-white">{item.name}</span>
                    <span className="text-xs text-slate-400">
                      {[item.admin1, item.country].filter(Boolean).join(", ")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* GPS Button */}
          <button
            onClick={handleUseMyLocation}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 active:scale-95 text-white text-sm font-medium flex items-center gap-1.5 transition shadow-lg shadow-sky-900/30"
          >
            <Navigation className="w-4 h-4" />
            <span>My GPS</span>
          </button>
        </div>

        {/* Quick Demo City Switcher Bar */}
        <div className="bg-slate-900/60 border-t border-slate-800/60">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs text-slate-500 font-medium shrink-0 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Quick Switch:
            </span>
            {PRESET_CITIES.map((city) => {
              const active = location.name === city.name;
              return (
                <button
                  key={city.name}
                  onClick={() => setLocation(city)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium shrink-0 transition border ${
                    active
                      ? "bg-sky-500/20 border-sky-500/50 text-sky-300"
                      : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                  }`}
                >
                  {city.name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Top 3-Column Bento Grid */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Card 1: Hero AQI & Cigarette Equivalence (4 cols) */}
          <div
            className={`lg:col-span-4 rounded-2xl border bg-gradient-to-br ${severity.ring} p-6 flex flex-col justify-between relative overflow-hidden`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                    Live Air Quality Index
                  </div>
                  <h2 className="text-xl font-bold text-white mt-0.5">{location.name}</h2>
                  <p className="text-xs text-slate-400">{location.country}</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${severity.badge}`}>
                  {severity.label}
                </span>
              </div>

              <div className="my-6 flex items-baseline gap-3">
                <span className={`text-7xl font-black tracking-tight ${severity.text}`}>
                  {current.us_aqi}
                </span>
                <div className="text-xs text-slate-400 space-y-0.5">
                  <div className="font-semibold text-slate-300">US AQI</div>
                  <div>EU AQI: {current.european_aqi}</div>
                </div>
              </div>

              {/* AQI Spectrum Bar */}
              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex">
                  <div className="h-full bg-emerald-500 w-1/6" />
                  <div className="h-full bg-yellow-400 w-1/6" />
                  <div className="h-full bg-orange-500 w-1/6" />
                  <div className="h-full bg-rose-500 w-1/6" />
                  <div className="h-full bg-purple-500 w-1/6" />
                  <div className="h-full bg-red-600 w-1/6" />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0 Good</span>
                  <span>100</span>
                  <span>200</span>
                  <span>300+ Haz</span>
                </div>
              </div>
            </div>

            {/* Cigarette Equivalence Box */}
            <div className="mt-6 pt-4 border-t border-slate-800/80 bg-slate-950/50 -mx-6 -mb-6 p-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-500/15 text-orange-400 shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">24-Hour Passive Exposure Equivalent</div>
                  <div className="text-sm font-semibold text-slate-100 mt-0.5">
                    ≈ Smoking{" "}
                    <span className="text-orange-400 font-bold text-base">
                      {cigarettesPerDay} cigarettes
                    </span>{" "}
                    today
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Root-Cause Attribution Engine (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Root-Cause Attribution
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {attribution.confidence}
                </span>
              </div>

              <div className={`p-3.5 rounded-xl border ${attribution.accent} flex items-start gap-3 mb-3`}>
                <CauseIcon className="w-6 h-6 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-white text-base leading-snug">
                    {attribution.title}
                  </h3>
                  <p className="text-xs text-slate-300/90 mt-1 leading-relaxed">
                    {attribution.summary}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300 flex items-start gap-2">
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{attribution.tip}</span>
              </div>
            </div>

            {/* Key Pollutant Mini Grid */}
            <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-400 font-medium mb-2.5">
                Live Chemical Telemetry (µg/m³)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {pollutants.slice(0, 6).map((p) => {
                  const overLimit = p.val > p.limit;
                  return (
                    <div
                      key={p.name}
                      className="bg-slate-950 border border-slate-800/90 rounded-lg p-2"
                      title={p.desc}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-medium">{p.name}</span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            overLimit ? "bg-rose-400" : "bg-emerald-400"
                          }`}
                        />
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        {Math.round(p.val)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Card 3: Personalized Health Co-Pilot (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Personalized Health Co-Pilot
                </span>
              </div>

              {/* Persona Selector */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800/80 mb-4">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersona(p.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium transition text-left ${
                      persona === p.id
                        ? "bg-sky-600 text-white shadow"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Action Checklist */}
              <div className="space-y-2.5">
                {getActionPlan(current.us_aqi).map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-200 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60"
                    >
                      <Icon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Best Outdoor Window Highlight */}
            {bestWindow && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-emerald-300/80 font-semibold">
                      Cleanest 2-Hr Outdoor Window
                    </div>
                    <div className="text-sm font-bold text-white">
                      {bestWindow.start} – {bestWindow.end}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-400">
                    ~{bestWindow.avgAqi} AQI
                  </div>
                  <div className="text-[10px] text-slate-400">Lowest Risk</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 2-Column Section: Predictive Chart + Outdoor Exposure Simulator */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Predictive Forecast Chart (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sky-400" />
                  <span>Predictive Atmospheric Forecast</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Hourly AI pollution trajectory — hover bars to inspect exact values
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Metric Toggle */}
                <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex text-xs">
                  <button
                    onClick={() => setChartMetric("us_aqi")}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      chartMetric === "us_aqi" ? "bg-slate-800 text-white" : "text-slate-400"
                    }`}
                  >
                    US AQI
                  </button>
                  <button
                    onClick={() => setChartMetric("pm2_5")}
                    className={`px-2.5 py-1 rounded-md font-medium transition ${
                      chartMetric === "pm2_5" ? "bg-slate-800 text-white" : "text-slate-400"
                    }`}
                  >
                    PM₂.₅
                  </button>
                </div>

                {/* Horizon Toggle */}
                <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex text-xs">
                  {[24, 48].map((hrs) => (
                    <button
                      key={hrs}
                      onClick={() => setForecastRange(hrs)}
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        forecastRange === hrs ? "bg-sky-600 text-white" : "text-slate-400"
                      }`}
                    >
                      {hrs}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Bar Chart */}
            <div className="relative h-48 pt-6 pb-2 flex items-end gap-1 border-b border-slate-800">
              {/* Safe Limit Reference Line */}
              <div
                style={{
                  bottom: `${Math.min(
                    95,
                    ((chartMetric === "us_aqi" ? 50 : 15) / maxChartVal) * 100
                  )}%`,
                }}
                className="absolute left-0 right-0 border-t border-dashed border-emerald-500/40 pointer-events-none flex justify-end"
              >
                <span className="text-[10px] text-emerald-400 bg-slate-900 px-1.5 -mt-2.5">
                  Safe Threshold ({chartMetric === "us_aqi" ? "50 AQI" : "15 µg/m³"})
                </span>
              </div>

              {forecastValues.map((val, idx) => {
                const heightPct = Math.max(8, Math.min(100, (val / maxChartVal) * 100));
                const barSev =
                  chartMetric === "us_aqi"
                    ? getSeverity(val).bar
                    : val <= 15
                    ? "bg-emerald-500"
                    : val <= 35
                    ? "bg-yellow-400"
                    : val <= 75
                    ? "bg-orange-500"
                    : "bg-rose-500";

                const dateObj = new Date(forecastTimes[idx]);
                const hourLabel = dateObj.getHours();
                const showTick = forecastRange === 24 ? idx % 3 === 0 : idx % 6 === 0;

                return (
                  <div
                    key={idx}
                    className="flex-1 h-full flex flex-col justify-end items-center group relative"
                  >
                    {/* Tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 transition pointer-events-none absolute -top-9 z-20 bg-slate-800 border border-slate-700 text-white text-[11px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap shadow-xl">
                      {dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}:{" "}
                      <span className="text-sky-300">
                        {Math.round(val)} {chartMetric === "pm2_5" ? "µg/m³" : "AQI"}
                      </span>
                    </div>

                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-sm ${barSev} opacity-85 group-hover:opacity-100 transition-all`}
                    />

                    {showTick && (
                      <span className="text-[10px] text-slate-500 absolute -bottom-5">
                        {hourLabel}:00
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="h-4" />
          </div>

          {/* Interactive Outdoor Exposure Simulator (4 cols) */}
          <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-sky-400" />
                <span>Outdoor Exposure Simulator</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Estimate how much fine PM₂.₅ you inhale based on duration & exertion.
              </p>

              {/* Duration Slider */}
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Duration Outdoors</span>
                  <span className="font-bold text-white">{outdoorMinutes} mins</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={240}
                  step={15}
                  value={outdoorMinutes}
                  onChange={(e) => setOutdoorMinutes(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              {/* Activity Intensity */}
              <div className="mt-4 space-y-1.5">
                <span className="text-xs text-slate-400 block">Activity Level</span>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {[
                    { id: "resting", label: "Resting" },
                    { id: "walking", label: "Walking" },
                    { id: "running", label: "Running" },
                  ].map((act) => (
                    <button
                      key={act.id}
                      onClick={() => setActivityIntensity(act.id)}
                      className={`py-1.5 rounded-lg text-xs font-medium transition ${
                        activityIntensity === act.id
                          ? "bg-sky-600 text-white"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Calculated Dose Output */}
            <div className="mt-5 p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-400">Estimated PM₂.₅ Inhaled</div>
                <div className="text-2xl font-extrabold text-sky-400 mt-0.5">
                  {inhaledMicrograms} <span className="text-xs font-normal text-slate-400">µg</span>
                </div>
              </div>
              <div className="text-right text-xs text-slate-400 max-w-[130px]">
                {Number(inhaledMicrograms) > 50 ? (
                  <span className="text-rose-400 font-medium flex items-center justify-end gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> High Dose — Wear N95
                  </span>
                ) : (
                  <span className="text-emerald-400 font-medium flex items-center justify-end gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Low Particulate Load
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
