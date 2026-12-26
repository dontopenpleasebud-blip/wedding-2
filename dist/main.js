// A jointed miniature with separately moving train, wing, neck, crest and eyelid.
function mayura(id,side){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const gradient=(name,colors)=>`<linearGradient id="${id}${name}" x2="94%" y2="28%">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
 const paint=name=>'url(#'+id+name+')'
 const gold=paint('gold'),blue=paint('blue'),green=paint('green'),rose=paint('rose')
 const lotus=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${repeat(7,i=>`<path transform="rotate(${(i-3)*23})" d="M0 0 Q-21 -12 0 -42 Q20 -12 0 0Z" fill="${rose}" stroke="#bf714e" stroke-width=".8"/>`)}<ellipse rx="13" ry="5" fill="${gold}"/></g>`
 return `<svg class="mayura ${side}" aria-hidden="true" viewBox="0 0 208 312">
 <defs>
 ${gradient("blue","062a51 11518b 1473a2 2398a5 175288 071e49")}
 ${gradient("green","083e39 15786c 73aa63 257d6b 08463e")}
 ${gradient("gold","955523 e2ad50 fce9a0 b67d2a 743a1f")}
 ${gradient("rose","c34862 f69f94 fff1d1 ffceb4 dc6575")}
 <pattern id="${id}scales" width="10" height="9" patternUnits="userSpaceOnUse"><path d="M0 2 Q5 13 10 2" stroke="#ecd383" stroke-width="1" opacity=".46" fill="none"/></pattern>
 <g id="${id}eye"><path d="M0 -23 Q-26 -6 -8 14 Q0 26 8 14 Q26 -6 0 -23Z" fill="${green}" stroke="#c9af54"/><ellipse cy="2" rx="10.1" ry="13.4" fill="${gold}"/><ellipse cy="4" rx="7.7" ry="9.2" fill="#219aaf"/><path d="M0 0 C-12 -4 -5 14 0 11 C7 12 10 -4 0 0" fill="#102c66"/></g>
 </defs>
 <g fill="none" stroke="${gold}" stroke-width="3"><path d="M14 237 Q39 152 114 166 T199 140 M42 198 Q65 123 23 83 M82 167 Q159 249 171 165"/></g>
 ${repeat(8,i=>`<path d="M0 0 Q-33 -15 0 -46 Q28 -16 0 0" fill="${green}" stroke="#ba9239" transform="translate(${i<4?46:128} ${i<4?132+11*i:178}) rotate(${i<4?-56+i*19:23+(i-4)*44})"/>`)}
 <g class="train">
 <path d="M109 118 C23 144 1 218 42 305 C36 240 117 212 134 145Z" fill="${green}" stroke="#c69944" stroke-width="2"/>
 ${repeat(13,i=>`<path d="M109 126 Q${i*6-9} ${161+i*6} 42 297" fill="none" stroke="#ccc173" stroke-width="1.1" opacity=".49"/>`)}
 ${[[42,268,.83,-6],[39,231,.97,11],[63,241,.74,18],[47,196,.98,23],[74,209,1,30],[67,164,1.13,40],[95,177,1.04,38],[94,139,1,43]].map(([x,y,s,a])=>`<use href="#${id}eye" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`).join('')}
 </g>
 <path d="M109 122 L102 160 L85 166 L110 161 L124 166 M127 124 L125 162 L109 167 L128 163 L140 169" stroke="#925832" fill="none" stroke-width="3"/>
 <path d="M58 149 Q92 83 139 89 C183 97 153 143 123 144 Q80 139 58 149" fill="${blue}" stroke="#a0782c" stroke-width="1.2"/>
 <g class="neck">
 <path d="M131 129 C180 113 116 75 136 47 C154 19 179 37 179 48 Q180 57 157 58 C139 69 200 113 141 138Z" fill="${blue}"/>
 <g class="crest">${repeat(8,i=>`<g transform="rotate(${-74+8*i} 151 36)"><path stroke="#654425" d="M151 36V9"/><ellipse cx="151" cy="9" rx="3.3" ry="5.6" fill="${blue}" stroke="#bf9132"/></g>`)}</g>
 <path d="M174 43 Q192 45 196 55 L174 51" fill="${gold}" stroke="#663417"/>
 <path fill="#fff6df" d="M142 48Q159 31 174 45Q152 40 142 48M146 53Q158 62 172 48Q155 53 146 53"/>
 <g class="blink"><circle cx="162" cy="45" r="4.8" fill="#161424" stroke="#dfae5e" stroke-width="1.2"/><circle cx="163" cy="44" r="1.4" fill="white"/></g>
 <path d="M145 65 Q143 75 153 91" stroke="#8de7ce" stroke-width="1.8" fill="none"/>
 </g>
 <g class="wing">
 <path d="M53 153 Q81 80 129 94 C148 103 138 121 110 130Z" fill="${gold}" stroke="#805024" stroke-width="2"/>
 ${repeat(6,i=>`<path d="M${132-i*4} ${111-i*3} Q92 ${120-i*3} 57 151" fill="none" stroke="#633e30" stroke-width="2"/>`)}
 <path d="M78 118 Q111 73 136 99 Q144 122 78 118" fill="${green}"/><path d="M78 118 Q111 73 136 99 Q144 122 78 118" fill="${paint('scales')}"/>
 </g>
 ${lotus(145,183,.96)}${lotus(185,163,.5)}${lotus(33,126,.74)}${lotus(103,199,.46)}
 </svg>`
}
function birdsAt(section){
 return `<div class="bird-pair ${section}" aria-hidden="true">${mayura(section+'l','west')}${mayura(section+'r','east')}</div>`
}
// Separate renders of the Blender models let each bell swing from its own
// suspension point without another WebGL context on the guest's device.
function portico(){
 const bell=side=>`<button type="button" class="pendant ${side}" aria-label="${t('గంట మోగించండి','Ring the bell')}">
   <span><img alt="" src="assets/pendant.webp" decoding="async"></span>
  </button>`
 return `<div class="portico">
  <svg viewBox="0 0 600 208" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="courtWash" x2="0" y2="1">
    <stop stop-color="#fff6e1" stop-opacity="0"/><stop offset=".28" stop-color="#fff6e1"/><stop offset="1" stop-color="#efd39f"/>
   </linearGradient></defs>
   <path fill="url(#courtWash)" d="M0 0H600V136H578C578 108 550 91 522 95C510 72 484 65 455 72C434 51 405 47 378 53C347 50 321 42 300 22C279 42 253 50 222 53C195 47 166 51 145 72C116 65 90 72 78 95C50 91 22 108 22 136H0Z"/>
  </svg>
  ${bell('west')}${bell('east')}
  <img class="carving" alt="" src="assets/portico.webp" decoding="async">
 </div>`
}

function aureole(){
 return `<svg class="aureole" aria-hidden="true" viewBox="-210 -210 420 420" fill="none" stroke="currentColor" stroke-width="1.2">
 ${[92,97,133,139,167,170,197].map(r=>`<circle r="${r}"/>`).join('')}
 ${Array.from({length:36},(_,i)=>`<g transform="rotate(${10*i})"><path d="M0 98Q-15 110 0 133Q15 110 0 98M0 140Q-18 153 0 166Q18 153 0 140M0 171Q-21 183 0 205Q21 183 0 171M0 175Q-11 183 0 197Q11 183 0 175"/><circle cy="155" r="3" fill="currentColor"/></g>`).join('')}
 </svg>`
}
function blessingMark(){
 return `<div class="subham" lang="te"><svg viewBox="0 0 330 102" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
 <path id="closingVine" d="M164 82C120 106 74 59 27 81C2 94 6 59 25 69C31 73 22 80 20 74M148 89Q106 101 72 80M11 56Q28 64 44 54Q26 45 11 56Z"/><use href="#closingVine" transform="translate(330) scale(-1 1)"/>
 <path fill="currentColor" d="M165 99l-5-5 5-5 5 5z"/></svg><span>${esc(who.text.mark)}</span></div>`
}

const $ = s => document.querySelector(s)
const $$ = s => Array.from(document.querySelectorAll(s))
const html = document.documentElement
const who = wedding
const ceremony = wedding.events.find(e=>e.id==='wedding')
const select = pair => pair[+english]
const t = (te,en) => english ? en : te
const names = en => [who.groom,who.bride].map(p=>p.name[+en]).join(' & ')
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon = (id,cls='ic')=>`<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`
const save = (key,value)=>{try{localStorage.setItem('velvet-'+key,value)}catch{}}
const options = {timeZone:'Asia/Kolkata'}
const format=(s,opts,en=english)=> new Intl.DateTimeFormat(en?'en-IN':'te-IN',{...options,...opts}).format(new Date(s))
function date(s,full=false){
 if(english)return format(s,{day:'numeric',month:'long',...(full?{weekday:'long',year:'numeric'}:{})})
 const parts=new Intl.DateTimeFormat('te-IN',{...options,weekday:'long',day:'numeric',month:'long',year:'numeric'}).formatToParts(new Date(s))
 const {weekday,day,month,year}=Object.fromEntries(parts.map(part=>[part.type,part.value]))
 return full?day+' '+month+' '+year+', '+weekday:day+' '+month
}
const clock=s=>format(s,{hour:'numeric',minute:'2-digit',hour12:true},true).toUpperCase()
const venue = [who.venue[1],who.address[1]].join(', ')
const mapURL=/^https:\/\//i.test(who.mapLink)?who.mapLink:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(venue)
const divider=(word=icon('bloom','lotus'))=>`<div class="divider">${icon('flourish','line')}${word}${icon('flourish','line')}</div>`
const title=key=>`<h2>${wording(key)}</h2>`
const maps=()=>`<a class="action" href="${esc(mapURL)}" target="_blank" rel="noopener">${icon('pin')}${t('మ్యాప్‌లో చూడండి','View map')}</a>`
const calendar=(event)=>`<button type="button" class="action" data-calendar="${event.id}">${icon('cal')}${t('క్యాలెండర్‌లో చేర్చండి','Add to calendar')}</button>`
const panel=$('#panel'), melody=$('#melody')
$('.newlyweds img').src=who.couplePhoto
melody.src=who.music
const wording=key=>esc(select(who.text[key]))
const navItems=()=>({
 home:t('మొదటికి','Welcome'),invitation:t('ఆహ్వానం','Invitation'),couple:wording('couple'),
 venue:t('ముహూర్తం, వేదిక','Time & place'),celebrations:t('వేడుకలు','Celebrations'),
 rsvp:t('మీ రాకను తెలియజేయండి','RSVP'),family:t('కుటుంబ సభ్యులు','Family contacts'),closing:t('శుభమస్తు','With love')
})
function portrait(person,role){
 return `<figure class="reveal">
 <div class="portrait"><div><img loading="lazy" decoding="async" src="${esc(person.portrait)}" alt="${esc(select(person.name))}"></div></div>
 <figcaption><small>${role}</small><h3>${esc(select(person.name))}</h3><p>${esc(select(person.parents))}</p></figcaption></figure>`
}
function celebration(e,i){
 return `<li class="event reveal">
   ${e.photo?`<img class="event-art illustration${e.framed?' custom-event':''}" loading="lazy" src="${esc(e.photo)}" alt="">`:`<div class="event-art art${i%4}" aria-hidden="true"></div>`}
   <div><h3>${esc(select(e.name))}</h3><time datetime="${e.start}"><span>${date(e.start)}</span> <b>·</b> <span>${clock(e.start)}</span></time>
   <p>${esc(select(e.room))}</p></div>
   <button class="event-calendar" data-calendar="${e.id}" aria-label="${esc(select(e.name))} · ${t('క్యాలెండర్‌లో చేర్చండి','Add to calendar')}">${icon('cal')}</button>
 </li>`
}
function contact(person,role){
 const text=`${icon('phone')}<span dir="ltr">${person.phone}</span>`
 return `<div><small>${role}</small><h3>${esc(select(person.contact))}</h3>${who.demoContacts?
   `<button class="phone" data-sample="${person.phone}">${text}</button>`:
   `<a class="phone" href="tel:${person.phone.replace(/[^\d+]/g,'')}">${text}</a>`}</div>`
}
function label(node,text){node.title=text;node.setAttribute('aria-label',text)}
function musicState(){
 $('#audio').setAttribute('aria-pressed',String(!melody.paused))
 label($('#audio'),melody.paused?t('సంగీతం వినండి','Play music'):t('సంగీతం ఆపండి','Pause music'))
}
function render(){
 html.lang=english?'en':'te'
 document.title=names(english)+' · '+date(ceremony.start,true)+' · '+select(who.city)
 label($('#language'),t('Switch to English','తెలుగులో చూడండి'))
 label($('#lighting'),t('వేళను ఎంచుకోండి','Choose time of day'))
 label($('#sections'),t('సూచిక','Menu'))
 label($('#dismiss'),t('మూసివేయండి','Close'))
 label($('.scroll'),t('ఆహ్వానం చదవండి','Read the invitation'))
 musicState()
 const numeric=ceremony.start.slice(0,10).split('-').reverse()
 $('#names').innerHTML=`
   ${icon('ganesh','ganesh')}
   ${divider(`<p>${wording('opening')}</p>`)}
   <h1 lang="en"><span>${esc(who.groom.name[1])}</span> <em>&amp;</em> <span>${esc(who.bride.name[1])}</span></h1>
   <div class="wedding-date"><time datetime="${ceremony.start}">${numeric.join('<i></i>')}</time></div>
   <p class="city">${esc(select(who.city))}</p>`
 $('#story').innerHTML=`
 <div class="parchment">
  <section id="invitation">
   <svg class="crown" viewBox="0 0 400 114" preserveAspectRatio="none" aria-hidden="true">
   <defs><path id="portal" vector-effect="non-scaling-stroke" d="M0 114 V94 Q0 75 21 74 Q24 43 74 48 Q95 25 129 31 C171 30 184 11 200 4 C216 11 229 30 271 31 Q305 25 326 48 Q376 43 379 74 Q400 75 400 94 V114"/></defs>
   <use href="#portal" vector-effect="non-scaling-stroke" stroke="#662136" stroke-width="4" fill="#fff6e1"/>
   <use href="#portal" vector-effect="non-scaling-stroke" stroke="#ecc374" stroke-width="1.8" fill="none"/>
   <use href="#portal" vector-effect="non-scaling-stroke" transform="translate(7,8) scale(.965,1)" stroke="#be8534" fill="none" stroke-width="1"/>
   <use href="#portal" vector-effect="non-scaling-stroke" transform="translate(12,13) scale(.94,1)" stroke="#d2a04c" fill="none" stroke-width=".7" stroke-dasharray="2 2"/>
   </svg>
   ${birdsAt('greeting')}
   <div class="blessing">
    ${icon('ganesh','ganesh')}
    <p>${wording('prayer')}</p>
    ${title('invitation')}
    ${divider()}
    <p>${wording('blessing')}</p>
    <h3>${esc(names(english))}</h3>
    <p>${wording('message')}</p>
   </div>
  </section>
  <section id="couple">
    <div class="reveal">${divider(wording('couple'))}</div>
    <div class="portraits">${portrait(who.bride,t('వధువు','Bride'))}<span class="knot">&amp;</span>${portrait(who.groom,t('వరుడు','Groom'))}</div>
  </section>
  <section id="venue">
   <div class="brocade">${aureole()}</div>
   ${birdsAt('muhurt')}
   <div class="reveal">
   ${divider()}${title('timing')}
   <p class="dayname">${date(ceremony.start,true)}</p>
   <p class="hour">${clock(ceremony.start)} <span>IST</span></p>
   <h3>${esc(select(who.venue))}</h3>
   <p class="address">${esc(select(who.address))}</p>
   <div class="actions">${calendar(ceremony)}${maps()}</div>
   </div>
   <div class="temple">${portico()}<div class="shrine"><img loading="lazy" decoding="async" src="assets/mandap.webp" alt="${t('పూలతో అలంకరించిన కల్యాణ మండపం','A floral wedding mandap')}"><canvas aria-hidden="true" class="ritual"></canvas></div></div>
  </section>
 </div>
 <section id="celebrations">
  <div class="reveal">${divider()}${title('events')}
  <p>${esc(select(who.venue))} · ${esc(select(who.city))}</p></div>
  <ul>${who.events.map(celebration).join('')}</ul>
  ${maps()}
 </section>
 <div class="parchment second">
  <section id="rsvp" class="reveal">
   ${divider('RSVP')}
   ${title('rsvp')}
   <p>${wording('rsvpMessage')}</p>
   <button class="action primary" id="respond">${icon('chat')}${t('మీ రాకను తెలియజేయండి','Send your RSVP')}</button>
  </section>
  <section id="family" class="reveal">
   ${divider(wording('family'))}
   <div class="contacts">${contact(who.bride,t('వధువు తరఫున','Bride’s family'))}${contact(who.groom,t('వరుడి తరఫున','Groom’s family'))}</div>
   ${who.demoContacts?`<p class="demo">${t('ఇవి నమూనా ఫోన్ నంబర్లు మాత్రమే.','Sample contact numbers only.')}</p>`:''}
  </section>
 <footer id="closing">
 <div class="closing-landscape" aria-hidden="true"><div class="closing-water"><canvas></canvas></div></div>
 <div class="farewell reveal">
   ${divider()}<h2>${wording('closing')}</h2>
   <p>${wording('signOff')}</p><p class="signature" lang="en">${esc(names(true))}</p>
   ${blessingMark()}
   <a href="#home">${t('మొదటికి','Back to the beginning')}</a>
 </div>
 </footer></div>`
}
function notifyText(text){
 $('#notice').textContent=text; $('#notice').classList.add('show')
 clearTimeout(notifyText.timer);notifyText.timer=setTimeout(()=>$('#notice').classList.remove('show'),3000)
}
function showPanel(heading,content){
 $('#panel-body').innerHTML=`${icon('bloom','lotus')}<h2 id="panel-heading">${heading}</h2>${content}`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
panel.addEventListener('click',e=>{
 if(e.target===panel){const b=panel.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}
})
$('#dismiss').onclick=()=>panel.close()
$('#language').onclick=()=>{
 const section=$$('main section,footer').find(x=>x.getBoundingClientRect().bottom>innerHeight*.35)
 const pos=section?.getBoundingClientRect().top
 english=!english;save('lang',english?'en':'te');render();observeStory();onScroll()
 if(section&&section.id!=='home'){
  const dest=section.id?document.getElementById(section.id):$('footer')
  window.scrollBy(0,dest.getBoundingClientRect().top-pos)
 }
}
$('#sections').onclick=()=>{
 showPanel(t('సూచిక','Invitation menu'),`<nav>${Object.entries(navItems()).map(([id,str])=>`<a href="#${id}">${str}</a>`).join('')}</nav>
 <button id="taps" role="switch"><span>${t('గంట, నీటి శబ్దాలు','Bell & water sounds')}</span><strong></strong></button>`)
 tapSounds.bind($('#taps'))
}
$('#lighting').onclick=()=>{
 const times={auto:t('స్థానిక సమయం','Automatic · local time'),dawn:t('సూర్యోదయం','Sunrise'),day:t('పగలు','Daylight'),dusk:t('సూర్యాస్తమయం','Sunset'),night:t('వెన్నెల','Moonlight')}
 showPanel(t('వేళను ఎంచుకోండి','Time of day'),`<div class="lights">${Object.entries(times).map(([id,str])=>`<button data-light="${id}" aria-pressed="${id===light}">${icon(id)}${str}</button>`).join('')}</div>`)
}
function showCalendar(e){
 const start=new Date(e.start),end=new Date(start.getTime()+e.minutes*60000)
 const stamp=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,'')
 const summary=names(true)+' · '+e.name[1], location=e.room[1]+', '+venue
 const url=new URL('https://calendar.google.com/calendar/render')
 url.search=new URLSearchParams({action:'TEMPLATE',text:summary,location,dates:stamp(start)+'/'+stamp(end),ctz:'Asia/Kolkata'})
 const escapeICS=s=>s.replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vennela//Telugu Wedding//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
 'UID:'+e.id+'-'+stamp(start)+'@vennela-pelli','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),
 'SUMMARY:'+escapeICS(summary),'LOCATION:'+escapeICS(location),'END:VEVENT','END:VCALENDAR',''].map(line=>line.replace(/(.{65})(?=.)/gu,'$1\r\n ')).join('\r\n')
 const file=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}))
 showPanel(select(e.name),`<p>${date(e.start)} · ${clock(e.start)} IST</p><div class="choices">
 <a href="${esc(url.href)}" target="_blank" rel="noopener">${icon('cal')} Google Calendar</a>
 <a download="${e.id}.ics" href="${file}">${icon('cal')} Apple / Outlook (.ics)</a></div>`)
 panel.addEventListener('close',()=>URL.revokeObjectURL(file),{once:true})
}
const reply={guest:'',count:1,yes:true,note:'',family:'bride'}
function respond(){
 showPanel(t('మీ రాకను తెలియజేయండి','Your RSVP'),`<form id="response">
 <label>${t('మీ పేరు','Your name')}<input name="guest" autocomplete="name" required maxlength="72" pattern=".*\\S.*" value="${esc(reply.guest)}"></label>
 <fieldset><legend>${t('మీరు వస్తున్నారా?','Will you attend?')}</legend>
 <label><input type="radio" name="yes" value="yes" ${reply.yes?'checked':''}>${t('వస్తాము','Yes')}</label>
 <label><input type="radio" name="yes" value="no" ${!reply.yes?'checked':''}>${t('రాలేము','No')}</label></fieldset>
 <label id="party" ${reply.yes?'':'hidden'}>${t('మీతో కలిపి ఎంతమంది?','Guests, including you')}<input type="number" name="count" min="1" max="99" value="${reply.count}" required ${reply.yes?'':'disabled'}></label>
 <label>${t('శుభాకాంక్షలు (ఐచ్ఛికం)','A wish for the couple (optional)')}<textarea name="note" rows="2" maxlength="300">${esc(reply.note)}</textarea></label>
 ${who.demoContacts?'':`<label>${t('ఎవరికి పంపాలి?','Send to')}<select name="family"><option value="bride">${esc(select(who.bride.contact))}</option><option value="groom" ${reply.family==='groom'?'selected':''}>${esc(select(who.groom.contact))}</option></select></label>`}
 <button class="action primary">${t('సందేశం చూడండి','Review message')}</button>
 </form>`)
 const form=$('#response')
 form.onchange=()=>{
  const yes=form.elements.yes.value==='yes'
  $('#party').hidden=!yes; form.elements.count.disabled=!yes
 }
 form.onsubmit=ev=>{
  ev.preventDefault()
  const data=new FormData(form)
  Object.assign(reply,{yes:data.get('yes')==='yes',guest:data.get('guest').trim(),count:Number(data.get('count')||1),note:data.get('note').trim(),family:data.get('family')||'bride'})
  const message=[names(english)+' · '+date(ceremony.start)+' · RSVP',reply.guest,
    reply.yes?t('పెళ్లికి వస్తాము. మొత్తం అతిథులు – '+reply.count,'Happy to attend! Guests attending – '+reply.count):t('వివాహానికి రాలేకపోతున్నాము. మా శుభాకాంక్షలు!','We can’t attend, but send our warmest wishes!'),reply.note].filter(Boolean).join('\n')
  const target=who.demoContacts?'':who[reply.family].phone.replace(/\D/g,'')
  const href='https://wa.me/'+target+'?text='+encodeURIComponent(message)
  showPanel(t('మీ సందేశం','Your message'),`<p class="message">${esc(message)}</p>
   <p class="help">${t('వాట్సాప్‌లో '+(target?'':'కుటుంబ సభ్యుడిని ఎంచుకుని ')+'సందేశం పంపండి.','Finish by '+(target?'':'choosing a family contact and ')+'sending in WhatsApp.')}</p>
   <a class="action primary" href="${href}" rel="noopener" target="_blank">${icon('chat')}${t('వాట్సాప్‌లో తెరవండి','Open WhatsApp')}</a>
   <div class="edit"><button id="revise">${t('మార్చండి','Edit')}</button><button id="copy">${t('కాపీ చేయండి','Copy message')}</button></div>`)
  $('#revise').onclick=respond
  $('#copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(message);$('#copy').textContent=t('కాపీ అయింది','Copied')}
   catch{const range=document.createRange();range.selectNodeContents($('.message'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);if(document.execCommand('copy'))$('#copy').textContent=t('కాపీ అయింది','Copied')}
  }
 }
}
document.addEventListener('click',ev=>{
 const link=ev.target.closest('a,button')
 if(!link)return
 if(link.classList.contains('pendant')){
  tapSounds.play('bell')
  if(!reduced.matches)link.querySelector('img').animate?.([
   {transform:'rotate(0)'},{transform:'rotate(-11deg)'},{transform:'rotate(9deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(3deg)'},{transform:'rotate(0)'}
  ],{duration:1400,easing:'ease-out'})
 }
 if(link.dataset.calendar)showCalendar(who.events.find(e=>e.id===link.dataset.calendar))
 if(link.hasAttribute('data-sample'))notifyText(t('నమూనా నంబర్ · కాల్ చేయబడదు','Sample number · calling is disabled'))
 if(link.id==='respond')respond()
 if(link.dataset.light){
  light=link.dataset.light;save('light',light);panel.close();changeLight()
  if(scrollY>innerHeight*.35&&$('footer').getBoundingClientRect().top>=innerHeight)
    window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
 }
 if(link.hash&&link.getAttribute('href').startsWith('#')){
  ev.preventDefault()
  if(panel.open)panel.close()
  const target=$(link.hash)
  target.setAttribute('tabindex','-1')
  if(link.classList.contains('scroll')&&!reduced.matches){enterPalace(target);return}
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
 }
})
$('#audio').onclick=async()=>{
 if(!melody.paused)melody.pause()
 else try{await melody.play()}catch(e){if(e.name!=='AbortError')notifyText(t('సంగీతం కోసం మళ్లీ నొక్కండి','Tap again to play music'))}
}
melody.onplay=melody.onpause=musicState
render()
