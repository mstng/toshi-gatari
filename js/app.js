/* トシガタリの画面本体（試作 v4 由来）。年の切り替え・早見表／全項目／年比較・検索・保存済み・自分史を担当する。
   年表は js/years.js が渡す `years` を読む。localStorage は tg.birth / tg.early / tg.view / tg.marks を使う。 */
const $=id=>document.getElementById(id)
const lines={
search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
save:'M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16.5 5 21Z',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1a8 6 0 0 1 16 0v1',
shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3',
prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',close:'M6 6l12 12M6 18L18 6',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
music:'M9 17V5l11-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l11-2',
movie:'M3 9h18v11H3ZM3 9L2 5l18-3 1 4ZM7 5l3 3m3-4 3 3M3 13h18m-13-4 2 4m4-4 2 4',
drama:'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2m4-5 4 5 4-5M18 11v1m0 4v1',
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
game:'M7 6h10q4 0 5 11 0 5-6-1H8q-6 6-6 1Q3 6 7 6M6 11h4m-2-2v4m7-1h.5m2-2h.5',
word:'M9 19l-5 3 1-6A10 9 0 1 1 9 19M7 9h10M7 13h7',
cm:'M4 9h6l10-5v15l-10-5H4Z M6 14l2 6h3l-2-6',
goods:'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
fashion:'M8 3a4 4 0 0 0 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
food:'M2 12h20Q12 30 2 12M8 21h8M5 8l15-6M5 10l16-4',
sports:'M6 3h12q0 12-6 12T6 3ZM12 15v6M7 21h10M6 5H2q0 7 6 7m10-7h4q0 7-6 7',
price:'M5 3l7 9 7-9M5 12h14M5 16h14M12 12v9',
news:'M5 3h16v16a2 2 0 0 1-2 2H4q-2 0-2-2V8h3v11M9 8h8m-8 4h8m-8 4h5',
anime:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20ZM15 5l4 4M4 16l4 4'}
const icon=(key,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[key]}"/></svg>`
const cats={music:'音楽',movie:'映画',drama:'テレビ・ドラマ',anime:'アニメ・マンガ',book:'本・ベストセラー',game:'ゲーム・おもちゃ',cm:'CM・広告',word:'流行語',goods:'ヒット商品',fashion:'ファッション',food:'食べもの',sports:'スポーツ',price:'モノの値段',news:'できごと'}
const colors=['#df345a','#5a4ed4','#127fc4','#db7022','#368661','#714ad7','#ce5349','#00877f','#aa54ba','#cb3768','#ce7720','#1f8d59','#a26b2c','#2962be']
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=(key,f)=>{try{return JSON.parse(localStorage.getItem('tg.'+key))??f}catch{return f}}
const persist=(key,v)=>{try{localStorage.setItem('tg.'+key,JSON.stringify(v));return true}catch{return false}}
let year=Number(location.hash.slice(1)),birth=read('birth',null),saved=new Set(read('marks',[])),filter='',mode=read('view','digest'),other=2006,timer,decade=-1
if(!years[year])year=1996
const wareki=y=>y===2019?'平成31年・令和元年':y===1989?'昭和64年・平成元年':(y>=2020?'令和'+(y-2018):y>=1990?'平成'+(y-1988):'昭和'+(y-1925))+'年'
function toast(msg){$('toast').textContent=msg;$('toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',2100)}
function openPanel(title,html){$('title').textContent=title;$('inner').innerHTML=html;if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0}
const closePanel=()=>$('sheet').close()
$('close').onclick=closePanel
$('sheet').onclick=e=>{if(e.target===$('sheet')&&e.clientY<$('sheet').getBoundingClientRect().top)closePanel()}
for(let id of ['prev','next','close','shuffle'])$(id).insertAdjacentHTML('afterbegin',icon(id,id==='shuffle'?16:21))
$('actions').innerHTML=['search','save','user'].map((id,i)=>{let label=['検索','保存済み','自分史'][i];return `<button id="${id}" aria-label="${label}">${icon(id)}<span>${label}</span></button>`}).join('')
$('decades').innerHTML=palettes.map((_,i)=>`<button data-dec="${i}">${1950+10*i}年代</button>`).join('')
function ruler(){
 const width=$('ruler').clientWidth,unit=Math.min(29,width/13)
 let html=''
 for(let y=1950;y<=2026;y++){
 const off=(y-year)*unit
 if(Math.abs(off)>width/2+25)continue
 let big=!(y%5),on=y===year
 html+='<i class="'+(on?'on':big?'big':'')+'" style="left:calc(50% + '+off+'px)">'+(on||big&&Math.abs(off)>46&&Math.abs(off)<width/2-24?'<span>'+y+'</span>':'')+'</i>'
 }
 $('ticks').innerHTML=html
}
function mark(id){return `<button class="mark" data-id="${id}" aria-label="保存" aria-pressed="${saved.has(id)}">${icon('save',19)}</button>`}
function cite(key){
 const [label,url]=sources[key]
 return '<a class="cite" href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+'</a>'
}
function row(y,key,v,j){
 const id=y+'-'+key+'-'+j,extra=refInfo[id]
 let item=esc(extra?extra.value:v)
 if(key==='music'&&item.includes(' / ')){
  const [song,...artist]=item.split(' / ');item=song+'<small>'+artist.join(' / ')+'</small>'
 }
 if(extra)item='<b class="record">'+extra.label+'</b>'+item
 return '<div class="item"><div>'+item+'</div>'+mark(id)+'</div>'
}
function rows(y,key){
 const items=years[y][key]
 return items.map((v,j)=>row(y,key,v,j)).join('')+(refInfo[y+'-'+key+'-'+(items.length-1)]?cite(key):'')
}
function head(key,i){
 return '<span class="glyph" style="color:'+colors[i]+'">'+icon(key,19)+'</span>'+cats[key]
}
function summary(k,i){
 const arr=years[year][k]
 return '<button class="summary" data-cat="'+k+'"><span class="cat">'+head(k,i)+'<small>'+arr.length+'件</small></span><span class="lead">'+esc(arr[0]).replace(' / ','<br>')+'</span></button>'
}
function cards(){
 const keys=Object.keys(cats).filter(k=>!filter||filter===k)
 const count=y=>keys.reduce((n,k)=>n+years[y][k].length,0)
 $('count').textContent=keys.length+'分野・'+count(year)+'件'
 $('filter').innerHTML=icon('filter',18)+(cats[filter]||'すべて')
 $('mode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('grid').className=filter&&mode!=='compare'?'full one':mode
 $('versus').innerHTML=''
 if(mode==='compare'){
  const options=Object.keys(years).map(y=>'<option '+(y==year?'disabled':y==other?'selected':'')+' value="'+y+'">'+y+'年</option>').join('')
  const sub=y=>wareki(y)+(birth&&y>=birth?' ・ '+(y-birth)+'歳':'')
  $('versus').innerHTML='<div><b>'+year+'年</b><small>'+sub(year)+'</small></div><div><label><select id="other" aria-label="比較する年">'+options+'</select>'+icon('down',15)+'</label><small>'+sub(other)+'</small></div>'
  $('other').onchange=()=>{other=+$('other').value;cards()}
 }
 $('grid').innerHTML=keys.map(k=>{
 const i=Object.keys(cats).indexOf(k)
 if(mode==='digest'&&!filter)return summary(k,i)
 let body=mode==='compare'?'<div class="pair"><div>'+rows(year,k)+'</div><div>'+rows(other,k)+'</div></div>':rows(year,k)
 return '<article><h3>'+head(k,i)+'</h3>'+body+'</article>'
 }).join('')
}
function go(y,scroll=false){
 if(!years[y])return
 year=Number(y);if(year===other)other=year>=1960?year-10:year+10
 try{history.replaceState(null,'','#'+year)}catch{}
 $('year').textContent=year;$('era').textContent=wareki(year);$('range').value=year
 $('prev').disabled=year===1950;$('next').disabled=year===2026
 $('age').innerHTML=icon('user',16)+(birth?(year<birth?'誕生の'+(birth-year)+'年前':year===birth?'生まれた年':(year-birth)+'歳になる年'):'生まれ年を設定')
 let d=Math.floor((year-1950)/10)
 if(d!==decade){
 decade=d;['accent','wash','pop','dark'].forEach((v,i)=>document.documentElement.style.setProperty('--'+v,palettes[d][i]))
 $('pic').innerHTML=illustration(d)
 for(const btn of $('decades').children){btn.classList.toggle('active',+btn.dataset.dec===d);btn.setAttribute('aria-pressed',btn.classList.contains('active'))}
 let el=$('decades').children[d];$('decades').scrollLeft+=el.getBoundingClientRect().left+el.clientWidth/2-innerWidth/2
 }
 ruler();cards();if(scroll)window.scrollTo(0,0)
}
$('prev').onclick=()=>go(year-1);$('next').onclick=()=>go(year+1)
$('shuffle').onclick=()=>go(1950+(year-1950+1+Math.floor(Math.random()*76))%77)
$('range').oninput=e=>go(+e.target.value)
let start
$('ruler').addEventListener('pointerdown',e=>{if(!e.isPrimary)return;e.preventDefault();$('ruler').setPointerCapture(e.pointerId);start=[e.clientX,year];})
$('ruler').onpointermove=e=>{if(!start||!e.isPrimary)return;const y=Math.min(2026,Math.max(1950,start[1]+Math.round((start[0]-e.clientX)/Math.min(29,$('ruler').clientWidth/13))));if(y!==year)go(y)}
$('ruler').onpointerup=e=>{if(start&&Math.abs(e.clientX-start[0])<5)go(start[1]+Math.round((e.clientX-$('ruler').getBoundingClientRect().left-$('ruler').clientWidth/2)/Math.min(29,$('ruler').clientWidth/13)));start=null}
$('ruler').onpointercancel=()=>start=null
let touch
$('cover').ontouchstart=e=>touch=e.touches[0]
$('cover').ontouchend=e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)go(year-Math.sign(dx));touch=null}
window.onresize=ruler
window.onkeydown=e=>{if(!$('sheet').open&&e.target!==$('range')&&['ArrowLeft','ArrowRight'].includes(e.key))go(year+(e.key==='ArrowLeft'?-1:1))}
window.onhashchange=()=>go(+location.hash.slice(1))
$('filter').onclick=()=>openPanel('カテゴリー','<div class="choices">'+['',...Object.keys(cats)].map(k=>`<button data-filter="${k}" class="${k===filter?'active':''}">${cats[k]||'すべて'}</button>`).join('')+'</div>')
$('jump').onclick=()=>{openPanel('年を選ぶ','<div class="choices">'+Object.keys(years).map(y=>`<button data-go="${y}" class="${year==y?'active':''}">${y}年</button>`).join('')+'</div>');$('sheet').querySelector('.active').scrollIntoView({block:'center'})}
$('age').onclick=$('user').onclick=()=>{
 openPanel('自分史','<label for="birth">生まれ年</label><select id="birth">'+Array.from({length:127},(_,i)=>2026-i).map(y=>`<option value="${y}" ${y===(birth||1990)?'selected':''}>${y}年${y>=1950?'　'+wareki(y):''}</option>`).join('')+'</select><button class="primary" id="set">生まれ年を保存</button><p>このブラウザに保存し、各年に迎える年齢を表示します。</p>'+(birth?'<h3>あの頃へ</h3><div class="choices">'+[0,6,10,12,15,18,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100].filter(a=>years[birth+a]).map(a=>`<button data-go="${birth+a}">${a}歳　${birth+a}年</button>`).join('')+'</div><br><button class="plain" id="clear">設定を消去</button>':''))
 $('set').onclick=()=>{if(birth!==+$('birth').value)persist('early',false);birth=+$('birth').value;let ok=persist('birth',birth);closePanel();go(year);toast(ok?'生まれ年を保存しました':'今回は一時的に設定しました')}
 if(birth)$('clear').onclick=()=>{birth=null;persist('early',false);let ok=persist('birth',null);closePanel();go(year);if(!ok)toast('ブラウザの設定を消去できませんでした')}
}
const norm=t=>t.normalize('NFKC').toLowerCase().replaceAll('ミスチル','mrchildren').replace(/[ .・]/g,'')
const records=[]
for(const [y,obj] of Object.entries(years))for(const [key,list] of Object.entries(obj))list.forEach((v,i)=>records.push({id:y+'-'+key+'-'+i,y,key,v,n:norm(v)}))
function results(list,limit=40){
 $('results').innerHTML='<p>'+list.length+'件</p>'+list.slice(0,limit).map(r=>`<div class="result"><button data-go="${r.y}" data-key="${r.key}"><small>${r.y}年　${cats[r.key]}</small>${esc(r.v)}</button>${mark(r.id)}</div>`).join('')+(list.length>limit?'<button class="plain" id="moreResults">さらに表示</button>':'')
 if($('moreResults'))$('moreResults').onclick=()=>results(list,limit+40)
}
$('save').onclick=()=>{openPanel('保存済み','<div id="results"></div>');showSaved()}
function showSaved(){if(!saved.size)$('results').innerHTML='<p>曲や出来事の右にあるしおりをタップすると、ここで見返せます。</p>';else results(records.filter(r=>saved.has(r.id)))}
$('search').onclick=()=>{
 openPanel('年代をまたいで検索','<input class="field" aria-label="キーワード" type="search" id="q" placeholder="曲名・映画・出来事など"><div id="results"></div>')
 const q=$('q');q.oninput=()=>{let v=norm(q.value);if(!v){$('results').innerHTML='<div class="choices">'+['ミスチル','タピオカ','ポケモン','ワールドカップ'].map(x=>'<button data-q="'+x+'">'+x+'</button>').join('')+'</div>';return}results(records.filter(r=>r.n.includes(v)||v===r.y))};q.oninput();q.focus()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.dec)go(1950+10*+d.dec)
 if(d.mode){mode=d.mode;persist('view',mode);filter='';cards()}
 if(d.cat){openPanel(cats[d.cat]+'・'+year+'年',rows(year,d.cat));}
 if('filter'in d){filter=d.filter;closePanel();cards()}
 if(d.go){filter=d.key||'';if(filter)mode='full';closePanel();go(+d.go,true)}
 if(d.q){$('q').value=d.q;$('q').oninput()}
 if(d.id){saved.has(d.id)?saved.delete(d.id):saved.add(d.id);const ok=persist('marks',[...saved]);document.querySelectorAll('[data-id="'+d.id+'"]').forEach(el=>el.setAttribute('aria-pressed',saved.has(d.id)));if($('sheet').open&&$('title').textContent==='保存済み')showSaved();if(!ok){if($('sheet').open)$('title').textContent='一時保存のみ';else toast('この画面を開いている間のみ保存します')}}
})
// 掲載情報：出典の考え方と精度の幅（README「データの出どころと、精度について」と同じ内容）
$('about').onclick=()=>openPanel('掲載情報について','<p>1950〜2026年の代表的な流行と出来事を14の分野で紹介しています。各分野の先頭がその年の代表で、2番目以降はランキング順ではありません。</p><p>主な参考資料はオリコン年間ランキング、日本映画製作者連盟の興行統計、新語・流行語大賞、日経トレンディのヒット商品番付、郵便料金などの公定料金です。</p><p>音楽・映画・本・流行語・スポーツ・出来事は公式の記録がありますが、CM・ファッション・食べものには年ごとの公式記録がなく、前後1〜2年ずれることがあります。モノの値段のうち、ラーメンやコーヒーは地域差のある目安です。1950〜60年代は資料が少なく、他の年代より粗くなっています。</p><p>2026年の映画興行収入とゲームの年間順位は途中集計で、2027年1月の発表で見直します。</p><p>年当てクイズは、問題ごとに出典（公的機関などのページ）を付けています。</p><p><a href="privacy.html">プライバシーポリシー</a></p>')
go(year)
