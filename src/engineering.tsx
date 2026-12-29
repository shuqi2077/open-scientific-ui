import {z} from 'zod/v4';
import {blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet} from './parts.js';

const ControlBlock = defineFigurePart(
  'ControlBlock',
  'Control systems block or response plot.',
  z.object({
    label,
    kind: z.enum(['sum', 'pid', 'plant', 'sensor', 'step_response', 'bode']).optional(),
  }),
  ({kind = 'pid'}) => {
    switch (kind) {
      case 'sum':
        return glyph(78, 78, <g transform="translate(39 39)">
          <circle r={24} fill="#f5f8fe" stroke={ink} strokeWidth={2.2}/>
          <path d="M-16 -16L16 16M16 -16L-16 16" stroke="#b6c3d5" strokeWidth={1.3}/>
          <text x={-13} y={4} textAnchor="middle" fontSize={13} fontWeight={700} fill={teal}>+</text>
          <text x={0} y={18} textAnchor="middle" fontSize={14} fontWeight={700} fill={coral}>−</text>
        </g>, {
          in: {x: 15, y: 39, side: 'left'},
          plus: {x: 15, y: 39, side: 'left'},
          minus: {x: 39, y: 63, side: 'bottom'},
          feedback: {x: 39, y: 63, side: 'bottom'},
          out: {x: 63, y: 39, side: 'right'},
        });
      case 'plant':
        return glyph(108, 68, <g>
          <rect x={12} y={12} width={84} height={44} rx={8} fill="#eef4ff" stroke={blue} strokeWidth={2.2}/>
          <text x={54} y={39} textAnchor="middle" fontSize={16} fontWeight={700} fill={blue}>G(s)</text>
        </g>);
      case 'sensor':
        return glyph(108, 68, <g>
          <rect x={12} y={12} width={84} height={44} rx={8} fill="#dff3f2" stroke={teal} strokeWidth={2.2}/>
          <text x={54} y={39} textAnchor="middle" fontSize={16} fontWeight={700} fill={teal}>H(s)</text>
        </g>);
      case 'step_response':
        return glyph(152, 96, <g>
          <path d="M18 12V82H142" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          <line x1={18} y1={34} x2={138} y2={34} stroke={teal} strokeWidth={1.3} strokeDasharray="4 3"/>
          <path d="M18 82C32 82 36 16 52 18C66 20 68 44 82 40C94 37 98 31 112 34H138"
            fill="none" stroke={blue} strokeWidth={2.4} strokeLinecap="round"/>
        </g>);
      case 'bode':
        return glyph(152, 96, <g>
          <path d="M18 12V82H142" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          <line x1={74} y1={18} x2={74} y2={82} stroke={coral} strokeWidth={1.2} strokeDasharray="3 3"/>
          <path d="M20 26H68C76 26 82 32 90 42L136 78" fill="none" stroke={violet} strokeWidth={2.4} strokeLinecap="round"/>
          <text x={78} y={24} fontSize={10} fontWeight={600} fill={coral}>ωc</text>
        </g>);
      default:
        // PID controller
        return glyph(124, 72, <g>
          <rect x={8} y={12} width={108} height={48} rx={9} fill="#fef4de" stroke={gold} strokeWidth={2.2}/>
          <rect x={16} y={22} width={26} height={28} rx={4} fill="white" stroke={blue} strokeWidth={1.5}/>
          <rect x={49} y={22} width={26} height={28} rx={4} fill="white" stroke={teal} strokeWidth={1.5}/>
          <rect x={82} y={22} width={26} height={28} rx={4} fill="white" stroke={coral} strokeWidth={1.5}/>
          <text x={29} y={41} textAnchor="middle" fontSize={13} fontWeight={700} fill={blue}>P</text>
          <text x={62} y={41} textAnchor="middle" fontSize={13} fontWeight={700} fill={teal}>I</text>
          <text x={95} y={41} textAnchor="middle" fontSize={13} fontWeight={700} fill={coral}>D</text>
        </g>);
    }
  },
);

const SignalProc = defineFigurePart(
  'SignalProc',
  'Signal processing or RF communication schematic.',
  z.object({
    label,
    kind: z.enum(['fft', 'lowpass', 'highpass', 'bandpass', 'constellation', 'antenna']).optional(),
  }),
  ({kind = 'fft'}) => {
    switch (kind) {
      case 'lowpass':
      case 'highpass':
      case 'bandpass': {
        const d = kind === 'lowpass'
          ? 'M18 28H64C76 28 84 42 96 74H136'
          : kind === 'highpass'
            ? 'M18 74H52C64 42 72 28 84 28H136'
            : 'M18 74H42C52 38 60 26 76 26C92 26 100 38 110 74H136';
        return glyph(152, 92, <g>
          <path d="M16 14V78H142" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          <path d={d} fill="none" stroke={teal} strokeWidth={2.5} strokeLinecap="round"/>
          <text x={138} y={88} textAnchor="end" fontSize={10} fill="#506583">f</text>
        </g>);
      }
      case 'constellation':
        return glyph(104, 100, <g transform="translate(52 50)">
          <line x1={-40} y1={0} x2={40} y2={0} stroke="#9db2cd" strokeWidth={1.3}/>
          <line x1={0} y1={-40} x2={0} y2={40} stroke="#9db2cd" strokeWidth={1.3}/>
          {[-27, -9, 9, 27].map(x => [-27, -9, 9, 27].map(y =>
            <circle key={`${x}:${y}`} cx={x} cy={y} r={3.2} fill={blue}/>))}
          <text x={36} y={-5} fontSize={9.5} fontWeight={700} fill="#506583">I</text>
          <text x={5} y={-32} fontSize={9.5} fontWeight={700} fill="#506583">Q</text>
        </g>);
      case 'antenna':
        return glyph(98, 92, <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M49 26V82M36 82L49 44L62 82M41 66H57" stroke={ink} strokeWidth={2.2}/>
          <circle cx={49} cy={24} r={4} fill={coral} stroke="none"/>
          <path d="M34 15A18 18 0 0 0 34 33M64 15A18 18 0 0 1 64 33" stroke={teal} strokeWidth={2}/>
          <path d="M24 9A28 28 0 0 0 24 39M74 9A28 28 0 0 1 74 39" stroke={teal} strokeWidth={1.8} opacity={0.7}/>
        </g>);
      default: {
        // FFT spectrum spikes
        const peaks: [number, number][] = [[28, 18], [44, 54], [62, 12], [80, 38], [98, 10], [116, 26], [130, 8]];
        return glyph(152, 92, <g>
          <path d="M16 14V78H142" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          {peaks.map(([x, h], i) => <g key={i}>
            <line x1={x} y1={78} x2={x} y2={78 - h} stroke={i === 1 || i === 3 ? coral : blue} strokeWidth={2.6} strokeLinecap="round"/>
            <circle cx={x} cy={78 - h} r={3} fill={i === 1 || i === 3 ? coral : blue}/>
          </g>)}
          <text x={138} y={89} textAnchor="end" fontSize={10} fill="#506583">Hz</text>
        </g>);
      }
    }
  },
);

const Mechanical = defineFigurePart(
  'Mechanical',
  'Mechanical or fluid engineering component.',
  z.object({
    label,
    kind: z.enum(['gear', 'piston', 'valve', 'pump', 'heat_exchanger', 'turbine']).optional(),
  }),
  ({kind = 'gear'}) => {
    switch (kind) {
      case 'piston':
        return glyph(98, 96, <g stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M24 14H74V72H24Z" fill="#f4f8fe"/>
          <rect x={28} y={24} width={42} height={18} rx={2} fill="#dbe8fd" stroke={blue}/>
          <line x1={49} y1={42} x2={49} y2={82} strokeWidth={3}/>
          <circle cx={49} cy={82} r={8} fill="#fceae5" stroke={coral}/>
        </g>);
      case 'valve':
        return glyph(112, 76, <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
          <line x1={8} y1={46} x2={26} y2={46}/>
          <line x1={86} y1={46} x2={104} y2={46}/>
          <polygon points="26,28 56,46 26,64" fill="#dbe8fd"/>
          <polygon points="86,28 56,46 86,64" fill="#dbe8fd"/>
          <line x1={56} y1={46} x2={56} y2={16}/>
          <line x1={40} y1={16} x2={72} y2={16} stroke={coral} strokeWidth={3.2}/>
        </g>);
      case 'pump':
        return glyph(104, 88, <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
          <line x1={8} y1={48} x2={28} y2={48}/>
          <path d="M52 24H94V38H74" fill="#dff3f2"/>
          <circle cx={52} cy={48} r={24} fill="#dff3f2" stroke={teal}/>
          <polygon points="44,36 66,48 44,60" fill={teal} stroke="none"/>
        </g>);
      case 'heat_exchanger':
        return glyph(132, 82, <g strokeLinejoin="round" strokeLinecap="round">
          <rect x={18} y={20} width={96} height={42} rx={12} fill="#f4f8fe" stroke={ink} strokeWidth={2}/>
          <path d="M10 32H40L52 50L66 32L80 50L92 32H122" fill="none" stroke={coral} strokeWidth={2.4}/>
          <path d="M40 20V8M92 62V74" stroke={blue} strokeWidth={2.4}/>
        </g>);
      case 'turbine':
        return glyph(98, 92, <g transform="translate(49 46)">
          <circle r={34} fill="#eef4ff" stroke={blue} strokeWidth={1.6} strokeDasharray="5 3"/>
          {[0, 60, 120, 180, 240, 300].map(deg =>
            <path key={deg} transform={`rotate(${deg})`} d="M0 0C6 -10 14 -20 4 -30C-4 -24 -4 -12 0 0Z"
              fill="#8fb0ec" stroke={blue} strokeWidth={1.5}/>)}
          <circle r={8} fill="white" stroke={ink} strokeWidth={2}/>
        </g>);
      default: {
        // meshed spur gear
        return glyph(104, 96, <g transform="translate(52 48)">
          {Array.from({length: 10}, (_, i) =>
            <rect key={i} x={-5} y={-36} width={10} height={11} rx={2} transform={`rotate(${i * 36})`} fill={blue}/>)}
          <circle r={27} fill="#dbe8fd" stroke={blue} strokeWidth={2.2}/>
          <circle r={11} fill="white" stroke={ink} strokeWidth={2.2}/>
        </g>);
      }
    }
  },
);

const Energy = defineFigurePart(
  'Energy',
  'Power generation or electrical grid component.',
  z.object({
    label,
    kind: z.enum(['solar', 'wind_turbine', 'nuclear', 'hydro', 'transformer', 'grid']).optional(),
  }),
  ({kind = 'solar'}) => {
    switch (kind) {
      case 'wind_turbine':
        return glyph(96, 98, <g stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <line x1={48} y1={40} x2={48} y2={88} strokeWidth={3}/>
          <line x1={32} y1={88} x2={64} y2={88}/>
          {[0, 120, 240].map(deg =>
            <path key={deg} transform={`translate(48 40) rotate(${deg})`} d="M0 0L-4 -30L3 -28Z" fill="#dff3f2" stroke={teal}/>)}
          <circle cx={48} cy={40} r={4.5} fill={teal}/>
        </g>);
      case 'nuclear':
        return glyph(112, 92, <g stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M24 80C30 56 32 34 28 24H62C58 34 60 56 66 80Z" fill="#edf2f8"/>
          <path d="M36 16C42 8 56 8 60 16" fill="none" stroke="#9db2cd" strokeWidth={2.2} strokeLinecap="round"/>
          <rect x={68} y={42} width={30} height={38} rx={4} fill="#fef4de" stroke={gold}/>
          <circle cx={83} cy={61} r={8} fill="#ffdf81" stroke={coral} strokeWidth={1.6}/>
        </g>);
      case 'hydro':
        return glyph(124, 88, <g strokeLinejoin="round">
          <rect x={10} y={24} width={44} height={54} fill="#a8dff0"/>
          <polygon points="50,18 68,18 82,78 50,78" fill="#cbd5e1" stroke={ink} strokeWidth={2}/>
          <path d="M74 56H114V78H78Z" fill="#6cb4dc"/>
          <circle cx={86} cy={64} r={9} fill="#eef4ff" stroke={blue} strokeWidth={2}/>
        </g>);
      case 'transformer':
        return glyph(120, 78, <g fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round">
          <path d="M10 18H36a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16H10" stroke={blue}/>
          <line x1={55} y1={14} x2={55} y2={68}/>
          <line x1={63} y1={14} x2={63} y2={68}/>
          <path d="M110 18H82a8 8 0 0 0 0 16a8 8 0 0 0 0 16a8 8 0 0 0 0 16H110" stroke={coral}/>
        </g>);
      case 'grid':
        return glyph(98, 96, <g stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" fill="none">
          <path d="M32 86L49 14L66 86M22 34H76M28 54H70M36 70H62"/>
          <path d="M40 54L58 70M58 54L40 70" strokeWidth={1.5}/>
          <path d="M22 34Q12 42 8 38M76 34Q86 42 90 38" stroke={gold} strokeWidth={1.8}/>
        </g>);
      default:
        // solar PV panel
        return glyph(124, 86, <g strokeLinejoin="round">
          <circle cx={22} cy={20} r={10} fill="#ffdf81" stroke={gold} strokeWidth={1.8}/>
          <polygon points="36,28 112,28 100,66 24,66" fill="#dbe8fd" stroke={blue} strokeWidth={2}/>
          <path d="M55 28L43 66M74 28L62 66M93 28L81 66M30 47H106" stroke={blue} strokeWidth={1.3}/>
          <path d="M62 66V78M46 78H78" stroke={ink} strokeWidth={2.4} strokeLinecap="round"/>
        </g>);
    }
  },
);

export const engineering = [ControlBlock, SignalProc, Mechanical, Energy];
