const palettes=[
['#98452b','#fff0d6','#f9c89a','#552915','#b95d36','#ffcc79'],
['#266559','#e1f6e9','#93d6c8','#164536','#43ac98','#f7b870'],
['#ad431a','#fff1ce','#ffc075','#65250e','#f67e2c','#fadc64'],
['#a2236a','#ffe9f7','#f3a8d7','#61123e','#fb609a','#54eddc'],
['#5044c7','#eaeaff','#b2b7ff','#231c60','#7668ef','#66eee3'],
['#066d99','#def7ff','#90ddfa','#133e67','#3aaee9','#bcfcff'],
['#6a39ae','#f3eaff','#cfa6fb','#371460','#a267ed','#ffbe5c'],
['#155dc0','#e0f1ff','#8abdfd','#133577','#458bfc','#9bf7cd']
];
function illustration(k){
const [accent,wash,pop,ink,paint,mint]=palettes[k],white='#fffdf7',black='#212443',red='#ff5c79';
const rect=(x,y,w,h,r,f,s=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${black}" stroke-width="${s}"/>`,
o=(x,y,r,f,s=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${black}" stroke-width="${s}"/>`,
p=(d,f,s=0)=>`<path d="${d}" stroke-linejoin="round" fill="${f}" stroke="${black}" stroke-width="${s}"/>`,
seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),
caseBody=(w,h,r,f='url(#shell)')=>rect(-w/2+4,-h/2+7,w,h,r,accent,3)+rect(-w/2,-h/2,w,h,r,f,3)+rect(-w/2+4,-h/2+4,w-8,4,2,'#ffffff88'),
disc=(x,y,r)=>o(x,y,r,black,2)+seq(5,i=>o(x,y,r*.9-i*r*.08,'none',1).replace(black,'#545775'))+o(x,y,r*.35,mint)+o(x,y,r*.12,black),
sunset=rect(-47,-75,94,71,6,'url(#sky)',2)+o(9,-40,15,'#ffef9a')+p('M-46 -32h9v-8h7v-7h7v-6h8v9h7v7h6v7h19v-5h6v-7h6v-7h6v8h6v8h5v26h-92Z','#6e52ac')+p('M-46 -25h8v-6h6v-6h6v-5h6v7h8v6h6v6h9v-5h10v-5h6v-6h6v7h5v5h9v4h7v16h-92Z','#352961')+rect(-46,-21,92,15,2,mint)+seq(4,i=>rect(2-i%2*5,-20+4*i,13+i*2,2,1,white))+p('M-45 -63h8v-4h9v4h6v3h-23M25 -58h5v-4h6v4h6v3H25',white);
let art,angle=-11;
if(k===4){
angle=13;art=caseBody(141,193,18)+rect(-59,-86,118,95,10,black,2)+sunset+o(-53,-45,2,red)+rect(-55,15,28,4,2,'#e0e1ff')+rect(-20,15,7,4,2,mint)+o(-34,44,22,'#28256566')+p('M-41 24h14v12h12v15h-12v12h-14V51h-12V36h12Z','#343456',2)+rect(-39,26,10,2,1,'#888aaf')+o(-34,44,5,black)+o(25,50,11,black,2)+o(47,32,11,black,2)+o(24,48,10,red,2)+o(46,30,10,red,2)+o(22,44,3,'#ffc6cb')+o(43,26,3,'#ffc6cb')+seq(2,i=>rect(-23+24*i,74,16,5,3,black,1))+seq(5,i=>rect(30+i*6,69-i*2,3,15,2,black))
}else if(k===3){
art=caseBody(213,134,13)+rect(-94,-54,188,89,9,white,2)+rect(-93,-24,186,14,0,'#ffbd3f')+rect(-93,-10,186,15,0,red)+rect(-93,5,186,15,0,mint)+rect(-69,-22,138,42,21,black)+rect(-19,-12,38,22,4,'#666584')+[-46,46].map(x=>o(x,-1,17,white)+o(x,-1,10,black)+seq(6,i=>`<g transform="rotate(${60*i} ${x} -1)">${rect(x-2,-13,4,6,1,white)}</g>`)).join('')+p('M-76 66l10-24H66l10 24Z',accent,2)+[-48,-29,29,48].map(x=>o(x,55,4,black)).join('')+rect(-74,-38,135,2,1,black)+seq(4,i=>o(i%2?98:-98,i<2?-58:58,3,black))
}else if(k===2){
art=caseBody(191,153,14)+disc(-13,0,68)+o(73,-50,13,white,2)+p('M73 -50V14L51 48','none',7)+p('M73 -50V14L51 48','none',3).replace(black,white)+rect(39,39,18,17,4,mint,2)+o(76,58,7,black)
}else if(k===1){
angle=5;art=p('M0 -45l-43 -56M0 -45l32 -53','none',5)+rect(-75,75,13,21,4,black)+rect(60,75,13,21,4,black)+`<g transform="translate(0 15)">`+caseBody(204,126,21)+rect(-90,-52,137,104,24,black)+rect(-85,-47,127,94,22,'#bee6db')+seq(6,i=>rect(-72+i*17,-31,17,60,3,[white,'#ffc54b',mint,paint,red,accent][i]))+o(73,-26,14,white,3)+o(73,9,11,white,3)+seq(4,i=>rect(60,30+i*5,25,2,1,black))+'</g>'
}else if(k===0){
art=p('M-85 -54L-60 -86H60L85 -54','none',9)+caseBody(192,128,20)+rect(-84,-49,168,26,8,black)+seq(23,i=>rect(-76+i*7,-44,2,i%3?7:13,0,white))+rect(-10,-48,3,24,1,red)+seq(9,i=>rect(-79,-11+i*7,103,4,2,ink))+o(59,17,27,black)+o(59,17,21,white)+rect(55,-1,6,18,2,accent)
}else if(k===5){
art=caseBody(195,118,19)+rect(-96,-19,192,53,0,'#ffffff44')+rect(-80,-44,38,16,3,white,2)+rect(-31,-42,15,11,3,black)+o(27,6,49,white,2)+o(27,6,43,black)+o(27,6,33,'#60608c')+o(27,6,28,'#191636')+o(27,6,19,'#2c5488')+o(27,6,11,black)+o(16,-6,7,white)+o(39,18,4,mint)+rect(-82,39,32,4,2,white)+rect(-75,-65,29,6,2,white,2)
}else if(k===6){
art=caseBody(109,195,19,black)+rect(-48,-77,96,150,4,'url(#sky)')+o(0,85,6,'#707790')+rect(-11,-88,22,3,2,white)+seq(12,i=>rect(-40+i%3*29,-68+Math.floor(i/3)*31,22,22,6,[white,paint,red,mint][i%4]))+rect(-42,51,84,16,4,'#ffffff99')
}else{
art=rect(-84,-64,168,74,29,accent,3)+rect(-76,-55,152,55,24,ink)+[-35,35].map(x=>rect(x-10,-35,20,69,10,white,3)+rect(x-23,-49,46,38,19,white,3)+o(x,-31,8,black)).join('')+`<g transform="translate(0 40)">`+caseBody(168,83,30)+rect(-18,-26,36,6,3,ink)+o(0,5,4,mint)+'</g>'
}
const star=(x,y,s,f)=>`<g transform="translate(${x} ${y}) scale(${s})">${p('M0 -15Q2 -2 14 0Q2 2 0 15Q-2 2 -14 0Q-2 -2 0 -15',f)}</g>`;
return `<svg viewBox="0 0 400 245" aria-hidden="true"><defs>
<linearGradient id="shell" x2=".3" y2="1"><stop stop-color="${pop}"/><stop offset=".6" stop-color="${paint}"/><stop offset="1" stop-color="${accent}"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#6948bf"/><stop offset=".38" stop-color="#ff829a"/><stop offset=".7" stop-color="#ffcb67"/></linearGradient>
<pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.5" fill="${accent}" opacity=".35"/></pattern></defs>
<circle cx="205" cy="122" r="106" fill="#fff" opacity=".39"/><circle cx="292" cy="112" r="63" fill="url(#dots)"/><circle cx="106" cy="162" r="53" fill="url(#dots)"/>
<path d="M45 178Q-12 152 196 102T366 74" fill="none" stroke="white" stroke-width="2.5" opacity=".73"/>
${star(85,55,1.25,white)+star(314,61,1.3,mint)+star(323,175,.85,white)+star(55,122,.76,paint)+star(118,201,.58,white)+star(344,41,.55,white)+o(98,89,5,mint)+o(302,193,5,paint)+o(72,189,4,white)}
<g transform="translate(202 120) rotate(${angle})" style="filter:drop-shadow(6px 11px 6px ${ink}33)">${art}</g></svg>`
}
