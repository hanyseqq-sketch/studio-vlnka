import { useMemo, useState } from "react";
import { ArrowUpRight, Footprints, TrainFront } from "lucide-react";
import { useI18n } from "../lib/i18n";

interface Landmark {
  id: string;
  cs: string;
  en: string;
  csNote: string;
  enNote: string;
  distance: string;
  walk: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  color: string;
  primary?: boolean;
}

const LANDMARKS: Landmark[] = [
  {
    id: "casa",
    cs: "Primavera Hostel",
    en: "Primavera Hostel",
    csNote: "Váš dům v tiché ulici Eixample.",
    enNote: "Your house on a quiet Eixample street.",
    distance: "0 m",
    walk: "—",
    x: 392,
    y: 268,
    lat: 41.3985,
    lng: 2.174,
    color: "#3e4b36",
    primary: true,
  },
  {
    id: "sagrada",
    cs: "Sagrada Familia",
    en: "Sagrada Familia",
    csNote: "Gaudího bazilika pár ulic od domu.",
    enNote: "Gaudí's basilica a few streets away.",
    distance: "650 m",
    walk: "8 min",
    x: 512,
    y: 158,
    lat: 41.4036,
    lng: 2.1744,
    color: "#b4613f",
  },
  {
    id: "metro",
    cs: "Metro Sagrada Familia",
    en: "Sagrada Familia metro",
    csNote: "Linky L2 a L5, nástup za rohem.",
    enNote: "Lines L2 and L5, around the corner.",
    distance: "300 m",
    walk: "4 min",
    x: 330,
    y: 330,
    lat: 41.3989,
    lng: 2.172,
    color: "#55654a",
  },
  {
    id: "market",
    cs: "Mercat de la Sagrada",
    en: "Mercat de la Sagrada",
    csNote: "Malý trh s ovocem, rybami a kávou.",
    enNote: "A small market for fruit, fish and coffee.",
    distance: "700 m",
    walk: "9 min",
    x: 236,
    y: 214,
    lat: 41.4005,
    lng: 2.168,
    color: "#b08d4f",
  },
  {
    id: "park",
    cs: "Parc de la Sagrada Familia",
    en: "Parc de la Sagrada Familia",
    csNote: "Travnatý park na ranní kávu.",
    enNote: "A grassy park for morning coffee.",
    distance: "800 m",
    walk: "10 min",
    x: 608,
    y: 344,
    lat: 41.402,
    lng: 2.182,
    color: "#7d8a5f",
  },
];

export default function LocationMap() {
  const { lang, pick } = useI18n();
  const [activeId, setActiveId] = useState("casa");
  const active = useMemo(
    () => LANDMARKS.find((item) => item.id === activeId) ?? LANDMARKS[0],
    [activeId]
  );

  const routeHref = `https://www.google.com/maps/dir/?api=1&origin=41.3985,2.1740&destination=${active.lat},${active.lng}&travelmode=walking`;

  return (
    <div className="map-wrap">
      <svg
        className="map-svg"
        viewBox="0 0 800 520"
        role="img"
        aria-label={
          lang === "cs"
            ? "Ilustrační mapa okolí: Primavera Hostel, Sagrada Familia, metro, trh a park"
            : "Illustrative map of the area: Primavera Hostel, Sagrada Familia, metro, market and park"
        }
      >
        <defs>
          <pattern
            id="city-blocks"
            width="128"
            height="96"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-16)"
          >
            <rect width="128" height="96" fill="#e8e3d4" />
            <rect x="7" y="7" width="100" height="70" rx="3" fill="#ddd6c2" />
            <rect x="11" y="11" width="92" height="62" rx="2" fill="#e6dfcc" />
          </pattern>
          <pattern id="city-blocks-2" width="128" height="96" patternUnits="userSpaceOnUse">
            <rect width="128" height="96" fill="none" />
            <rect x="4" y="4" width="104" height="76" rx="3" fill="rgba(35,38,31,.055)" />
          </pattern>
        </defs>

        <rect width="800" height="520" fill="url(#city-blocks)" />

        {/* Avinguda Diagonal */}
        <path d="M-20 120 L820 440" stroke="#f3eee0" strokeWidth="26" />
        <path d="M-20 120 L820 440" stroke="#d9cfb7" strokeWidth="1.5" strokeDasharray="8 8" />

        {/* Carrer de la Indústria */}
        <path d="M280 -20 L470 540" stroke="#f7f2e6" strokeWidth="16" />
        <path d="M580 -20 L740 540" stroke="#f7f2e6" strokeWidth="11" />
        <path d="M-20 360 L820 200" stroke="#f7f2e6" strokeWidth="12" />

        {/* Park */}
        <g>
          <ellipse cx="650" cy="400" rx="88" ry="54" fill="#cdd4b8" />
          <ellipse cx="650" cy="400" rx="70" ry="40" fill="#bfc9a6" />
          {[
            [618, 392],
            [640, 408],
            [668, 388],
            [686, 410],
            [628, 414],
            [660, 400],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#8d9a6d" />
          ))}
        </g>

        {/* Sagrada block hint */}
        <g opacity="0.75">
          <rect x="484" y="130" width="60" height="60" rx="4" fill="#d6cbb4" />
          <path d="M494 178 L514 142 L534 178 Z" fill="#c3b597" />
        </g>

        {/* Metro line */}
        <path
          d="M40 340 C 170 300, 250 340, 330 330 S 470 300, 560 260"
          fill="none"
          stroke="#8a9478"
          strokeWidth="3"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        <text x="52" y="364" fontSize="10" fill="#7d846c" fontFamily="Inter, sans-serif" letterSpacing="2">
          L2 · L5
        </text>

        {LANDMARKS.map((landmark) => {
          const isActive = landmark.id === activeId;
          return (
            <g
              key={landmark.id}
              className={`map-marker${isActive ? " is-active" : ""}`}
              onClick={() => setActiveId(landmark.id)}
              role="button"
              tabIndex={0}
              aria-label={pick(landmark.cs, landmark.en)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActiveId(landmark.id);
                }
              }}
            >
              <circle cx={landmark.x} cy={landmark.y} r="22" fill={landmark.color} opacity="0.12" className="halo" />
              {landmark.primary ? (
                <g>
                  <circle cx={landmark.x} cy={landmark.y} r="13" fill={landmark.color} />
                  <path
                    d={`M${landmark.x} ${landmark.y - 6} l5 9 h-10 Z`}
                    fill="#f8f3e9"
                  />
                  <circle cx={landmark.x} cy={landmark.y + 5} r="2.2" fill="#f8f3e9" />
                </g>
              ) : (
                <circle cx={landmark.x} cy={landmark.y} r="9" fill={landmark.color} stroke="#f8f3e9" strokeWidth="2.5" />
              )}
              <text
                x={landmark.x}
                y={landmark.y + (landmark.primary ? 34 : 24)}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#3a3d33"
                fontFamily="Inter, sans-serif"
              >
                {pick(landmark.cs, landmark.en)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="map-panel">
        <h4>
          {pick(active.cs, active.en)}
          {active.primary ? " · " + (lang === "cs" ? "tady jste" : "you are here") : ""}
        </h4>
        <p>{pick(active.csNote, active.enNote)}</p>
        <div className="flex gap-2 text-small" style={{ alignItems: "center", marginBottom: 10 }}>
          <span className="flex items-center gap-1">
            <Footprints size={14} /> {active.distance}
          </span>
          {active.walk !== "—" ? (
            <span className="flex items-center gap-1">
              <TrainFront size={14} /> {active.walk}
            </span>
          ) : null}
        </div>
        <a
          className="text-link"
          href={routeHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: ".72rem" }}
        >
          {lang === "cs" ? "Naplánovat trasu" : "Plan a route"} <ArrowUpRight size={13} />
        </a>
      </div>
    </div>
  );
}
