import React from 'react';

// Original procedural woodcut illustration. No external game assets.
export default function Newsroom({ year = '1690', printing = false, compact = false }) {
  const modern = Number(year) >= 1900;
  return <svg className={`newsroom ${printing ? 'is-printing' : ''} ${compact ? 'compact' : ''}`} viewBox="0 0 1200 330" role="img" aria-label={`${year}年编辑部木刻风插画，记者伏案，排字工工作，印刷机等待开动`}>
    <defs>
      <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 7L7 0M6 8L8 6" stroke="currentColor" strokeWidth=".65" opacity=".25" /></pattern>
      <pattern id="brick" width="56" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H56M0 24H56M28 0V12M0 12H56M10 12V24M46 12V24" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".35" /></pattern>
      <pattern id="wood" width="120" height="17" patternUnits="userSpaceOnUse"><path d="M0 2H120M4 12Q50 6 116 12M25 16L91 15" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".4" /></pattern>
      <pattern id="type" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M1 2H8M1 4H7M1 6H9" stroke="currentColor" strokeWidth=".5" opacity=".55" /></pattern>
      <g id="window"><path d="M0 100V20Q30-20 60 20V100Z" fill="#e9dcb8" stroke="currentColor" strokeWidth="2"/><path d="M30 1V100M0 44H60M0 75H60" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M5 19L25 4V38H5ZM35 4L55 19V38H35Z" fill="url(#hatch)"/><path d="M-6 103H66" stroke="currentColor" strokeWidth="5"/></g>
      <g id="book"><rect width="9" height="32" fill="#d0b990" stroke="currentColor"/><path d="M2 5H7M2 26H7" stroke="currentColor"/></g>
      <g id="sheet"><path d="M0 0L67 2L65 48L-2 46Z" fill="#f2e9d4" stroke="currentColor"/><path d="M6 8H58M6 12H58" stroke="currentColor" strokeWidth="2"/><path d="M6 18H29V38H6ZM35 18H58V38H35" fill="url(#type)"/></g>
    </defs>
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M0 140H1200M20 140V70L70 37L120 70V140M142 140V95L190 61L235 95V140M1000 140V60L1054 30L1108 60V140M1124 140V89L1160 61L1196 89V140" opacity=".26"/>
      <path d="M20 76H120M40 90V120M70 90V120M100 90V120M1020 70V113M1045 70V113M1070 70V113M1095 70V113M155 108H222" opacity=".26"/>
      <path d="M40 37V15H52V46M1068 37V4H1080V44M160 76V46H173V67" opacity=".26"/>
      <path d="M25 24q15-20 30-10M1090 17q20-18 44-5" opacity=".2"/>
    </g>
    <g stroke="currentColor" strokeLinejoin="round">
      <path d="M142 53L194 16H1005L1053 53Z" fill="#796a53" strokeWidth="2"/>
      <path d="M162 55H1034V281H162Z" fill="#d6c3a0" strokeWidth="3"/>
      <path d="M162 55H1034V281H162Z" fill="url(#brick)"/>
      <path d="M156 54H1042V65H156Z" fill="#a48c66" strokeWidth="2"/>
      <path d="M180 69H1019V278H180Z" fill="#dfcba6" strokeWidth="2"/>
      <path d="M179 251H1020V284H179Z" fill="url(#wood)"/>
      <path d="M179 284L128 317H1070L1020 284Z" fill="#b59a71" strokeWidth="2"/>
      <path d="M128 317H1070M170 292H1030M153 301H1047M220 284L193 317M380 284L365 317M550 284V317M725 284L735 317M900 284L925 317" fill="none" opacity=".6"/>
      <use href="#window" x="209" y="89"/><use href="#window" x="388" y="89"/><use href="#window" x="724" y="89"/><use href="#window" x="915" y="89"/>
      <path d="M505 70V279M512 70V279M679 70V279M686 70V279" strokeWidth="4"/>
      <path d="M180 70H1018M180 77H1018" strokeWidth="2"/>
      <g transform="translate(537 87)"><rect width="112" height="48" fill="#f1e2bf" strokeWidth="2"/><text x="56" y="20" textAnchor="middle" fontFamily="Georgia,serif" fontSize="16" fontWeight="bold" fill="currentColor" stroke="none">EXTRA! EXTRA!</text><path d="M9 26H103M9 30H103"/><text x="56" y="42" textAnchor="middle" fontFamily="Georgia,serif" fontSize="9" fill="currentColor" stroke="none">TRUTH · IN TYPE · SINCE 1690</text></g>
      <g transform="translate(289 89)"><rect width="64" height="98" fill="#a38d68" strokeWidth="2"/><path d="M0 35H64M0 70H64" strokeWidth="3"/>{Array.from({length:6}, (_,i) => <use key={i} href="#book" x={3+i*10} y="3"/>)}{Array.from({length:5}, (_,i) => <use key={i} href="#book" x={5+i*11} y="38"/>)}</g>
      <g transform="translate(212 192)"><path d="M0 17H140V28H0ZM10 28V86H19V28M121 28V86H130V28" fill="#8d7351" strokeWidth="2"/><path d="M22 0H104V17H22Z" fill="#b99c72"/><path d="M25 3H100V14H25Z" fill="url(#type)"/><path d="M28 2L97-7L106 5L32 12Z" fill="#e7d8b8"/><path d="M35 2L94-3"/><path d="M111-8L127-8L125 17H113Z" fill="#98815e"/><path d="M119-10L134-38M121-13L141-31" strokeWidth="2"/></g>
      <g className="worker writer" transform="translate(371 174)"><path d="M-20 46L-27 97H-16L-7 55M-7 48L2 97H14L7 45" fill="#6f6450" strokeWidth="2"/><path d="M-28 3Q-45 20-43 46L-4 49L4 14Z" fill="#a79978" strokeWidth="2"/><path d="M-29 14L-54 37L-81 26L-85 32L-52 46L-16 27" fill="#d2b693" strokeWidth="2"/><ellipse cx="-17" cy="-9" rx="14" ry="18" fill="#e5c59d" strokeWidth="2"/><path d="M-33-12Q-36-34-12-31Q5-27-3-11L-9-18L-19-16Z" fill="#605543"/><path d="M-7-7L-2-3L-9 0M-23-5H-20"/><path d="M-37 50H5M-39 53V97M5 53V97" strokeWidth="4"/></g>
      <g transform="translate(406 216)"><path d="M0 0H75V10H0ZM7 10V62M69 10V62" fill="#a38d68" strokeWidth="3"/><use href="#sheet" x="5" y="-15" transform="rotate(-7 35 0)"/></g>
      <g className="worker typesetter" transform="translate(580 181)"><path d="M-13 42L-18 99H-6L1 50L11 99H23L15 41Z" fill="#6f6450" strokeWidth="2"/><path d="M-18 1Q-30 17-21 50H22L20 3Z" fill="#c4b28d" strokeWidth="2"/><path d="M-8 4L-6 44H17L12 2" fill="#82775f"/><path d="M-18 7L-41 24L-55 16L-59 23L-39 34L-10 18M20 8L37 31L48 16L55 20L38 43L14 23" fill="#daba91" strokeWidth="2"/><ellipse cx="1" cy="-14" rx="14" ry="17" fill="#e0be94" strokeWidth="2"/><path d="M-16-20L-9-33H10L18-21Z" fill="#75664e" strokeWidth="2"/><path d="M-20-19H23" strokeWidth="3"/><path d="M5-12H8M9-7L14-4L7-2"/></g>
      <g transform="translate(527 228)"><path d="M0 0H129V11H0ZM9 11V52M119 11V52" fill="#8d7351" strokeWidth="3"/><path d="M3-17H125V0H3Z" fill="#b79d75"/><path d="M8-14H120V-3H8Z" fill="url(#type)"/><path d="M7-14L120-3M36-14V-3M65-14V-3M94-14V-3" strokeWidth="1"/></g>
      <g transform="translate(719 184)"><path d="M0 45H136V57H0ZM8 57V94M126 57V94" fill="#8d7351" strokeWidth="3"/>{modern ? <><path d="M28 15H98L108 44H18Z" fill="#635b4c" strokeWidth="2"/><path d="M35 3H91V23H35Z" fill="#ede0c3"/><path d="M38 8H85M38 13H85M38 18H85"/><path d="M34 28H93V39H34Z" fill="url(#type)"/></> : <><use href="#sheet" x="31" y="-3"/><path d="M8 10H18V43H8Z" fill="#8b7454"/><path d="M11 9L22-15L24 10Z" fill="#ede0c3"/><path d="M92 14H115V43H92Z" fill="#c4aa7b"/><path d="M104 14V-16L119-27" strokeWidth="2"/></>}</g>
      <g className="worker editor" transform="translate(822 168)"><path d="M-1 48L-17 106H-4L11 60L18 106H31L27 44" fill="#655e4e" strokeWidth="2"/><path d="M2 2L-6 47L28 49L35 7" fill="#81785f" strokeWidth="2"/><path d="M7 5L-5 30L-41 26L-43 33L0 41L21 17" fill="#cdb08b" strokeWidth="2"/><ellipse cx="17" cy="-12" rx="14" ry="18" fill="#dfbe95" strokeWidth="2"/><path d="M3-18Q0-37 22-32L33-22L30-10L24-18Z" fill="#655644"/><path d="M4-13H29M13-13V-5M23-13V-5"/><path d="M11 2L15 29L21 0" fill="#e7d8b8"/></g>
      <g className="printing-press" transform="translate(917 186)"><path d="M-17-32H66V-19H-17ZM-5-19V75H5V-19M45-19V75H55V-19M-16 72H67V83H-16Z" fill="#78694f" strokeWidth="3"/><path d="M25-23V21M14 20H43V29H14Z" strokeWidth="5"/><path d="M-13 34H68V45H-13Z" fill="#a18a65" strokeWidth="2"/><path d="M-6 28H59V34H-6Z" fill="#efe0be"/><path d="M26-2H83L93-13" strokeWidth="5" fill="none"/><circle className="press-wheel" cx="28" cy="-35" r="19" fill="none" strokeWidth="3"/><path className="press-spokes" d="M9-35H47M28-54V-16M15-48L41-22M15-22L41-48" strokeWidth="2"/><use className="flying-paper" href="#sheet" x="-4" y="17" transform="scale(.7)"/></g>
      <path d="M141 317H1080M156 326H1057" strokeWidth="2"/>
    </g>
    <g fill="currentColor" fontFamily="Georgia,serif" fontSize="9" letterSpacing="2"><text x="232" y="305">THE NEWS DESK</text><text x="548" y="305">COMPOSING</text><text x="887" y="305">THE PRESS</text></g>
  </svg>;
}
