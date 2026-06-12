import { useState, useEffect } from "react";
import { MapPin, Phone, Clock, Search, Navigation, Compass, AlertCircle, Check, Map } from "lucide-react";
import { Pharmacy } from "../types";

// Base reference pharmacy list with relative coordinate offsets in Latitude / Longitude
const BASE_PHARMACIES = [
  {
    id: "ph-1",
    name: "Aegis Care 24/7 Pharmacy",
    latOffset: 0.0065,
    lonOffset: -0.0045,
    address: "712 Medical Center Pkwy Suite A",
    phone: "(555) 309-2470",
    hours: "Open 24 Hours, 7 Days a week",
    features: ["24/7 Hours", "Drive-thru", "Compounding", "Flu Shots"],
    openNow: true,
  },
  {
    id: "ph-2",
    name: "Trinity Rx & Wellness",
    latOffset: -0.0082,
    lonOffset: 0.0075,
    address: "419 Oakwood Blvd",
    phone: "(555) 792-1200",
    hours: "8:00 AM - 10:00 PM",
    features: ["Drive-thru", "Vaccinations", "Spanish Speaking"],
    openNow: true,
  },
  {
    id: "ph-3",
    name: "Crestwood Community Apothecary",
    latOffset: 0.0031,
    lonOffset: 0.0091,
    address: "93 Medical Plaza St",
    phone: "(555) 182-3551",
    hours: "9:00 AM - 7:00 PM",
    features: ["Curbside Pickup", "Compounding"],
    openNow: true,
  },
  {
    id: "ph-4",
    name: "Summit Specialty & Pediatric Pharmacy",
    latOffset: -0.0041,
    lonOffset: -0.0125,
    address: "1002 Summit Ridge Ave",
    phone: "(555) 441-2800",
    hours: "7:00 AM - 11:00 PM",
    features: ["Drive-thru", "Delivery Available", "Pediatric Services"],
    openNow: false,
  },
];

export default function PharmacyLocator() {
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [useDefault, setUseDefault] = useState(true);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [selectedId, setSelectedId] = useState<string>("ph-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter24Hours, setFilter24Hours] = useState(false);
  const [filterDriveThru, setFilterDriveThru] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Default coordinate if GPS is pending or disallowed (representing downtown medical zone)
  const DEFAULT_LAT = 37.7749;
  const DEFAULT_LON = -122.4194;

  const requestGPS = () => {
    setSimulating(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser");
      setSimulating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setUseDefault(false);
        setSimulating(false);
      },
      (error) => {
        console.warn("GPS error code:", error.code, error.message);
        setGpsError("Permission declined or timeout. Using simulated downtown GPS position.");
        setGpsCoords({ lat: DEFAULT_LAT, lon: DEFAULT_LON });
        setUseDefault(true);
        setSimulating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    // Initial loading with default coordinate
    setGpsCoords({ lat: DEFAULT_LAT, lon: DEFAULT_LON });
    requestGPS();
  }, []);

  useEffect(() => {
    if (!gpsCoords) return;

    // Calculate simulated coordinates and standard distances in miles (1 deg lat ~= 69 miles)
    const updated = BASE_PHARMACIES.map((p) => {
      const phLat = gpsCoords.lat + p.latOffset;
      const phLon = gpsCoords.lon + p.lonOffset;
      // Pythagorean distance calculation in miles
      const dLat = (phLat - gpsCoords.lat) * 69;
      const dLon = (phLon - gpsCoords.lon) * 69 * Math.cos(gpsCoords.lat * (Math.PI / 180));
      const distance = Math.sqrt(dLat * dLat + dLon * dLon);

      return {
        ...p,
        latitude: phLat,
        longitude: phLon,
        distance: Number(distance.toFixed(2)),
      };
    });

    // Sort by distance
    updated.sort((a, b) => a.distance - b.distance);
    setPharmacies(updated);
  }, [gpsCoords]);

  const filteredPharmacies = pharmacies.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matches24h = !filter24Hours || p.features.includes("24/7 Hours");
    const matchesDriveThru = !filterDriveThru || p.features.includes("Drive-thru");
    return matchesSearch && matches24h && matchesDriveThru;
  });

  const selectedPharmacy = pharmacies.find((p) => p.id === selectedId) || pharmacies[0];

  return (
    <div className="bg-white rounded-[32px] border border-[#e5e5df] shadow-sm overflow-hidden" id="pharmacy-locator-widget">
      {/* Header section with Location Status */}
      <div className="p-6 border-b border-[#ede9e3] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium text-[#434343] tracking-tight flex items-center gap-2 italic font-serif" style={{ fontFamily: "Georgia, serif" }}>
            <Map className="w-5 h-5 text-[#6b705c]" />
            Pharmacy GPS Radar
          </h2>
          <p className="text-sm text-[#a98467] font-medium mt-1">
            Locate 24/7 pharmacies, drive-thru services, and prescription pickups relative to your current position.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {gpsCoords && (
            <div className="bg-[#f8f7f2] border border-[#e5e5df] px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs text-[#434343]">
              <Compass className="w-3.5 h-3.5 text-[#a98467]" />
              <span>
                {useDefault ? "Simulated Center" : "GPS Locked"}
                <strong className="text-[#a98467] hover:underline cursor-none"> ({gpsCoords.lat.toFixed(3)}, {gpsCoords.lon.toFixed(3)})</strong>
              </span>
            </div>
          )}

          <button
            onClick={requestGPS}
            disabled={simulating}
            className="bg-[#6b705c] hover:bg-[#6b705c]/90 text-white font-bold px-3.5 py-1.5 rounded-lg text-xs transition duration-150 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            id="gps-pulse-btn"
          >
            {simulating ? "Scanning..." : "Sync GPS"}
          </button>
        </div>
      </div>

      {gpsError && (
        <div className="bg-amber-50 text-amber-800 p-3 text-xs border-b border-amber-100 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 h-[550px]" id="pharmacy-finder-body">
        {/* Pharmacy List & Filters Column (5 cols) */}
        <div className="lg:col-span-5 border-r border-[#e5e5df] flex flex-col h-full overflow-hidden">
          {/* Search & Filter bar */}
          <div className="p-4 bg-[#f8f7f2] border-b border-[#e5e5df] space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#a98467]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pharmacy name or street..."
                className="w-full bg-white border border-[#e5e5df] rounded-lg pl-9 pr-3 py-2 text-xs text-[#434343] placeholder-neutral-400 focus:outline-none focus:border-[#6b705c]"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setFilter24Hours(!filter24Hours)}
                className={`flex-1 py-1 px-2.5 text-[11px] font-bold rounded-md border transition duration-150 ${
                  filter24Hours
                    ? "bg-[#6b705c] border-[#6b705c] text-white"
                    : "bg-white border-[#e5e5df] text-[#434343] hover:bg-[#ede9e3]"
                }`}
              >
                Open 24 Hours
              </button>
              <button
                onClick={() => setFilterDriveThru(!filterDriveThru)}
                className={`flex-1 py-1 px-2.5 text-[11px] font-bold rounded-md border transition duration-150 ${
                  filterDriveThru
                    ? "bg-[#6b705c] border-[#6b705c] text-white"
                    : "bg-white border-[#e5e5df] text-[#434343] hover:bg-[#ede9e3]"
                }`}
              >
                Drive-Thru
              </button>
            </div>
          </div>

          {/* Pharmacy Cards List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#ede9e3] p-2 space-y-1.5 bg-[#f8f7f2]/30">
            {filteredPharmacies.length === 0 ? (
              <div className="text-center py-10 text-[#a98467] text-xs font-semibold">
                No pharmacy matched your filters.
              </div>
            ) : (
              filteredPharmacies.map((pharmacy) => (
                <div
                  key={pharmacy.id}
                  onClick={() => setSelectedId(pharmacy.id)}
                  className={`p-3.5 rounded-xl cursor-pointer transition border duration-200 ${
                    selectedId === pharmacy.id
                      ? "bg-[#ede9e3] border-[#6b705c]/30 shadow-xs"
                      : "bg-white border-[#e5e5df] hover:border-neutral-250 hover:bg-[#f8f7f2]"
                  }`}
                  id={`pharmacy-option-${pharmacy.id}`}
                >
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-[#434343] text-sm">{pharmacy.name}</h3>
                    <span className="text-[10px] font-bold text-[#6b705c] bg-white border border-[#e5e5df] px-2 py-0.5 rounded-full shrink-0">
                      {pharmacy.distance} mi
                    </span>
                  </div>

                  <p className="text-xs text-[#a98467] mt-1 line-clamp-1">{pharmacy.address}</p>

                  <div className="flex items-center gap-3 mt-3">
                    <span className="flex items-center gap-1 text-[11px] text-[#434343]/75 font-semibold">
                      <Clock className="w-3 h-3 text-[#a98467]" />
                      {pharmacy.hours.includes("24 Hours") ? "24/7" : "8 AM - 10 PM"}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-[#434343]/75 font-semibold">
                      <Phone className="w-3 h-3 text-[#a98467]" />
                      {pharmacy.phone}
                    </span>
                  </div>

                  {/* Feature Tags pill */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {pharmacy.features.slice(0, 3).map((f) => (
                      <span key={f} className="text-[9px] text-[#434343]/70 bg-[#ede9e3]/60 px-1.5 py-0.5 rounded font-bold">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Proximity Map Screen and Details (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-[#ede9e3]/20 h-full">
          {/* Proximity Radar Map Interface */}
          <div className="flex-1 relative flex items-center justify-center bg-radial from-[#f8f7f2] to-[#ede9e3]/40 p-4 border-b border-[#e5e5df] overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10" />

            {/* SVG Visual Compass Screen */}
            <svg viewBox="0 0 400 400" className="w-[300px] h-[300px] md:w-[350px] md:h-[350px]" id="proximity-radar-radial">
              {/* Radar Rings */}
              <circle cx="200" cy="200" r="180" className="stroke-[#ede9e3] fill-none" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="200" cy="200" r="130" className="stroke-[#ede9e3] fill-none" strokeWidth="1" />
              <circle cx="200" cy="200" r="80" className="stroke-[#ede9e3] fill-none" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="200" cy="200" r="30" className="stroke-[#ede9e3] fill-none" strokeWidth="1" />

              {/* Crosshairs */}
              <line x1="200" y1="10" x2="200" y2="390" className="stroke-[#ede9e3]" strokeWidth="1" />
              <line x1="10" y1="200" x2="390" y2="200" className="stroke-[#ede9e3]" strokeWidth="1" />

              {/* Patient Location (Center, stylized warm tones) */}
              <g id="radar-user-pulse">
                <circle cx="200" cy="200" r="14" className="fill-[#ddbea9] animate-ping opacity-60" />
                <circle cx="200" cy="200" r="8" className="fill-[#6b705c] stroke-white" strokeWidth="2" />
                <text x="212" y="204" className="fill-[#6b705c] text-[10px] font-bold font-sans">YOU (GPS)</text>
              </g>

              {/* Pharmacy Location markers mapped onto visual coordinate plane */}
              {filteredPharmacies.map((p) => {
                const visualX = 200 + (p.lonOffset / 0.016) * 180;
                const visualY = 200 - (p.latOffset / 0.016) * 180;

                const isSelected = p.id === selectedId;

                return (
                  <g
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className="cursor-pointer group"
                    id={`map-node-${p.id}`}
                  >
                    {/* Ring highlight when active */}
                    {isSelected && (
                      <circle cx={visualX} cy={visualY} r="16" className="fill-[#cb997e]/20 animate-pulse" />
                    )}
                    {/* Core pin point */}
                    <circle
                      cx={visualX}
                      cy={visualY}
                      r={isSelected ? "9" : "6"}
                      className={`transition duration-200 ${
                        isSelected
                          ? "fill-[#cb997e] stroke-white"
                          : "fill-[#6b705c]/60 group-hover:fill-[#6b705c] stroke-white"
                      }`}
                      strokeWidth="1.5"
                    />
                    {/* Mini Label */}
                    <text
                      x={visualX + 11}
                      y={visualY + 4}
                      className={`text-[9px] font-bold transition font-sans ${
                        isSelected ? "fill-[#cb997e]" : "fill-[#434343]/80 group-hover:fill-[#434343]"
                      }`}
                    >
                      {p.name.split(" ")[0]} ({p.distance}mi)
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Radar direction guides */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] tracking-widest font-bold text-[#a98467]">NORTH</div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] tracking-widest font-bold text-[#a98467]">SOUTH</div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] tracking-widest font-bold text-[#a98467]">WEST</div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] tracking-widest font-bold text-[#a98467]">EAST</div>
          </div>

          {/* Action and details card for highlighted pharmacy */}
          {selectedPharmacy && (
            <div className="p-5 bg-white border-t border-[#e5e5df]" id="pharmacy-details-footer">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-24 px-2 py-0.5 rounded text-[10px] text-center font-bold uppercase tracking-wider ${
                        selectedPharmacy.openNow ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-[#f8f7f2] text-[#434343] border border-[#e5e5df]"
                      }`}
                    >
                      {selectedPharmacy.openNow ? "Open 24/7" : "Closed Now"}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#434343] text-lg mt-1 font-serif" style={{ fontFamily: "Georgia, serif" }}>{selectedPharmacy.name}</h3>
                  <p className="text-sm text-[#a98467] font-semibold flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    {selectedPharmacy.address}
                  </p>
                </div>

                <div className="flex gap-2 w-full sm:w-auto shrink-0">
                  <a
                    href={`tel:${selectedPharmacy.phone}`}
                    className="flex-1 sm:flex-initial bg-[#f8f7f2] hover:bg-[#ede9e3] text-[#434343] border border-[#e5e5df] font-bold py-2 px-4 rounded-xl text-xs text-center flex items-center justify-center gap-2 transition duration-150"
                  >
                    <Phone className="w-4 h-4" />
                    Call Staff
                  </a>
                  <button
                    onClick={() => {
                      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${selectedPharmacy.latitude},${selectedPharmacy.longitude}`;
                      window.open(mapsUrl, "_blank");
                    }}
                    className="flex-1 sm:flex-initial bg-[#6b705c] hover:bg-[#6b705c]/90 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition duration-150 cursor-pointer shadow-xs"
                  >
                    <Navigation className="w-4 h-4" />
                    Directions Navigation
                  </button>
                </div>
              </div>

              {/* Amenities list */}
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#ede9e3]">
                <span className="text-xs font-bold text-[#6b705c] self-center uppercase pr-2">Services:</span>
                {selectedPharmacy.features.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-[#f8f7f2] text-[#434343] border border-[#e5e5df] px-2.5 py-1 rounded-lg flex items-center gap-1 font-bold"
                  >
                    <Check className="w-3 h-3 text-[#cb997e]" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
