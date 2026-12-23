'use strict'
const $=id=>document.getElementById(id)
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)??JSON.stringify(fallback))}catch{return fallback}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let favorites=read('cottage-favorites',[]).filter(i=>games[i]),mode='',page='',limit=12,results=[],shared=[]
const labels=['Đồng đội','Tiệc vui','Drinking Games','Bài & board game','Phòng game','TV & karaoke','Ngoài trời','Giáng sinh']
const cats=[...new Set(games.map(g=>g[0]))]
cats.forEach((x,i)=>$('cat').add(new Option(labels[i],x)))
for(let i=2;i<=20;i++)$('size').add(new Option(i+' người',i))
const modes=['','Không chia đội','Cả nhóm','Cá nhân','Theo cặp','Chia đội']
$('modes').innerHTML=modes.map(m=>'<button data-mode="'+m+'">'+(m||'Tất cả')+'</button>').join('')
function cover(i){
 const n=games[i][9]
 return '<span class="art" style="--x:'+(2.53+n%4*31.645)+'%;--y:'+(4.27+Math.floor(n/4)*30.49)+'%"></span>'
}
const meta=g=>g[2]+' người · '+g[3]+(g[3]==='Cả chuyến'?'':' phút')
function card(i){
 const g=games[i],liked=favorites.includes(i)
 return '<article><button class="card" data-open="'+i+'">'+cover(i)+'<span class="info"><span class="kicker">'+g[6]+'</span><strong>'+g[1]+'</strong><small>'+meta(g)+'</small></span></button><button class="star" data-save="'+i+'" aria-pressed="'+liked+'" aria-label="Lưu '+g[1]+'">'+(liked?'♥':'♡')+'</button></article>'
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
function render(){
 $('savedLink').textContent='♥ Đã lưu '+favorites.length
 $('picks').innerHTML=[84,21,51,12].map(card).join('')
 const n=+$('size').value,t=+$('time').value,q=norm($('search').value.trim())
 const order=[...new Set([84,21,12,26,8,51,22,37,6,11,54,87,...games.keys()])]
 results=(page==='saved'?favorites:page.startsWith('list-')?shared:order).filter(i=>{
 const g=games[i], [min,max=min]=g[2].split('–').map(x=>parseInt(x))
 return (!mode||(mode==='Không chia đội'?g[6]!=='Chia đội':g[6]===mode))&&(!n||(n>=min&&(n<=max||g[2].includes('+'))))&&(!t||Number(g[3].split('–').pop())<=t)&&(!$('cat').value||g[0]===$('cat').value)&&(!$('gear').value||($('gear').value==='0'?g[4]==='Không cần':[21,22].includes(i)))&&norm(g[1]+' '+g[4]+' '+g[0]).includes(q)
 })
 $('cards').innerHTML=results.slice(0,limit).map(card).join('')
 $('more').hidden=results.length<=limit
 $('random').disabled=!results.length
 $('status').textContent=results.length?results.length+' trò phù hợp':page==='saved'&&!favorites.length?'Chạm ♡ trên trò bạn thích để lưu vào đây.':'Không có trò phù hợp. Thử xóa lọc nhé.'
 $('share').hidden=page!=='saved'||!favorites.length
 for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.mode===mode)
}
function resetFilters(){
 for(const b of $('filters').children)b.value=''
 mode='';limit=12
}
function route(){
 if($('detail').open)$('detail').close()
 page=location.hash.startsWith('#trip=')?'schedule':location.hash.slice(1)||'home'
 shared=[...new Set(page.slice(5).split('.').filter(x=>/^\d{1,2}$/.test(x)&&games[+x]).map(Number))]
 const section=['home','schedule','tools','check'].includes(page)?page:'games'
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==section)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='saved'?page:section)&&section!=='home'))
 $('heading').textContent=page==='saved'?'Trò đã lưu':page.startsWith('list-')?'Bạn bè đề xuất':'Chọn trò'
 resetFilters()
 if(page==='circle')mode='Không chia đội'
 if(page==='quick')$('time').value=15
 if(page==='big')$('size').value=20
 if(page==='small')$('size').value=4
 if(page==='bare')$('gear').value='0'
 render();window.scrollTo(0,0)
 if(/^game-\d+$/.test(page)&&games[+page.slice(5)])openGame(+page.slice(5))
 if(page.startsWith('tool-')){
 $('games').hidden=true;$('tools').hidden=false
 document.getElementById(page.slice(5))?.closest('.panel')?.scrollIntoView()
 }
}
async function share(ids){
 const link=location.href.split('#')[0]+'#'+(ids.length===1?'game-'+ids[0]:'list-'+ids.join('.'))
 try{if(navigator.share)await navigator.share({title:'Chơi Gì?',url:link})
 else{await navigator.clipboard.writeText(link);alert('Đã sao chép link. Gửi vào nhóm ngay nhé!')}}
 catch(e){if(e.name!=='AbortError')prompt('Sao chép link này',link)}
}
function openGame(i){
 const g=games[i],tool=({38:'missionDraw',37:'draw',31:'emoji',88:'pick',91:'pick',7:'pick',14:'pick',11:'pick'})[i]||'clock'
 const steps=[g[5],g[8]].flatMap(s=>s.split(/\. +/).map(x=>/[.!?]$/.test(x)?x:x+'.'))
 $('body').innerHTML=cover(i)+'<div id="inside"><div class="kicker">'+labels[cats.indexOf(g[0])]+' · '+g[6]+'</div><h2 id="title">'+g[1]+'</h2>'+meta(g)+'<h3>Chuẩn bị</h3>'+g[4]+'<h3>Cách chơi</h3><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><div class="notice"><b>Thử một lượt</b>'+g[7]+'</div>'+(g[0]==='Board & Card'?'<p><small>Luật rút gọn cho buổi chơi. Nếu khác phiên bản, theo tờ luật trong hộp.</small></p>':g[0]==='Drinking Games'?'<p>Đồ uống tùy chọn. Có thể bỏ lượt, không phạt uống.</p>':'')+'<div class="row"><button class="primary" id="launch">'+({missionDraw:'Bốc nhiệm vụ',draw:'Bốc số',emoji:'Mở câu đố',pick:'Bốc thẻ',clock:'Mở đồng hồ'})[tool]+'</button><button id="link">Gửi trò này</button><button id="heart">Lưu</button></div></div>'
 $('link').onclick=()=>share([i])
 $('launch').onclick=()=>{$('detail').close();$('pack').selectedIndex=i===11?2:[88,91].includes(i)?1:0;$('pack').onchange();location.hash='tool-'+tool}
 const heart=()=>$('heart').textContent=favorites.includes(i)?'♥ Đã lưu':'♡ Lưu'
 $('heart').onclick=()=>{toggle(i);heart()};heart()
 $('detail').showModal();$('detail').scrollTop=0
}
function toggle(i){favorites=favorites.includes(i)?favorites.filter(x=>x!==i):[...favorites,i];save('cottage-favorites',favorites);render()}
document.querySelector('main').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-open'))openGame(+b.dataset.open)
 if(b.hasAttribute('data-save'))toggle(+b.dataset.save)
 if(b.hasAttribute('data-mode')){mode=b.dataset.mode;limit=12;render()}
})
$('go').onclick=()=>location.hash='games'
$('close').onclick=()=>$('detail').close()
$('filters').oninput=()=>{limit=12;render()}
$('clear').onclick=()=>{resetFilters();render()}
$('more').onclick=()=>{limit+=12;render()}
$('share').onclick=()=>share(favorites)
const choose=a=>a[Math.floor(Math.random()*a.length)]
$('random').onclick=()=>openGame(choose(results))
$('surprise').onclick=e=>{e.preventDefault();openGame(choose([84,51,9,11,19,20,52,54,83,87,93]))}
const packs=['Đi câu cá|Mèo tập yoga|Kẹt xe|Cạn pin|Gói quà|Hắt hơi|Lạc trong siêu thị|Đào tuyết|Robot rửa chén|Tuần lộc say xe|Cơm khét|Mở lọ mứt|Trượt vỏ chuối|Bắt muỗi|Đứt dây đàn','Nếu được đổi nghề một ngày?|Món ăn bạn có thể ăn cả tuần?|Món quà lạ nhất từng nhận?|Bạn đặt tên gì cho cottage?|Siêu năng lực vô dụng nhất?|Nếu mèo biết nói nó sẽ hỏi gì?|Được miễn một việc nhà, chọn gì?|Bài karaoke cứu nguy của bạn?','Món có trứng|Thứ trong tủ lạnh|Đồ màu đỏ|Loài có đuôi|Đồ mang đi biển|Món nướng|Thành phố Canada|Vật có bánh xe|Đồ mặc mùa đông|Nhạc cụ|Vật tròn|Đồ có trong túi xách']
let bag=[]
$('pack').onchange=()=>{bag=[];$('prompt').textContent='?'}
$('pick').onclick=()=>{if(!bag.length)bag=packs[$('pack').selectedIndex].split('|');$('prompt').textContent=bag.splice(Math.floor(Math.random()*bag.length),1)[0]}
let pool=[],drawn=[];function reset(){let n=Math.max(1,Math.min(50,Math.floor(+$('count').value)||20));pool=Array.from({length:n},(_,i)=>i+1);drawn=[];$('number').textContent='?';$('history').textContent='';$('draw').disabled=false} $('reset').onclick=reset;$('count').onchange=reset;$('draw').onclick=()=>{if(!pool.length)return;let n=pool.splice(Math.floor(Math.random()*pool.length),1)[0];drawn.push(n);$('number').textContent=n;$('history').textContent=drawn.join(' · ');$('draw').disabled=!pool.length};reset();let timer;$('start').onclick=()=>{clearInterval(timer);let end=Date.now()+1000*+$('duration').value;function tick(){let n=Math.max(0,Math.ceil((end-Date.now())/1000));$('clock').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(!n)clearInterval(timer)}tick();timer=setInterval(tick,200)};$('stop').onclick=()=>clearInterval(timer);let puzzles=[['🏠👦🎄','Home Alone'],['🚢🧊💔','Titanic'],['🐼🥋','Kung Fu Panda'],['🦁👑','The Lion King'],['🐀👨‍🍳','Ratatouille']],p=0;$('reveal').onclick=()=>$('answer').textContent=puzzles[p][1];$('next').onclick=()=>{p=(p+1)%puzzles.length;$('emoji').textContent=puzzles[p][0];$('answer').textContent=''};let items=['Quà Giáng sinh gói kín','Đồ ấm và giày chống trượt','Đồ dùng cá nhân','Ma Sói','Mèo Nổ','Ly nhựa và bóng bàn dự phòng','Giấy, bút, băng keo','Laptop và HDMI','Nước uống không cồn','Xác nhận thiết bị với chủ nhà'];$('checks').innerHTML=items.map((x,i)=>'<p><label><input type="checkbox" data-check="'+i+'" '+(localRead('check-'+i)==='1'?'checked':'')+'> '+x+'</label></p>').join('');$('checks').onchange=e=>localWrite('check-'+e.target.dataset.check,e.target.checked?'1':'0');const missions=['Rủ ba người nói Merry Christmas','Rủ một người hát nhạc thiếu nhi','Rủ một người bắt chước mèo','Rủ ba người tạo dáng siêu nhân','Rủ ba người chụp ảnh ban nhạc','Rủ ai đó kể chuyện cười','Rủ hai người oẳn tù tì','Rủ một người hát song ca','Rủ ba người vỗ tay','Rủ ai đó kể chuyện ma','Rủ một người tạo dáng ông già Noel','Rủ hai người nói tên món ăn yêu thích','Rủ một người kể kỷ niệm Giáng sinh','Rủ hai người hát một câu nhạc Noel','Rủ một người vẽ người tuyết','Rủ ba người đặt tên đội vui','Rủ một người diễn robot','Rủ hai người chơi đoán từ','Rủ một người kể tên ba phim Noel','Rủ ba người tạo dáng cây thông'];let used=JSON.parse(localRead('missionUsed')||'[]');$('missionDraw').onclick=()=>{let a=missions.map((x,i)=>i).filter(i=>!used.includes(i));if(!a.length){$('missionText').textContent='Đã hết nhiệm vụ';return}let i=a[Math.floor(Math.random()*a.length)];used.push(i);localWrite('missionUsed',JSON.stringify(used));$('missionText').textContent=missions[i];$('missionDraw').disabled=true};$('missionHide').onclick=()=>{$('missionText').textContent='';$('missionDraw').disabled=false};$('split').onclick=()=>{let a=$('names').value.split(/\n/).map(x=>x.trim()).filter(Boolean);if(a.length<4){$('teams').textContent='Nhập ít nhất 4 tên nhé.';return}for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}let t=[[],[],[],[]];a.forEach((x,i)=>t[i%4].push(x));$('teams').textContent=t.map((x,i)=>'Đội '+(i+1)+': '+x.join(', ')).join('\n')};let scores=JSON.parse(localRead('scores')||'[0,0,0,0]');function showScores(){$('scores').innerHTML=scores.map((s,i)=>'<p>Đội '+(i+1)+' · <strong>'+s+'</strong> <button data-team="'+i+'" data-delta="1">+1</button> <button data-team="'+i+'" data-delta="-1">−1</button></p>').join('')} $('scores').onclick=e=>{if(e.target.dataset.team===undefined)return;let i=+e.target.dataset.team;scores[i]=Math.max(0,scores[i]+ +e.target.dataset.delta);localWrite('scores',JSON.stringify(scores));showScores()};$('scoreReset').onclick=()=>{if(confirm('Xóa toàn bộ điểm?')){scores=[0,0,0,0];localWrite('scores',JSON.stringify(scores));showScores()}};showScores();
function localWrite(k,v){try{localStorage.setItem(k,v)}catch{}}
function localRead(k){try{return localStorage.getItem(k)}catch{return null}}
$('again').onclick=()=>{if(confirm('Cho phép bốc lại toàn bộ 20 nhiệm vụ?')){used=[];save('missionUsed',used);$('missionHide').click()}}
$('duration').onchange=()=>{clearInterval(timer);let n=+$('duration').value;$('clock').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
window.onhashchange=route
route()
