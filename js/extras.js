/* トシガタリの追加機能（試作 v4 由来）：青春時代・思い出画像・年当てクイズ。
   クイズは js/quiz-data.js の独自問題から出題する。出題の組み立ては js/core.js（TGCore）が担当し、
   ここは画面の表示だけを受け持つ。v4 が使っていた外部記録（facts）は使わない。 */
Object.assign(lines,{
 youth:'M2 9l10-5 10 5-10 5L2 9zm4 2v6q6 5 12 0v-6m4-2v8',
 poster:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-6 5 6M10 8a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0',
 quiz:'M8 9a4 4 0 1 1 6 3.5q-2 1-2 3M12 18h.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 share:'M12 15V2m-4.5 4.5L12 2l4.5 4.5M7 10H4v11h16V10h-3',
 download:'M12 3v12l-5-5m5 5 5-5M3 16v5h18v-5'
})
for(const id of ['youth','poster','quiz'])$(id).insertAdjacentHTML('afterbegin',icon(id))
const drop=(id,label,content)=>'<div class="drop"><select class="pick" aria-label="'+label+'" id="'+id+'">'+content+'</select>'+icon('down',15)+'</div>'
const opt=(v,label,sel)=>'<option value="'+v+'" '+(sel?'selected':'')+'>'+esc(label)+'</option>'
const paletteIndex=y=>Math.floor((+y-1950)/10)
const yrOptions=(y,min=1950)=>Array.from({length:2027-min},(_,i)=>2026-i).map(a=>opt(a,a+'年',a===y)).join('')
const chosenYear=y=>{filter='';mode='digest';closePanel();go(y,true)}
const stages=[['小学校',7,6],['中学校',13,3],['高校',16,3],['18歳〜',19,4]]
function youthPanel(current,top=0,b=birth||1990,early=!!read("early",false)){
 openPanel('青春時代',`<div class="split"><label for="ys">生まれ年</label>${drop('ys','生まれ年',yrOptions(b,1900))}</div>
 <label class="checkrow"><input id="early" type="checkbox" ${early?'checked':''}>早生まれ（1月1日〜4月1日）</label>
 <button class="plain" id="applyBirth">自分史にも保存する</button>
 <p class="note" id="gradeNote"></p><div id="stages"></div><div id="schoolYears"></div>`)
 const show=()=>{
  // 学年の計算は core.js（テスト済み）に任せる。[年, 学年の表示] の組にして使う
  const groups=TGCore.schoolYears(+$('ys').value,$('early').checked,y=>!!years[y]).map(st=>st.years.map(o=>[o.year,o.grade]))
  if(!groups[current]?.length)current=[2,1,0,3].find(i=>groups[i].length)
  const same=birth===+$('ys').value&&!!read('early',false)===$('early').checked
  $('applyBirth').hidden=same
  $('gradeNote').textContent=(same?'':'選択中の生まれ年でプレビュー。')+'日本の標準的な進級を想定し、各学年の4月がある年の流行を表示します。'
  $('stages').innerHTML=stages.map(([name],i)=>`<button data-stage="${i}" aria-pressed="${i===current}" ${groups[i].length?'':'disabled'}>${name}</button>`).join('')
  $('schoolYears').innerHTML=(groups[current]||[]).map(([y,i])=>{
   const pal=palettes[paletteIndex(y)],data=years[y],grade=i
   const key=current===0?'game':current===1?'anime':current===2?'drama':'movie'
   return `<div class="timelineItem" style="--from:${pal[1]};--era:${pal[3]}"><button class="memoryRow" data-openyear="${y}"><span><strong>${y}</strong><small>${grade}</small></span>
    <span class="memoryText"><span>${icon('music',16)}${esc(data.music[0])}</span><span>${icon(key,16)}${esc(data[key][0])}</span></span></button>
    <div class="yearActions"><button data-openyear="${y}">この年を見る</button><button data-photo="${y}">${icon('poster',17)}画像にする</button></div></div>`
  }).join('')||'<p>この生まれ年の学生時代は、収録期間（1950〜2026年）の範囲外です。</p>'
 }
 $('stages').onclick=e=>{let el=e.target.closest('[data-stage]');if(el){current=+el.dataset.stage;show()}}
 $('ys').onchange=$('early').onchange=show
 $('applyBirth').onclick=()=>{
  birth=+$('ys').value
  const ok=persist('birth',birth)&&persist('early',$('early').checked)
  go(year);show()
  $('gradeNote').textContent=ok?'生まれ年と早生まれの設定をこのブラウザに保存しました。':'保存に失敗しました。この画面では引き続き確認できます。'
 }
 $('schoolYears').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.openyear)chosenYear(+b.dataset.openyear)
  if(b.dataset.photo){
   const pos=$('sheet').scrollTop,v=+$('ys').value,early=$('early').checked
   posterPanel(+b.dataset.photo,v,()=>youthPanel(current,pos,v,early))
  }
 }
 show();$('sheet').scrollTop=top
}
$('youth').onclick=()=>youthPanel()
function drawPoster(y,age,items,artwork){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350
 const c=canvas.getContext('2d'),[accent,wash,pop,ink]=palettes[paletteIndex(y)]
 const fill=(x,y,w,h,r,color)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
 const font=(size,weight)=>{c.font=weight+' '+size+'px -apple-system, "Helvetica Neue", Arial, "Hiragino Sans", "Noto Sans CJK JP", sans-serif'}
 const write=(str,x,base,size,weight=650,color=ink)=>{font(size,weight);c.fillStyle=color;c.fillText(str,x,base)}
 let gradient=c.createLinearGradient(0,0,940,1100);gradient.addColorStop(0,wash);gradient.addColorStop(1,pop)
 fill(0,0,1080,1350,0,gradient)
 fill(66,66,12,42,6,accent);write('トシガタリ',94,101,39,800)
 write(wareki(y),66,193,38)
 write(String(y),52,370,174,800);write('年',456,365,53)
 if(age!==null){fill(65,409,340,71,36,'#ffffffc9');write(age===0?'生まれた年':age+'歳になる年',99,458,36,700)}
 if(artwork)c.drawImage(artwork,446,81,693,425)
 fill(47,533,986,671,46,'#ffffffed')
 items.forEach(([k,j],i)=>{
  const top=533+167*i,text=years[y][k][j]
  if(i)fill(93,top,890,2,1,wash)
  write(cats[k],94,top+48,31,700,accent)
  const split=size=>{
   font(size,700);let a=['']
   for(const ch of text){if(c.measureText(a.at(-1)+ch).width>892)a.push('');a[a.length-1]+=ch}
   return a
  }
  let size=45,a=split(size)
  while(a.length>2&&size>22)a=split(--size)
  const lh=Math.min(53,Math.floor(98/a.length))
  a.forEach((s,n)=>write(s,94,top+103+size*.36+(n-(a.length-1)/2)*lh,Math.min(size,lh-2),700,'#181d32'))
 })
 write('あの年、なにが流行ってた？',68,1291,36,700)
 write('TOSHI GATARI',739,1291,33,750,accent)
 return canvas.toDataURL('image/png')
}
function posterPanel(y,b= birth,back=null){
 const list=['music','drama','game','word'].map(k=>[k,0])
 const canAge=b&&b<=y
 const name='Toshigatari-'+y+'.png'
 openPanel('思い出画像・'+y+'年',`<div id="posterView">
 <img id="postImage" alt="${y}年の思い出画像" width="1080" height="1350" style="height:auto">
 <div class="sideActions"><a id="savePNG" class="plain" download="${name}">${icon('download',18)}PNG保存</a><button id="sendPNG" class="primary" disabled>${icon('share',18)}共有する</button></div>
 <p id="postStatus" class="mini" role="status">画像を準備しています…</p>
 ${canAge?'<label class="checkrow"><input id="includeAge" type="checkbox" autocomplete="off">画像に年齢を入れる（'+(y-b)+'歳）</label>':''}
 <details id="editPoster"><summary>載せる4項目を選ぶ</summary><div id="posterFields"></div></details>
 ${back?'<button id="backToSchool" class="plain">青春時代に戻る</button>':''}
 </div>`)
 if(back)$('backToSchool').onclick=()=>{cleanup();back()}
 const preview=$('postImage'),link=$('savePNG'),send=$('sendPNG'),status=$('postStatus')
 let file=null,art=null,objectUrl=''
 function cleanup(){
  const old=objectUrl;objectUrl=''
  if(old)setTimeout(()=>URL.revokeObjectURL(old),60000)
 }
 $('sheet').addEventListener('close',cleanup,{once:true})
 function refresh(){
  if(!preview.isConnected)return
  link.removeAttribute('href');send.disabled=true
  try{
   const url=drawPoster(y,canAge&&$('includeAge').checked?y-b:null,list,art)
   preview.src=url;cleanup()
   file=new File([Uint8Array.from(atob(url.split(',')[1]),v=>v.charCodeAt(0))],name,{type:'image/png'})
   objectUrl=URL.createObjectURL(file);link.href=objectUrl
   const supported=!!navigator.share&&!!navigator.canShare?.({files:[file]})
   send.hidden=!supported;send.disabled=!supported
   link.parentElement.style.gridTemplateColumns=supported?'1fr 1fr':'1fr'
   status.textContent=supported?'共有先は次の画面で選べます。':'画像を保存してSNSに投稿できます。スマホでは画像の長押しもお試しください。'
  }catch{status.textContent='このブラウザで画像を作成できませんでした。Safariで開いてください。'}
 }
 send.onclick=async()=>{
  if(!file||send.disabled)return
  send.disabled=true
  try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')status.textContent='共有できませんでした。画像を保存してお使いください。'}finally{send.disabled=false}
 }
 if(canAge){$('includeAge').checked=false;$('includeAge').onchange=refresh}
 const artImage=new Image()
 artImage.onload=()=>{art=artImage;refresh()}
 artImage.onerror=()=>refresh()
 artImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(illustration(paletteIndex(y)).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="735" '))
 const field=(k,i)=>drop('val'+i,(i+1)+'番目の内容',years[y][k].map((v,j)=>opt(j,v,j===list[i][1])).join(''))
 $('posterFields').innerHTML=list.map(([k],i)=>'<div class="editRow">'+drop('kind'+i,(i+1)+'番目の分野',Object.keys(cats).map(key=>opt(key,cats[key],key===k)).join(''))+'<div id="entry'+i+'">'+field(k,i)+'</div></div>').join('')
 $('posterFields').onchange=e=>{
  const i=+e.target.id.slice(-1)
  if(e.target.id.startsWith('kind')){
   const k=e.target.value
   list[i]=[k,0];$('entry'+i).innerHTML=field(k,i)
  }else list[i][1]=+e.target.value
  refresh()
 }
}
$('poster').onclick=()=>posterPanel(year)
/* ===== 年当てクイズ =====
   画面（バナー・4択・ヒント・結果）は v4 のまま。出題データだけを独自問題に差し替えた。
   問題は読み込み時に検査し、形が崩れたものは出題しない（足すだけで増やせるようにするため）。 */
const QUESTIONS=TGCore.validateQuestions(window.TG_QUIZ||[]).ok
let challenge=null,range='',allDecades=true
const periodKey=([a,b])=>a+'-'+b
// 回答後に出す出典リンク。問題ごとに持つ出典（[名前, URL]）を使う
const quizCite=([name,url])=>'<a class="cite" href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">出典：'+esc(name)+'</a>'
// ヒント：その年の音楽・映画・ドラマ・流行語の先頭から、答えの年が書かれていないものを1つ出す
function hintFor(y){
 for(const k of ['music','movie','drama','word']){
  const v=years[y]?.[k]?.[0]
  if(v&&!v.includes(String(y)))return [k,v]
 }
 return null
}
// 「私の青春時代」コース：生まれ年の6〜22年後を、収録範囲に切り詰めた期間
const youthPeriod=()=>birth&&birth+13>=1950&&birth+15<=2026?[Math.max(1950,birth+6),Math.min(2026,birth+22)]:null
function quizIntro(){
 const youth=youthPeriod()
 // 5問を重複なしで作れる期間だけを選べるようにする（問題を足すと自動で増える）
 const periods=TGCore.quickPeriods(QUESTIONS,youth).map(periodKey)
 const canAll=TGCore.canAllEras(QUESTIONS)
 if(!periods.includes(range))range=periods[0]||''
 if(!canAll&&periods.length)allDecades=false
 const label=p=>(youth&&p===periodKey(youth)?'私の青春時代　':'')+p.replace('-','〜')+'年'
 openPanel('年当てクイズ',`<div class="qBanner"><div class="badge">${icon('quiz',18)}4択クイズ</div><h3>あれって、何年だっけ？</h3><p>出典を確かめた出来事から出題。<br>答えたあとに出典を開けます。</p></div>
 <div class="split courses" role="group" aria-label="出題コース">
 <button id="allEras" ${canAll?'':'disabled'}>全年代<span>${TGCore.ALL_ERAS}問</span></button>
 <button id="quickQuiz" ${periods.length?'':'disabled'}>年代を選ぶ<span>${TGCore.QUICK}問</span></button>
 </div>
 <div id="allInfo"><p class="note">1950年代から2020年代まで、各年代から1問ずつ、順番をシャッフルして出題します。</p></div>
 <div id="quickInfo">${periods.length?'<label for="qperiod">出題する年代</label>'+drop('qperiod','出題する年代',periods.map(p=>opt(p,label(p),range===p)).join('')):'<p class="note">年代を選ぶコースは、問題を準備中です。</p>'}</div>
 <button class="primary" id="beginQuiz" ${canAll||periods.length?'':'disabled'}>クイズを始める</button>`)
 function switchCourse(all){
  allDecades=all
  $('allEras').setAttribute('aria-pressed',all)
  $('quickQuiz').setAttribute('aria-pressed',!all)
  $('allInfo').hidden=!all
  $('quickInfo').hidden=all
 }
 $('allEras').onclick=()=>switchCourse(true)
 $('quickQuiz').onclick=()=>switchCourse(false)
 switchCourse(allDecades)
 $('beginQuiz').onclick=()=>{if($('qperiod'))range=$('qperiod').value;startQuiz()}
}
function startQuiz(){
 const [first,last]=allDecades?[1950,2026]:range.split('-').map(Number)
 const picked=TGCore.quizDeck(QUESTIONS,{allEras:allDecades,first,last})
 // 問題が足りず組めないときは、途中で止まらないようコース選択に戻す
 if(!picked){toast('このコースは問題を準備中です');quizIntro();return}
 const deck=picked.map(q=>({answer:q.year,choices:q.choices,headline:esc(q.text),source:q.source,hit:hintFor(q.year)}))
 challenge={deck,position:0}
 quizRound()
}
function quizRound(){
 const {deck,position}=challenge,q=deck[position]
 const score=deck.filter(v=>v.choice===v.answer).length
 if(position===deck.length){
  openPanel('クイズ結果',`<div class="qBanner"><span class="badge">${allDecades?'全年代 ・ 1950〜2026年':range.replace('-','〜')+'年'}</span><div class="bigQ">${score} / ${deck.length}</div><p>${score===deck.length?'全問正解！':score>=deck.length*0.6?'お見事！':'気になる年を振り返ろう。'}</p></div>
  <div class="sideActions"><button class="plain" id="newRange">コースを変更</button><button class="primary" id="again">もう一度</button></div>
  <p class="note">タップすると、その年の流行を見られます。</p>
  ${deck.map(v=>'<button class="reviewLine" data-openyear="'+v.answer+'"><span class="'+(v.choice===v.answer?'':'missed')+'">'+(v.choice===v.answer?'○':'×')+' '+v.answer+'年</span><span>'+v.headline+(v.choice!==v.answer?'<small>選んだ年　'+v.choice+'年</small>':'')+'</span></button>').join('')}`)
  $('again').onclick=startQuiz;$('newRange').onclick=quizIntro
  $('inner').querySelectorAll('[data-openyear]').forEach(btn=>btn.onclick=()=>chosenYear(+btn.dataset.openyear))
  challenge=null;return
 }
 const answered=!!q.choice,correct=q.choice===q.answer
 const hint=q.hit?cats[q.hit[0]]+'の話題　'+esc(q.hit[1]):wareki(q.answer)
 openPanel('年当てクイズ',`
 <div class="qtop"><span>第${position+1}問 ／ ${deck.length}問</span><span>${score}問正解</span></div>
 <div class="track">${deck.map((a,i)=>'<i class="'+(a.choice?a.choice===a.answer?'yes':'no':i===position?'now':'')+'"></i>').join('')}</div>
 <div class="qBanner"><span class="badge">${icon('news',17)}できごと</span>
 <h3>${q.headline}</h3><p>次のうち何年？</p></div>
 <div id="options" class="split">${q.choices.map(y=>'<button data-year="'+y+'" '+(answered?'disabled':'')+' class="'+(answered?(y===q.answer?'yes':y===q.choice?'no':''):'')+'">'+(answered?(y===q.answer?'○ ':y===q.choice?'× ':''):'')+y+'年</button>').join('')}</div>
 ${answered?`<div id="explain" role="status"><b>${correct?'正解！':'正解は'} ${q.answer}年（${wareki(q.answer)}）</b>${hint}${quizCite(q.source)}</div><button class="primary" id="nextQ">${position===deck.length-1?'結果を見る':'次の問題'}</button>`:
 '<button class="plain" id="hintQ">'+(q.hinted?hint:'ヒントを見る')+'</button>'}
 <button id="retryRange" class="resetQuiz">コースを選び直す</button>`)
 if(answered){$('nextQ').onclick=()=>{challenge.position++;quizRound()}}
 else{
  $('options').onclick=e=>{let b=e.target.closest('[data-year]');if(!b||q.choice)return;q.choice=+b.dataset.year;quizRound()}
  $('hintQ').onclick=()=>{q.hinted=true;$('hintQ').innerHTML=hint}
 }
 $('retryRange').onclick=()=>{challenge=null;quizIntro()}
}
$('quiz').onclick=()=>challenge?quizRound():quizIntro()
