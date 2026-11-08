import React, { useState } from 'react';
import { Dish, EmpanadaPack, SauceItem } from '../types/restaurant';

interface ProductVisualProps {
  item: Dish | EmpanadaPack | SauceItem;
  kind: 'dish' | 'pack' | 'sauce';
  className?: string;
  compact?: boolean;
  onClick?: () => void;
}

interface DishPalette {
  bgOuter: string;
  bgInner: string;
  plateRim: string;
  plateCenter: string;
  fillingBase: string;
  fillingSecondary: string;
  fillingAccent: string;
  fillingHighlight: string;
  sauceColor: string;
  herbColor: string;
  crustTone: string;
  waxColor: string;
  cutawayLabel: string;
  garnishType: 'herbs' | 'truffle' | 'cheese' | 'sweet' | 'spicy' | 'sea';
}

function getDishPalette(dish: Dish): DishPalette {
  const id = dish.id;
  switch (id) {
    case 'emp-1': // Lomo Fino de Res de los Andes
      return {
        bgOuter: '#251a14',
        bgInner: '#473225',
        plateRim: '#e7decb',
        plateCenter: '#f6f1e6',
        fillingBase: '#5c2318',
        fillingSecondary: '#843826',
        fillingAccent: '#d99b52',
        fillingHighlight: '#f3d078',
        sauceColor: '#4d6b3c',
        herbColor: '#5e8c49',
        crustTone: '#FFCD00',
        waxColor: '#7a2020',
        cutawayLabel: 'Lomo Fino de los Andes & Reducción de Chicha',
        garnishType: 'herbs',
      };
    case 'emp-2': // Seco de Chivo Lojano en Naranjilla
      return {
        bgOuter: '#24171a',
        bgInner: '#4a2930',
        plateRim: '#e4d9c8',
        plateCenter: '#f4eee4',
        fillingBase: '#4a1b22',
        fillingSecondary: '#732e39',
        fillingAccent: '#c49a6c',
        fillingHighlight: '#e8d2b5',
        sauceColor: '#d97b29',
        herbColor: '#6d8a4e',
        crustTone: '#d48b35',
        waxColor: '#591926',
        cutawayLabel: 'Seco de Chivo Lojano 10h en Naranjilla & Panela',
        garnishType: 'herbs',
      };
    case 'emp-3': // Pollo de Campo & Choclo Tierno
      return {
        bgOuter: '#211d17',
        bgInner: '#463b2d',
        plateRim: '#eae2d3',
        plateCenter: '#FFFBF0',
        fillingBase: '#c9a675',
        fillingSecondary: '#e5cda4',
        fillingAccent: '#6f8f52',
        fillingHighlight: '#fff7e6',
        sauceColor: '#d97b38',
        herbColor: '#4f7a3e',
        crustTone: '#dfa048',
        waxColor: '#8c6239',
        cutawayLabel: 'Pollo de Campo al Refrito & Choclo de Sangolquí',
        garnishType: 'herbs',
      };
    case 'emp-4': // Camarón Salvaje de Esmeraldas Encocado
      return {
        bgOuter: '#1c2026',
        bgInner: '#363d47',
        plateRim: '#e8dfd1',
        plateCenter: '#f7f3eb',
        fillingBase: '#b8432e',
        fillingSecondary: '#dca386',
        fillingAccent: '#e8b948',
        fillingHighlight: '#fff2d6',
        sauceColor: '#c94a30',
        herbColor: '#558248',
        crustTone: '#d8943c',
        waxColor: '#8c3726',
        cutawayLabel: 'Camarón de Esmeraldas en Coco & Chillangua',
        garnishType: 'sea',
      };
    case 'emp-5': // Hornado Pastuso & Queso de Hoja
      return {
        bgOuter: '#1a1615',
        bgInner: '#382d29',
        plateRim: '#dfd5c3',
        plateCenter: '#f5efe4',
        fillingBase: '#781f29',
        fillingSecondary: '#f3e3c9',
        fillingAccent: '#26211e',
        fillingHighlight: '#fffaf0',
        sauceColor: '#c9522b',
        herbColor: '#7a8f59',
        crustTone: '#cfa04e',
        waxColor: '#261e1b',
        cutawayLabel: 'Hornado Pastuso en Leña & Queso de Hoja Cayambe',
        garnishType: 'cheese',
      };
    case 'emp-6': // Costilla Ahumada en Leña de Guayabo
      return {
        bgOuter: '#261813',
        bgInner: '#4f2f22',
        plateRim: '#e4d8c5',
        plateCenter: '#f5ede0',
        fillingBase: '#692518',
        fillingSecondary: '#9e3e27',
        fillingAccent: '#edd198',
        fillingHighlight: '#fae8c3',
        sauceColor: '#c7522a',
        herbColor: '#668247',
        crustTone: '#c97f2c',
        waxColor: '#6e2817',
        cutawayLabel: 'Costilla en Leña de Guayabo & Maduro en Panela',
        garnishType: 'spicy',
      };
    case 'emp-7': // Carne Colorada al Achiote & Maní Manabita
      return {
        bgOuter: '#291512',
        bgInner: '#59281e',
        plateRim: '#e8dbc8',
        plateCenter: '#FFFBF0',
        fillingBase: '#7a2216',
        fillingSecondary: '#b83c23',
        fillingAccent: '#e87a24',
        fillingHighlight: '#9e4770',
        sauceColor: '#52733b',
        herbColor: '#4c803b',
        crustTone: '#d68831',
        waxColor: '#9e2416',
        cutawayLabel: 'Carne Colorada al Achiote & Maní de Manabí',
        garnishType: 'spicy',
      };
    case 'emp-8': // Sinfonía de Quesos del Ecuador & Panela
      return {
        bgOuter: '#241e16',
        bgInner: '#4c3e2b',
        plateRim: '#ece3d2',
        plateCenter: '#fbf7ef',
        fillingBase: '#edd08a',
        fillingSecondary: '#f7e5b7',
        fillingAccent: '#5e321e',
        fillingHighlight: '#7a8c70',
        sauceColor: '#3d2217',
        herbColor: '#6b8550',
        crustTone: '#e09f43',
        waxColor: '#9e6b24',
        cutawayLabel: 'Queso de Hoja Cayambe, Manaba Chonero & Andino',
        garnishType: 'cheese',
      };
    case 'emp-9': // Hongos Silvestres del Cotopaxi & Miel
      return {
        bgOuter: '#1f1c16',
        bgInner: '#423a2c',
        plateRim: '#e6dcc9',
        plateCenter: '#f7f2e7',
        fillingBase: '#7a5c3e',
        fillingSecondary: '#f5efe2',
        fillingAccent: '#d99830',
        fillingHighlight: '#9c7853',
        sauceColor: '#d99830',
        herbColor: '#5b7a44',
        crustTone: '#d49038',
        waxColor: '#5c462c',
        cutawayLabel: 'Hongos del Cotopaxi, Queso de Hacienda & Miel',
        garnishType: 'truffle',
      };
    case 'emp-10': // Choclo Tierno del Valle & Quesillo
      return {
        bgOuter: '#172119',
        bgInner: '#2e4532',
        plateRim: '#e3e6dc',
        plateCenter: '#f4f6f0',
        fillingBase: '#2d5934',
        fillingSecondary: '#477a4e',
        fillingAccent: '#f5f0e1',
        fillingHighlight: '#dfc18b',
        sauceColor: '#c94a30',
        herbColor: '#3b6e42',
        crustTone: '#dba048',
        waxColor: '#2d5934',
        cutawayLabel: 'Choclo Tierno de Los Chillos & Quesillo Fresco',
        garnishType: 'cheese',
      };
    case 'emp-11': // Ganache Cacao Arriba Nacional 75% & Maduro
      return {
        bgOuter: '#1c1311',
        bgInner: '#3b241e',
        plateRim: '#e6dad0',
        plateCenter: '#f7f0ea',
        fillingBase: '#291510',
        fillingSecondary: '#4a261c',
        fillingAccent: '#edd082',
        fillingHighlight: '#c9934b',
        sauceColor: '#361b14',
        herbColor: '#FFCD00',
        crustTone: '#c78336',
        waxColor: '#3b1c14',
        cutawayLabel: 'Ganache Cacao Arriba 75%, Maduro & Macadamia',
        garnishType: 'sweet',
      };
    case 'emp-12': // Dulce de Higos Quiteños & Queso Tierno
      return {
        bgOuter: '#261911',
        bgInner: '#523420',
        plateRim: '#ebdfd1',
        plateCenter: '#fbf5ed',
        fillingBase: '#8c4a1d',
        fillingSecondary: '#b8682c',
        fillingAccent: '#f2dec2',
        fillingHighlight: '#ffffff',
        sauceColor: '#9e5422',
        herbColor: '#e6c387',
        crustTone: '#dba14b',
        waxColor: '#8c4a1d',
        cutawayLabel: 'Dulce de Higos Quiteños en Paila & Queso Tierno',
        garnishType: 'sweet',
      };
    default:
      return {
        bgOuter: '#241b15',
        bgInner: '#473427',
        plateRim: '#e6dccb',
        plateCenter: '#FFFBF0',
        fillingBase: '#6e2c1e',
        fillingSecondary: '#9c4530',
        fillingAccent: '#e0a958',
        fillingHighlight: '#FFF4D1',
        sauceColor: '#52733b',
        herbColor: '#5b8244',
        crustTone: '#FFCD00',
        waxColor: '#7a2420',
        cutawayLabel: dish.sealStamp || 'Receta de Autor SATUCO',
        garnishType: 'herbs',
      };
  }
}

export default function ProductVisual({
  item,
  kind,
  className = 'w-full aspect-[4/3] rounded-2xl',
  compact = false,
  onClick,
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  // If custom external/data image is provided and valid, render it with fallback
  if (item.image && !imgError) {
    return (
      <div
        onClick={onClick}
        className={`relative overflow-hidden bg-[#FFF4D1] select-none group/visual ${className}`}
      >
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover/visual:scale-105 transition-transform duration-500"
        />
      </div>
    );
  }

  if (kind === 'dish') {
    const dish = item as Dish;
    const p = getDishPalette(dish);
    const uid = `dish-${dish.id}`;

    return (
      <div
        onClick={onClick}
        className={`relative overflow-hidden select-none group/visual bg-[#241b15] ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full object-cover group-hover/visual:scale-105 transition-transform duration-700 ease-out"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={dish.name}
        >
          <defs>
            <radialGradient id={`${uid}-bg`} cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor={p.bgInner} />
              <stop offset="100%" stopColor={p.bgOuter} />
            </radialGradient>
            <radialGradient id={`${uid}-plate`} cx="48%" cy="46%" r="50%">
              <stop offset="0%" stopColor={p.plateCenter} />
              <stop offset="78%" stopColor={p.plateRim} />
              <stop offset="100%" stopColor="#cbbba2" />
            </radialGradient>
            <linearGradient id={`${uid}-pastry`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f6cb79" />
              <stop offset="45%" stopColor={p.crustTone} />
              <stop offset="85%" stopColor="#9c5a1a" />
              <stop offset="100%" stopColor="#69380c" />
            </linearGradient>
            <radialGradient id={`${uid}-filling`} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={p.fillingSecondary} />
              <stop offset="70%" stopColor={p.fillingBase} />
              <stop offset="100%" stopColor="#210e09" />
            </radialGradient>
            <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#0d0805" floodOpacity="0.48" />
            </filter>
            <filter id={`${uid}-soft`} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1a1008" floodOpacity="0.32" />
            </filter>
          </defs>

          {/* Warm Dark Wood / Slate Studio Table Backdrop */}
          <rect width="400" height="300" fill={`url(#${uid}-bg)`} />

          {/* Subtle Studio Warm Spotlight & Wood Grain Lines */}
          <ellipse cx="200" cy="145" rx="185" ry="125" fill="#ffffff" fillOpacity="0.03" />
          <path d="M0 45 Q200 55 400 40" stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1.5" fill="none" />
          <path d="M0 255 Q200 245 400 260" stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1.5" fill="none" />

          {/* Handcrafted Travertine Ceramic Plate */}
          <g filter={`url(#${uid}-shadow)`}>
            <ellipse cx="195" cy="158" rx="154" ry="112" fill={`url(#${uid}-plate)`} />
            <ellipse
              cx="195"
              cy="158"
              rx="145"
              ry="104"
              fill="none"
              stroke="#d5c6ae"
              strokeWidth="1.2"
              strokeDasharray="6 3"
            />
            <ellipse
              cx="195"
              cy="158"
              rx="118"
              ry="82"
              fill="none"
              stroke="#cbbba0"
              strokeWidth="0.9"
            />
          </g>

          {/* Porcelain Dipping Sauce Ramekin (Top Right of Plate) */}
          <g filter={`url(#${uid}-soft)`} transform="translate(292, 86)">
            <circle cx="0" cy="0" r="28" fill="#fcf9f2" stroke="#EADFC2" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="22" fill={p.sauceColor} />
            {/* Glossy reflection on sauce */}
            <path
              d="M -11 -8 Q 0 -15 11 -6"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.45"
            />
            <circle cx="5" cy="4" r="2" fill={p.fillingHighlight} opacity="0.8" />
            <circle cx="-6" cy="5" r="1.5" fill={p.herbColor} opacity="0.9" />
          </g>

          {/* Chef Sauce Brush Swooshes & Herb Drops on Plate */}
          <path
            d="M 75 202 Q 130 232 215 224"
            stroke={p.sauceColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />
          <circle cx="72" cy="196" r="3.5" fill={p.sauceColor} opacity="0.75" />
          <circle cx="235" cy="225" r="2.5" fill={p.sauceColor} opacity="0.6" />

          {/* BACK EMPANADA: Whole Golden 72-Layer Puff Pastry with Braided Repulgue & Wax Stamp */}
          <g filter={`url(#${uid}-shadow)`} transform="translate(172, 130) rotate(-11)">
            {/* Main Crescent Body */}
            <path
              d="M -92 22 C -94 -48, -35 -74, 2 -74 C 42 -74, 94 -46, 92 22 C 90 42, 48 48, 0 48 C -48 48, -90 42, -92 22 Z"
              fill={`url(#${uid}-pastry)`}
              stroke="#784212"
              strokeWidth="1.5"
            />

            {/* 72-Layer Flaky Puff Pastry Lamination Striations */}
            <path
              d="M -72 6 C -52 -42, 52 -42, 72 6"
              stroke="#fbe09c"
              strokeWidth="1.4"
              strokeDasharray="10 4"
              fill="none"
              opacity="0.65"
            />
            <path
              d="M -60 16 C -38 -25, 38 -25, 60 16"
              stroke="#7d4310"
              strokeWidth="1.2"
              strokeDasharray="14 6"
              fill="none"
              opacity="0.45"
            />
            <path
              d="M -48 -14 C -20 -44, 20 -44, 48 -14"
              stroke="#fff0c4"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.55"
            />

            {/* Hand-Pleated Repulgue Rope Edge Along Arch */}
            {[
              [-88, 12],
              [-82, -10],
              [-70, -30],
              [-53, -47],
              [-32, -60],
              [-10, -67],
              [14, -67],
              [36, -60],
              [56, -47],
              [72, -30],
              [84, -10],
              [88, 12],
            ].map(([rx, ry], idx) => (
              <ellipse
                key={idx}
                cx={rx}
                cy={ry}
                rx="11"
                ry="6.5"
                transform={`rotate(${idx * 14 - 75} ${rx} ${ry})`}
                fill="#FFCD00"
                stroke="#7a4311"
                strokeWidth="1.3"
              />
            ))}

            {/* Artisanal Wax/Fire Brand Seal Stamp in Center of Pastry */}
            <g transform="translate(0, -10)">
              <circle cx="0" cy="0" r="20" fill={p.waxColor} opacity="0.9" stroke="#f6cb79" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="16" fill="none" stroke="#FFF4D1" strokeWidth="0.7" strokeDasharray="3 2" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#fff6e0"
                fontSize="6.5"
                fontFamily="monospace"
                fontWeight="bold"
                letterSpacing="0.5"
              >
                {(dish.sealStamp || 'SATUCO').slice(0, 8)}
              </text>
            </g>

            {/* Powdered Sugar & Almond Flakes if Sweet Category */}
            {dish.category === 'dulces' && (
              <g opacity="0.85">
                <circle cx="-35" cy="-18" r="1.8" fill="#ffffff" />
                <circle cx="28" cy="-22" r="1.5" fill="#ffffff" />
                <circle cx="-18" cy="18" r="1.5" fill="#ffffff" />
                <ellipse cx="32" cy="8" rx="6" ry="3" transform="rotate(20 32 8)" fill="#f5deb3" stroke="#B98200" strokeWidth="0.6" />
                <ellipse cx="-38" cy="6" rx="5.5" ry="2.8" transform="rotate(-15 -38 6)" fill="#f5deb3" stroke="#B98200" strokeWidth="0.6" />
              </g>
            )}
          </g>

          {/* FOREGROUND EMPANADA HALF: Cut Open Cross-Section Revealing Gourmet Filling */}
          <g filter={`url(#${uid}-shadow)`} transform="translate(222, 182) rotate(6)">
            {/* Outer Golden Baked Shell of Cut Half */}
            <path
              d="M -78 14 C -76 -42, -25 -58, 15 -54 C 55 -50, 82 -20, 78 18 C 74 34, -74 34, -78 14 Z"
              fill={`url(#${uid}-pastry)`}
              stroke="#6e3b0e"
              strokeWidth="1.5"
            />

            {/* Flaky 72-Layer Cross-Section Rim */}
            <path
              d="M -68 12 C -65 -30, -18 -43, 15 -40 C 48 -37, 68 -12, 66 15 C 62 27, -64 27, -68 12 Z"
              fill="#FFF4D1"
              stroke="#b87628"
              strokeWidth="1.5"
            />

            {/* Rich Juicy Gourmet Filling Interior */}
            <path
              d="M -61 11 C -58 -24, -15 -35, 14 -32 C 42 -29, 60 -8, 58 14 C 54 23, -57 23, -61 11 Z"
              fill={`url(#${uid}-filling)`}
            />

            {/* Detailed Ingredient Chunks Inside the Cutaway Filling */}
            <g>
              {/* Primary Meat / Cheese / Ganache Chunks */}
              <rect x="-42" y="-12" width="18" height="12" rx="5" fill={p.fillingSecondary} stroke={p.fillingBase} strokeWidth="0.8" />
              <rect x="-16" y="-18" width="22" height="14" rx="6" fill={p.fillingAccent} opacity="0.92" />
              <rect x="12" y="-14" width="19" height="13" rx="5" fill={p.fillingSecondary} />
              <rect x="-28" y="2" width="24" height="12" rx="5" fill={p.fillingAccent} opacity="0.85" />
              <rect x="4" y="1" width="22" height="12" rx="5" fill={p.fillingHighlight} opacity="0.85" />
              <circle cx="35" cy="4" r="8" fill={p.fillingAccent} opacity="0.9" />

              {/* Specific Garnish Details inside Filling */}
              {p.garnishType === 'truffle' && (
                <>
                  {/* Black Truffle Melanosporum Slices with White Veining */}
                  <circle cx="-8" cy="-4" r="9" fill="#1c1613" stroke="#5c4938" strokeWidth="1" />
                  <path d="M -12 -5 L -4 -3 M -8 -9 L -7 1" stroke="#d6c5b3" strokeWidth="0.7" opacity="0.7" />
                  <circle cx="22" cy="-2" r="7.5" fill="#1c1613" stroke="#5c4938" strokeWidth="1" />
                  <path d="M 18 -3 L 25 -1" stroke="#d6c5b3" strokeWidth="0.7" opacity="0.7" />
                </>
              )}

              {p.garnishType === 'cheese' && (
                <>
                  {/* Molten Stretching Cheese Pulls */}
                  <path
                    d="M -35 -6 Q -5 10 30 -4"
                    stroke="#fff8dc"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.9"
                  />
                  <path
                    d="M -22 8 Q 10 18 40 6"
                    stroke="#fae39c"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </>
              )}

              {p.garnishType === 'spicy' && (
                <>
                  {/* Roasted Red Chili Rings */}
                  <circle cx="-10" cy="-3" r="6" fill="none" stroke="#ff3b1f" strokeWidth="2.2" />
                  <circle cx="20" cy="4" r="5" fill="none" stroke="#ff5722" strokeWidth="2" />
                </>
              )}

              {p.garnishType === 'sweet' && (
                <>
                  {/* Glossy Ganache / Dulce de Leche Swirl & Nuts */}
                  <path
                    d="M -38 0 Q 0 -18 38 2"
                    stroke={p.fillingHighlight}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.85"
                  />
                  <circle cx="-15" cy="-4" r="4" fill="#f5deb3" />
                  <circle cx="16" cy="-6" r="4.5" fill="#f5deb3" />
                  <circle cx="2" cy="6" r="3.5" fill="#f5deb3" />
                </>
              )}

              {/* Glossy Slow-Cooked Jus Highlights */}
              <path
                d="M -34 -16 Q -10 -24 18 -17"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity="0.45"
              />
              {/* Fresh Micro-Herb Leaves */}
              <ellipse cx="-4" cy="4" rx="5" ry="2.5" transform="rotate(-25 -4 4)" fill={p.herbColor} />
              <ellipse cx="18" cy="-8" rx="4.5" ry="2.2" transform="rotate(18 18 -8)" fill={p.herbColor} />
            </g>
          </g>

          {/* Fresh Herb Sprigs on Plate */}
          <g transform="translate(95, 198) rotate(-20)">
            <ellipse cx="0" cy="0" rx="8" ry="3.8" fill={p.herbColor} />
            <ellipse cx="9" cy="-4" rx="7" ry="3.2" transform="rotate(25 9 -4)" fill={p.herbColor} />
            <ellipse cx="6" cy="5" rx="6.5" ry="3" transform="rotate(-20 6 5)" fill={p.herbColor} />
          </g>

          {/* Subtle Warm Steam Wisps Rising */}
          <path
            d="M 155 62 Q 148 44 158 28"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.22"
          />
          <path
            d="M 218 82 Q 226 62 216 44"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.25"
          />

          {/* Bottom Vignette for Legibility */}
          <rect x="0" y="220" width="400" height="80" fill="url(#dish-bottom-grad)" opacity="0.55" />
          <defs>
            <linearGradient id="dish-bottom-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#0f0a06" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Studio Cutaway Caption Strip Inside Image */}
          {!compact && (
            <g transform="translate(14, 276)">
              <rect x="0" y="-17" width="372" height="22" rx="6" fill="#17100b" fillOpacity="0.72" />
              <circle cx="11" cy="-6" r="3.5" fill={p.fillingAccent} />
              <text
                x="21"
                y="-2.5"
                fill="#FFFBF0"
                fontSize="9.5"
                fontFamily="serif"
                letterSpacing="0.4"
              >
                {p.cutawayLabel}
              </text>
              <text
                x="362"
                y="-2.5"
                textAnchor="end"
                fill="#FFCD00"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
              >
                ${dish.price.toFixed(2)} USD
              </text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (kind === 'pack') {
    const pack = item as EmpanadaPack;
    const count = pack.empanadasCount || 6;
    const uid = `pack-${pack.id}`;

    return (
      <div
        onClick={onClick}
        className={`relative overflow-hidden select-none group/visual bg-[#1e1611] ${className}`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full object-cover group-hover/visual:scale-105 transition-transform duration-700 ease-out"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={pack.name}
        >
          <defs>
            <radialGradient id={`${uid}-bg`} cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#4a3525" />
              <stop offset="100%" stopColor="#1b130d" />
            </radialGradient>
            <linearGradient id={`${uid}-box`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b291d" />
              <stop offset="100%" stopColor="#21160f" />
            </linearGradient>
            <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF4D1" />
              <stop offset="50%" stopColor="#FFCD00" />
              <stop offset="100%" stopColor="#9a7420" />
            </linearGradient>
          </defs>

          <rect width="400" height="300" fill={`url(#${uid}-bg)`} />

          {/* Open Satin Luxury Coffret Lid (Back) */}
          <rect
            x="58"
            y="24"
            width="284"
            height="74"
            rx="12"
            fill="#2b1d14"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="1.5"
          />
          <text
            x="200"
            y="55"
            textAnchor="middle"
            fill="#FFF4D1"
            fontSize="13"
            fontFamily="serif"
            letterSpacing="3"
          >
            SATUCO · QUITO ECUADOR
          </text>
          <text
            x="200"
            y="73"
            textAnchor="middle"
            fill="#FFCD00"
            fontSize="8.5"
            fontFamily="monospace"
            letterSpacing="1.5"
          >
            COFRE DEGUSTACIÓN · {count} PIEZAS DE AUTOR
          </text>

          {/* Main Satin Box Base */}
          <rect
            x="46"
            y="88"
            width="308"
            height="174"
            rx="16"
            fill={`url(#${uid}-box)`}
            stroke={`url(#${uid}-gold)`}
            strokeWidth="2"
          />
          {/* Inner Parchment Liner */}
          <rect
            x="58"
            y="98"
            width="284"
            height="154"
            rx="10"
            fill="#f4ead8"
            stroke="#d6c5ab"
            strokeWidth="1"
          />

          {/* Golden Baked Empanadas Arranged in Compartments + Sauce Jars */}
          <g transform="translate(68, 108)">
            {Array.from({ length: Math.min(count, 6) }).map((_, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const cx = col * 72 + 38;
              const cy = row * 66 + 34;
              return (
                <g key={i} transform={`translate(${cx}, ${cy})`}>
                  <rect
                    x="-31"
                    y="-26"
                    width="62"
                    height="52"
                    rx="8"
                    fill="#ebe0cc"
                    stroke="#d5c4a8"
                    strokeWidth="0.8"
                  />
                  {/* Golden Empanada */}
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="25"
                    ry="15"
                    transform="rotate(-12)"
                    fill="#d9923b"
                    stroke="#7a4311"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M -16 -3 Q 0 -10 16 -2"
                    stroke="#fbe3a4"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <circle cx="0" cy="0" r="5.5" fill="#6e2219" />
                </g>
              );
            })}

            {/* Artisanal Glass Sauce Jars Column on the Right */}
            <g transform="translate(238, 34)">
              <rect x="-18" y="-26" width="36" height="118" rx="8" fill="#e6d8c0" stroke="#cbb898" strokeWidth="1" />
              <circle cx="0" cy="2" r="13" fill="#4d6b3c" stroke="#ffffff" strokeWidth="2" />
              <circle cx="0" cy="36" r="13" fill="#362c25" stroke="#ffffff" strokeWidth="2" />
              <circle cx="0" cy="70" r="13" fill="#c94a30" stroke="#ffffff" strokeWidth="2" />
            </g>
          </g>

          {/* Red Wax Seal Ribbon Badge */}
          <g transform="translate(332, 86)">
            <circle cx="0" cy="0" r="22" fill="#7a1c1c" stroke="#f5d78e" strokeWidth="1.5" />
            <text
              x="0"
              y="-2"
              textAnchor="middle"
              fill="#fff7e0"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
            >
              -{pack.discountPercent || 16}%
            </text>
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#f5d78e"
              fontSize="6.5"
              fontFamily="serif"
            >
              PACK
            </text>
          </g>

          {/* Bottom Price & Contents Strip */}
          <g transform="translate(14, 276)">
            <rect x="0" y="-17" width="372" height="22" rx="6" fill="#17100b" fillOpacity="0.8" />
            <text x="12" y="-2.5" fill="#FFFBF0" fontSize="9.5" fontFamily="serif">
              {pack.empanadasCount} Empanadas + {pack.saucesCount} Emulsiones en Estuche Térmico
            </text>
            <text
              x="362"
              y="-2.5"
              textAnchor="middle"
              fill="#FFCD00"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="bold"
              dx="-25"
            >
              ${pack.price.toFixed(2)} USD
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // kind === 'sauce'
  const sauce = item as SauceItem;
  const uid = `sauce-${sauce.id}`;
  const isChimi = sauce.id.includes('chimi');
  const isTruffle = sauce.id.includes('truffle');
  const isCriolla = sauce.id.includes('criolla');

  const jarColor = isChimi
    ? '#4a6e35'
    : isTruffle
    ? '#3b3028'
    : isCriolla
    ? '#c4452b'
    : '#d97828';
  const jarHighlight = isChimi
    ? '#8ab868'
    : isTruffle
    ? '#8c7662'
    : isCriolla
    ? '#f08365'
    : '#f7b565';

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden select-none group/visual bg-[#221a14] ${className}`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full object-cover group-hover/visual:scale-105 transition-transform duration-700 ease-out"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={sauce.name}
      >
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#453325" />
            <stop offset="100%" stopColor="#1b130e" />
          </radialGradient>
          <linearGradient id={`${uid}-emulsion`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={jarHighlight} />
            <stop offset="55%" stopColor={jarColor} />
            <stop offset="100%" stopColor="#1c120c" />
          </linearGradient>
        </defs>

        <rect width="400" height="300" fill={`url(#${uid}-bg)`} />

        {/* Stone Tasting Coaster */}
        <ellipse cx="200" cy="215" rx="135" ry="42" fill="#dfd3be" stroke="#bfa98a" strokeWidth="2" />

        {/* Glass Apothecary Jar */}
        <g transform="translate(200, 142)">
          {/* Brass / Gold Lid */}
          <rect x="-44" y="-76" width="88" height="18" rx="5" fill="#FFCD00" stroke="#B98200" strokeWidth="1.5" />
          <rect x="-38" y="-58" width="76" height="8" fill="#e6dccb" />

          {/* Glass Jar Body */}
          <rect
            x="-58"
            y="-50"
            width="116"
            height="122"
            rx="22"
            fill="rgba(255,255,255,0.18)"
            stroke="#f5efe4"
            strokeWidth="2.5"
          />

          {/* Artisanal Sauce Emulsion Inside */}
          <rect
            x="-52"
            y="-28"
            width="104"
            height="94"
            rx="18"
            fill={`url(#${uid}-emulsion)`}
          />

          {/* Herb / Truffle Specks Floating in Emulsion */}
          <circle cx="-26" cy="-6" r="3" fill="#ffffff" opacity="0.55" />
          <circle cx="24" cy="18" r="2.5" fill="#ffffff" opacity="0.4" />
          <circle cx="-14" cy="34" r="3.5" fill="#1a110b" opacity="0.5" />
          <circle cx="18" cy="-12" r="3" fill="#1a110b" opacity="0.5" />

          {/* Parchment Maison Label on Jar */}
          <rect
            x="-42"
            y="-12"
            width="84"
            height="46"
            rx="6"
            fill="#FFFBF0"
            stroke="#FFCD00"
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fill="#2A2118"
            fontSize="8.5"
            fontFamily="serif"
            fontWeight="bold"
            letterSpacing="1.2"
          >
            SATUCO MAISON
          </text>
          <text
            x="0"
            y="18"
            textAnchor="middle"
            fill="#7A6A55"
            fontSize="7"
            fontFamily="monospace"
          >
            EMULSIÓN ARTESANA
          </text>
          <text
            x="0"
            y="28"
            textAnchor="middle"
            fill="#2A2118"
            fontSize="7.5"
            fontFamily="monospace"
            fontWeight="bold"
          >
            ${sauce.price.toFixed(2)} USD
          </text>
        </g>
      </svg>
    </div>
  );
}
