import {z} from 'zod/v4';
import {
  blue, coral, defineFigurePart, glyph, gold, ink, label, symbol, teal, violet,
} from './parts.js';

const virusShape = z.enum([
  'spherical',
  'corona',
  'icosahedral',
  'enveloped_icosahedral',
  'retrovirus',
  'bullet',
  'filamentous',
  'rod',
  'brick',
  'pleomorphic',
  'spindle',
  'complex',
]).optional();

const Virus = defineFigurePart(
  'Virus',
  'Virus schematic (bullet=rabies, filamentous=Ebola, rod=TMV, brick=pox, complex=phage).',
  z.object({label, shape: virusShape}),
  ({shape = 'spherical'}) => {
    switch (shape) {
      case 'corona':
        return glyph(112, 96, <g transform="translate(56 48)">
          {/* Trimeric crown-like S-protein spikes */}
          {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i * 30})`}>
            <path d="M25 0H33" stroke={coral} strokeWidth={2.2} strokeLinecap="round"/>
            <path d="M31 -3.5L39 -5.5A4.8 4.8 0 0 1 39 5.5L31 3.5Z" fill={coral}/>
          </g>)}
          {/* Membrane M/E short studs */}
          {Array.from({length: 12}, (_, i) => <g key={'m' + i} transform={`rotate(${i * 30 + 15})`}>
            <line x1={25} y1={0} x2={29} y2={0} stroke={gold} strokeWidth={2.4} strokeLinecap="round"/>
          </g>)}
          <circle r={25} fill="#fceae5" stroke={coral} strokeWidth={2.4}/>
          <circle r={20} fill="none" stroke={coral} strokeWidth={1.1} opacity={0.5}/>
          {/* Helical nucleocapsid N-protein + RNA */}
          <path d="M-12 -8c6-5 10 5 16 0s8 7 2 11s-16-1-18 5c4 5 14 5 20 1"
            fill="none" stroke={violet} strokeWidth={2.1} strokeLinecap="round"/>
          {[[-11, -7], [-2, -7], [8, -4], [-8, 5], [2, 6], [10, 7]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={1.8} fill={ink}/>)}
        </g>);

      case 'icosahedral': {
        const outer: [number, number][] = [
          [0, -28], [24.2, -14], [24.2, 14], [0, 28], [-24.2, 14], [-24.2, -14],
        ];
        const inner: [number, number][] = [[0, 14], [12.1, -7], [-12.1, -7]];
        return glyph(108, 92, <g transform="translate(54 46)">
          {outer.map(([x, y], i) => {
            const len = Math.hypot(x, y);
            const ux = x / len, uy = y / len;
            return <g key={i}>
              <line x1={x} y1={y} x2={x + ux * 9} y2={y + uy * 9} stroke={blue} strokeWidth={1.8} strokeLinecap="round"/>
              <circle cx={x + ux * 11} cy={y + uy * 11} r={2.8} fill={blue}/>
            </g>;
          })}
          <polygon points={outer.map(p => p.join(',')).join(' ')} fill="#e7efff" stroke={blue} strokeWidth={2} strokeLinejoin="round"/>
          <polygon points={`${outer[0]} ${outer[1]} ${inner[1]}`} fill="#f3f7ff" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={`${outer[1]} ${outer[2]} ${inner[1]}`} fill="#d5e4fc" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={`${outer[2]} ${outer[3]} ${inner[0]}`} fill="#c2d7fa" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={`${outer[3]} ${outer[4]} ${inner[0]}`} fill="#d5e4fc" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={`${outer[4]} ${outer[5]} ${inner[2]}`} fill="#e0ebfe" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={`${outer[5]} ${outer[0]} ${inner[2]}`} fill="#eef4ff" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <polygon points={inner.map(p => p.join(',')).join(' ')} fill="#d9e7fd" stroke={blue} strokeWidth={1.4} strokeLinejoin="round"/>
          <path d={`M${outer[0]}L${inner[1]}M${outer[0]}L${inner[2]}M${outer[2]}L${inner[1]}M${outer[2]}L${inner[0]}M${outer[4]}L${inner[2]}M${outer[4]}L${inner[0]}`}
            stroke={blue} strokeWidth={1.2} fill="none"/>
        </g>);
      }

      case 'enveloped_icosahedral': {
        const hex: [number, number][] = [
          [0, -18], [15.6, -9], [15.6, 9], [0, 18], [-15.6, 9], [-15.6, -9],
        ];
        const tri: [number, number][] = [[0, 9], [7.8, -4.5], [-7.8, -4.5]];
        return glyph(110, 94, <g transform="translate(55 47)">
          {Array.from({length: 14}, (_, i) => <g key={i} transform={`rotate(${i * (360 / 14)})`}>
            <line x1={30} y1={0} x2={36} y2={0} stroke={teal} strokeWidth={1.9} strokeLinecap="round"/>
            <circle cx={38} cy={0} r={2.4} fill={teal}/>
          </g>)}
          {/* Lipid envelope & tegument */}
          <circle r={30} fill="#e6f5f4" stroke={teal} strokeWidth={2.3}/>
          <circle r={24.5} fill="none" stroke={teal} strokeWidth={1.1} strokeDasharray="3 3" opacity={0.6}/>
          {/* Inner faceted icosahedral capsid */}
          <polygon points={hex.map(p => p.join(',')).join(' ')} fill="#dbe8fd" stroke={blue} strokeWidth={1.8} strokeLinejoin="round"/>
          <polygon points={tri.map(p => p.join(',')).join(' ')} fill="#bdd4fa" stroke={blue} strokeWidth={1.2} strokeLinejoin="round"/>
          <path d={`M${hex[0]}L${tri[1]}M${hex[0]}L${tri[2]}M${hex[1]}L${tri[1]}M${hex[2]}L${tri[1]}M${hex[2]}L${tri[0]}M${hex[3]}L${tri[0]}M${hex[4]}L${tri[0]}M${hex[4]}L${tri[2]}M${hex[5]}L${tri[2]}`}
            stroke={blue} strokeWidth={1} fill="none"/>
        </g>);
      }

      case 'retrovirus':
        return glyph(110, 94, <g transform="translate(55 47)">
          {/* Env gp120/gp41 spikes */}
          {Array.from({length: 10}, (_, i) => <g key={i} transform={`rotate(${i * 36})`}>
            <line x1={28} y1={0} x2={34} y2={0} stroke={violet} strokeWidth={2} strokeLinecap="round"/>
            <circle cx={36.5} cy={-2.2} r={2.3} fill={violet}/>
            <circle cx={36.5} cy={2.2} r={2.3} fill={violet}/>
          </g>)}
          {/* Lipid envelope & matrix ring */}
          <circle r={28} fill="#f3effd" stroke={violet} strokeWidth={2.3}/>
          <circle r={23} fill="none" stroke={violet} strokeWidth={1.3} strokeDasharray="4 2.5" opacity={0.65}/>
          {/* Iconic HIV conical capsid */}
          <path d="M-8 -16C-8 -20 8 -20 8 -16L4.5 14C4 17 -4 17 -4.5 14Z"
            fill="#d9cdf8" stroke={ink} strokeWidth={1.9} strokeLinejoin="round"/>
          {/* Two ssRNA genomes + reverse transcriptase dots */}
          <path d="M-3 -12c2 4-2 8 0 12s-2 7 0 10M3 -12c-2 4 2 8 0 12s2 7 0 10"
            fill="none" stroke={coral} strokeWidth={1.6} strokeLinecap="round"/>
          <circle cx={-1.5} cy={-4} r={1.8} fill={gold}/>
          <circle cx={1.8} cy={5} r={1.8} fill={gold}/>
        </g>);

      case 'bullet': {
        const noseAngles = [-55, -20, 20, 55];
        return glyph(124, 84, <g>
          {[24, 38, 52, 66, 80].map(x => <g key={'tb' + x} stroke={coral} strokeWidth={1.8} strokeLinecap="round">
            <line x1={x} y1={20} x2={x} y2={13}/><circle cx={x} cy={12} r={2.2} fill={coral} stroke="none"/>
            <line x1={x} y1={64} x2={x} y2={71}/><circle cx={x} cy={72} r={2.2} fill={coral} stroke="none"/>
          </g>)}
          {[29, 42, 55].map(y => <g key={'l' + y} stroke={coral} strokeWidth={1.8} strokeLinecap="round">
            <line x1={16} y1={y} x2={9} y2={y}/><circle cx={8} cy={y} r={2.2} fill={coral} stroke="none"/>
          </g>)}
          {noseAngles.map(deg => {
            const rad = deg * Math.PI / 180;
            const c = Math.cos(rad), s = Math.sin(rad);
            return <g key={'n' + deg} stroke={coral} strokeWidth={1.8} strokeLinecap="round">
              <line x1={82 + c * 22} y1={42 + s * 22} x2={82 + c * 29} y2={42 + s * 29}/>
              <circle cx={82 + c * 30} cy={42 + s * 30} r={2.2} fill={coral} stroke="none"/>
            </g>;
          })}
          <path d="M16 20H82A22 22 0 0 1 82 64H16Z" fill="#fceae5" stroke={coral} strokeWidth={2.4} strokeLinejoin="round"/>
          <path d="M21 25H81A17 17 0 0 1 81 59H21Z" fill="none" stroke={coral} strokeWidth={1.1} strokeDasharray="4 3" opacity={0.6}/>
          {[28, 37, 46, 55, 64, 73, 82].map((x, i) => {
            const half = i === 6 ? 11 : i === 5 ? 14 : 15;
            return <path key={x} d={`M${x} ${42 - half}c4 5 4 ${half * 2 - 5} 0 ${half * 2}`}
              fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" opacity={0.85}/>;
          })}
        </g>);
      }

      case 'filamentous': {
        const strand = 'M15 58C35 72 48 34 72 46S112 48 113 28C114 12 96 10 89 21C85 27 91 33 97 30';
        return glyph(128, 86, <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={strand} stroke={violet} strokeWidth={17} strokeDasharray="0.8 6.4"/>
          <path d={strand} stroke={violet} strokeWidth={12.5}/>
          <path d={strand} stroke="#efeafe" strokeWidth={8.2}/>
          <path d={strand} stroke={ink} strokeWidth={2.1} strokeDasharray="3.5 3.5" opacity={0.85}/>
        </g>);
      }

      case 'rod':
        return glyph(132, 78, <g>
          <rect x={14} y={22} width={88} height={34} rx={6} fill="#dff3f2" stroke={teal} strokeWidth={2}/>
          {Array.from({length: 9}, (_, i) => {
            const x = 18 + i * 9;
            return <g key={i}>
              <path d={`M${x} 23l6 32`} stroke={teal} strokeWidth={1.6} opacity={0.75}/>
              <ellipse cx={x + 3} cy={31} rx={3.4} ry={4.2} fill={i % 2 ? '#8ed5d2' : '#b7e7e5'} stroke={teal} strokeWidth={1}/>
              <ellipse cx={x + 4.5} cy={47} rx={3.4} ry={4.2} fill={i % 2 ? '#b7e7e5' : '#8ed5d2'} stroke={teal} strokeWidth={1}/>
            </g>;
          })}
          <ellipse cx={102} cy={39} rx={5.5} ry={16.5} fill="#b7e7e5" stroke={teal} strokeWidth={2}/>
          <ellipse cx={102} cy={39} rx={2.4} ry={6.5} fill={ink} opacity={0.75}/>
          <path d="M102 39q4-7 9 0t9 0" fill="none" stroke={coral} strokeWidth={2.4} strokeLinecap="round"/>
        </g>);

      case 'brick':
        // Poxvirus (smallpox / mpox): brick-ovoid outer membrane with surface ridges, biconcave dumbbell core & two lateral bodies
        return glyph(124, 82, <g>
          <rect x={10} y={11} width={104} height={60} rx={22} fill="#fef4de" stroke={gold} strokeWidth={2.4}/>
          <rect x={16} y={17} width={92} height={48} rx={17} fill="none" stroke={gold} strokeWidth={1.4} strokeDasharray="6 4" opacity={0.75}/>
          {/* Dumbbell-shaped biconcave core */}
          <path d="M27 25C35 23 47 30 62 30C77 30 89 23 97 25C101 29 101 53 97 57C89 59 77 52 62 52C47 52 35 59 27 57C23 53 23 29 27 25Z"
            fill="#f7d3c8" stroke={coral} strokeWidth={2} strokeLinejoin="round"/>
          {/* Two lateral bodies in the concavities */}
          <ellipse cx={62} cy={23} rx={13} ry={4.5} fill="#d7e4fb" stroke={blue} strokeWidth={1.4}/>
          <ellipse cx={62} cy={59} rx={13} ry={4.5} fill="#d7e4fb" stroke={blue} strokeWidth={1.4}/>
          {/* Core dsDNA */}
          <path d="M35 41q9-6 18 0t18 0t18 0" fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round"/>
        </g>);

      case 'pleomorphic':
        // Irregular polymorphic enveloped virus (e.g., arenavirus / measles / bunyavirus)
        return glyph(116, 90, <g>
          {[[26, 20, -135], [52, 13, -95], [82, 17, -45], [97, 40, -10], [92, 66, 35], [64, 76, 85], [32, 72, 135], [17, 48, 180]].map(([x, y, deg], i) =>
            <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`}>
              <line x1={0} y1={0} x2={7} y2={0} stroke={teal} strokeWidth={2} strokeLinecap="round"/>
              <circle cx={8.5} cy={0} r={2.3} fill={teal}/>
            </g>)}
          <path d="M24 26C35 12 68 10 85 22C101 33 101 58 87 69C72 80 39 79 25 66C14 55 15 37 24 26Z"
            fill="#e4f4f3" stroke={teal} strokeWidth={2.3}/>
          {/* Segmented circular RNPs + sandy ribosome-like granules */}
          <path d="M36 42c6-9 18-7 20 2s-12 13-18 6M62 34c8-5 19 2 16 11s-16 8-19 0"
            fill="none" stroke={blue} strokeWidth={1.9} strokeLinecap="round"/>
          {[[38, 57], [53, 28], [67, 58], [79, 44], [47, 50]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={2.2} fill={gold}/>)}
        </g>);

      case 'spindle':
        // Lemon/spindle-shaped archaeal virus (Fuselloviridae e.g. SSV1)
        return glyph(132, 76, <g>
          {/* Short terminal tail fibers at right tip */}
          <g fill="none" stroke={ink} strokeWidth={1.7} strokeLinecap="round">
            <path d="M106 38L121 26M106 38L124 34M106 38L124 42M106 38L121 50"/>
          </g>
          {/* Spindle / lemon capsid body */}
          <path d="M12 38C28 14 86 14 106 38C86 62 28 62 12 38Z"
            fill="#e7f0fe" stroke={blue} strokeWidth={2.3} strokeLinejoin="round"/>
          <path d="M24 38C36 22 78 22 94 38C78 54 36 54 24 38Z"
            fill="none" stroke={blue} strokeWidth={1.2} strokeDasharray="4 3" opacity={0.65}/>
          {/* Circular dsDNA core */}
          <ellipse cx={59} cy={38} rx={22} ry={10} fill="none" stroke={violet} strokeWidth={2}/>
          <ellipse cx={59} cy={38} rx={15} ry={6} fill="none" stroke={teal} strokeWidth={1.6}/>
        </g>);

      case 'complex':
        return glyph(112, 100, <g strokeLinejoin="round" strokeLinecap="round">
          <g fill="none" stroke={ink} strokeWidth={1.9}>
            <path d="M47 71L28 60L16 93"/>
            <path d="M49 73L34 73L28 95"/>
            <path d="M52 74L44 82L41 94"/>
            <path d="M65 71L84 60L96 93"/>
            <path d="M63 73L78 73L84 95"/>
            <path d="M60 74L68 82L71 94"/>
          </g>
          <rect x={51} y={40} width={10} height={29} rx={2} fill="#e7efff" stroke={blue} strokeWidth={1.8}/>
          {[46, 51, 56, 61, 66].map(y =>
            <line key={y} x1={50} y1={y} x2={62} y2={y} stroke={blue} strokeWidth={1.6}/>)}
          <line x1={48} y1={41} x2={64} y2={41} stroke={ink} strokeWidth={2.4}/>
          <polygon points="45,69 67,69 64,75 48,75" fill={blue}/>
          <path d="M51 75v4M56 75v5M61 75v4" stroke={ink} strokeWidth={1.5}/>
          <polygon points="56,5 73,14 73,31 56,40 39,31 39,14" fill="#e7efff" stroke={blue} strokeWidth={2}/>
          <path d="M56 5V40M39 14L73 14M39 31L73 31M56 5L47 22.5L56 40M56 5L65 22.5L56 40"
            fill="none" stroke={blue} strokeWidth={1.1} opacity={0.55}/>
          <path d="M47 18c4-4 14-4 18 0c-3 4-15 5-18 9c4 4 14 4 18 0"
            fill="none" stroke={violet} strokeWidth={1.8} opacity={0.85}/>
        </g>);

      default:
        return glyph(108, 92, <g transform="translate(54 46)">
          {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i * 30})`}>
            <line x1={25} y1={0} x2={34} y2={0} stroke={coral} strokeWidth={2.2} strokeLinecap="round"/>
            <circle cx={36.5} cy={0} r={3.5} fill={coral}/>
          </g>)}
          <circle r={26} fill="#fceae5" stroke={coral} strokeWidth={2.4}/>
          <circle r={20} fill="none" stroke={coral} strokeWidth={1.3} strokeDasharray="4 3" opacity={0.65}/>
          <path d="M-12 -5q6-7 12 0t12 0M-11 6q5.5-7 11 0t11 0"
            fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round"/>
        </g>);
    }
  },
);

const bacteriumShape = z.enum([
  'rod', 'coccus', 'streptococcus', 'diplococcus', 'vibrio', 'spiral', 'flagellated',
]).optional();

const Bacterium = defineFigurePart(
  'Bacterium',
  'Bacterium schematic by morphology.',
  z.object({label, shape: bacteriumShape}),
  ({shape = 'rod'}) => {
    switch (shape) {
      case 'coccus':
        return glyph(108, 84, <g>
          {[[38, 30], [66, 28], [52, 46], [34, 54], [70, 54]].map(([cx, cy], i) => <g key={i}>
            <circle cx={cx} cy={cy} r={16} fill="#dff3f2" stroke={teal} strokeWidth={2}/>
            <circle cx={cx} cy={cy} r={12} fill="#f2fbfb" stroke={teal} strokeWidth={1} strokeOpacity={0.45}/>
            <path d={`M${cx - 5} ${cy - 2}q5-5 10 0t-10 4`} fill="none" stroke={blue} strokeWidth={1.6} strokeLinecap="round"/>
          </g>)}
        </g>);
      case 'streptococcus':
        return glyph(132, 72, <g>
          {[[20, 42], [43, 30], [66, 36], [89, 28], [112, 40]].map(([cx, cy], i) => <g key={i}>
            <circle cx={cx} cy={cy} r={13} fill="#dff3f2" stroke={teal} strokeWidth={2}/>
            <circle cx={cx} cy={cy} r={9} fill="#f2fbfb" stroke={teal} strokeWidth={1} strokeOpacity={0.45}/>
          </g>)}
        </g>);
      case 'diplococcus':
        return glyph(112, 78, <g>
          <rect x={14} y={14} width={84} height={50} rx={25} fill="#e9f6f5" stroke={teal} strokeWidth={1.4} strokeDasharray="4 3"/>
          {[[40, 39], [72, 39]].map(([cx, cy], i) => <g key={i}>
            <circle cx={cx} cy={cy} r={17} fill="#dff3f2" stroke={teal} strokeWidth={2.2}/>
            <circle cx={cx} cy={cy} r={12.5} fill="#f2fbfb" stroke={teal} strokeWidth={1} strokeOpacity={0.45}/>
            <path d={`M${cx - 5} ${cy - 2}q5-5 10 0t-10 4`} fill="none" stroke={blue} strokeWidth={1.7} strokeLinecap="round"/>
          </g>)}
        </g>);
      case 'vibrio':
        return glyph(128, 78, <g fill="none" strokeLinecap="round">
          <path d="M36 44C24 44 20 56 8 52" stroke={teal} strokeWidth={2.2}/>
          <path d="M40 44C52 24 84 22 104 42" stroke={teal} strokeWidth={24}/>
          <path d="M40 44C52 24 84 22 104 42" stroke="#dff3f2" strokeWidth={18.5}/>
          <path d="M49 38C60 27 80 27 93 38" stroke={blue} strokeWidth={2.4} strokeDasharray="4 4"/>
        </g>);
      case 'spiral': {
        const body = 'M22 44C32 16 44 16 54 42S76 68 86 42S100 22 108 38';
        return glyph(132, 80, <g fill="none" strokeLinecap="round">
          <path d="M22 44C14 40 10 47 4 43M22 44C14 49 11 55 5 54M108 38C116 34 121 40 128 36M108 38C115 44 120 49 127 46"
            stroke={teal} strokeWidth={1.6}/>
          <path d={body} stroke={teal} strokeWidth={14}/>
          <path d={body} stroke="#dff3f2" strokeWidth={9.5}/>
          <path d={body} stroke={blue} strokeWidth={2} strokeDasharray="5 4" opacity={0.8}/>
        </g>);
      }
      case 'flagellated':
        return glyph(136, 80, <g>
          <g fill="none" stroke={teal} strokeWidth={1.8} strokeLinecap="round">
            <path d="M54 34C40 24 28 34 10 24"/>
            <path d="M52 40C38 48 24 34 8 42"/>
            <path d="M54 46C40 56 26 48 12 58"/>
          </g>
          {[66, 80, 94, 108].map(x => <g key={x} stroke={teal} strokeWidth={1.4} strokeLinecap="round">
            <line x1={x} y1={22} x2={x} y2={16}/><line x1={x} y1={58} x2={x} y2={64}/>
          </g>)}
          <rect x={52} y={22} width={72} height={36} rx={18} fill="#dff3f2" stroke={teal} strokeWidth={2.2}/>
          <rect x={57} y={27} width={62} height={26} rx={13} fill="#f4fbfb" stroke={teal} strokeWidth={1} strokeOpacity={0.55}/>
          <path d="M67 40c5-10 13 10 18 0s10-10 14 0c-3 7-11 7-15 0s-12-7-17 0z"
            fill="none" stroke={blue} strokeWidth={1.9} strokeLinecap="round"/>
          <circle cx={108} cy={40} r={4.5} fill="none" stroke={violet} strokeWidth={1.6}/>
        </g>);
      default:
        return glyph(120, 78, <g>
          {[32, 48, 64, 80, 94].map(x => <g key={x} stroke={teal} strokeWidth={1.4} strokeLinecap="round">
            <line x1={x} y1={20} x2={x} y2={14}/><line x1={x} y1={58} x2={x} y2={64}/>
          </g>)}
          <rect x={16} y={20} width={88} height={38} rx={19} fill="#dff3f2" stroke={teal} strokeWidth={2.2}/>
          <rect x={21} y={25} width={78} height={28} rx={14} fill="#f4fbfb" stroke={teal} strokeWidth={1.1} strokeOpacity={0.55}/>
          <path d="M32 39c6-11 14 11 21 0s12-11 18 0c-4 8-13 8-19 0s-14-8-20 0z"
            fill="none" stroke={blue} strokeWidth={2} strokeLinecap="round"/>
          <circle cx={84} cy={39} r={5} fill="none" stroke={violet} strokeWidth={1.7}/>
          {[[29, 32], [74, 31], [76, 46], [46, 47]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={1.6} fill={ink} opacity={0.6}/>)}
        </g>);
    }
  },
);

const cellKind = z.enum([
  'animal', 'plant', 'neuron', 'blood', 'macrophage', 'lymphocyte', 'epithelial', 'yeast',
]).optional();

const Cell = defineFigurePart(
  'Cell',
  'Cell schematic by cell type.',
  z.object({label, kind: cellKind}),
  ({kind = 'animal'}) => {
    switch (kind) {
      case 'plant':
        return glyph(116, 88, <g>
          <polygon points="24,8 92,8 108,44 92,80 24,80 8,44"
            fill="#e4f3ea" stroke="#2f7d57" strokeWidth={3} strokeLinejoin="round"/>
          <polygon points="27,13 89,13 102,44 89,75 27,75 14,44"
            fill="#f2faf5" stroke={teal} strokeWidth={1.3} strokeLinejoin="round"/>
          <path d="M48 22c18-3 38 6 40 22c2 14-12 24-30 23c-16-1-20-12-18-24c1-11 0-19 8-21z"
            fill="#e3f0fd" stroke={blue} strokeWidth={1.4}/>
          <circle cx={34} cy={34} r={11} fill="#efeafe" stroke={violet} strokeWidth={1.8}/>
          <circle cx={36} cy={32} r={4} fill="#b199e7"/>
          {[[29, 59, -22], [86, 28, 30], [83, 62, -25]].map(([cx, cy, deg], i) =>
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${deg})`}>
              <ellipse rx={9} ry={5} fill="#5ca878" stroke="#2f7d57" strokeWidth={1.2}/>
              <path d="M-4 -2v4M0 -3v6M4 -2v4" stroke="#d9f0e2" strokeWidth={1.2}/>
            </g>)}
        </g>);
      case 'neuron':
        return glyph(144, 86, <g strokeLinecap="round" strokeLinejoin="round">
          <g fill="none" stroke={violet} strokeWidth={2}>
            <path d="M24 33L11 19M17 26L7 27M17 26L17 13"/>
            <path d="M20 43L6 43M13 43L7 37"/>
            <path d="M24 53L11 67M17 60L7 59M17 60L17 73"/>
            <path d="M35 28L33 13M34 21L42 14"/>
            <path d="M35 58L33 73M34 65L42 72"/>
          </g>
          <path d="M44 43H114" stroke={violet} strokeWidth={2.6} fill="none"/>
          <g fill="none" stroke={violet} strokeWidth={1.8}>
            <path d="M114 43L131 28M124 34L135 37"/>
            <path d="M114 43L136 43"/>
            <path d="M114 43L131 58M124 52L135 49"/>
          </g>
          {[[131, 28], [135, 37], [136, 43], [135, 49], [131, 58]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={2.5} fill={coral}/>)}
          {[54, 74, 94].map(x =>
            <rect key={x} x={x} y={37} width={16} height={12} rx={5} fill="#fef4de" stroke={gold} strokeWidth={1.5}/>)}
          <path d="M22 32Q34 25 44 37Q49 43 44 49Q34 61 22 54Q16 43 22 32Z"
            fill="#efeafe" stroke={violet} strokeWidth={2}/>
          <circle cx={32} cy={43} r={7.5} fill="#c8b6f0" stroke={violet} strokeWidth={1.4}/>
          <circle cx={33} cy={42} r={2.8} fill={violet}/>
        </g>);
      case 'blood':
        return glyph(108, 80, <g transform="translate(54 40)">
          <ellipse rx={42} ry={29} fill="#dd624e" stroke={coral} strokeWidth={2.4}/>
          <ellipse rx={36} ry={23} fill="#e67360" opacity={0.65}/>
          <ellipse rx={20} ry={11.5} fill="#b84231" opacity={0.45}/>
          <ellipse cx={-1} cy={1} rx={17} ry={9} fill="#f09a8b"/>
          <path d="M-28 -14c10-7 25-9 38-5" fill="none" stroke="#fceae5" strokeWidth={2.4} strokeLinecap="round" opacity={0.7}/>
        </g>);
      case 'macrophage':
        return glyph(120, 90, <g>
          {/* Amoeboid pseudopodia */}
          <path d="M28 24C34 10 54 14 60 22C70 11 94 14 96 28C108 34 108 54 94 59C97 74 79 82 66 72C54 83 32 79 30 64C14 62 10 42 22 34C18 26 23 21 28 24Z"
            fill="#e8f3fe" stroke={blue} strokeWidth={2.2} strokeLinejoin="round"/>
          {/* Kidney-shaped nucleus */}
          <path d="M42 36C42 27 57 25 63 32C69 39 67 55 57 59C47 63 37 55 41 47C45 42 42 41 42 36Z"
            fill="#d4c5f4" stroke={violet} strokeWidth={2}/>
          {/* Phagosomes / lysosomes */}
          {[[77, 36, 5.5], [82, 52, 4.5], [69, 60, 4], [28, 49, 4.5]].map(([cx, cy, r], i) =>
            <circle key={i} cx={cx} cy={cy} r={r} fill="#fceae5" stroke={coral} strokeWidth={1.4}/>)}
        </g>);
      case 'lymphocyte':
        return glyph(108, 92, <g transform="translate(54 46)">
          {/* Surface TCR/BCR Y-receptors */}
          {[0, 60, 120, 180, 240, 300].map(deg => <g key={deg} transform={`rotate(${deg})`}>
            <path d="M27 0H34M34 0L39 -4M34 0L39 4" fill="none" stroke={teal} strokeWidth={2} strokeLinecap="round"/>
          </g>)}
          <circle r={27} fill="#edf6fe" stroke={blue} strokeWidth={2.2}/>
          {/* Large signature spherical nucleus occupying most of cytoplasm */}
          <circle cx={-2} cy={1} r={19} fill="#dcd0f7" stroke={violet} strokeWidth={2}/>
          <circle cx={3} cy={-4} r={6} fill="#b199e7"/>
        </g>);
      case 'epithelial':
        return glyph(112, 92, <g>
          {/* Basement membrane */}
          <rect x={14} y={77} width={84} height={7} rx={3} fill="#fef4de" stroke={gold} strokeWidth={1.5}/>
          {/* Two columnar epithelial cells with apical microvilli */}
          {[18, 56].map((x, idx) => <g key={idx}>
            <path d={`M${x} 24C${x} 13 ${x + 7} 13 ${x + 7} 23C${x + 7} 13 ${x + 15} 13 ${x + 15} 23C${x + 15} 13 ${x + 23} 13 ${x + 23} 23C${x + 23} 13 ${x + 31} 13 ${x + 31} 23C${x + 31} 13 ${x + 38} 13 ${x + 38} 24V76H${x}Z`}
              fill="#f1f6fe" stroke={blue} strokeWidth={2} strokeLinejoin="round"/>
            <ellipse cx={x + 19} cy={56} rx={10} ry={13} fill="#efeafe" stroke={violet} strokeWidth={1.8}/>
            <circle cx={x + 21} cy={54} r={3.5} fill="#b199e7"/>
          </g>)}
        </g>);
      case 'yeast':
        return glyph(116, 86, <g>
          {/* Mother cell */}
          <ellipse cx={46} cy={46} rx={31} ry={25} fill="#fef6e4" stroke={gold} strokeWidth={2.6}/>
          <ellipse cx={46} cy={46} rx={26} ry={20} fill="#fffdf7" stroke={gold} strokeWidth={1.1} opacity={0.6}/>
          {/* Daughter bud */}
          <ellipse cx={86} cy={34} rx={16} ry={13} fill="#fef6e4" stroke={gold} strokeWidth={2.4}/>
          <circle cx={86} cy={34} r={5} fill="#efeafe" stroke={violet} strokeWidth={1.4}/>
          {/* Mother nucleus & vacuole */}
          <circle cx={40} cy={41} r={9} fill="#efeafe" stroke={violet} strokeWidth={1.8}/>
          <circle cx={58} cy={52} r={8} fill="#e3f0fd" stroke={blue} strokeWidth={1.4}/>
        </g>);
      default:
        return glyph(116, 88, <g>
          <path d="M20 44C20 18 40 9 62 10C87 11 103 24 102 46C101 68 82 78 58 78C33 78 20 67 20 44Z"
            fill="#f1f6fe" stroke={blue} strokeWidth={2.2}/>
          <path d="M36 30c-7 9-7 21 0 29M31 35c-5 6-5 14 0 20"
            fill="none" stroke={teal} strokeWidth={1.7} strokeLinecap="round" opacity={0.75}/>
          <circle cx={56} cy={43} r={16} fill="#efeafe" stroke={violet} strokeWidth={2}/>
          <circle cx={60} cy={40} r={5.5} fill="#b199e7"/>
          <g transform="translate(84 31) rotate(28)">
            <ellipse rx={9} ry={4.8} fill="#fceae5" stroke={coral} strokeWidth={1.4}/>
            <path d="M-5 0q2.5-3 5 0t5 0" fill="none" stroke={coral} strokeWidth={1.1}/>
          </g>
          <g transform="translate(79 59) rotate(-22)">
            <ellipse rx={8.5} ry={4.5} fill="#fceae5" stroke={coral} strokeWidth={1.4}/>
            <path d="M-4.5 0q2.2-2.6 4.5 0t4.5 0" fill="none" stroke={coral} strokeWidth={1.1}/>
          </g>
          <path d="M36 64q10 4 19 0M39 68q8 3 14 0" fill="none" stroke={gold} strokeWidth={1.7} strokeLinecap="round"/>
        </g>);
    }
  },
);

const proteinKind = z.enum([
  'globular', 'antibody', 'enzyme', 'channel', 'receptor', 'complex', 'crispr',
]).optional();

const Protein = defineFigurePart(
  'Protein',
  'Protein schematic (antibody=IgG, crispr=Cas9-sgRNA).',
  z.object({label, kind: proteinKind}),
  ({kind = 'globular'}) => {
    switch (kind) {
      case 'antibody':
        return glyph(108, 92, <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M49 84V48L24 22" fill="none" stroke={blue} strokeWidth={7}/>
          <path d="M59 84V48L84 22" fill="none" stroke={blue} strokeWidth={7}/>
          <path d="M33 31L24 22M75 31L84 22" fill="none" stroke={violet} strokeWidth={7}/>
          <path d="M36 47L14 25" fill="none" stroke={teal} strokeWidth={6}/>
          <path d="M72 47L94 25" fill="none" stroke={teal} strokeWidth={6}/>
          <path d="M22 33L14 25M86 33L94 25" fill="none" stroke="#b199e7" strokeWidth={6}/>
          <path d="M49 54H59M49 60H59M35 41L41 35M73 41L67 35" stroke={gold} strokeWidth={2}/>
        </g>);
      case 'enzyme':
        return glyph(110, 84, <g>
          <path d="M52 12C70 12 85 20 91 33L70 36L63 45L74 54L92 52C86 65 71 74 52 74C29 74 14 60 14 43C14 26 29 12 52 12Z"
            fill="#efeafe" stroke={violet} strokeWidth={2.4} strokeLinejoin="round"/>
          <path d="M89 35L70 38L64 45L74 52L90 50"
            fill="none" stroke={coral} strokeWidth={2} strokeDasharray="3 2.5" strokeLinecap="round"/>
          <circle cx={40} cy={38} r={9} fill="#dfd4fb" opacity={0.75}/>
        </g>);
      case 'channel':
        return glyph(118, 84, <g>
          {[10, 22, 96, 108].map(x => <g key={x}>
            <line x1={x - 2} y1={32} x2={x - 2} y2={52} stroke="#d79837" strokeWidth={2} strokeLinecap="round"/>
            <line x1={x + 2} y1={32} x2={x + 2} y2={52} stroke="#d79837" strokeWidth={2} strokeLinecap="round"/>
            <circle cx={x} cy={29} r={4.4} fill="#82d5d1" stroke={teal} strokeWidth={1.2}/>
            <circle cx={x} cy={55} r={4.4} fill="#82d5d1" stroke={teal} strokeWidth={1.2}/>
          </g>)}
          <path d="M34 14C44 12 51 19 52 34V50C51 65 44 72 34 70C27 68 27 56 30 42C27 28 27 16 34 14Z"
            fill="#dbe7fc" stroke={blue} strokeWidth={2.2}/>
          <path d="M84 14C74 12 67 19 66 34V50C67 65 74 72 84 70C91 68 91 56 88 42C91 28 91 16 84 14Z"
            fill="#dbe7fc" stroke={blue} strokeWidth={2.2}/>
          <path d="M59 10V72m-4-6 4 6 4-6" fill="none" stroke={coral} strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round"/>
        </g>);
      case 'receptor':
        return glyph(118, 92, <g>
          {/* Membrane segment */}
          {[12, 24, 36, 82, 94, 106].map(x => <g key={x}>
            <line x1={x - 2} y1={42} x2={x - 2} y2={58} stroke="#d79837" strokeWidth={1.9} strokeLinecap="round"/>
            <line x1={x + 2} y1={42} x2={x + 2} y2={58} stroke="#d79837" strokeWidth={1.9} strokeLinecap="round"/>
            <circle cx={x} cy={39} r={4} fill="#82d5d1" stroke={teal} strokeWidth={1.1}/>
            <circle cx={x} cy={61} r={4} fill="#82d5d1" stroke={teal} strokeWidth={1.1}/>
          </g>)}
          {/* Extracellular binding cup + transmembrane helix + intracellular signaling tail */}
          <path d="M42 12C42 25 50 32 59 32C68 32 76 25 76 12H68C68 20 64 24 59 24C54 24 50 20 50 12Z"
            fill="#efeafe" stroke={violet} strokeWidth={2.2} strokeLinejoin="round"/>
          <rect x={52} y={31} width={14} height={36} rx={6} fill="#dbe7fc" stroke={blue} strokeWidth={2}/>
          <path d="M59 67C59 77 48 77 48 84M59 67C59 77 70 77 70 84" fill="none" stroke={violet} strokeWidth={2.4} strokeLinecap="round"/>
          {/* Ligand hint above pocket */}
          <circle cx={59} cy={14} r={5.5} fill="#fceae5" stroke={coral} strokeWidth={1.8}/>
        </g>);
      case 'complex':
        return glyph(112, 86, <g>
          <ellipse cx={39} cy={30} rx={21} ry={16} fill="#dbe8fd" stroke={blue} strokeWidth={2}/>
          <ellipse cx={73} cy={30} rx={21} ry={16} fill="#dff3f2" stroke={teal} strokeWidth={2}/>
          <ellipse cx={39} cy={56} rx={21} ry={16} fill="#efeafe" stroke={violet} strokeWidth={2}/>
          <ellipse cx={73} cy={56} rx={21} ry={16} fill="#fceae5" stroke={coral} strokeWidth={2}/>
          <circle cx={56} cy={43} r={7} fill="#fef4de" stroke={gold} strokeWidth={1.8}/>
        </g>);
      case 'crispr':
        return glyph(132, 88, <g>
          {/* Cas9 bilobed cloud */}
          <path d="M30 24C34 10 62 8 76 16C92 10 108 24 104 42C110 58 94 76 74 72C56 80 30 72 28 54C20 44 22 30 30 24Z"
            fill="#eef4ff" stroke={blue} strokeWidth={2.2}/>
          {/* Target dsDNA passing through */}
          <path d="M8 48H44C52 48 56 38 66 38H84C92 38 96 48 104 48H124" fill="none" stroke={teal} strokeWidth={2.6} strokeLinecap="round"/>
          <path d="M8 55H44C52 55 56 62 66 62H84C92 62 96 55 104 55H124" fill="none" stroke={blue} strokeWidth={2.6} strokeLinecap="round"/>
          {/* sgRNA paired with top strand + hairpin scaffold */}
          <path d="M46 43H84C92 43 96 28 86 24C78 21 75 31 82 34" fill="none" stroke={coral} strokeWidth={2.5} strokeLinecap="round"/>
          {/* Cleavage scissors ticks */}
          <path d="M74 34v8M74 58v8" stroke={gold} strokeWidth={2.2} strokeDasharray="2 2"/>
        </g>);
      default:
        return glyph(114, 84, <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 52C12 52 12 22 28 22H44M68 22C82 14 96 22 92 38M76 62C88 68 98 56 92 42"
            stroke={ink} strokeWidth={2.4}/>
          <path d="M26 24c10 0 10 9 0 9s-10 9 0 9s10 9 0 9s-10 9 0 9" stroke={blue} strokeWidth={6}/>
          <path d="M26 24c10 0 10 9 0 9s-10 9 0 9s10 9 0 9s-10 9 0 9" stroke="#a6c1f2" strokeWidth={2}/>
          <path d="M44 22L66 22L66 15L80 26L66 37L66 30L44 30Z" fill="#efeafe" stroke={violet} strokeWidth={2}/>
          <path d="M46 58c0-9 10-9 10 0s10 9 10 0s10-9 10 0" stroke={teal} strokeWidth={6}/>
          <path d="M46 58c0-9 10-9 10 0s10 9 10 0s10-9 10 0" stroke="#8ad3d0" strokeWidth={2}/>
          <circle cx={22} cy={52} r={3.5} fill={blue}/>
          <circle cx={92} cy={40} r={3.5} fill={coral}/>
        </g>);
    }
  },
);

const backbone = 'M4 42 C18 4 31 4 44 42 S70 80 84 42 S110 4 124 42';
const DNA = defineFigurePart(
  'DNA',
  'DNA schematic.',
  z.object({label, kind: z.enum(['helix', 'plasmid', 'chromosome', 'chromatin']).optional()}),
  ({kind = 'helix'}) => {
    switch (kind) {
      case 'plasmid':
        return glyph(96, 92, <g transform="translate(48 46)" fill="none">
          <circle r={33} stroke={blue} strokeWidth={3}/>
          <circle r={26} stroke={teal} strokeWidth={2.4}/>
          <path d="M0 -33A33 33 0 0 1 28.6 -16.5" stroke={coral} strokeWidth={6.5} strokeLinecap="round"/>
          <path d="M28.6 16.5A33 33 0 0 1 -16.5 28.6" stroke={violet} strokeWidth={6.5} strokeLinecap="round"/>
          <path d="M-32 -8A33 33 0 0 1 -18 -27.5" stroke={gold} strokeWidth={6.5} strokeLinecap="round"/>
        </g>);
      case 'chromosome':
        return glyph(84, 96, <g strokeLinecap="round">
          <path d="M26 12C26 30 34 39 39 44C34 51 24 65 24 84" fill="none" stroke="#dbe7fc" strokeWidth={16}/>
          <path d="M58 12C58 30 50 39 45 44C50 51 60 65 60 84" fill="none" stroke="#dbe7fc" strokeWidth={16}/>
          <path d="M26 12C26 30 34 39 39 44C34 51 24 65 24 84" fill="none" stroke={blue} strokeWidth={16} strokeDasharray="1 13" opacity={0.4}/>
          <path d="M58 12C58 30 50 39 45 44C50 51 60 65 60 84" fill="none" stroke={blue} strokeWidth={16} strokeDasharray="1 13" opacity={0.4}/>
          <path d="M26 12C26 30 34 39 39 44C34 51 24 65 24 84" fill="none" stroke={blue} strokeWidth={2.2}/>
          <path d="M58 12C58 30 50 39 45 44C50 51 60 65 60 84" fill="none" stroke={blue} strokeWidth={2.2}/>
          {/* Centromere */}
          <ellipse cx={42} cy={44} rx={10} ry={6} fill={violet}/>
        </g>);
      case 'chromatin':
        return glyph(132, 74, <g>
          <path d="M8 46C18 46 22 30 32 30S46 48 64 48S82 26 96 26S112 46 124 46"
            fill="none" stroke={blue} strokeWidth={2.8} strokeLinecap="round"/>
          {[[32, 30], [64, 48], [96, 26]].map(([cx, cy], i) => <g key={i}>
            <circle cx={cx} cy={cy} r={12} fill="#efeafe" stroke={violet} strokeWidth={2}/>
            <path d={`M${cx - 10} ${cy - 4}q10 5 20 0M${cx - 10} ${cy + 4}q10 5 20 0`}
              fill="none" stroke={teal} strokeWidth={2.2} strokeLinecap="round"/>
          </g>)}
        </g>);
      default:
        return glyph(128, 84, <g fill="none" strokeLinecap="round">
          {Array.from({length: 15}, (_, i) => {
            const x = 8 + i * 8, dy = Math.sin((x - 4) * Math.PI / 40) * 28;
            return <path key={i} d={`M${x} ${42 - dy}V${42 + dy}`} stroke={i % 2 ? '#6fc4c0' : '#aabcee'} strokeWidth={3}/>;
          })}
          <path d={backbone} stroke={blue} strokeWidth={5}/>
          <path transform="translate(0 84) scale(1 -1)" d={backbone} stroke={teal} strokeWidth={5}/>
        </g>);
    }
  },
);

const RNA = defineFigurePart(
  'RNA',
  'RNA schematic.',
  z.object({label, kind: z.enum(['strand', 'trna', 'hairpin', 'dsrna']).optional()}),
  ({kind = 'strand'}) => {
    switch (kind) {
      case 'trna':
        return glyph(104, 92, <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#aabcee" strokeWidth={2}>
            {[15, 21, 27].map(y => <line key={'a' + y} x1={47} y1={y} x2={57} y2={y}/>)}
            {[56, 62, 68].map(y => <line key={'c' + y} x1={47} y1={y} x2={57} y2={y}/>)}
            {[32, 38].map(x => <line key={'d' + x} x1={x} y1={39} x2={x} y2={47}/>)}
            {[66, 72].map(x => <line key={'t' + x} x1={x} y1={39} x2={x} y2={47}/>)}
          </g>
          <path d="M46 11V37H30A11 11 0 1 0 30 50H46V71A11 11 0 1 0 58 71V50H74A11 11 0 1 0 74 37H58V7"
            stroke={coral} strokeWidth={3.2}/>
          <circle cx={58} cy={7} r={3} fill={gold}/>
          <path d="M47 83v5M52 84v5M57 83v5" stroke={teal} strokeWidth={2.4}/>
        </g>);
      case 'hairpin':
        return glyph(96, 92, <g fill="none" strokeLinecap="round">
          {[42, 50, 58, 66, 74].map((y, i) =>
            <line key={y} x1={41} y1={y} x2={55} y2={y} stroke={[teal, blue, violet, gold, coral][i]} strokeWidth={2.4}/>)}
          <path d="M22 82H39V36A14 14 0 1 1 57 36V82H74" stroke={coral} strokeWidth={3.6} strokeLinejoin="round"/>
        </g>);
      case 'dsrna':
        return glyph(128, 72, <g fill="none" strokeLinecap="round">
          {Array.from({length: 13}, (_, i) => {
            const x = 14 + i * 8.2;
            return <line key={i} x1={x} y1={24} x2={x} y2={48} stroke={i % 2 ? '#8ed5d2' : '#d5c7f7'} strokeWidth={2.8}/>;
          })}
          <path d="M8 24H120" stroke={coral} strokeWidth={4}/>
          <path d="M8 48H120" stroke={violet} strokeWidth={4}/>
        </g>);
      default:
        return glyph(128, 84, <g fill="none" strokeLinecap="round">
          {Array.from({length: 15}, (_, i) => {
            const x = 8 + i * 8, y = 42 - 19 * Math.sin((x - 4) * Math.PI / 40);
            return <path key={i} d={`M${x} ${y}l4 -12`} stroke={[teal, violet, coral, blue][i % 4]} strokeWidth={3}/>;
          })}
          <path d="M4 42 C18 17 31 17 44 42 S70 67 84 42 S110 17 124 42" stroke={coral} strokeWidth={4}/>
        </g>);
    }
  },
);

const Organelle = defineFigurePart(
  'Organelle',
  'Intracellular organelle schematic.',
  z.object({label, kind: z.enum(['chloroplast', 'golgi', 'er', 'lysosome', 'vesicle']).optional()}),
  ({kind = 'chloroplast'}) => {
    switch (kind) {
      case 'golgi':
        return glyph(120, 84, <g>
          {[18, 30, 42, 54].map((y, i) => {
            const pad = i * 4;
            return <path key={y}
              d={`M${20 + pad} ${y + 6}Q60 ${y - 6} ${100 - pad} ${y + 6}C${105 - pad} ${y + 9} ${103 - pad} ${y + 15} ${97 - pad} ${y + 13}Q60 ${y + 3} ${23 + pad} ${y + 13}C${17 + pad} ${y + 15} ${15 + pad} ${y + 9} ${20 + pad} ${y + 6}Z`}
              fill="#fef4de" stroke={gold} strokeWidth={1.8}/>;
          })}
          {[[14, 24, 4.5], [106, 34, 5], [102, 54, 4.5], [20, 60, 4]].map(([cx, cy, r], i) =>
            <circle key={i} cx={cx} cy={cy} r={r} fill="#fceae5" stroke={coral} strokeWidth={1.6}/>)}
        </g>);
      case 'er':
        return glyph(122, 84, <g>
          <path d="M18 18C44 10 80 12 104 20C110 22 108 30 100 29C76 24 44 23 22 29C14 31 12 21 18 18Z"
            fill="#e5edff" stroke={blue} strokeWidth={1.8}/>
          <path d="M14 38C44 30 82 32 108 40C114 42 112 51 102 49C76 44 44 43 18 49C10 51 8 41 14 38Z"
            fill="#e5edff" stroke={blue} strokeWidth={1.8}/>
          <path d="M22 58C48 52 78 53 100 60C106 62 104 70 96 69C74 64 48 63 26 69C18 71 16 61 22 58Z"
            fill="#e5edff" stroke={blue} strokeWidth={1.8}/>
          {/* Bound ribosomes */}
          {[[26, 16], [42, 14], [60, 14], [80, 15], [96, 18], [24, 36], [46, 34], [70, 35], [92, 37], [34, 56], [58, 55], [82, 57]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={2.3} fill={teal}/>)}
        </g>);
      case 'lysosome':
        return glyph(94, 90, <g transform="translate(47 45)">
          <circle r={33} fill="#fceae5" stroke={coral} strokeWidth={2.4}/>
          <circle r={27} fill="#fff5f2" stroke={coral} strokeWidth={1.1} strokeDasharray="4 3" opacity={0.7}/>
          {[[-11, -10], [8, -12], [13, 4], [-13, 8], [0, 2], [2, 15]].map(([cx, cy], i) =>
            <path key={i} d={`M${cx - 4} ${cy}a4.5 4.5 0 1 1 6 4l-2-4z`} fill={i % 2 ? violet : gold}/>)}
        </g>);
      case 'vesicle':
        return glyph(94, 90, <g transform="translate(47 45)">
          <circle r={31} fill="#e8f6f5" stroke={teal} strokeWidth={2.2}/>
          <circle r={24} fill="#f7fcfc" stroke={teal} strokeWidth={1.6} strokeDasharray="3 3"/>
          {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i * 30})`}>
            <circle cx={31} cy={0} r={2.6} fill="#82d5d1" stroke={teal} strokeWidth={1}/>
          </g>)}
          {[[-7, -5], [7, -3], [-2, 8], [8, 7]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={3.6} fill={i % 2 ? blue : coral} opacity={0.85}/>)}
        </g>);
      default:
        // chloroplast
        return glyph(122, 76, <g>
          <ellipse cx={61} cy={38} rx={52} ry={28} fill="#dff2e6" stroke="#2f7d57" strokeWidth={2.4}/>
          <ellipse cx={61} cy={38} rx={46} ry={22} fill="#edf8f1" stroke="#2f7d57" strokeWidth={1.2} opacity={0.7}/>
          {/* Stroma lamellae */}
          <path d="M34 38H88M42 29H78M42 47H78" stroke="#2f7d57" strokeWidth={1.6}/>
          {/* Three thylakoid grana stacks */}
          {[32, 61, 90].map((x, s) => <g key={s}>
            {[24, 31, 38, 45, 52].slice(s === 1 ? 0 : 1, s === 1 ? 5 : 4).map(y =>
              <rect key={y} x={x - 10} y={y - 3} width={20} height={5.2} rx={2.6} fill="#4d9a6a" stroke="#2f7d57" strokeWidth={1}/>)}
          </g>)}
        </g>);
    }
  },
);

const Organ = defineFigurePart(
  'Organ',
  'Human organ schematic.',
  z.object({
    label,
    kind: z.enum(['brain', 'heart', 'lung', 'liver', 'kidney', 'stomach', 'intestine', 'skin']).optional(),
  }),
  ({kind = 'brain'}) => {
    switch (kind) {
      case 'heart':
        return glyph(98, 94, <g strokeLinejoin="round" strokeLinecap="round">
          {/* Aorta & pulmonary vessels */}
          <path d="M44 26V14C44 8 60 8 60 16V26" fill="none" stroke={coral} strokeWidth={7}/>
          <path d="M35 28V16" stroke={blue} strokeWidth={6}/>
          <path d="M49 30C42 18 20 22 20 40C20 58 38 72 49 84C60 72 78 58 78 40C78 22 56 18 49 30Z"
            fill="#f7d3c8" stroke={coral} strokeWidth={2.4}/>
          {/* Ventricular septum & coronary branch */}
          <path d="M49 34V74M49 46L33 56M49 52L64 60" fill="none" stroke={coral} strokeWidth={1.6} opacity={0.75}/>
        </g>);
      case 'lung':
        return glyph(114, 92, <g strokeLinejoin="round" strokeLinecap="round">
          {/* Trachea & bronchi */}
          <path d="M57 10V36M57 36L40 48M57 36L74 48" fill="none" stroke={ink} strokeWidth={4.5}/>
          {[16, 22, 28].map(y => <line key={y} x1={53} y1={y} x2={61} y2={y} stroke="white" strokeWidth={1.3}/>)}
          {/* Left & right lobes */}
          <path d="M47 26C31 24 16 40 16 62C16 74 26 80 39 76C46 74 49 66 49 54V32C49 28 48 26 47 26Z"
            fill="#fceae5" stroke={coral} strokeWidth={2.2}/>
          <path d="M67 26C83 24 98 40 98 62C98 74 88 80 75 76C68 74 65 66 65 54V32C65 28 66 26 67 26Z"
            fill="#fceae5" stroke={coral} strokeWidth={2.2}/>
          <path d="M40 48L28 58M40 48L34 66M74 48L86 58M74 48L80 66" fill="none" stroke={coral} strokeWidth={1.6} opacity={0.75}/>
        </g>);
      case 'liver':
        return glyph(116, 78, <g>
          <path d="M16 48C14 26 36 16 68 18C90 19 104 28 102 40C100 50 76 52 56 58C38 64 18 64 16 48Z"
            fill="#f5d5cc" stroke={coral} strokeWidth={2.3} strokeLinejoin="round"/>
          <path d="M62 19L56 57" stroke={coral} strokeWidth={1.6} opacity={0.7}/>
          {/* Gallbladder */}
          <ellipse cx={67} cy={56} rx={7} ry={4.5} fill="#b8e2c8" stroke="#2f7d57" strokeWidth={1.5}/>
        </g>);
      case 'kidney':
        return glyph(94, 92, <g>
          {/* Renal artery/vein & ureter */}
          <path d="M54 40H80" stroke={coral} strokeWidth={3.5} strokeLinecap="round"/>
          <path d="M54 48H80" stroke={blue} strokeWidth={3.5} strokeLinecap="round"/>
          <path d="M54 53C64 56 66 66 66 84" fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round"/>
          {/* Bean-shaped kidney cortex & medulla */}
          <path d="M46 12C24 12 16 28 16 46C16 64 24 80 46 80C60 80 64 68 58 58C54 51 54 41 58 34C64 24 60 12 46 12Z"
            fill="#f5d5cc" stroke={coral} strokeWidth={2.3}/>
          <path d="M44 24C32 24 27 34 27 46C27 58 32 68 44 68" fill="none" stroke={coral} strokeWidth={1.6} strokeDasharray="5 4"/>
        </g>);
      case 'stomach':
        return glyph(104, 92, <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M42 10V26C32 24 18 35 18 52C18 71 36 80 54 76C72 72 80 58 80 44C85 42 90 42 94 45L94 35C84 31 74 34 68 42C63 49 52 50 50 40V10Z"
            fill="#fceae5" stroke={coral} strokeWidth={2.2}/>
          <path d="M30 48q8 8 18 2M32 60q12 7 24-2" fill="none" stroke={coral} strokeWidth={1.4} opacity={0.65}/>
        </g>);
      case 'intestine':
        return glyph(108, 90, <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Outer colon frame */}
          <path d="M22 76V26C22 18 32 18 42 20C54 22 66 18 78 20C88 22 88 30 88 42V72C88 79 74 80 56 80V85"
            stroke="#e8b88a" strokeWidth={13}/>
          <path d="M22 76V26C22 18 32 18 42 20C54 22 66 18 78 20C88 22 88 30 88 42V72C88 79 74 80 56 80V85"
            stroke={gold} strokeWidth={1.8}/>
          {/* Coiled small intestine */}
          <path d="M36 36H70C75 36 75 45 70 45H38C33 45 33 54 38 54H70C75 54 75 63 70 63H42"
            stroke="#f5c9be" strokeWidth={8.5}/>
          <path d="M36 36H70C75 36 75 45 70 45H38C33 45 33 54 38 54H70C75 54 75 63 70 63H42"
            stroke={coral} strokeWidth={1.6}/>
        </g>);
      case 'skin':
        return glyph(120, 82, <g>
          {/* Epidermis, dermis, hypodermis layers */}
          <rect x={10} y={18} width={100} height={14} rx={3} fill="#f6d8c3" stroke={gold} strokeWidth={1.6}/>
          <rect x={10} y={32} width={100} height={24} fill="#fceae5" stroke={coral} strokeWidth={1.5}/>
          <rect x={10} y={56} width={100} height={16} rx={3} fill="#fef4de" stroke={gold} strokeWidth={1.5}/>
          {/* Subcutaneous fat lobules */}
          {[22, 38, 54, 70, 86, 98].map(x =>
            <circle key={x} cx={x} cy={64} r={5} fill="#f8dfa0" stroke={gold} strokeWidth={1}/>)}
          {/* Hair follicle */}
          <path d="M40 50C38 36 39 22 35 8" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round"/>
          <ellipse cx={40} cy={50} rx={4.5} ry={6} fill={ink} opacity={0.7}/>
          {/* Capillary loop */}
          <path d="M72 56V40Q80 34 88 40V56" fill="none" stroke={coral} strokeWidth={1.8}/>
        </g>);
      default:
        // brain
        return glyph(116, 88, <g strokeLinecap="round" strokeLinejoin="round">
          {/* Brainstem & cerebellum */}
          <path d="M56 62V80H66V64" fill="#e8e2f8" stroke={violet} strokeWidth={2}/>
          <ellipse cx={76} cy={63} rx={16} ry={10} fill="#ded5f5" stroke={violet} strokeWidth={1.9}/>
          {/* Cerebrum outline */}
          <path d="M22 48C14 40 18 22 34 18C43 10 64 10 74 17C92 17 100 32 96 46C94 55 86 58 76 58H38C28 58 24 54 22 48Z"
            fill="#efeafe" stroke={violet} strokeWidth={2.3}/>
          {/* Gyri / sulci folds */}
          <path d="M32 32c8-6 18-2 20 5M54 24c10-4 20 2 22 10M30 46c10 4 22-4 32 2M66 44c8-3 16-2 20 4"
            fill="none" stroke={violet} strokeWidth={1.7} opacity={0.75}/>
        </g>);
    }
  },
);

const Membrane = symbol('Membrane', 'Phospholipid bilayer.',
  <g>{[1, -1].map(sign =>
    <g key={sign} transform={`translate(0 42) scale(1 ${sign})`}>
      {Array.from({length: 10}, (_, i) =>
        <g key={i} transform={`translate(${7 + i * 12} 0)`}>
          <path d="M-2 22V12L-4 8V3M2 22V2" stroke="#d79837" strokeWidth={2.4} fill="none" strokeLinecap="round"/>
          <circle cy={26} r={5.3} fill="#82d5d1" stroke={teal}/>
        </g>)}
    </g>)}</g>, 122);

const Nucleus = symbol('Nucleus', 'Cell nucleus.',
  <g stroke={violet}>
    <ellipse cx={54} cy={42} rx={45} ry={36} fill="#efeafe" strokeWidth={2}/>
    <ellipse cx={54} cy={42} rx={40} ry={31} strokeDasharray="10 4" fill="none"/>
    <path d="M24 38q14-28 22-9t19 15t11 16M29 51q-4 12 23 11t-10-19t1-22" fill="none" strokeWidth={3} opacity={0.6}/>
    <circle cx={68} cy={32} r={11} fill="#b199e7"/>
  </g>);

const Mitochondrion = symbol('Mitochondrion', 'Mitochondrion.',
  <g>
    <rect x={8} y={13} width={102} height={48} rx={24} fill="#fceae5" stroke={coral} strokeWidth={2.4}/>
    <path d="M26 21H36V36H44V21H54V38H63V21H73V36H82V21H91A15 16 0 0 1 91 53H80V39H71V53H61V41H52V53H42V39H34V53H26A15 16 0 0 1 26 21Z"
      fill="#f7d3c8" stroke={coral} strokeWidth={1.8} strokeLinejoin="round"/>
    {[[30, 31], [58, 30], [87, 43]].map(([cx, cy], i) =>
      <circle key={i} cx={cx} cy={cy} r={2.2} fill={gold}/>)}
  </g>, 118, 74);

const Ribosome = symbol('Ribosome', 'Ribosome.',
  <g>
    <path d="M18 44C18 19 34 11 54 11C74 11 90 19 90 44C90 50 82 52 72 50C64 48 61 44 54 44C47 44 44 48 36 50C26 52 18 50 18 44Z"
      fill="#d8f0ee" stroke={teal} strokeWidth={2.2} strokeLinejoin="round"/>
    <path d="M36 27c8-4 28-4 36 0" fill="none" stroke={teal} strokeWidth={1.6} strokeLinecap="round" opacity={0.55}/>
    <path d="M24 56C24 49 36 47 54 47C72 47 84 49 84 56C84 68 72 74 54 74C36 74 24 68 24 56Z"
      fill="#e5edff" stroke={blue} strokeWidth={2.2} strokeLinejoin="round"/>
    <path d="M44 37v8M54 36v9M64 37v8" stroke={ink} strokeWidth={1.5} strokeLinecap="round" opacity={0.35}/>
  </g>, 108, 84);

const Plant = defineFigurePart(
  'Plant',
  'Plant structure schematic.',
  z.object({label, kind: z.enum(['leaf', 'root', 'flower', 'seed', 'stoma']).optional()}),
  ({kind = 'leaf'}) => {
    switch (kind) {
      case 'root':
        return glyph(112, 92, <g strokeLinecap="round" fill="none">
          <line x1={12} y1={24} x2={100} y2={24} stroke="#8c6244" strokeWidth={2}/>
          <path d="M56 10V24" stroke="#2f7d57" strokeWidth={4.5}/>
          <path d="M56 24V82M56 36L32 54M56 44L82 60M56 58L36 74M56 64L74 80M42 47L26 48M70 53L88 50"
            stroke="#9c7552" strokeWidth={2.4}/>
        </g>);
      case 'flower':
        return glyph(104, 96, <g transform="translate(52 46)">
          <line x1={0} y1={14} x2={0} y2={44} stroke="#2f7d57" strokeWidth={3.5} strokeLinecap="round"/>
          {[0, 72, 144, 216, 288].map(deg =>
            <ellipse key={deg} cx={0} cy={-20} rx={10} ry={16} transform={`rotate(${deg})`}
              fill="#fceae5" stroke={coral} strokeWidth={1.8}/>)}
          <circle r={11} fill="#ffdf81" stroke={gold} strokeWidth={2}/>
        </g>);
      case 'seed':
        return glyph(108, 92, <g strokeLinecap="round">
          <line x1={12} y1={62} x2={96} y2={62} stroke="#8c6244" strokeWidth={2}/>
          <path d="M54 62C54 74 48 80 44 86M54 68C60 76 64 80 68 84" fill="none" stroke="#9c7552" strokeWidth={2.2}/>
          <ellipse cx={54} cy={60} rx={12} ry={8} fill="#e6c79c" stroke={gold} strokeWidth={2}/>
          <path d="M54 54V26" stroke="#2f7d57" strokeWidth={2.8}/>
          <path d="M54 32C40 20 26 24 30 34C34 42 46 40 54 32Z" fill="#77c294" stroke="#2f7d57" strokeWidth={1.6}/>
          <path d="M54 28C68 16 82 20 78 30C74 38 62 36 54 28Z" fill="#5ca878" stroke="#2f7d57" strokeWidth={1.6}/>
        </g>);
      case 'stoma':
        return glyph(108, 86, <g transform="translate(54 43)">
          {/* Two kidney-shaped guard cells framing central stomatal pore */}
          <path d="M-4 -30C-28 -28 -32 28 -4 30C-14 14 -14 -14 -4 -30Z" fill="#cdebd8" stroke="#2f7d57" strokeWidth={2.2}/>
          <path d="M4 -30C28 -28 32 28 4 30C14 14 14 -14 4 -30Z" fill="#cdebd8" stroke="#2f7d57" strokeWidth={2.2}/>
          <ellipse rx={7} ry={18} fill="#eef7ff" stroke={teal} strokeWidth={1.4} strokeDasharray="3 2.5"/>
          {[[-18, -12], [-20, 0], [-18, 12], [18, -12], [20, 0], [18, 12]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={3} fill="#4d9a6a"/>)}
        </g>);
      default:
        // leaf
        return glyph(124, 82, <g>
          <path d="M16 58C26 20 66 12 108 24C94 60 58 72 16 58Z" fill="#cdebd8" stroke="#2f7d57" strokeWidth={2.2} strokeLinejoin="round"/>
          <path d="M10 62C36 46 68 34 102 26" fill="none" stroke="#2f7d57" strokeWidth={2} strokeLinecap="round"/>
          <path d="M42 46L36 30M62 39L56 23M80 33L74 20M52 43L68 50M72 36L86 42" fill="none" stroke="#2f7d57" strokeWidth={1.4} strokeLinecap="round"/>
        </g>);
    }
  },
);

const Organism = defineFigurePart(
  'Organism',
  'Model organism or host silhouette.',
  z.object({label, kind: z.enum(['human', 'mouse', 'fly', 'worm', 'zebrafish', 'mushroom']).optional()}),
  ({kind = 'human'}) => {
    switch (kind) {
      case 'mouse':
        return glyph(132, 74, <g stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 54C10 52 8 38 18 34" fill="none" stroke={coral} strokeWidth={2}/>
          <ellipse cx={64} cy={44} rx={36} ry={18} fill="#edf2f8"/>
          <circle cx={96} cy={42} r={13} fill="#edf2f8"/>
          <circle cx={88} cy={28} r={7.5} fill="#fceae5" stroke={coral}/>
          <circle cx={102} cy={40} r={2} fill={ink} stroke="none"/>
          <circle cx={109} cy={44} r={2.2} fill={coral} stroke="none"/>
          <path d="M44 60v5M80 60v5" stroke={ink} strokeWidth={2.4}/>
        </g>);
      case 'fly':
        return glyph(112, 84, <g stroke={ink} strokeWidth={1.8}>
          {/* Translucent wings */}
          <ellipse cx={36} cy={30} rx={22} ry={10} transform="rotate(-24 36 30)" fill="#eef7ff" fillOpacity={0.85} stroke={blue}/>
          <ellipse cx={76} cy={30} rx={22} ry={10} transform="rotate(24 76 30)" fill="#eef7ff" fillOpacity={0.85} stroke={blue}/>
          {/* Body: head, thorax, striped abdomen */}
          <ellipse cx={56} cy={58} rx={11} ry={16} fill="#fef4de" stroke={gold}/>
          <path d="M47 54H65M46 61H66M48 68H64" stroke={ink} strokeWidth={1.6}/>
          <ellipse cx={56} cy={38} rx={9} ry={10} fill="#e8c382"/>
          <circle cx={56} cy={24} r={7} fill="#e8c382"/>
          <circle cx={51} cy={23} r={3.2} fill={coral} stroke="none"/>
          <circle cx={61} cy={23} r={3.2} fill={coral} stroke="none"/>
        </g>);
      case 'worm':
        return glyph(132, 72, <g fill="none" strokeLinecap="round">
          <path d="M14 44C28 18 46 18 62 38S98 58 118 28" stroke={teal} strokeWidth={12}/>
          <path d="M14 44C28 18 46 18 62 38S98 58 118 28" stroke="#e4f5f4" strokeWidth={8}/>
          <path d="M22 36C34 22 48 24 62 38S94 52 110 34" stroke={violet} strokeWidth={2} strokeDasharray="4 4"/>
        </g>);
      case 'zebrafish':
        return glyph(136, 72, <g stroke={ink} strokeWidth={1.9} strokeLinejoin="round">
          <polygon points="28,36 10,20 14,36 10,52" fill="#dbe8fd"/>
          <path d="M28 36C44 16 96 16 122 36C96 56 44 56 28 36Z" fill="#eef4ff"/>
          <path d="M40 31H106M38 37H110M42 43H104" stroke={blue} strokeWidth={2} strokeLinecap="round"/>
          <circle cx={106} cy={33} r={2.6} fill={ink} stroke="none"/>
        </g>);
      case 'mushroom':
        return glyph(98, 92, <g stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M38 48H60L64 82H34Z" fill="#fef6e4"/>
          <path d="M14 50C14 20 84 20 84 50Z" fill="#f7c8bc" stroke={coral}/>
          {[[34, 34, 4.5], [52, 28, 5], [66, 38, 4]].map(([cx, cy, r], i) =>
            <circle key={i} cx={cx} cy={cy} r={r} fill="white" stroke="none"/>)}
        </g>);
      default:
        // human silhouette
        return glyph(84, 100, <g fill="#dbe8fd" stroke={blue} strokeWidth={2} strokeLinejoin="round">
          <circle cx={42} cy={18} r={10}/>
          <path d="M24 34C24 30 32 29 42 29C52 29 60 30 60 34L66 58L58 60L54 42V92H45V64H39V92H30V42L26 60L18 58Z"/>
        </g>);
    }
  },
);

const GeneStructure = defineFigurePart(
  'GeneStructure',
  'Eukaryotic gene structure (promoter, exons, introns, UTRs, poly-A). Optional exons count (2-5).',
  z.object({label, exons: z.number().int().min(2).max(5).optional()}),
  ({exons = 3}) => {
    const count = Math.max(2, Math.min(5, exons));
    const exonW = 28, gap = 16;
    const startX = 34;
    const endX = startX + count * exonW + (count - 1) * gap;
    const width = endX + 38;
    return glyph(width, 72, <g>
      {/* Backbone */}
      <line x1={12} y1={42} x2={width - 12} y2={42} stroke={ink} strokeWidth={2.2}/>
      {/* Promoter transcription start arrow */}
      <path d="M22 42V22H36m-5-4 5 4-5 4" fill="none" stroke={teal} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
      {/* Exon blocks + intron carets */}
      {Array.from({length: count}, (_, i) => {
        const x = startX + i * (exonW + gap);
        return <g key={i}>
          <rect x={x} y={32} width={exonW} height={20} rx={4} fill="#dbe8fd" stroke={blue} strokeWidth={1.8}/>
          <text x={x + exonW / 2} y={46} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={blue}>E{i + 1}</text>
          {i < count - 1 && <path d={`M${x + exonW} 42L${x + exonW + gap / 2} 30L${x + exonW + gap} 42`}
            fill="none" stroke="#9db2cd" strokeWidth={1.3} strokeDasharray="3 2"/>}
        </g>;
      })}
      {/* Poly-A tail */}
      <text x={endX + 18} y={46} textAnchor="middle" fontSize={10} fontWeight={700} fill={coral}>AAA</text>
    </g>);
  },
);

const BASE_COLORS: Record<string, string> = {A: coral, T: blue, U: violet, G: teal, C: gold};
const BASE_COMP: Record<string, string> = {A: 'T', T: 'A', U: 'A', G: 'C', C: 'G'};

const BaseSequence = defineFigurePart(
  'BaseSequence',
  'DNA/RNA base-pair strip from sequence string (e.g. "ATGCGA").',
  z.object({label, sequence: z.string().min(1)}),
  ({sequence}) => {
    const clean = sequence.toUpperCase().replace(/[^ATGCU]/g, '').slice(0, 12);
    const bases = clean ? Array.from(clean) : ['A', 'T', 'G', 'C', 'G', 'A'];
    const isRna = bases.includes('U');
    const step = 20;
    const width = Math.max(88, bases.length * step + 34);
    return glyph(width, 76, <g>
      <text x={11} y={24} textAnchor="middle" fontSize={10} fontWeight={700} fill="#506583">5′</text>
      <text x={width - 11} y={24} textAnchor="middle" fontSize={10} fontWeight={700} fill="#506583">3′</text>
      <line x1={18} y1={20} x2={width - 18} y2={20} stroke={ink} strokeWidth={2.2}/>
      <line x1={18} y1={56} x2={width - 18} y2={56} stroke={ink} strokeWidth={2.2}/>
      {bases.map((b, i) => {
        const cx = 25 + i * step;
        const comp = isRna && b === 'A' ? 'U' : (BASE_COMP[b] ?? 'A');
        const cTop = BASE_COLORS[b] ?? blue;
        const cBot = BASE_COLORS[comp] ?? teal;
        const triple = b === 'G' || b === 'C';
        return <g key={i}>
          {/* Hydrogen bond dots */}
          {triple
            ? <path d={`M${cx - 3} 35v6M${cx} 35v6M${cx + 3} 35v6`} stroke="#9db2cd" strokeWidth={1.3}/>
            : <path d={`M${cx - 2} 35v6M${cx + 2} 35v6`} stroke="#9db2cd" strokeWidth={1.3}/>}
          <rect x={cx - 7.5} y={13} width={15} height={16} rx={3} fill={cTop}/>
          <text x={cx} y={25} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="white">{b}</text>
          <rect x={cx - 7.5} y={47} width={15} height={16} rx={3} fill={cBot}/>
          <text x={cx} y={59} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="white">{comp}</text>
        </g>;
      })}
    </g>);
  },
);

const PhyloTree = defineFigurePart(
  'PhyloTree',
  'Phylogenetic cladogram tree with optional 3-5 taxa names.',
  z.object({label, taxa: z.array(z.string()).optional()}),
  ({taxa}) => {
    const leaves = (taxa?.length ? taxa.slice(0, 5) : ['A', 'B', 'C', 'D']).map(s => s.length > 9 ? s.slice(0, 8) + '…' : s);
    const n = Math.max(2, leaves.length);
    const rowH = 20;
    const h = n * rowH + 16;
    const maxLen = Math.max(...leaves.map(s => s.length));
    const labelW = Math.max(26, maxLen * 7.5 + 10);
    const treeRight = 96;
    const width = Math.ceil(treeRight + labelW + 8);
    const ys = leaves.map((_, i) => 16 + i * rowH);
    // Clean pectinate/balanced cladogram connecting bottom-up
    const lines: [number, number, number, number][] = [];
    let curX = treeRight - 22;
    let curY = ys[0];
    for (let i = 1; i < n; i++) {
      const nextX = Math.max(16, treeRight - 20 - i * 16);
      lines.push([nextX, curY, curX, curY]);
      lines.push([nextX, ys[i], treeRight, ys[i]]);
      lines.push([nextX, curY, nextX, ys[i]]);
      curY = (curY + ys[i]) / 2;
      curX = nextX;
    }
    lines.push([treeRight - 22, ys[0], treeRight, ys[0]]);
    lines.push([6, curY, curX, curY]);
    return glyph(width, h, <g>
      {lines.map(([x1, y1, x2, y2], i) =>
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeWidth={2} strokeLinecap="round"/>)}
      {leaves.map((name, i) => <g key={i}>
        <circle cx={treeRight} cy={ys[i]} r={3} fill={blue}/>
        <text x={treeRight + 7} y={ys[i] + 4} fontSize={11.5} fontWeight={600} fill={ink}>{name}</text>
      </g>)}
    </g>);
  },
);

const EcoPyramid = defineFigurePart(
  'EcoPyramid',
  'Ecological trophic energy pyramid with optional tier labels (bottom to top).',
  z.object({label, tiers: z.array(z.string()).optional()}),
  ({tiers: rawTiers}) => {
    const tiers = (rawTiers?.length ? rawTiers.slice(0, 4) : ['Producers', 'Primary', 'Secondary', 'Apex']).slice().reverse();
    const n = tiers.length;
    const colors = [coral, gold, teal, '#3c9c62'].slice(4 - n);
    const fills = ['#fceae5', '#fef4de', '#dff3f2', '#dff2e6'].slice(4 - n);
    const h = 92, topY = 10, tierH = (h - 18) / n;
    return glyph(156, h, <g>
      {tiers.map((text, i) => {
        const y0 = topY + i * tierH;
        const y1 = y0 + tierH - 2;
        const w0 = 26 + (i / n) * 104;
        const w1 = 26 + ((i + 1) / n) * 104;
        const cx = 78;
        const short = text.length > 10 ? text.slice(0, 9) + '…' : text;
        return <g key={i}>
          <polygon points={`${cx - w0 / 2},${y0} ${cx + w0 / 2},${y0} ${cx + w1 / 2},${y1} ${cx - w1 / 2},${y1}`}
            fill={fills[i]} stroke={colors[i]} strokeWidth={1.6} strokeLinejoin="round"/>
          <text x={cx} y={(y0 + y1) / 2 + 3.5} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={ink}>{short}</text>
        </g>;
      })}
    </g>);
  },
  {aliases: {levels: 'tiers'}},
);

const divisionPhase = z.enum([
  'interphase', 'prophase', 'metaphase', 'anaphase', 'telophase', 'cytokinesis',
]).optional();

const CellDivision = defineFigurePart(
  'CellDivision',
  'Mitosis / cell division phase schematic (interphase, prophase, metaphase, anaphase, telophase, cytokinesis).',
  z.object({label, phase: divisionPhase}),
  ({phase = 'metaphase'}) => {
    const centrosome = (cx: number, cy: number) => (
      <g>
        <circle cx={cx} cy={cy} r={3.2} fill={gold} stroke="#a87014" strokeWidth={1.1}/>
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
          const rad = (a * Math.PI) / 180;
          return <line key={a} x1={cx + Math.cos(rad) * 4.2} y1={cy + Math.sin(rad) * 4.2}
            x2={cx + Math.cos(rad) * 7.8} y2={cy + Math.sin(rad) * 7.8}
            stroke={gold} strokeWidth={1.1} strokeLinecap="round" opacity={0.85}/>;
        })}
      </g>
    );
    const xChrom = (cx: number, cy: number, color: string, rot = 0) => (
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        <path d="M-4 -9C-1.5 -3 -1.5 3 -4 9M4 -9C1.5 -3 1.5 3 4 9"
          fill="none" stroke={color} strokeWidth={2.7} strokeLinecap="round"/>
        <circle cx={0} cy={0} r={1.8} fill={gold}/>
      </g>
    );
    const vChrom = (cx: number, cy: number, dir: -1 | 1, color: string) => (
      <g transform={`translate(${cx} ${cy})`}>
        <path d={`M${dir * 6} -6L${-dir * 3} 0L${dir * 6} 6`}
          fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={-dir * 3} cy={0} r={1.6} fill={gold}/>
      </g>
    );
    switch (phase) {
      case 'interphase':
        return glyph(132, 92, <g>
          <ellipse cx={66} cy={46} rx={52} ry={37} fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
          <circle cx={62} cy={47} r={22} fill="#efeafe" stroke={violet} strokeWidth={2}/>
          <circle cx={68} cy={43} r={5.5} fill="#b199e7"/>
          <path d="M48 44c5-7 12-5 15 2s10 7 13-1M50 56c6-4 12 2 18-3"
            fill="none" stroke={violet} strokeWidth={1.6} strokeLinecap="round" opacity={0.8}/>
          {centrosome(94, 30)}
          {centrosome(101, 41)}
        </g>);
      case 'prophase':
        return glyph(132, 92, <g>
          <ellipse cx={66} cy={46} rx={52} ry={37} fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
          {/* Fragmenting nuclear envelope */}
          <circle cx={66} cy={46} r={24} fill="#efeafe" fillOpacity={0.55} stroke={violet} strokeWidth={1.8} strokeDasharray="6 4.5"/>
          {/* Early spindle fibers from separating centrosomes */}
          <path d="M31 32L52 40M31 32L50 52M101 60L80 52M101 60L82 40" stroke={gold} strokeWidth={1.1} opacity={0.7}/>
          {centrosome(29, 31)}
          {centrosome(103, 61)}
          {xChrom(56, 39, violet, -18)}
          {xChrom(75, 43, coral, 22)}
          {xChrom(64, 57, blue, 8)}
        </g>);
      case 'anaphase':
        return glyph(136, 92, <g>
          {/* Elongated cell */}
          <ellipse cx={68} cy={46} rx={61} ry={35} fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
          {/* Spindle fibers */}
          {[28, 46, 64].map(y => <g key={y} stroke={gold} strokeWidth={1.1} opacity={0.72}>
            <line x1={21} y1={46} x2={44} y2={y}/>
            <line x1={115} y1={46} x2={92} y2={y}/>
          </g>)}
          <path d="M26 46Q68 20 110 46M26 46Q68 72 110 46" fill="none" stroke={gold} strokeWidth={1} strokeDasharray="3 3" opacity={0.5}/>
          {centrosome(19, 46)}
          {centrosome(117, 46)}
          {/* Sister chromatids moving to opposite poles */}
          {vChrom(46, 28, 1, violet)}
          {vChrom(43, 46, 1, blue)}
          {vChrom(46, 64, 1, coral)}
          {vChrom(90, 28, -1, violet)}
          {vChrom(93, 46, -1, blue)}
          {vChrom(90, 64, -1, coral)}
        </g>);
      case 'telophase':
        return glyph(138, 92, <g>
          {/* Cleavage furrow pinching cell */}
          <path d="M10 46C10 20 26 11 45 12C57 13 62 28 69 28C76 28 81 13 93 12C112 11 128 20 128 46C128 72 112 81 93 80C81 79 76 64 69 64C62 64 57 79 45 80C26 81 10 72 10 46Z"
            fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
          {/* Midbody remnant fibers */}
          <line x1={55} y1={43} x2={83} y2={43} stroke={gold} strokeWidth={1.1} strokeDasharray="2.5 2.5" opacity={0.6}/>
          <line x1={55} y1={49} x2={83} y2={49} stroke={gold} strokeWidth={1.1} strokeDasharray="2.5 2.5" opacity={0.6}/>
          {/* Re-forming daughter nuclei */}
          <circle cx={38} cy={46} r={16} fill="#efeafe" fillOpacity={0.75} stroke={violet} strokeWidth={1.8} strokeDasharray="5 3.5"/>
          <circle cx={100} cy={46} r={16} fill="#efeafe" fillOpacity={0.75} stroke={violet} strokeWidth={1.8} strokeDasharray="5 3.5"/>
          <path d="M31 41c4-5 10-3 12 2M30 51c5-3 10 3 14-1" fill="none" stroke={violet} strokeWidth={1.7} strokeLinecap="round"/>
          <path d="M93 41c4-5 10-3 12 2M92 51c5-3 10 3 14-1" fill="none" stroke={violet} strokeWidth={1.7} strokeLinecap="round"/>
          {centrosome(20, 31)}
          {centrosome(118, 31)}
        </g>);
      case 'cytokinesis':
        return glyph(138, 92, <g>
          {[35, 103].map((cx, idx) => <g key={idx}>
            <circle cx={cx} cy={46} r={29} fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
            <circle cx={cx} cy={48} r={13} fill="#efeafe" stroke={violet} strokeWidth={1.8}/>
            <circle cx={cx + 3} cy={45} r={3.5} fill="#b199e7"/>
            <path d={`M${cx - 6} 50c4-4 8 2 12-2`} fill="none" stroke={violet} strokeWidth={1.4} strokeLinecap="round"/>
            {centrosome(cx + (idx === 0 ? -12 : 12), 29)}
          </g>)}
        </g>);
      default:
        // metaphase
        return glyph(134, 92, <g>
          <ellipse cx={67} cy={46} rx={55} ry={37} fill="#f2f7fe" stroke={blue} strokeWidth={2.2}/>
          {/* Equatorial / metaphase plate guide */}
          <line x1={67} y1={13} x2={67} y2={79} stroke="#9eb2cb" strokeWidth={1.2} strokeDasharray="3.5 3.5"/>
          {/* Symmetrical spindle fibers */}
          {[26, 46, 66].map(y => <g key={y} stroke={gold} strokeWidth={1.15} opacity={0.75}>
            <line x1={22} y1={46} x2={67} y2={y}/>
            <line x1={112} y1={46} x2={67} y2={y}/>
          </g>)}
          <path d="M22 46Q67 16 112 46M22 46Q67 76 112 46" fill="none" stroke={gold} strokeWidth={1} opacity={0.5}/>
          {centrosome(20, 46)}
          {centrosome(114, 46)}
          {/* Chromosomes aligned on metaphase plate */}
          {xChrom(67, 26, violet, 90)}
          {xChrom(67, 46, blue, 90)}
          {xChrom(67, 66, coral, 90)}
        </g>);
    }
  },
);

export const biology = [
  Virus, Bacterium, Cell, CellDivision, Organelle, Organ, Plant, Organism, Nucleus, DNA, RNA, Protein, Membrane, Ribosome, Mitochondrion,
  GeneStructure, BaseSequence, PhyloTree, EcoPyramid,
];
