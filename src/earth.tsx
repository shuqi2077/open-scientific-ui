import {z} from 'zod/v4';
import {blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet} from './parts.js';

const EarthLayer = defineFigurePart(
  'EarthLayer',
  'Earth/atmosphere/ocean/soil cross-section.',
  z.object({label, kind: z.enum(['interior', 'atmosphere', 'ocean', 'soil']).optional()}),
  ({kind = 'interior'}) => {
    switch (kind) {
      case 'atmosphere':
        return glyph(132, 100, <g>
          <rect x={10} y={8} width={112} height={18} rx={4} fill="#e8e2f8" stroke={violet} strokeWidth={1.2}/>
          <rect x={10} y={26} width={112} height={18} fill="#dbe8fd" stroke={blue} strokeWidth={1.2}/>
          <rect x={10} y={44} width={112} height={18} fill="#d9f0ee" stroke={teal} strokeWidth={1.2}/>
          <rect x={10} y={62} width={112} height={18} fill="#eef7ff" stroke={blue} strokeWidth={1.2}/>
          <path d="M10 86Q66 76 122 86V94H10Z" fill="#5ca878" stroke="#2f7d57" strokeWidth={1.5}/>
          <g fontSize={9.5} fontWeight={600} fill={ink} textAnchor="middle">
            <text x={66} y={20}>Thermosphere</text>
            <text x={66} y={38}>Mesosphere</text>
            <text x={66} y={56}>Stratosphere</text>
            <text x={66} y={74}>Troposphere</text>
          </g>
        </g>);
      case 'ocean':
        return glyph(132, 98, <g>
          <path d="M10 14q10-5 20 0t20 0t20 0t20 0t22 0v18H10Z" fill="#a8dff0"/>
          <rect x={10} y={32} width={112} height={20} fill="#6cb4dc"/>
          <rect x={10} y={52} width={112} height={20} fill="#3d7bb3"/>
          <rect x={10} y={72} width={112} height={18} rx={2} fill="#24476e"/>
          <rect x={10} y={14} width={112} height={76} rx={3} fill="none" stroke={ink} strokeWidth={1.5}/>
          <g fontSize={9.5} fontWeight={600} textAnchor="middle">
            <text x={66} y={27} fill={ink}>Sunlit</text>
            <text x={66} y={45} fill="white">Twilight</text>
            <text x={66} y={65} fill="white">Midnight</text>
            <text x={66} y={84} fill="#dbe8fd">Abyssal</text>
          </g>
        </g>);
      case 'soil':
        return glyph(124, 96, <g>
          <path d="M16 18q16-6 32 0t32 0t28 0" fill="none" stroke="#2f7d57" strokeWidth={3} strokeLinecap="round"/>
          <rect x={16} y={18} width={92} height={14} fill="#6f533b"/>
          <rect x={16} y={32} width={92} height={18} fill="#9c7552"/>
          <rect x={16} y={50} width={92} height={18} fill="#c9a57c"/>
          <rect x={16} y={68} width={92} height={18} fill="#9aa8b8"/>
          <rect x={16} y={18} width={92} height={68} rx={3} fill="none" stroke={ink} strokeWidth={1.6}/>
          <g fontSize={9.5} fontWeight={700} textAnchor="middle">
            <text x={62} y={29} fill="white">O / A</text>
            <text x={62} y={44} fill="white">B</text>
            <text x={62} y={62} fill={ink}>C</text>
            <text x={62} y={80} fill="white">Bedrock</text>
          </g>
        </g>);
      default:
        // Earth interior cutaway
        return glyph(104, 98, <g transform="translate(52 49)">
          <circle r={42} fill="#7ec4eb" stroke={blue} strokeWidth={2}/>
          <path d="M-32 -12C-22 -24 -4 -22 2 -12C-4 -2 -18 2 -28 -2Z" fill="#5ca878"/>
          <path d="M-26 14C-16 10 -6 18 -10 28C-20 30 -30 24 -26 14Z" fill="#5ca878"/>
          {/* Cutaway wedge showing crust, mantle, outer core, inner core */}
          <path d="M0 0L0 -42A42 42 0 0 1 42 0Z" fill="#b3750e" stroke={ink} strokeWidth={1.4}/>
          <path d="M0 0L0 -37A37 37 0 0 1 37 0Z" fill="#e27a52" stroke={coral} strokeWidth={1.2}/>
          <path d="M0 0L0 -22A22 22 0 0 1 22 0Z" fill="#f3b448" stroke={gold} strokeWidth={1.2}/>
          <path d="M0 0L0 -11A11 11 0 0 1 11 0Z" fill="#fff3aa" stroke={gold} strokeWidth={1.2}/>
        </g>);
    }
  },
);

const Tectonics = defineFigurePart(
  'Tectonics',
  'Plate tectonics or geological feature.',
  z.object({label, kind: z.enum(['convergent', 'divergent', 'transform', 'volcano', 'fault']).optional()}),
  ({kind = 'convergent'}) => {
    switch (kind) {
      case 'divergent':
        return glyph(144, 86, <g>
          <rect x={8} y={50} width={128} height={28} rx={3} fill="#fceae5"/>
          <path d="M8 32H62L72 44L82 32H136V52H8V32Z" fill="#c9a57c" stroke={ink} strokeWidth={1.8}/>
          {/* Rising magma plume */}
          <path d="M62 78L68 38L72 30L76 38L82 78Z" fill={coral} opacity={0.85}/>
          <path d="M52 22H26m6-4-6 4 6 4M92 22H118m-6-4 6 4-6 4" fill="none" stroke={blue} strokeWidth={2.2} strokeLinecap="round"/>
        </g>);
      case 'transform':
        return glyph(136, 86, <g>
          <polygon points="14,22 68,14 68,72 14,64" fill="#dbe8fd" stroke={blue} strokeWidth={2}/>
          <polygon points="68,14 122,22 122,64 68,72" fill="#dff3f2" stroke={teal} strokeWidth={2}/>
          <line x1={68} y1={10} x2={68} y2={76} stroke={coral} strokeWidth={2.4} strokeDasharray="5 3"/>
          <path d="M40 56V28m-4 6 4-6 4 6M96 28V56m-4-6 4 6 4-6" fill="none" stroke={coral} strokeWidth={2.2} strokeLinecap="round"/>
        </g>);
      case 'volcano':
        return glyph(132, 96, <g strokeLinejoin="round">
          {/* Ash plume */}
          <path d="M66 26C54 20 50 10 62 8C72 4 86 10 82 20C78 24 72 24 66 26Z" fill="#d9e2ee" stroke="#7d90aa" strokeWidth={1.6}/>
          {/* Volcanic cone */}
          <polygon points="14,82 58,28 74,28 118,82" fill="#c9a57c" stroke={ink} strokeWidth={2}/>
          {/* Magma chamber & conduit */}
          <ellipse cx={66} cy={78} rx={22} ry={10} fill={coral}/>
          <path d="M62 74L64 28H68L70 74Z" fill={coral}/>
          {/* Lava flows */}
          <path d="M58 28L48 44M74 28L86 46" stroke="#f07846" strokeWidth={3} strokeLinecap="round"/>
        </g>);
      case 'fault':
        return glyph(140, 88, <g>
          <polygon points="12,32 76,32 58,76 12,76" fill="#d9e7fd" stroke={ink} strokeWidth={1.8}/>
          <polygon points="78,20 128,20 128,64 60,64" fill="#fef4de" stroke={ink} strokeWidth={1.8}/>
          <line x1={82} y1={14} x2={54} y2={82} stroke={coral} strokeWidth={2.4}/>
          {/* Earthquake focus & waves */}
          <circle cx={68} cy={48} r={4.5} fill={coral}/>
          <circle cx={68} cy={48} r={11} fill="none" stroke={coral} strokeWidth={1.4} strokeDasharray="3 3"/>
          <circle cx={68} cy={48} r={18} fill="none" stroke={coral} strokeWidth={1.1} strokeDasharray="3 3" opacity={0.7}/>
        </g>);
      default:
        // convergent subduction
        return glyph(144, 88, <g strokeLinejoin="round">
          <rect x={8} y={48} width={128} height={32} rx={3} fill="#fceae5"/>
          {/* Subducting oceanic plate */}
          <path d="M8 32H66L98 74L84 78L56 46H8Z" fill="#9bb8e8" stroke={blue} strokeWidth={1.8}/>
          {/* Overriding continental plate + mountain */}
          <path d="M64 34L84 18L102 28H136V48H68Z" fill="#c9a57c" stroke={ink} strokeWidth={1.8}/>
          <path d="M18 22H48m-6-4 6 4-6 4M126 20H104m6-4-6 4 6 4" fill="none" stroke={coral} strokeWidth={2} strokeLinecap="round"/>
        </g>);
    }
  },
);

const Weather = defineFigurePart(
  'Weather',
  'Meteorology or climate schematic.',
  z.object({label, kind: z.enum(['cloud', 'rain', 'cyclone', 'front', 'greenhouse', 'wind']).optional()}),
  ({kind = 'cloud'}) => {
    switch (kind) {
      case 'rain':
        return glyph(112, 88, <g>
          <path d="M26 48H86A14 14 0 0 0 84 20A19 19 0 0 0 48 16A15 15 0 0 0 26 48Z"
            fill="#e8f0fb" stroke={blue} strokeWidth={2.2} strokeLinejoin="round"/>
          {[32, 48, 64, 80].map((x, i) =>
            <line key={x} x1={x} y1={56 + (i % 2) * 4} x2={x - 6} y2={74 + (i % 2) * 4}
              stroke={blue} strokeWidth={2.4} strokeLinecap="round"/>)}
        </g>);
      case 'cyclone':
        return glyph(98, 92, <g transform="translate(49 46)" fill="none" strokeLinecap="round">
          <path d="M0 -10C18 -14 34 -4 34 14C34 26 22 34 10 34" stroke={blue} strokeWidth={3}/>
          <path d="M0 10C-18 14 -34 4 -34 -14C-34 -26 -22 -34 -10 -34" stroke={teal} strokeWidth={3}/>
          <path d="M10 0C14 16 4 30 -12 30M-10 0C-14 -16 -4 -30 12 -30" stroke={violet} strokeWidth={2.2}/>
          <circle r={8} fill="#eef4ff" stroke={coral} strokeWidth={2}/>
        </g>);
      case 'front':
        return glyph(132, 74, <g>
          <path d="M12 42Q66 26 120 42" fill="none" stroke={ink} strokeWidth={2.4}/>
          {/* Cold front triangles */}
          <polygon points="26,38 36,36 33,47" fill={blue}/>
          <polygon points="48,34 58,33 54,44" fill={blue}/>
          {/* Warm front semicircles */}
          <path d="M74 34A6 6 0 0 1 86 35Z" fill={coral}/>
          <path d="M96 36A6 6 0 0 1 108 39Z" fill={coral}/>
        </g>);
      case 'greenhouse':
        return glyph(136, 92, <g>
          <rect x={10} y={70} width={116} height={14} rx={3} fill="#5ca878" stroke="#2f7d57" strokeWidth={1.6}/>
          <path d="M10 30Q68 18 126 30" fill="none" stroke={teal} strokeWidth={4} strokeOpacity={0.45}/>
          {/* Incoming shortwave solar */}
          <path d="M24 10L50 68m-7-4 7 4 2-8" fill="none" stroke={gold} strokeWidth={2.4} strokeLinecap="round"/>
          {/* Outgoing & trapped infrared */}
          <path d="M62 68L78 28L94 68m-7-4 7 4 2-8" fill="none" stroke={coral} strokeWidth={2.2} strokeDasharray="4 2.5" strokeLinecap="round"/>
          <path d="M78 28L90 10m-7 2 7-2 1 7" fill="none" stroke={coral} strokeWidth={1.8} strokeLinecap="round"/>
        </g>);
      case 'wind':
        return glyph(124, 76, <g fill="none" stroke={teal} strokeWidth={2.6} strokeLinecap="round">
          <path d="M12 26H86A10 10 0 1 0 76 16"/>
          <path d="M16 40H104A9 9 0 1 1 95 49"/>
          <path d="M24 54H72A8 8 0 1 1 64 62"/>
        </g>);
      default:
        return glyph(116, 72, <g>
          <path d="M28 54H88A15 15 0 0 0 86 24A20 20 0 0 0 49 19A16 16 0 0 0 28 54Z"
            fill="#eef4ff" stroke={blue} strokeWidth={2.3} strokeLinejoin="round"/>
        </g>);
    }
  },
);

const Terrain = defineFigurePart(
  'Terrain',
  'Landform, ecosystem, or rock strata.',
  z.object({label, kind: z.enum(['mountain', 'river', 'glacier', 'forest', 'ocean_surface', 'strata']).optional()}),
  ({kind = 'mountain'}) => {
    switch (kind) {
      case 'river':
        return glyph(128, 82, <g>
          <rect x={10} y={14} width={108} height={54} rx={8} fill="#e6f4ea" stroke="#2f7d57" strokeWidth={1.6}/>
          <path d="M26 15C36 32 76 26 74 43C72 56 42 54 48 67" fill="none" stroke="#6cb4dc" strokeWidth={12} strokeLinecap="butt"/>
          <path d="M26 16C36 32 76 26 74 43C72 56 42 54 48 66" fill="none" stroke={blue} strokeWidth={1.8} strokeDasharray="5 4" strokeLinecap="round"/>
          <rect x={10} y={14} width={108} height={54} rx={8} fill="none" stroke="#2f7d57" strokeWidth={1.6}/>
        </g>);
      case 'glacier':
        return glyph(132, 82, <g strokeLinejoin="round">
          <rect x={8} y={54} width={116} height={20} rx={3} fill="#a8dff0"/>
          <polygon points="16,54 38,20 56,36 74,14 96,42 114,54" fill="#eef7ff" stroke={blue} strokeWidth={2}/>
          <polygon points="38,20 56,36 48,54 16,54" fill="#d5e8fc"/>
          <polygon points="74,14 96,42 78,54 56,36" fill="#d5e8fc"/>
        </g>);
      case 'forest':
        return glyph(128, 84, <g strokeLinejoin="round">
          <line x1={12} y1={74} x2={116} y2={74} stroke="#6f533b" strokeWidth={2.5} strokeLinecap="round"/>
          {[[34, 1], [64, 1.15], [94, 0.92]].map(([cx, sc], i) => <g key={i} transform={`translate(${cx} 74) scale(${sc})`}>
            <rect x={-3.5} y={-18} width={7} height={18} fill="#8c6244"/>
            <polygon points="0,-54 18,-28 -18,-28" fill="#5ca878" stroke="#2f7d57" strokeWidth={1.6}/>
            <polygon points="0,-40 21,-14 -21,-14" fill="#4e9a6b" stroke="#2f7d57" strokeWidth={1.6}/>
          </g>)}
        </g>);
      case 'ocean_surface':
        return glyph(132, 74, <g>
          <path d="M10 34q11-10 22 0t22 0t22 0t22 0t24 0V62H10Z" fill="#bfe7f5" stroke={blue} strokeWidth={2} strokeLinejoin="round"/>
          <path d="M22 46q10-6 20 0t20 0t20 0t20 0" fill="none" stroke={teal} strokeWidth={1.8} strokeLinecap="round"/>
        </g>);
      case 'strata':
        return glyph(128, 84, <g>
          <path d="M12 18Q64 12 116 18V34Q64 28 12 34Z" fill="#e6d3b3" stroke={gold} strokeWidth={1.4}/>
          <path d="M12 34Q64 28 116 34V52Q64 46 12 52Z" fill="#c9a57c" stroke={ink} strokeWidth={1.4}/>
          <path d="M12 52Q64 46 116 52V70H12Z" fill="#9fb0c2" stroke={ink} strokeWidth={1.4}/>
          {/* Fossil ammonite spiral */}
          <path d="M64 42a5 5 0 1 1 5-5a3.2 3.2 0 1 1-3.2 3.2" fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round"/>
        </g>);
      default:
        return glyph(132, 82, <g strokeLinejoin="round">
          <polygon points="10,72 48,18 86,72" fill="#b7c6d8" stroke={ink} strokeWidth={2}/>
          <polygon points="48,72 86,24 122,72" fill="#d5e0ee" stroke={ink} strokeWidth={2}/>
          {/* Snow caps */}
          <polygon points="48,18 37,34 45,31 50,36 59,34" fill="white" stroke={ink} strokeWidth={1.2}/>
          <polygon points="86,24 76,38 83,35 89,40 96,38" fill="white" stroke={ink} strokeWidth={1.2}/>
        </g>);
    }
  },
);

export const earth = [EarthLayer, Tectonics, Weather, Terrain];
