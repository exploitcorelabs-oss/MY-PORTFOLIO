import type { ReactNode } from 'react';

/**
 * Drawn website screens for the sample concept projects, keyed by slug.
 * An image uploaded in the dashboard replaces the drawing.
 */

const DISPLAY = "'Space Grotesk Variable', sans-serif";
const SANS = "'Manrope Variable', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

function T({
  x,
  y,
  size = 24,
  fill,
  font = SANS,
  weight = 500,
  anchor,
  children,
}: {
  x: number;
  y: number;
  size?: number;
  fill: string;
  font?: string;
  weight?: number;
  anchor?: 'middle' | 'end';
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      fontFamily={font}
      fontWeight={weight}
      textAnchor={anchor}
      letterSpacing={size > 50 ? -size * 0.035 : 0}
    >
      {children}
    </text>
  );
}

function Header({ name, links, ink }: { name: string; links: string[]; ink: string }) {
  return (
    <>
      <T x={130} y={82} size={28} fill={ink} font={DISPLAY} weight={600}>
        {name}
      </T>
      {links.map((link, i) => (
        <T key={link} x={1070 - (links.length - 1 - i) * 130} y={82} size={20} fill={ink} anchor="end">
          {link}
        </T>
      ))}
    </>
  );
}

function Lodge() {
  return (
    <>
      {['#f8b25c', '#f59a50', '#ee7f4b', '#dd6448'].map((fill, i) => (
        <rect key={fill} y={i * 130} width={1200} height={800} fill={fill} />
      ))}
      <circle cx={820} cy={400} r={150} fill="#fff1cf" />
      <path d="M0 470Q180 400 380 455T760 440T1200 400V800H0z" fill="#a8434a" />
      <path d="M0 545Q260 480 520 535T1200 490V800H0z" fill="#6e2c43" />
      <path d="M0 625Q300 580 640 620T1200 590V800H0z" fill="#3a1a33" />
      <g fill="#240f24">
        <path d="M948 620Q962 520 940 440L956 436Q966 480 972 500Q990 460 1012 430L1024 438Q984 510 980 620z" />
        <ellipse cx={930} cy={424} rx={118} ry={24} />
        <ellipse cx={1030} cy={412} rx={98} ry={20} />
        <ellipse cx={980} cy={390} rx={108} ry={22} />
      </g>
      <Header name="Acacia Lodge" links={['Rooms', 'Safaris', 'Book']} ink="#3a1a33" />
      <T x={130} y={240} size={96} fill="#2b1127" font={SERIF} weight={400}>
        Wake up to
      </T>
      <T x={130} y={338} size={96} fill="#2b1127" font={SERIF} weight={400}>
        the plains
      </T>
      <rect x={130} y={660} width={940} height={92} rx={12} fill="#fff6e6" />
      {['Check in', 'Check out', 'Guests'].map((label, i) => (
        <T key={label} x={170 + i * 220} y={714} size={22} fill="#3a1a33">
          {label}
        </T>
      ))}
      <rect x={850} y={676} width={204} height={60} rx={8} fill="#c2483f" />
      <T x={952} y={714} size={22} fill="#fff6e6" weight={700} anchor="middle">
        Find a room
      </T>
    </>
  );
}

function Coffee() {
  return (
    <>
      <rect width={1200} height={800} fill="#efe3d0" />
      <rect x={640} width={560} height={800} fill="#c8553d" />
      <Header name="Highland Roast" links={[]} ink="#33201a" />
      <T x={1070} y={82} size={20} fill="#fbeede" anchor="end">
        Basket 2
      </T>
      <path d="M730 190H1030L1052 236V690Q1052 712 1030 712H730Q708 712 708 690V236z" fill="#33201a" />
      <path d="M730 190H1030L1038 210H722z" fill="#5a3b2e" />
      <rect x={748} y={300} width={264} height={290} rx={6} fill="#efe3d0" />
      <path d="M768 500L836 388L880 448L920 404L992 500z" fill="#2f6b4f" />
      <circle cx={930} cy={360} r={24} fill="#e9a23b" />
      <T x={880} y={552} size={30} fill="#33201a" font={DISPLAY} weight={700} anchor="middle">
        ARABICA 250g
      </T>
      <T x={130} y={262} size={92} fill="#33201a" font={DISPLAY} weight={700}>
        Grown high.
      </T>
      <T x={130} y={356} size={92} fill="#33201a" font={DISPLAY} weight={700}>
        Roasted
      </T>
      <T x={130} y={450} size={92} fill="#33201a" font={DISPLAY} weight={700}>
        slowly.
      </T>
      <rect x={130} y={510} width={220} height={66} rx={33} fill="#33201a" />
      <T x={240} y={551} size={22} fill="#efe3d0" weight={700} anchor="middle">
        Add to basket
      </T>
    </>
  );
}

function Property() {
  const pins: [number, number, string][] = [
    [250, 250, '3 bed'],
    [470, 390, '2 bed'],
    [180, 520, 'Studio'],
  ];
  return (
    <>
      <rect width={1200} height={800} fill="#dfe9e2" />
      <path d="M0 610Q190 560 330 650T640 700V800H0z" fill="#9cc9e0" />
      <rect x={320} y={130} width={170} height={130} rx={10} fill="#b5d8b0" />
      <g stroke="#fff" fill="none" strokeWidth={22}>
        <path d="M-20 330L640 250M120 0L210 640M560 0L420 800M-20 470L640 560" />
        <path d="M300 120L380 560M0 180L600 120" strokeWidth={10} />
      </g>
      {pins.map(([x, y, label], i) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <path d="M-12 20L0 42L12 20z" fill={i === 1 ? '#0f5c4d' : '#fff'} />
          <rect x={-62} y={-28} width={124} height={52} rx={26} fill={i === 1 ? '#0f5c4d' : '#fff'} />
          <T x={0} y={7} size={22} fill={i === 1 ? '#fff' : '#17302a'} weight={700} anchor="middle">
            {label}
          </T>
        </g>
      ))}
      <rect x={640} width={560} height={800} fill="#fbfaf6" />
      <T x={690} y={92} size={37} fill="#17302a" font={DISPLAY} weight={600}>
        Homes near the lake
      </T>
      {(
        [
          ['#f2b8a0', '#a7472f', 'Garden house'],
          ['#a9c6e8', '#2c4f7c', 'City apartment'],
        ] as const
      ).map(([sky, wall, label], i) => (
        <g key={label} transform={`translate(690 ${130 + i * 320})`}>
          <rect width={380} height={226} rx={12} fill={sky} />
          {i === 0 ? (
            <path d="M70 226V126L190 48L310 126V226zM170 226V160H212V226z" fill={wall} fillRule="evenodd" />
          ) : (
            <path
              d="M110 226V38H270V226zM134 62H168V92H134zM212 62H246V92H212zM134 112H168V142H134zM212 112H246V142H212zM134 162H168V192H134zM212 162H246V192H212z"
              fill={wall}
              fillRule="evenodd"
            />
          )}
          <T x={0} y={266} size={26} fill="#17302a" weight={700}>
            {label}
          </T>
        </g>
      ))}
    </>
  );
}

function School() {
  const blocks: [number, number, number, string, string][] = [
    [0, 0, 1, '#5b5bd6', 'Maths'],
    [1, 1, 1, '#e5484d', 'Biology'],
    [2, 0, 2, '#12a594', 'Project'],
    [3, 1, 2, '#f5a524', 'History'],
    [0, 2, 1, '#e5484d', 'Physics'],
    [1, 3, 1, '#5b5bd6', 'English'],
    [2, 3, 1, '#f5a524', 'Art'],
    [0, 3, 1, '#12a594', 'Sport'],
  ];
  return (
    <>
      <rect width={1200} height={800} fill="#f4f4fb" />
      <rect width={290} height={800} fill="#23235b" />
      <T x={120} y={92} size={28} fill="#fff" font={DISPLAY} weight={600}>
        Portal
      </T>
      <rect x={100} y={140} width={170} height={54} rx={10} fill="#5b5bd6" />
      {['Timetable', 'Results', 'Library', 'Messages'].map((item, i) => (
        <T key={item} x={120} y={175 + i * 68} size={22} fill={i ? '#b9b9e6' : '#fff'}>
          {item}
        </T>
      ))}
      <T x={340} y={100} size={50} fill="#23235b" font={DISPLAY} weight={600}>
        This week
      </T>
      {['Mon', 'Tue', 'Wed', 'Thu'].map((day, i) => (
        <T key={day} x={340 + i * 190} y={160} size={22} fill="#6a6a94">
          {day}
        </T>
      ))}
      {[0, 1, 2, 3, 4].map((row) => (
        <path key={row} d={`M340 ${184 + row * 130}H1100`} stroke="#dcdcee" strokeWidth={2} />
      ))}
      {blocks.map(([column, row, span, fill, label]) => (
        <g key={label} transform={`translate(${340 + column * 190} ${194 + row * 130})`}>
          <rect width={174} height={span * 130 - 20} rx={12} fill={fill} />
          <T x={18} y={40} size={24} fill="#fff" weight={700}>
            {label}
          </T>
        </g>
      ))}
    </>
  );
}

function Restaurant() {
  return (
    <>
      <rect width={1200} height={800} fill="#5c1226" />
      <circle cx={880} cy={360} r={300} fill="#f6ead8" />
      <circle cx={880} cy={360} r={214} fill="none" stroke="#dcc9ab" strokeWidth={4} />
      <path d="M730 380Q760 250 890 262T1030 380T900 480T730 380z" fill="#e2872f" />
      <path d="M790 370Q830 300 900 318T970 386T880 430T790 370z" fill="#f4c04e" />
      <g fill="#3f7d3f">
        <ellipse cx={800} cy={300} rx={44} ry={17} transform="rotate(-38 800 300)" />
        <ellipse cx={980} cy={320} rx={44} ry={17} transform="rotate(42 980 320)" />
        <ellipse cx={930} cy={446} rx={40} ry={15} transform="rotate(-12 930 446)" />
      </g>
      <g fill="#c8324a">
        <circle cx={850} cy={350} r={20} />
        <circle cx={918} cy={376} r={18} />
        <circle cx={870} cy={404} r={14} />
      </g>
      <Header name="Mwambao Kitchen" links={[]} ink="#f6ead8" />
      <T x={130} y={270} size={104} fill="#f6ead8" font={SERIF} weight={400}>
        Dinner by
      </T>
      <T x={130} y={376} size={104} fill="#f6ead8" font={SERIF} weight={400}>
        the sea
      </T>
      {['18:30', '19:00', '20:15'].map((time, i) => (
        <g key={time} transform={`translate(${130 + i * 138} 440)`}>
          <rect width={122} height={58} rx={29} fill={i === 1 ? '#e2872f' : 'none'} stroke="#e2872f" strokeWidth={3} />
          <T x={61} y={37} size={22} fill={i === 1 ? '#3a0a17' : '#f6ead8'} weight={700} anchor="middle">
            {time}
          </T>
        </g>
      ))}
    </>
  );
}

function Tickets() {
  return (
    <>
      <rect width={1200} height={800} fill="#ffd400" />
      {Array.from({ length: 31 }, (_, i) => {
        const height = 60 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 420;
        return <rect key={i} x={40 + i * 37} y={400 - height / 2} width={17} height={height} rx={8.5} fill="#ff4d2e" />;
      })}
      <Header name="Front Row" links={['Concerts', 'Theatre', 'Sport']} ink="#141414" />
      <T x={130} y={250} size={128} fill="#141414" font={DISPLAY} weight={700}>
        LIVE THIS
      </T>
      <T x={130} y={366} size={128} fill="#141414" font={DISPLAY} weight={700}>
        FRIDAY
      </T>
      <g transform="translate(650 400) rotate(-7)">
        <path
          d="M0 16Q0 0 16 0H300A22 22 0 0 0 344 0H444Q460 0 460 16V194Q460 210 444 210H344A22 22 0 0 0 300 210H16Q0 210 0 194z"
          fill="#141414"
        />
        <path d="M322 34V178" stroke="#ffd400" strokeWidth={3} strokeDasharray="8 10" />
        <T x={34} y={74} size={42} fill="#ffd400" font={DISPLAY} weight={700}>
          Admit one
        </T>
        <T x={34} y={118} size={22} fill="#fff">
          Row C, seat 14
        </T>
        {[0, 9, 22, 29, 42, 54, 62, 74].map((x, i) => (
          <rect key={x} x={354 + x} y={44} width={i % 3 ? 5 : 9} height={122} fill="#fff" />
        ))}
      </g>
    </>
  );
}

function Fashion() {
  return (
    <>
      <rect width={1200} height={800} fill="#f3d3d6" />
      <rect x={440} width={360} height={800} fill="#e8503a" />
      <rect x={800} width={400} height={800} fill="#274c8f" />
      <path
        d="M560 130Q620 176 680 130L724 160L698 270Q690 320 720 380L800 700H440L520 380Q550 320 542 270L516 160z"
        fill="#fbe9dc"
      />
      <path d="M542 318H698L704 344H536z" fill="#274c8f" />
      <path d="M580 390L548 700M620 390V700M660 390L692 700" stroke="#e6c5b2" strokeWidth={4} />
      <circle cx={1000} cy={330} r={120} fill="#f2b632" />
      <path d="M900 330H1100V560Q1000 610 900 560z" fill="#f3d3d6" />
      <path d="M940 330Q940 220 1000 220T1060 330" fill="none" stroke="#f3d3d6" strokeWidth={16} />
      <T x={130} y={82} size={28} fill="#1c1c1c" font={DISPLAY} weight={600}>
        Kanga Studio
      </T>
      <T x={130} y={260} size={84} fill="#1c1c1c" font={SERIF} weight={400}>
        New
      </T>
      <T x={130} y={346} size={84} fill="#1c1c1c" font={SERIF} weight={400}>
        season
      </T>
      <T x={130} y={410} size={22} fill="#1c1c1c">
        Shop the collection
      </T>
      <path d="M130 424H334" stroke="#1c1c1c" strokeWidth={2} />
    </>
  );
}

function Fitness() {
  const arc = (r: number, part: number) => `${(part * 2 * Math.PI * r).toFixed(0)} 9999`;
  return (
    <>
      <rect width={1200} height={800} fill="#17131f" />
      <g fill="none" strokeWidth={44} strokeLinecap="round" transform="rotate(-90 860 350)">
        {(
          [
            [240, '#ff5c8a', 0.78],
            [182, '#b6f36a', 0.6],
            [124, '#5cc8ff', 0.86],
          ] as const
        ).map(([r, stroke, part]) => (
          <g key={r} stroke={stroke}>
            <circle cx={860} cy={350} r={r} opacity={0.16} />
            <circle cx={860} cy={350} r={r} strokeDasharray={arc(r, part)} />
          </g>
        ))}
      </g>
      <Header name="Pulse" links={[]} ink="#fff" />
      <T x={130} y={240} size={92} fill="#fff" font={DISPLAY} weight={700}>
        Move every
      </T>
      <T x={130} y={334} size={92} fill="#fff" font={DISPLAY} weight={700}>
        day
      </T>
      {(
        [
          ['06:30', 'Morning run', '#ff5c8a'],
          ['12:15', 'Strength', '#b6f36a'],
          ['18:00', 'Yoga', '#5cc8ff'],
        ] as const
      ).map(([time, name, fill], i) => (
        <g key={time} transform={`translate(130 ${380 + i * 84})`}>
          <rect width={390} height={70} rx={12} fill="#2a2436" />
          <rect width={8} height={70} rx={4} fill={fill} />
          <T x={34} y={44} size={22} fill="#b9b2c9">
            {time}
          </T>
          <T x={126} y={44} size={24} fill="#fff" weight={700}>
            {name}
          </T>
        </g>
      ))}
    </>
  );
}

function Architecture() {
  // Isometric boxes: x, y of the front corner, then width, depth and height.
  const box = (x: number, y: number, w: number, d: number, h: number, key: number) => {
    const rx = x + w * 0.866;
    const ry = y - w * 0.5;
    const lx = x - d * 0.866;
    const ly = y - d * 0.5;
    return (
      <g key={key}>
        <path d={`M${x} ${y}L${rx} ${ry}V${ry - h}L${x} ${y - h}z`} fill="#c9c2b4" />
        <path d={`M${x} ${y}L${lx} ${ly}V${ly - h}L${x} ${y - h}z`} fill="#8f8a80" />
        <path d={`M${x} ${y - h}L${rx} ${ry - h}L${rx - d * 0.866} ${ry - d * 0.5 - h}L${lx} ${ly - h}z`} fill="#f7f4ec" />
        {Array.from({ length: Math.floor(h / 46) }, (_, i) => (
          <path
            key={i}
            d={`M${x + 18} ${y - 26 - i * 46}L${rx - 18} ${ry - 6 - i * 46}V${ry - 26 - i * 46}L${x + 18} ${y - 46 - i * 46}z`}
            fill="#2d3b45"
          />
        ))}
      </g>
    );
  };
  return (
    <>
      <rect width={1200} height={800} fill="#e4dfd3" />
      <path d="M420 640L800 420L1200 640L800 860z" fill="#d5cebf" />
      {box(860, 530, 230, 150, 235, 0)}
      {box(700, 610, 190, 170, 120, 1)}
      <circle cx={1010} cy={560} r={30} fill="#6d8b5e" />
      <circle cx={1056} cy={540} r={22} fill="#839f72" />
      <Header name="Forma" links={['Work', 'Studio', 'Contact']} ink="#23292e" />
      <T x={130} y={240} size={88} fill="#23292e" font={DISPLAY} weight={500}>
        Quiet
      </T>
      <T x={130} y={330} size={88} fill="#23292e" font={DISPLAY} weight={500}>
        buildings
      </T>
    </>
  );
}

function Courses() {
  return (
    <>
      <rect width={1200} height={800} fill="#0d4f56" />
      <Header name="Learnly" links={['Browse', 'My courses']} ink="#e8f6f1" />
      <rect x={130} y={130} width={600} height={400} rx={16} fill="#ffb38a" />
      <path d="M130 430Q260 340 400 410T730 370V514Q730 530 714 530H146Q130 530 130 514z" fill="#e4572e" />
      <circle cx={560} cy={230} r={46} fill="#fff3e0" />
      <circle cx={430} cy={330} r={62} fill="#fff" />
      <path d="M412 298L462 330L412 362z" fill="#0d4f56" />
      <rect x={130} y={556} width={600} height={10} rx={5} fill="#2a6c72" />
      <rect x={130} y={556} width={350} height={10} rx={5} fill="#ffb38a" />
      {['Start here', 'Shape and colour', 'Light', 'Your first scene', 'Share it'].map((lesson, i) => (
        <g key={lesson} transform={`translate(770 ${130 + i * 84})`}>
          <rect width={300} height={70} rx={12} fill={i === 2 ? '#e8f6f1' : '#16606a'} />
          <circle cx={36} cy={35} r={13} fill={i < 2 ? '#ffb38a' : 'none'} stroke="#ffb38a" strokeWidth={3} />
          <T x={66} y={43} size={22} fill={i === 2 ? '#0d4f56' : '#e8f6f1'} weight={600}>
            {lesson}
          </T>
        </g>
      ))}
    </>
  );
}

export const CONCEPT_ART: Record<string, () => ReactNode> = {
  'concept-safari-lodge': Lodge,
  'concept-coffee-store': Coffee,
  'concept-property-search': Property,
  'concept-school-portal': School,
  'concept-restaurant-booking': Restaurant,
  'concept-event-tickets': Tickets,
  'concept-fashion-store': Fashion,
  'concept-fitness-studio': Fitness,
  'concept-architecture-studio': Architecture,
  'concept-online-courses': Courses,
};
