import {z} from 'zod/v4';
import {blue, coral, defineFigurePart, glyph, gold, ink, label, teal, violet} from './parts.js';

const Drug = defineFigurePart(
  'Drug',
  'Drug dosage form or carrier (nanoparticle=LNP).',
  z.object({
    label,
    kind: z.enum(['pill', 'capsule', 'syringe', 'iv_bag', 'inhaler', 'nanoparticle']).optional(),
  }),
  ({kind = 'pill'}) => {
    switch (kind) {
      case 'capsule':
        return glyph(108, 72, <g transform="translate(54 36) rotate(-25)">
          <path d="M-28 -14H0V14H-28A14 14 0 0 1 -28 -14Z" fill="#fceae5" stroke={coral} strokeWidth={2.2}/>
          <path d="M0 -14H28A14 14 0 0 1 28 14H0Z" fill="#dbe8fd" stroke={blue} strokeWidth={2.2}/>
          <line x1={0} y1={-14} x2={0} y2={14} stroke={ink} strokeWidth={1.6}/>
        </g>);
      case 'syringe':
        return glyph(132, 64, <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={12} y1={32} x2={34} y2={32} stroke={ink} strokeWidth={2.2}/>
          <line x1={12} y1={22} x2={12} y2={42} stroke={ink} strokeWidth={2.6}/>
          <rect x={34} y={20} width={54} height={24} rx={3} fill="#eef7ff" stroke={ink} strokeWidth={2}/>
          <rect x={48} y={22} width={38} height={20} fill="#bfe7f5"/>
          {[46, 56, 66, 76].map(x => <line key={x} x1={x} y1={20} x2={x} y2={27} stroke={ink} strokeWidth={1.3}/>)}
          <path d="M88 26H98V38H88Z" fill="#dbe8fd" stroke={ink} strokeWidth={1.8}/>
          <line x1={98} y1={32} x2={124} y2={32} stroke={ink} strokeWidth={2}/>
        </g>);
      case 'iv_bag':
        return glyph(84, 102, <g strokeLinejoin="round" strokeLinecap="round">
          <rect x={20} y={14} width={44} height={56} rx={10} fill="#eef7ff" stroke={ink} strokeWidth={2}/>
          <path d="M22 40Q42 44 62 40V60A8 8 0 0 1 54 68H30A8 8 0 0 1 22 60Z" fill="#bfe7f5"/>
          <circle cx={42} cy={22} r={3} fill="white" stroke={ink} strokeWidth={1.5}/>
          <path d="M42 70V84M38 78H46V88H38Z" fill="none" stroke={ink} strokeWidth={1.8}/>
          <path d="M42 88V98" stroke={blue} strokeWidth={2}/>
        </g>);
      case 'inhaler':
        return glyph(94, 92, <g strokeLinejoin="round">
          <rect x={34} y={12} width={22} height={34} rx={3} fill="#dbe8fd" stroke={blue} strokeWidth={2}/>
          <path d="M28 36H62V62C62 72 54 78 44 78H20V60H32V36Z" fill="#eef4ff" stroke={ink} strokeWidth={2.2}/>
          <path d="M16 64L8 60M16 69H6M16 74L8 78" stroke={teal} strokeWidth={1.8} strokeLinecap="round"/>
        </g>);
      case 'nanoparticle':
        return glyph(104, 96, <g transform="translate(52 48)">
          {/* Outer PEGylated lipid bilayer ring */}
          <circle r={34} fill="#eef7f7" stroke={teal} strokeWidth={2.2}/>
          <circle r={26} fill="#ffffff" stroke={teal} strokeWidth={1.5} strokeDasharray="3 3"/>
          {Array.from({length: 14}, (_, i) => <g key={i} transform={`rotate(${i * (360 / 14)})`}>
            <circle cx={34} cy={0} r={3} fill="#82d5d1" stroke={teal} strokeWidth={1.1}/>
            <path d="M37 0q3-2 6 0" fill="none" stroke={violet} strokeWidth={1.3} strokeLinecap="round"/>
          </g>)}
          {/* Encapsulated mRNA / payload */}
          <path d="M-15 -7q7-7 15 0t15 0M-14 6q7-7 14 0t14 0" fill="none" stroke={coral} strokeWidth={2.3} strokeLinecap="round"/>
        </g>);
      default:
        // pill / tablet
        return glyph(88, 84, <g transform="translate(44 42)">
          <circle r={28} fill="#eef4ff" stroke={blue} strokeWidth={2.4}/>
          <circle r={22} fill="none" stroke={blue} strokeWidth={1.1} opacity={0.45}/>
          <line x1={-22} y1={-8} x2={22} y2={8} stroke={blue} strokeWidth={2.2} strokeLinecap="round"/>
        </g>);
    }
  },
);

const MedicalSignal = defineFigurePart(
  'MedicalSignal',
  'Biomedical or pharmacology waveform/curve.',
  z.object({
    label,
    kind: z.enum(['ecg', 'eeg', 'bp', 'spirometry', 'dose_response']).optional(),
  }),
  ({kind = 'ecg'}) => {
    switch (kind) {
      case 'eeg':
        return glyph(168, 84, <g fill="none" strokeLinecap="round">
          <rect x={6} y={6} width={156} height={72} rx={6} fill="#f7fafe" stroke="#cbd7e8"/>
          <path d="M12 24q4-9 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0" stroke={blue} strokeWidth={1.7}/>
          <path d="M12 44q8-12 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0" stroke={violet} strokeWidth={1.8}/>
          <path d="M12 64q14-10 28 0t28 0t28 0t28 0t28 0" stroke={teal} strokeWidth={1.8}/>
        </g>);
      case 'bp':
        return glyph(164, 84, <g>
          <path d="M16 12V72H154" fill="none" stroke="#8194ad" strokeWidth={1.4}/>
          <path d="M18 60L34 22L46 42L52 38L72 60L88 22L100 42L106 38L126 60L142 22"
            fill="none" stroke={coral} strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round"/>
        </g>);
      case 'spirometry':
        return glyph(164, 88, <g>
          <path d="M16 12V76H154" fill="none" stroke="#8194ad" strokeWidth={1.4}/>
          <path d="M18 52q8-10 16 0t16 0L68 18L88 70L104 46q8-10 16 0t16 0"
            fill="none" stroke={teal} strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round"/>
          <line x1={18} y1={18} x2={148} y2={18} stroke={teal} strokeWidth={1} strokeDasharray="3 3" opacity={0.5}/>
        </g>);
      case 'dose_response':
        return glyph(168, 96, <g>
          <path d="M22 10V80H156" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          <path d="M26 76C64 76 74 18 118 18H150" fill="none" stroke={violet} strokeWidth={2.6} strokeLinecap="round"/>
          <line x1={22} y1={47} x2={86} y2={47} stroke={coral} strokeWidth={1.3} strokeDasharray="3 3"/>
          <line x1={86} y1={47} x2={86} y2={80} stroke={coral} strokeWidth={1.3} strokeDasharray="3 3"/>
          <circle cx={86} cy={47} r={3.5} fill={coral}/>
          <text x={86} y={92} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={coral}>EC50</text>
        </g>);
      default:
        // ECG P-QRS-T
        return glyph(172, 84, <g>
          <rect x={6} y={8} width={160} height={68} rx={6} fill="#fff8f7" stroke="#f0d5cf"/>
          <path d="M10 48H32Q38 38 44 48H52L56 56L62 18L68 64L73 48H84Q92 34 100 48H118Q124 38 130 48H138L142 56L148 18L154 64L159 48H164"
            fill="none" stroke={coral} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round"/>
        </g>);
    }
  },
);

const Diagnostic = defineFigurePart(
  'Diagnostic',
  'Clinical diagnostic or assay schematic.',
  z.object({
    label,
    kind: z.enum(['microscope', 'mri', 'xray', 'pcr', 'elisa', 'gel']).optional(),
  }),
  ({kind = 'microscope'}) => {
    switch (kind) {
      case 'mri':
        return glyph(112, 88, <g>
          <rect x={14} y={10} width={84} height={64} rx={18} fill="#eef4ff" stroke={ink} strokeWidth={2.2}/>
          <circle cx={56} cy={42} r={22} fill="white" stroke={blue} strokeWidth={2.4}/>
          <rect x={36} y={50} width={40} height={8} rx={3} fill={teal}/>
          <rect x={24} y={74} width={64} height={6} rx={2} fill={ink}/>
        </g>);
      case 'xray':
        return glyph(94, 94, <g>
          <rect x={12} y={8} width={70} height={78} rx={6} fill="#1f324d" stroke={ink} strokeWidth={2}/>
          {/* Spine & ribcage silhouette */}
          <line x1={47} y1={18} x2={47} y2={74} stroke="#dbe8fd" strokeWidth={4} strokeLinecap="round"/>
          {[28, 38, 48, 58].map(y =>
            <path key={y} d={`M26 ${y + 4}Q47 ${y - 6} 68 ${y + 4}`} fill="none" stroke="#dbe8fd" strokeWidth={2.6} strokeLinecap="round"/>)}
        </g>);
      case 'pcr':
        return glyph(152, 92, <g>
          <path d="M18 12V78H142" fill="none" stroke="#8194ad" strokeWidth={1.5}/>
          <line x1={18} y1={52} x2={138} y2={52} stroke={coral} strokeWidth={1.2} strokeDasharray="4 3"/>
          <path d="M22 74H56C72 74 82 22 106 20H136" fill="none" stroke={teal} strokeWidth={2.4} strokeLinecap="round"/>
          <path d="M22 74H78C94 74 104 28 126 26H136" fill="none" stroke={blue} strokeWidth={2.2} strokeLinecap="round"/>
          <text x={136} y={48} textAnchor="end" fontSize={10} fontWeight={600} fill={coral}>Ct</text>
        </g>);
      case 'elisa':
        return glyph(118, 82, <g>
          <rect x={8} y={10} width={102} height={62} rx={6} fill="#f7fafe" stroke={ink} strokeWidth={2}/>
          {Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, c) => {
            const active = (r + c) % 3 === 0;
            return <circle key={`${r}:${c}`} cx={21 + c * 15} cy={22 + r * 13} r={4.5}
              fill={active ? '#f3b448' : '#e6eef8'} stroke={active ? gold : '#9db2cd'} strokeWidth={1.2}/>;
          }))}
        </g>);
      case 'gel':
        return glyph(112, 92, <g>
          <rect x={10} y={8} width={92} height={76} rx={5} fill="#eef4ff" stroke={ink} strokeWidth={2}/>
          {/* Wells */}
          {[22, 42, 62, 82].map(x => <rect key={x} x={x - 5} y={14} width={10} height={4} rx={1} fill={ink}/>)}
          {/* Ladder & sample bands */}
          {[26, 36, 46, 58, 70].map(y => <rect key={'l' + y} x={17} y={y} width={10} height={3} rx={1} fill={blue}/>)}
          <rect x={37} y={38} width={10} height={4} rx={1} fill={violet}/>
          <rect x={57} y={48} width={10} height={4} rx={1} fill={teal}/>
          <rect x={57} y={62} width={10} height={3} rx={1} fill={teal}/>
          <rect x={77} y={32} width={10} height={4} rx={1} fill={coral}/>
        </g>);
      default:
        // microscope
        return glyph(94, 98, <g stroke={ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M22 86H74M32 86V78H64V86" fill="#eef4ff"/>
          <path d="M58 78C72 68 72 42 54 34" strokeWidth={4}/>
          <g transform="translate(46 34) rotate(-25)">
            <rect x={-6} y={-24} width={12} height={34} rx={2} fill="#dbe8fd"/>
            <rect x={-4} y={10} width={8} height={9} fill={blue}/>
          </g>
          <line x1={26} y1={62} x2={60} y2={62} strokeWidth={3}/>
          <path d="M36 72q8 5 16 0" stroke={teal} strokeWidth={2}/>
        </g>);
    }
  },
);

const Physiology = defineFigurePart(
  'Physiology',
  'Physiological microstructure.',
  z.object({
    label,
    kind: z.enum(['synapse', 'vessel', 'alveolus', 'nephron', 'bone', 'muscle']).optional(),
  }),
  ({kind = 'synapse'}) => {
    switch (kind) {
      case 'vessel':
        return glyph(132, 72, <g>
          <rect x={8} y={16} width={116} height={40} rx={8} fill="#fceae5" stroke={coral} strokeWidth={2.4}/>
          <line x1={10} y1={22} x2={122} y2={22} stroke={coral} strokeWidth={1} opacity={0.45}/>
          <line x1={10} y1={50} x2={122} y2={50} stroke={coral} strokeWidth={1} opacity={0.45}/>
          {[[32, 34, -10], [64, 38, 12], [96, 33, -8]].map(([cx, cy, deg], i) =>
            <ellipse key={i} cx={cx} cy={cy} rx={11} ry={6} transform={`rotate(${deg} ${cx} ${cy})`} fill="#dd624e" stroke={coral} strokeWidth={1.3}/>)}
        </g>);
      case 'alveolus':
        return glyph(112, 92, <g>
          <path d="M56 10V26" stroke={ink} strokeWidth={5} strokeLinecap="round"/>
          <path d="M46 24C28 24 18 38 22 56C25 70 40 78 56 76C72 78 87 70 90 56C94 38 84 24 66 24Z"
            fill="#eef7ff" stroke={blue} strokeWidth={2}/>
          {/* Capillary wrapping bottom */}
          <path d="M16 62C30 82 82 82 96 62" fill="none" stroke={coral} strokeWidth={6} strokeLinecap="round" opacity={0.75}/>
          <text x={44} y={54} fontSize={10.5} fontWeight={700} fill={blue}>O₂</text>
          <text x={66} y={54} fontSize={10.5} fontWeight={700} fill={coral}>CO₂</text>
        </g>);
      case 'nephron':
        return glyph(132, 92, <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Bowman's capsule & glomerulus */}
          <path d="M36 20A16 16 0 1 0 36 52" stroke={gold} strokeWidth={3}/>
          <path d="M14 26H28C34 26 34 44 26 44C20 44 20 32 30 32" stroke={coral} strokeWidth={2.2}/>
          {/* Loop of Henle & collecting duct */}
          <path d="M36 20C50 20 50 38 58 38V74A7 7 0 0 0 72 74V34C72 22 86 22 92 34H106" stroke={gold} strokeWidth={3}/>
          <path d="M106 16V82" stroke={teal} strokeWidth={4.5}/>
        </g>);
      case 'bone':
        return glyph(124, 60, <g>
          <path d="M24 22C16 14 8 20 12 30C8 40 16 46 24 38H100C108 46 116 40 112 30C116 20 108 14 100 22Z"
            fill="#fef9ee" stroke={ink} strokeWidth={2.2} strokeLinejoin="round"/>
        </g>);
      case 'muscle':
        return glyph(136, 72, <g>
          <path d="M10 36C28 16 108 16 126 36C108 56 28 56 10 36Z" fill="#f7d3c8" stroke={coral} strokeWidth={2.2}/>
          {/* Striations */}
          {[36, 48, 60, 72, 84, 96].map(x =>
            <line key={x} x1={x} y1={22} x2={x} y2={50} stroke={coral} strokeWidth={1.6} opacity={0.55}/>)}
          <path d="M24 36H112" stroke={coral} strokeWidth={1.4} strokeDasharray="4 4"/>
        </g>);
      default:
        // synapse
        return glyph(112, 96, <g>
          {/* Presynaptic terminal */}
          <path d="M40 8V22C24 26 20 40 28 48H84C92 40 88 26 72 22V8" fill="#efeafe" stroke={violet} strokeWidth={2.2}/>
          {/* Synaptic vesicles */}
          {[[40, 34], [56, 30], [72, 34]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={6} fill="#dbe8fd" stroke={blue} strokeWidth={1.5}/>)}
          {/* Released neurotransmitters in cleft */}
          {[[38, 56], [49, 59], [60, 55], [70, 59], [54, 52]].map(([cx, cy], i) =>
            <circle key={i} cx={cx} cy={cy} r={2.3} fill={coral}/>)}
          {/* Postsynaptic membrane + receptors */}
          <path d="M20 74Q56 66 92 74V88H20Z" fill="#dff3f2" stroke={teal} strokeWidth={2.2}/>
          {[36, 56, 76].map(x => <rect key={x} x={x - 4} y={66} width={8} height={7} rx={2} fill={blue}/>)}
        </g>);
    }
  },
);

export const medicine = [Drug, MedicalSignal, Diagnostic, Physiology];
