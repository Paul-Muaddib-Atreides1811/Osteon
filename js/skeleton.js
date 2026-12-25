// Region navigator. Right-hand limb bones are drawn once and mirrored.
const SKELETON = (() => {
  const limb = `
    <path d="M176 104 Q150 92 128 101" class="b7"/>
    <path d="M136 106 L163 116 Q164 146 150 158 Q138 136 136 106Z" class="f"/>
    <circle cx="125" cy="111" r="9" class="f"/><path d="M122 116 Q118 150 113 184" class="b8"/><path d="M106 187 L119 189" class="b9"/>
    <path d="M108 196 Q100 226 91 253" class="b5"/><path d="M117 195 Q112 226 100 255" class="b5"/><path d="M89 255 L101 258" class="b6"/>
    <path d="M89 266 L99 269" class="b8"/>
    <path d="M86 274 L76 296 M90 275 L83 301 M94 276 L90 303 M98 276 L97 300 M84 270 L70 281" class="b4"/>
    <path d="M75 299 L70 312 M82 304 L78 319 M90 306 L87 321 M97 303 L96 315 M68 283 L61 291" class="b3"/>
    <path d="M176 262 Q140 246 135 272 Q138 292 154 297 Q150 316 162 327 Q172 322 178 312 L178 303 Q164 302 163 292 Q174 284 176 262Z" class="f"/>
    <circle cx="146" cy="299" r="9" class="f"/><path d="M144 303 L132 308" class="b8"/><path d="M131 306 Q136 360 150 402" class="b10"/><path d="M142 407 Q151 402 161 407" class="b12"/>
    <circle cx="151" cy="399" r="7" class="p"/>
    <path d="M143 420 L161 420" class="b9"/><path d="M154 422 Q154 470 153 509" class="b9"/><path d="M142 426 Q139 470 141 514" class="b4"/>
    <path d="M141 519 L156 519" class="b9"/><path d="M148 526 L143 537" class="b12"/>
    <path d="M139 543 L128 560 M143 545 L135 563 M147 545 L142 564 M151 543 L149 563" class="b4"/>`;
  const ribs = [0,1,2,3,4,5,6].map(i=>{const y=112+i*13,w=[17,24,29,32,33,32,28][i];return `<path d="M180 ${y} Q${180-w*1.25} ${y-5} ${180-w} ${y+13} Q${180-w*.7} ${y+20} 175 ${y+13}" class="r"/>`}).join('');
  const verts = Array.from({length:22},(_,i)=>`<rect x="${i<6?175:i<17?174:172}" y="${76+i*8.2}" width="${i<6?10:i<17?12:16}" height="6.2" rx="2" class="f"/>`).join('');
  const half = ribs+limb;
  // region, label side, label y, target x, y
  const pins=[['shoulder','l',84,122,106],['arm','l',150,116,152],['elbow','l',192,108,190],['forearm','l',228,98,226],['hand','l',340,82,306],
    ['spine','r',70,188,82],['hip','r',262,224,276],['thigh','r',346,222,350],['knee','r',404,214,406],['leg','r',466,212,466],['foot','r',540,216,532]];
  return count => `<svg viewBox="0 0 360 580" role="group" aria-label="Skeleton. Choose a region.">
    <path d="M180 14 Q152 14 153 42 Q154 56 163 60 L166 72 Q180 80 194 72 L197 60 Q206 56 207 42 Q208 14 180 14Z" class="f"/>
    <path d="M163 44 Q170 39 175 46 Q170 53 164 50Z M197 44 Q190 39 185 46 Q190 53 196 50Z M180 51 L176 58 L184 58Z" class="hole"/><path d="M170 66 H190" class="teeth"/>
    ${verts}<g>${half}</g><g transform="translate(360 0) scale(-1 1)">${half}</g>
    <path d="M176 110 H184 L183 158 L180 164 L177 158Z" class="f"/><path d="M169 256 H191 L184 290 H176Z" class="f"/>
    ${pins.map(([r,s,y,tx,ty])=>{const l=s==='l',name=Object.fromEntries(REGIONS)[r],short={hand:'Hand',hip:'Hip',foot:'Foot'}[r]||name;
      return `<a href="#r-${r}" aria-label="${name}, ${count(r)} entries"><rect x="${l?0:264}" y="${y-20}" width="96" height="42" class="hit"/><path d="M${l?74:298} ${y} L${tx} ${ty}" class="lead"/><circle cx="${tx}" cy="${ty}" r="4.5" class="dot"/><text x="${l?4:356}" y="${y+5}" text-anchor="${l?'start':'end'}">${short}</text></a>`}).join('')}</svg>`;
})();
