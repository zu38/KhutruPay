const $=id=>document.getElementById(id);
const FONTS=['Anton','Bebas Neue','Abril Fatface','Pacifico','Poppins','Montserrat','Playfair Display','Oswald','Mukta','Yatra One','Rozha One','Kalam','Khand','Tiro Devanagari Hindi','Arial','Georgia','Courier New'];
const SIZES=[['Instagram Post',1080,1080],['Instagram Portrait',1080,1350],['Story / Reel',1080,1920],['Facebook Cover',1640,624],['YouTube Thumbnail',1280,720],['X / Twitter Post',1600,900],['Presentation',1920,1080],['A5 Flyer',148,210,'mm'],['A4 Poster',210,297,'mm'],['A3 Poster',297,420,'mm'],['US Letter',8.5,11,'in'],['Poster 18×24',18,24,'in',150]];
let W=1080,H=1350,DPI=300,zoom=1,locked=false;

/* ---------- template generator ---------- */
const PALETTES=[['#0f172a','#f8fafc','#f97316'],['#fff4e6','#2b2118','#d9480f'],['#111111','#ffffff','#e5ff00'],['#1b4332','#f1faee','#ffb703'],['#3a0ca3','#ffffff','#f72585'],['#f8f9fa','#212529','#4361ee'],['#ffd60a','#14213d','#d00000'],['#ffe5ec','#590d22','#ff4d6d'],['#023047','#ffffff','#8ecae6'],['#e9edc9','#283618','#bc6c25'],['#000000','#f5e6c8','#c9a227'],['#d00000','#ffffff','#ffba08'],['#caf0f8','#03045e','#0077b6'],['#2d0b3a','#fde4ff','#00f5d4'],['#f4f1de','#3d405b','#e07a5f'],['#101820','#f2f2f2','#00b894']];
const PAIRS=[['Anton','Poppins'],['Bebas Neue','Montserrat'],['Abril Fatface','Poppins'],['Playfair Display','Montserrat'],['Montserrat','Poppins'],['Oswald','Montserrat'],['Pacifico','Poppins'],['Poppins','Montserrat']];
const TOPICS={
 'Sale':[['LIMITED TIME','BIG SALE','Up to 50% off everything','SHOP NOW'],['THIS WEEKEND','FLASH DEALS','New prices on your favourites','GRAB YOURS'],['END OF SEASON','CLEARANCE','Last pieces at half price','VISIT STORE']],
 'Music':[['LIVE IN CONCERT','NIGHT BEATS','Saturday 9 PM · City Hall','GET TICKETS'],['ACOUSTIC EVENING','OPEN MIC','Every Friday from 7 PM','JOIN FREE'],['DJ NIGHT','NEON PARTY','Doors open 8 PM','BOOK NOW']],
 'Food':[['FRESH DAILY','TASTY BITES','Momo, noodles and more','ORDER NOW'],['NOW OPEN','COFFEE HOUSE','Slow brewed, warmly served','COME IN'],['CHEF SPECIAL','PIZZA FEST','Buy one, get one free','RESERVE']],
 'Event':[['YOU ARE INVITED','DESIGN SUMMIT','12 March · Main Auditorium','REGISTER'],['COMMUNITY','ART FAIR','Makers, prints and workshops','FREE ENTRY'],['ANNUAL','TECH MEETUP','Talks, demos and networking','SAVE A SEAT']],
 'Festival':[['CELEBRATE','HAPPY NEW YEAR','Wishing you joy and success','2027'],['FESTIVE GREETINGS','HAPPY DASHAIN','Blessings to you and family','CELEBRATE'],['FESTIVAL OF LIGHTS','HAPPY TIHAR','May your home shine bright','WARM WISHES']],
 'Business':[['WE ARE HIRING','JOIN OUR TEAM','Designers and developers wanted','APPLY NOW'],['GROW FASTER','YOUR BRAND','Logo, web and social design','CONTACT US'],['NEW LAUNCH','MEET THE FUTURE','Simple tools for busy teams','LEARN MORE']],
 'Fitness':[['NO EXCUSES','TRAIN HARD','First week is free','START TODAY'],['MORNING BATCH','YOGA FLOW','Breathe, stretch and reset','ENROL NOW'],['CITY RUN','MOVE MORE','5K and 10K for all levels','SIGN UP']]};
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const base={originX:'left',originY:'top'};
function star(r){const p=[];for(let i=0;i<10;i++){const a=Math.PI*i/5-Math.PI/2,d=i%2?r*.45:r;p.push({x:r+d*Math.cos(a),y:r+d*Math.sin(a)})}return p}
/* ---------- Nepali festivals ---------- */
/* id|English name|Nepali greeting|English greeting|Nepali wish|motif */
const FESTS=`newyear|Nepali New Year|नयाँ वर्षको शुभकामना|Happy Nepali New Year|नयाँ वर्षले सुख, शान्ति र समृद्धि ल्याओस्|mountain
dashain|Dashain|विजया दशमीको शुभकामना|Happy Dashain|मान्यजनको आशीर्वाद सधैँ रहिरहोस्|kite
ghatasthapana|Ghatasthapana|घटस्थापनाको शुभकामना|Happy Ghatasthapana|नवदुर्गा भवानीले सबैको रक्षा गरून्|temple
fulpati|Fulpati|फूलपातीको शुभकामना|Happy Fulpati|घरघरमा खुसी र उल्लास छाओस्|marigold
tihar|Tihar|शुभ दीपावली|Happy Tihar|उज्यालोले जीवन झलमल होस्|diyo
laxmi|Laxmi Puja|लक्ष्मी पूजाको शुभकामना|Happy Laxmi Puja|माता लक्ष्मीको कृपा सधैँ रहोस्|diyo
kukur|Kukur Tihar|कुकुर तिहारको शुभकामना|Happy Kukur Tihar|हाम्रा वफादार साथीलाई सम्मान|marigold
bhaitika|Bhai Tika|भाइटीकाको शुभकामना|Happy Bhai Tika|दाजुभाइ र दिदीबहिनीको माया अटुट रहोस्|marigold
mhapuja|Mha Puja|म्ह पूजाको भिन्तुना|Happy Mha Puja|नेपाल संवत्को नयाँ वर्ष मङ्गलमय होस्|mandala
chhath|Chhath|छठ पर्वको शुभकामना|Happy Chhath|सूर्यदेवले सबैको कल्याण गरून्|sun
teej|Haritalika Teej|हरितालिका तीजको शुभकामना|Happy Teej|सौभाग्य, स्वास्थ्य र खुसी मिलोस्|mandala
rishi|Rishi Panchami|ऋषि पञ्चमीको शुभकामना|Happy Rishi Panchami|सप्तऋषिको आशीर्वाद मिलोस्|lotus
janai|Janai Purnima|जनै पूर्णिमाको शुभकामना|Happy Janai Purnima|रक्षा बन्धनले सम्बन्ध बलियो बनाओस्|mandala
gaijatra|Gai Jatra|गाईजात्राको शुभकामना|Happy Gai Jatra|हाँसो र सम्झनाको पर्व|marigold
janmashtami|Krishna Janmashtami|कृष्ण जन्माष्टमीको शुभकामना|Happy Janmashtami|भगवान् श्रीकृष्णको कृपा रहोस्|lotus
nag|Nag Panchami|नाग पञ्चमीको शुभकामना|Happy Nag Panchami|घरपरिवारको रक्षा होस्|temple
asar|Asar 15|असार पन्ध्रको शुभकामना|National Paddy Day|दही चिउरा खाऔँ, धान रोपौँ|mountain
indra|Indra Jatra|इन्द्रजात्राको शुभकामना|Happy Indra Jatra|सम्पदा र संस्कृतिको उत्सव|temple
kojagrat|Kojagrat Purnima|कोजाग्रत पूर्णिमाको शुभकामना|Happy Kojagrat Purnima|पूर्णिमाको जूनझैँ जीवन उज्यालो होस्|sun
yomari|Yomari Punhi|योमरी पुन्हिको भिन्तुना|Happy Yomari Punhi|अन्न र समृद्धिले घर भरियोस्|lotus
udhauli|Udhauli|उधौली पर्वको शुभकामना|Happy Udhauli|प्रकृतिप्रति कृतज्ञता|mountain
ubhauli|Ubhauli|उभौली पर्वको शुभकामना|Happy Ubhauli|हरियाली र उन्नति होस्|mountain
tamu|Tamu Lhosar|तमु ल्होसारको शुभकामना|Happy Tamu Lhosar|ल्होसारले नयाँ उमङ्ग ल्याओस्|flags
sonam|Sonam Lhosar|सोनाम ल्होसारको शुभकामना|Happy Sonam Lhosar|सुस्वास्थ्य र दीर्घायुको कामना|flags
gyalpo|Gyalpo Lhosar|ग्याल्पो ल्होसारको शुभकामना|Happy Gyalpo Lhosar|टासी देलेक, मङ्गल होस्|flags
maghe|Maghe Sankranti|माघे सङ्क्रान्तिको शुभकामना|Happy Maghe Sankranti|घिउ, चाकु र तरुलसँग रमाऔँ|sun
saraswati|Saraswati Puja|सरस्वती पूजाको शुभकामना|Happy Saraswati Puja|विद्या र बुद्धिको वरदान मिलोस्|lotus
shivaratri|Maha Shivaratri|महाशिवरात्रिको शुभकामना|Happy Maha Shivaratri|भगवान् पशुपतिनाथले कल्याण गरून्|temple
holi|Fagu Purnima (Holi)|फागु पूर्णिमाको शुभकामना|Happy Holi|रङ्गै रङ्गले जीवन रमाइलो होस्|colors
ghode|Ghode Jatra|घोडेजात्राको शुभकामना|Happy Ghode Jatra|परम्पराको रमाइलो उत्सव|temple
chaite|Chaite Dashain|चैते दशैँको शुभकामना|Happy Chaite Dashain|शक्ति र साहस मिलोस्|kite
ram|Ram Navami|राम नवमीको शुभकामना|Happy Ram Navami|मर्यादा र सत्यको मार्गमा हिँडौँ|temple
bisket|Bisket Jatra|बिस्का जात्राको शुभकामना|Happy Bisket Jatra|भक्तपुरको गौरवशाली पर्व|temple
machindra|Rato Machindranath Jatra|रातो मच्छिन्द्रनाथ जात्राको शुभकामना|Rato Machindranath Jatra|सहकाल र समृद्धि होस्|temple
buddha|Buddha Jayanti|बुद्ध जयन्तीको शुभकामना|Happy Buddha Jayanti|विश्वमा शान्ति छाओस्|flags
mother|Mother's Day (Aama ko Mukh Herne)|आमाको मुख हेर्ने दिनको शुभकामना|Happy Mother's Day|आमाको माया सबैभन्दा ठूलो|lotus
father|Father's Day (Kushe Aunsi)|बुबाको मुख हेर्ने दिनको शुभकामना|Happy Father's Day|बुबाको साथ सधैँ रहिरहोस्|mountain
gurupurnima|Guru Purnima|गुरु पूर्णिमाको शुभकामना|Happy Guru Purnima|गुरुप्रति हार्दिक नमन|lotus
republic|Republic Day|गणतन्त्र दिवसको शुभकामना|Happy Republic Day|समृद्ध नेपाल, सुखी नेपाली|mountain
constitution|Constitution Day|संविधान दिवसको शुभकामना|Happy Constitution Day|एकता नै हाम्रो शक्ति|mountain
democracy|Democracy Day|प्रजातन्त्र दिवसको शुभकामना|Happy Democracy Day|स्वतन्त्रताको सम्मान गरौँ|mountain
martyrs|Martyrs' Day|सहिद दिवस|Martyrs' Day|वीर सहिदप्रति भावपूर्ण श्रद्धाञ्जली|diyo
eid|Eid|ईदको शुभकामना|Eid Mubarak|आपसी सद्भाव र खुसी बढोस्|mandala
christmas|Christmas|क्रिसमसको शुभकामना|Merry Christmas|प्रेम र शान्तिको सन्देश|colors
sithi|Sithi Nakha|सिथि नखःको भिन्तुना|Happy Sithi Nakha|पानीका मुहान सफा राखौँ|mountain`.split('\n').map(r=>{const [id,en,np,eg,wish,motif]=r.split('|');return{id,en,np,eg,wish,motif}});
const NPAL=[['#8e0e1c','#fff3d6','#ffb703'],['#fff4dc','#7a0c14','#d9480f'],['#14213d','#ffffff','#fca311'],['#ffb703','#4a0410','#b00020'],['#124b35','#fff8e1','#ffc43d'],['#3c096c','#fff1c1','#ff9e00'],['#b80f2e','#ffffff','#ffd60a'],['#fdf0d5','#003049','#c1121f'],['#003f88','#ffffff','#ffd500'],['#2b0a0e','#f7d98b','#e85d04']];
const NPAIRS=[['Yatra One','Mukta'],['Rozha One','Mukta'],['Mukta','Mukta'],['Kalam','Mukta'],['Khand','Mukta'],['Tiro Devanagari Hindi','Mukta']];
const EPAIRS=[['Abril Fatface','Poppins'],['Playfair Display','Montserrat'],['Anton','Poppins']];
const dot=(x,y,r,fill,x2={})=>new fabric.Circle({left:x,top:y,originX:'center',originY:'center',radius:r,fill,...x2});
const poly=(pts,fill,x2={})=>new fabric.Polygon(pts.map(([x,y])=>({x,y})),{fill,...x2});
const path=(d,fill,x2={})=>new fabric.Path(d,{fill,...x2});
/* every motif is drawn around 0,0 with radius r, then grouped so it moves as one item */
function motif(kind,cx,cy,r,c,c2){
 const a=[];
 const petals=(n,dist,len,wd,fill)=>{for(let i=0;i<n;i++){const t=i*360/n,q=t*Math.PI/180;a.push(new fabric.Ellipse({left:Math.sin(q)*dist,top:-Math.cos(q)*dist,originX:'center',originY:'center',rx:wd,ry:len,angle:t,fill}))}};
 if(kind==='mandala'){petals(16,r*.72,r*.26,r*.09,c);a.push(dot(0,0,r*.55,'transparent',{stroke:c2,strokeWidth:r*.04}));petals(10,r*.3,r*.2,r*.09,c2);a.push(dot(0,0,r*.14,c))}
 if(kind==='marigold'){petals(14,r*.6,r*.34,r*.17,'#ff8500');petals(11,r*.35,r*.28,r*.15,'#ffaa00');petals(7,r*.14,r*.2,r*.13,'#ffd000');a.push(dot(0,0,r*.12,'#ff8500'))}
 if(kind==='diyo'){a.push(dot(0,-r*.25,r*.6,c,{opacity:.18}));a.push(path(`M ${-r*.9} 0 Q ${-r*.7} ${r*.75} 0 ${r*.75} Q ${r*.7} ${r*.75} ${r*.9} 0 Z`,'#b5451b'));a.push(new fabric.Ellipse({left:0,top:0,originX:'center',originY:'center',rx:r*.9,ry:r*.14,fill:'#7f2a0c'}));a.push(path(`M 0 ${-r*.95} Q ${r*.42} ${-r*.35} 0 ${-r*.05} Q ${-r*.42} ${-r*.35} 0 ${-r*.95} Z`,'#ff9f1c'));a.push(path(`M 0 ${-r*.62} Q ${r*.2} ${-r*.28} 0 ${-r*.1} Q ${-r*.2} ${-r*.28} 0 ${-r*.62} Z`,'#ffe66d'))}
 if(kind==='kite'){a.push(poly([[0,-r],[r*.75,-r*.15],[0,r*.55],[-r*.75,-r*.15]],c,{stroke:c2,strokeWidth:r*.04}));a.push(poly([[0,-r],[r*.75,-r*.15],[0,-r*.15]],c2));a.push(poly([[0,r*.55],[r*.18,r*.8],[-r*.18,r*.8]],c2));a.push(path(`M 0 ${r*.8} Q ${-r*.6} ${r*1.05} ${-r*.2} ${r*1.3}`,'transparent',{stroke:c,strokeWidth:r*.03}))}
 if(kind==='temple'){for(let i=0;i<3;i++){const wd=r*(.45+i*.28),y=-r*.65+i*r*.45;a.push(poly([[-wd*.5,y],[wd*.5,y],[wd,y+r*.24],[-wd,y+r*.24]],c));a.push(new fabric.Rect({left:-wd*.45,top:y+r*.24,width:wd*.9,height:r*.21,fill:c2}))}a.push(poly([[0,-r],[r*.12,-r*.65],[-r*.12,-r*.65]],c2));a.push(new fabric.Rect({left:-r*1.05,top:r*.7,width:r*2.1,height:r*.14,fill:c}))}
 if(kind==='lotus'){for(const [t,f] of [[-75,c2],[75,c2],[-40,c],[40,c],[0,c2]]){const q=t*Math.PI/180;a.push(new fabric.Ellipse({left:Math.sin(q)*r*.5,top:r*.35-Math.cos(q)*r*.5,originX:'center',originY:'center',rx:r*.22,ry:r*.55,angle:t,fill:f,stroke:c,strokeWidth:r*.02}))}a.push(new fabric.Ellipse({left:0,top:r*.5,originX:'center',originY:'center',rx:r*.8,ry:r*.14,fill:c}))}
 if(kind==='sun'){petals(18,r*.78,r*.2,r*.05,c);a.push(dot(0,0,r*.5,c2));a.push(dot(0,0,r*.38,c))}
 if(kind==='mountain'){a.push(dot(r*.5,-r*.45,r*.24,'#ffb703'));a.push(poly([[-r*1.3,r*.6],[-r*.45,-r*.45],[r*.4,r*.6]],c2));a.push(poly([[-r*.5,r*.6],[r*.3,-r*.75],[r*1.3,r*.6]],c));a.push(poly([[r*.3,-r*.75],[r*.56,-r*.32],[r*.38,-r*.4],[r*.25,-r*.28],[r*.07,-r*.37]],'#ffffff'))}
 if(kind==='flags'){const F=['#1f6feb','#ffffff','#e63946','#2a9d46','#ffd60a'];a.push(path(`M ${-r*1.6} ${-r*.4} Q 0 ${r*.2} ${r*1.6} ${-r*.4}`,'transparent',{stroke:c,strokeWidth:r*.03}));for(let i=0;i<10;i++){const t=(i+.5)/10,x=-r*1.6+r*3.2*t,y=-r*.4+1.2*r*t*(1-t);a.push(new fabric.Rect({left:x-r*.13,top:y,width:r*.26,height:r*.36,fill:F[i%5]}))}}
 if(kind==='colors'){const F=['#f72585','#ffd60a','#4cc9f0','#80ed99','#ff7b00'],R=rng(Math.round(r)+5);for(let i=0;i<22;i++)a.push(dot((R()-.5)*r*2.4,(R()-.5)*r*1.3,r*(.06+R()*.22),F[i%5],{opacity:.9}))}
 const g=new fabric.Group(a);g.set({originX:'center',originY:'center',left:cx,top:cy});g.setCoords();
 const k=Math.min((kind==='flags'?4.5:2.4)*r/g.width,2*r/g.height);g.set({scaleX:k,scaleY:k});return g;
}
function garland(w,u,o){const n=Math.ceil(w/(3.4*u)),sw=w/4;for(let i=0;i<=n;i++){const x=i*w/n,y=1.5*u+Math.sin(Math.PI*((x%sw)/sw))*5*u;o.push(dot(x,y,2*u,i%2?'#ff8500':'#ffc300',{stroke:'#e85d04',strokeWidth:.3*u}))}}
function festival(seed,f,v,w,h){
 const fi=FESTS.indexOf(f),english=v%4===3,[bg,fg,ac]=NPAL[(v*3+fi)%NPAL.length],[hf,bf]=english?EPAIRS[v%EPAIRS.length]:NPAIRS[(v+Math.floor(v/8))%NPAIRS.length];
 const layout=v%8,style=Math.floor(v/8),u=Math.min(w,h)/100,wide=w>h*1.3,o=[];
 const M=(cx,cy,r,kind=f.motif)=>o.push(motif(kind,cx,cy,r,ac,fg));
 const frame=(m,sw,c,x2={})=>o.push(new fabric.Rect({left:m,top:m,width:w-2*m,height:h-2*m,fill:'transparent',stroke:c,strokeWidth:sw,strokeUniform:true,...x2}));
 let box={x:w*.09,y:h*.28,w:w*.82,h:h*.55},colors=[ac,fg,fg];
 if(style===1)for(let i=0;i<9;i++)for(const x of[3*u,w-3*u])o.push(dot(x,h*(.1+i*.1),.8*u,ac));
 if(style===2){frame(2*u,.5*u,ac,{strokeDashArray:[2*u,1.5*u]})}
 if(layout===0){garland(w,u,o);o.push(motif('mandala',w/2,h*.55,44*u,ac,fg).set({opacity:.1}));M(w/2,h*.21,11*u);box={x:w*.09,y:h*.33,w:w*.82,h:h*.58}}
 if(layout===1){o.push(motif('mandala',w/2,0,36*u,ac,fg).set({opacity:.55}));M(w/2,h*.86,10*u);box={x:w*.09,y:h*.3,w:w*.82,h:h*.45}}
 if(layout===2){const m=5*u;o.push(path(`M ${m} ${h-m} L ${m} ${h*.3} Q ${m} ${m} ${w/2} ${m} Q ${w-m} ${m} ${w-m} ${h*.3} L ${w-m} ${h-m} Z`,'transparent',{stroke:ac,strokeWidth:1.2*u,left:m,top:m}));M(w/2,h*.2,11*u);box={x:w*.12,y:h*.33,w:w*.76,h:h*.56}}
 if(layout===3){M(w/2,h*.82,15*u);o.push(new fabric.Rect({left:0,top:h*.97,width:w,height:h*.03,fill:ac}));box={x:w*.09,y:h*.07,w:w*.82,h:h*.57}}
 if(layout===4){frame(4*u,.9*u,ac);frame(6*u,.3*u,ac);for(const x of[6*u,w-6*u])for(const y of[6*u,h-6*u])o.push(motif('mandala',x,y,12*u,ac,fg));M(w/2,h*.22,11*u);box={x:w*.14,y:h*.34,w:w*.72,h:h*.5}}
 if(layout===5){if(wide){M(w*.77,h*.5,30*u);box={x:w*.07,y:h*.09,w:w*.5,h:h*.82}}else{M(w/2,h*.27,21*u);box={x:w*.09,y:h*.5,w:w*.82,h:h*.42}}}
 if(layout===6){o.push(motif('flags',w/2,8*u,Math.min(w*.3,32*u),ac,fg));for(let i=0;i<5;i++)M(w*(.14+i*.18),h*.9,6*u,'diyo');box={x:w*.09,y:h*.2,w:w*.82,h:h*.6}}
 if(layout===7){o.push(new fabric.Rect({left:0,top:h*.68,width:w,height:h*.32,fill:fg}));o.push(new fabric.Rect({left:0,top:h*.68,width:w,height:1.2*u,fill:ac}));o.push(motif(f.motif,w/2,h*.84,13*u,ac,bg));garland(w,u,o);box={x:w*.09,y:h*.13,w:w*.82,h:h*.5}}
 const year=english?'WITH BEST WISHES':'हार्दिक मङ्गलमय';
 stack(o,[year,english?f.eg:f.np,english?'From all of us, to you and your family':f.wish,english?'YOUR NAME':'तपाईंको नाम'],[hf,bf],[colors[0],colors[1],colors[2],bg],ac,box,'center',u,english?15:12.5);
 return{bg,objects:o,topic:f.en};
}
function stack(o,[kick,head,sub,cta],[hf,bf],[kc,hc,sc,bc],btn,box,align,u,headSize){
 const dev=/[\u0900-\u097F]/.test(head);
 const make=(s,o2)=>new fabric.Textbox(s,{originX:'left',originY:'top',textAlign:align,width:box.w,...o2});
 let k=1.25,items;
 for(;k>.15;k-=.05){
  items=[make(kick,{fontFamily:bf,fontWeight:'bold',fontSize:4*u*k,charSpacing:dev?0:200,fill:kc}),
   make(head,{fontFamily:hf,fontWeight:hf==='Yatra One'||hf==='Rozha One'||hf.startsWith('Tiro')?'normal':'bold',fontSize:headSize*u*k,lineHeight:dev?1.05:.98,fill:hc}),
   make(sub,{fontFamily:bf,fontSize:4.4*u*k,fill:sc}),
   make(cta,{fontFamily:bf,fontWeight:'bold',fontSize:3.8*u*k,fill:bc})];
  const total=items.reduce((a,t)=>a+t.height,0)+16*u*k;
  if(total<=box.h&&items.every(t=>t.width<=box.w+1))break;
 }
 const gap=3*u*k,total=items.reduce((a,t)=>a+t.height,0)+gap*3+4*u*k;
 let y=box.y+(box.h-total)/2;
 items.forEach((t,i)=>{
  if(i===3){y+=4*u*k;const probe=new fabric.Text(cta,{fontFamily:bf,fontWeight:'bold',fontSize:t.fontSize});
   const bw=Math.min(box.w,probe.width+9*u*k),bh=t.fontSize*2.3,bx=align==='left'?box.x:box.x+(box.w-bw)/2;
   o.push(new fabric.Rect({originX:'left',originY:'top',left:bx,top:y,width:bw,height:bh,rx:bh/2,ry:bh/2,fill:btn}));t.set({textAlign:'center',width:bw,left:bx,top:y+(bh-t.height)/2})}
  else t.set({left:box.x,top:y});
  o.push(t);y+=t.height+gap;
 });
}
function template(seed,cat,w,h){
 const R=rng(seed*7919+13),pick=a=>a[Math.floor(R()*a.length)];
 const names=Object.keys(TOPICS),topic=cat==='All'?names[seed%names.length]:cat;
 const [kick,head,sub,cta]=pick(TOPICS[topic]);
 let [bg,fg,ac]=pick(PALETTES);const [hf,bf]=pick(PAIRS);const layout=seed%8;
 const u=Math.min(w,h)/100,o=[];
 const rect=(x,y,wd,ht,fill,x2={})=>o.push(new fabric.Rect({...base,left:x,top:y,width:wd,height:ht,fill,...x2}));
 const circ=(cx,cy,r,fill,x2={})=>o.push(new fabric.Circle({left:cx,top:cy,originX:'center',originY:'center',radius:r,fill,...x2}));
 let box={x:w*.08,y:h*.1,w:w*.84,h:h*.8},align='center',headColor=fg,textColor=fg,kickColor=ac,btnBg=ac,btnFg=bg;
 if(layout===0){rect(3*u,3*u,w-6*u,h-6*u,'transparent',{stroke:ac,strokeWidth:u,strokeUniform:true});circ(w/2,h*.06,9*u,ac,{opacity:.25})}
 if(layout===1){circ(w,0,28*u,ac,{opacity:.9});circ(w*.02,h*.98,28*u,fg,{opacity:.12});align='left';box={x:w*.08,y:h*.22,w:w*.8,h:h*.68}}
 if(layout===2){rect(0,0,w,h,ac);rect(0,h*.88,w,h*.12,fg);headColor=textColor=kickColor=bg;btnBg=bg;btnFg=fg;box={x:w*.08,y:h*.07,w:w*.84,h:h*.76}}
 if(layout===3){rect(0,0,w*.07,h,ac);for(let i=0;i<6;i++)circ(w-6*u,h-(8+i*5)*u,1.3*u,ac);align='left';box={x:w*.15,y:h*.1,w:w*.75,h:h*.8}}
 if(layout===4){for(let i=0;i<5;i++)circ(w/2,h/2,(30+i*13)*u,'transparent',{stroke:ac,strokeWidth:.5*u,opacity:.35})}
 if(layout===5){o.push(new fabric.Polygon([{x:0,y:0},{x:w,y:0},{x:w,y:h*.12},{x:0,y:h*.26}],{...base,left:0,top:0,fill:ac}));o.push(new fabric.Polygon([{x:0,y:h*.14},{x:w,y:0},{x:w,y:h*.14},{x:0,y:h*.14}],{...base,left:0,top:h*.86,fill:ac}));box={x:w*.08,y:h*.25,w:w*.84,h:h*.6}}
 if(layout===6){for(let i=0;i<14;i++)o.push(new fabric.Polygon(star((1+R()*3)*u),{...base,left:R()*w,top:(R()<.5?R()*.14:.86+R()*.11)*h,fill:ac,angle:R()*60}));box={x:w*.08,y:h*.17,w:w*.84,h:h*.66}}
 if(layout===7){rect(w*.05,h*.05,w*.9,h*.9,fg);rect(w*.05,h*.05,w*.9,h*.02,ac);headColor=textColor=bg;kickColor=ac;box={x:w*.11,y:h*.12,w:w*.78,h:h*.76}}
 if(kickColor===ac&&layout===6)kickColor=fg;
 stack(o,[kick,head,sub,cta],[hf,bf],[kickColor,headColor,textColor,btnFg],btnBg,box,align,u,17);
 return{bg,objects:o,topic};
}

/* Devanagari: measure whole lines so joined letters stay centred, and never letter-space them */
const DEV=/[\u0900-\u097F]/,measureCtx=document.createElement('canvas').getContext('2d'),lineWidth=fabric.Text.prototype.getLineWidth;
fabric.Text.prototype.getLineWidth=function(i){const line=(this._textLines[i]||[]).join('');if(!DEV.test(line)||this.charSpacing)return lineWidth.call(this,i);measureCtx.font=`${this.fontStyle} ${this.fontWeight} ${this.fontSize}px "${this.fontFamily}"`;return measureCtx.measureText(line).width};
fabric.Text.prototype.objectCaching=false;fabric.Textbox.prototype.objectCaching=false;

/* ---------- canvas, history, autosave ---------- */
fabric.Object.prototype.set({transparentCorners:false,cornerColor:'#2c8a64',cornerStyle:'circle',borderColor:'#2c8a64',cornerSize:11,touchCornerSize:28});
const canvas=new fabric.Canvas('c',{preserveObjectStacking:true,enableRetinaScaling:true,backgroundColor:'#fff'});
let hist=[],at=-1,busy=false,saveT;
const snapshot=()=>JSON.stringify({W,H,DPI,c:canvas.toJSON(['locked','kpGraphic','kpGraphicName'])});
function record(){if(busy)return;clearTimeout(saveT);saveT=setTimeout(commit,150)}
function commit(){clearTimeout(saveT);const s=snapshot();if(s===hist[at])return;hist=hist.slice(0,at+1);hist.push(s);if(hist.length>40)hist.shift();at=hist.length-1;buttons();try{localStorage.setItem('posterforge',s);$('save-status').textContent='Saved on this device'}catch(e){$('save-status').textContent='Not saved locally — use Save'}}
function buttons(){$('undo').disabled=at<=0;$('redo').disabled=at>=hist.length-1}
function restore(s,done){const d=JSON.parse(s);busy=true;W=d.W;H=d.H;DPI=d.DPI||300;canvas.loadFromJSON(d.c,()=>{canvas.getObjects().forEach(o=>o.locked&&setLock(o,true));busy=false;fit();done&&done();showProps()})}
function step(n){commit();if(!hist[at+n])return;at+=n;restore(hist[at]);buttons()}
['object:added','object:removed','object:modified','text:changed'].forEach(e=>canvas.on(e,record));
['selection:created','selection:updated','selection:cleared'].forEach(e=>canvas.on(e,showProps));
canvas.on('selection:created',()=>{if(innerWidth>=761)go('edit',true)});

/* ---------- size and zoom ---------- */
function setZoom(z){zoom=Math.max(.02,Math.min(z,4));canvas.setDimensions({width:W*zoom,height:H*zoom});canvas.setZoom(zoom);canvas.requestRenderAll();$('info').textContent=`${W} × ${H} px · ${Math.round(zoom*100)}%`;outInfo()}
function fit(){const s=$('stage'),p=innerWidth<761?20:60;setZoom(Math.min((s.clientWidth-p)/W,(s.clientHeight-p)/H));syncSizes()}
function toPx(v,unit,dpi){return Math.round(unit==='px'?v:unit==='mm'?v/25.4*dpi:v*dpi)}
function resize(w,h,dpi){
 if(!(w>=50&&h>=50&&w<=8000&&h<=8000))return toast('Each side must be between 50 and 8000 pixels.');
 canvas.discardActiveObject();
 const s=Math.min(w/W,h/H),dx=(w-W*s)/2,dy=(h-H*s)/2;
 canvas.getObjects().forEach(o=>{o.set({left:o.left*s+dx,top:o.top*s+dy,scaleX:o.scaleX*s,scaleY:o.scaleY*s});o.setCoords()});
 const b=canvas.backgroundImage;if(b){cover(b,w,h)}
 if(canvas.backgroundColor&&canvas.backgroundColor.colorStops)canvas.backgroundColor=gradient(canvas.backgroundColor.colorStops.map(c=>c.color),w,h);
 W=w;H=h;DPI=dpi;fit();record();gridReset();
}
function syncSizes(){[...$('sizes').children].forEach((b,i)=>{const [,w,h,u='px',d=300]=SIZES[i];b.classList.toggle('on',toPx(w,u,d)===W&&toPx(h,u,d)===H)})}
SIZES.forEach(([n,w,h,u='px',d=300])=>{const b=document.createElement('button');b.innerHTML=`${n}<small>${w} × ${h} ${u}</small>`;b.onclick=()=>resize(toPx(w,u,d),toPx(h,u,d),d);$('sizes').append(b)});
$('applySize').onclick=()=>{const u=$('unit').value,d=+$('dpi').value;resize(toPx(+$('cw').value,u,d),toPx(+$('ch').value,u,d),d)};
$('zin').onclick=()=>setZoom(zoom*1.25);$('zout').onclick=()=>setZoom(zoom/1.25);$('zfit').onclick=fit;
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!canvas.getActiveObject()?.isEditing)fit()},150)});

/* ---------- template gallery ---------- */
const PER_FEST=24,PER_TOPIC=40;
const CATALOG=[];
for(let v=0;v<PER_FEST;v++)FESTS.forEach(f=>CATALOG.push({f,v,words:`${f.en} ${f.np} ${f.id} nepali festival`.toLowerCase()}));
for(let v=0;v<PER_TOPIC;v++)Object.keys(TOPICS).forEach((t,i)=>CATALOG.splice((v*7+i)*5,0,{t,v,words:(t+' '+TOPICS[t].flat().join(' ')).toLowerCase()}));
function build(e,w,h){return e.f?festival(0,e.f,e.v,w,h):template(e.v*8+(e.v*3+Object.keys(TOPICS).indexOf(e.t))%8,e.t,w,h)}
let list=CATALOG,shown=0;
const sel=$('cat');sel.add(new Option('All templates','all'));sel.add(new Option('All Nepali festivals','nepali'));
for(const [label,items] of [['Nepali festivals',FESTS.map(f=>[f.en,'f:'+f.id])],['General',Object.keys(TOPICS).map(t=>[t,'t:'+t])]]){const g=document.createElement('optgroup');g.label=label;items.forEach(([n,v])=>g.append(new Option(n,v)));sel.append(g)}
function filter(){const c=sel.value,q=$('q').value.trim().toLowerCase();
 list=CATALOG.filter(e=>(c==='all'||(c==='nepali'&&e.f)||(e.f&&c==='f:'+e.f.id)||(e.t&&c==='t:'+e.t))&&(!q||e.words.includes(q)));gridReset()}
function render(t,w,h,size){
 const k=size/Math.max(w,h),el=document.createElement('canvas'),sc=new fabric.StaticCanvas(el,{width:w*k,height:h*k,enableRetinaScaling:false});
 sc.setZoom(k);sc.backgroundColor=t.bg;sc.add(...t.objects);sc.renderAll();const url=sc.toDataURL({format:'jpeg',quality:.85});sc.dispose();return url;
}
function more(){
 for(let i=0;i<12&&shown<list.length;i++){const e=list[shown++],b=document.createElement('button'),img=new Image();img.alt=e.f?e.f.en:e.t;b.title=img.alt;b.setAttribute('aria-label','Apply '+img.alt+' template');img.src=render(build(e,W,H),W,H,300);b.append(img);
  b.onclick=()=>{apply(build(e,W,H));if(innerWidth<761)$('side').classList.add('closed'),fit()};$('grid').append(b)}
 $('more').hidden=shown>=list.length;
}
function gridReset(){$('grid').innerHTML='';shown=0;$('count').textContent=list.length?`${list.length.toLocaleString()} templates`:'No match. Try another word.';more()}
function apply(t){commit();busy=true;canvas.clear();canvas.backgroundColor=t.bg;canvas.add(...t.objects);busy=false;canvas.requestRenderAll();commit();toast('Template applied. Use ↶ to go back.')}
$('more').onclick=more;sel.onchange=filter;let qt;$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(filter,300)};
$('shuffle').onclick=()=>{list=[...list];for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}gridReset();$('side').scrollTop=0};
$('side').addEventListener('scroll',()=>{const s=$('side');if($('templates').classList.contains('on')&&!$('builtInGallery').hidden&&s.scrollTop+s.clientHeight>s.scrollHeight-200)more()});

/* ---------- uploaded templates ---------- */
/* "mine" is kept in this browser (IndexedDB); "site" comes from templates.json beside index.html */
let mine=[],site=[],db=null;
const openDB=new Promise(res=>{try{const r=indexedDB.open('posterforge',1);r.onupgradeneeded=()=>r.result.createObjectStore('t',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
function store(fn){try{db&&fn(db.transaction('t','readwrite').objectStore('t'))}catch(e){toast('Could not save on this device.')}}
const valid=t=>t&&t.W>0&&t.H>0&&t.c&&Array.isArray(t.c.objects);
function thumbOf(data){return new Promise(res=>{const k=300/Math.max(data.W,data.H),sc=new fabric.StaticCanvas(document.createElement('canvas'),{width:data.W*k,height:data.H*k,enableRetinaScaling:false});sc.setZoom(k);sc.loadFromJSON(data.c,()=>{sc.renderAll();res(sc.toDataURL({format:'jpeg',quality:.8}));sc.dispose()})})}
async function addTemplate(name,data){const t={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,W:data.W,H:data.H,DPI:data.DPI||300,c:data.c};t.thumb=await thumbOf(t);mine.unshift(t);store(s=>s.put(t));drawMine()}
function drawMine(){
 for(const [box,arr,own] of [[$('myGrid'),mine,true],[$('siteGrid'),site,false]]){
  box.innerHTML='';
  if(!arr.length){const p=document.createElement('span');p.textContent='None yet.';box.append(p)}
  arr.forEach(t=>{const d=document.createElement('div'),b=document.createElement('button'),img=new Image(),n=document.createElement('span');img.src=String(t.thumb).startsWith('data:image/')?t.thumb:'';img.alt=n.textContent=t.name;b.append(img);
   b.onclick=()=>{commit();restore(JSON.stringify(t),()=>{commit();gridReset()});if(innerWidth<761)$('side').classList.add('closed')};d.append(b,n);
   if(own){const x=document.createElement('button');x.textContent='Delete';x.onclick=()=>{if(x.textContent==='Delete'){x.textContent='Tap again';return}mine=mine.filter(m=>m!==t);store(s=>s.delete(t.id));drawMine()};d.append(x)}
   box.append(d)});
 }
}
function imageTemplate(url){return new Promise((res,rej)=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,2400/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=document.createElement('canvas');if(w<50||h<50)return rej();c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
 const bg=new fabric.Image(c,{originX:'left',originY:'top',left:0,top:0});bg.setSrc(c.toDataURL('image/jpeg',.9),()=>res({W:w,H:h,DPI:300,c:{version:fabric.version,objects:[],background:'#ffffff',backgroundImage:bg.toObject()}}))};im.src=url})}
const read=(f,text)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;text?r.readAsText(f):r.readAsDataURL(f)});
$('tUpload').onclick=()=>$('fTpl').click();
$('fTpl').onchange=async()=>{const files=[...$('fTpl').files];$('fTpl').value='';let ok=0,bad=0;
 for(const f of files){try{const name=f.name.replace(/\.\w+$/,'');
  if(f.name.toLowerCase().endsWith('.json')){const d=JSON.parse(await read(f,true));for(const t of[].concat(d)){if(!valid(t))throw 0;await addTemplate(t.name||name,t)}}
  else await addTemplate(name,await imageTemplate(await read(f)));ok++}catch(e){bad++}}
 toast(`${ok} file(s) added`+(bad?`, ${bad} could not be read`:''));
};
$('tSave').onclick=async()=>{await addTemplate('My design '+(mine.length+1),JSON.parse(snapshot()));toast('Saved to My templates.')};
$('tExport').onclick=()=>{const all=[...mine,...site.filter(s=>!mine.some(m=>m.id===s.id))];if(!all.length)return toast('Upload a template first.');saveFile('templates.json',new Blob([JSON.stringify(all)],{type:'application/json'}))};
openDB.then(d=>{db=d;if(!d)return drawMine();const r=d.transaction('t').objectStore('t').getAll();r.onsuccess=()=>{mine=r.result.filter(valid).reverse();drawMine()}});
if(location.protocol.startsWith('http'))fetch('templates.json').then(r=>r.ok?r.json():[]).then(d=>{site=[].concat(d).filter(valid);drawMine()}).catch(()=>{});

/* ---------- tabs ---------- */
function go(id,force=false){const s=$('side'),was=$(id).classList.contains('on')&&!s.classList.contains('closed');
 s.classList.toggle('closed',!force&&was&&innerWidth<761);
 document.querySelectorAll('section').forEach(e=>e.classList.toggle('on',e.id===id));
 document.querySelectorAll('nav button').forEach(e=>{const active=e.dataset.go===id;e.classList.toggle('on',active);e.setAttribute('aria-pressed',active)});
 s.scrollTop=0;outInfo();if(id==='graphics'&&!s.classList.contains('closed'))window.KPGraphics?.open();if(innerWidth<761)setTimeout(fit,0)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go,!!b.closest('header')));

/* ---------- adding things ---------- */
function place(o){commit();o.set({left:W/2,top:H/2,originX:'center',originY:'center'});canvas.add(o);canvas.setActiveObject(o);canvas.requestRenderAll();commit()}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
 const u=Math.min(W,H)/100,f='#ff5a36',t=b.dataset.add;
 const text=(s,size,fam,wt)=>new fabric.Textbox(s,{width:W*.7,fontSize:size*u,fontFamily:fam,fontWeight:wt,textAlign:'center',fill:'#111111'});
 if(t==='nepali')return place(text('तपाईंको पाठ',8,'Mukta','bold'));
 place(t==='heading'?text('YOUR HEADING',10,'Anton','bold'):t==='sub'?text('Your subheading',6,'Poppins','bold'):t==='body'?text('Add your details here',3.5,'Poppins','normal'):
  t==='rect'?new fabric.Rect({width:30*u,height:20*u,fill:f}):t==='circle'?new fabric.Circle({radius:14*u,fill:f}):t==='triangle'?new fabric.Triangle({width:28*u,height:25*u,fill:f}):
  t==='star'?new fabric.Polygon(star(15*u),{fill:f}):t==='line'?new fabric.Rect({width:50*u,height:u,fill:f}):
  new fabric.Rect({width:W-10*u,height:H-10*u,fill:'transparent',stroke:f,strokeWidth:u,strokeUniform:true}));
});
function readFile(input,fn,asText){input.onchange=()=>{const f=input.files[0];if(!f)return;const r=new FileReader();r.onload=()=>fn(r.result);asText?r.readAsText(f):r.readAsDataURL(f);input.value=''}}
function cover(img,w,h){const s=Math.max(w/img.width,h/img.height);img.set({scaleX:s,scaleY:s,left:w/2,top:h/2,originX:'center',originY:'center'})}
$('upload').onclick=()=>$('fImg').click();$('bgImg').onclick=()=>$('fBg').click();
readFile($('fImg'),url=>fabric.Image.fromURL(url,i=>{if(!i.width)return toast('That image could not be read.');i.scale(Math.min(W*.7/i.width,H*.7/i.height));place(i)}));
readFile($('fBg'),url=>fabric.Image.fromURL(url,i=>{if(!i.width)return toast('That image could not be read.');cover(i,W,H);canvas.setBackgroundImage(i,()=>{canvas.requestRenderAll();record()})}));
const gradient=([a,b],w,h)=>new fabric.Gradient({type:'linear',coords:{x1:0,y1:0,x2:w,y2:h},colorStops:[{offset:0,color:a},{offset:1,color:b}]});
function background(v){canvas.backgroundImage=null;canvas.backgroundColor=v;canvas.requestRenderAll();record()}
$('bgSolid').onclick=()=>background($('bg1').value);$('bg1').oninput=()=>background($('bg1').value);
$('bgGrad').onclick=$('bg2').oninput=()=>background(gradient([$('bg1').value,$('bg2').value],W,H));

/* ---------- properties ---------- */
FONTS.forEach(f=>$('pFont').add(new Option(f)));
const hex=c=>typeof c==='string'&&c[0]==='#'&&c.length===7?c:'#000000';
const selected=()=>canvas.getActiveObjects();
function showProps(){
 const o=canvas.getActiveObject();$('props').hidden=!o;$('none').hidden=!!o;if(!o)return;window.KPGraphics?.showColors(o);
 const isText=o.type==='textbox';$('textProps').hidden=!isText;
 if(isText){$('pText').value=o.text;$('pFont').value=o.fontFamily;$('pSize').value=Math.round(o.fontSize*o.scaleY);$('pSpace').value=o.charSpacing;$('pLine').value=o.lineHeight}
 $('pFill').value=hex(o.fill);$('pStroke').value=hex(o.stroke);$('pStrokeW').value=o.stroke?o.strokeWidth/(Math.min(W,H)/1000):0;$('pOpacity').value=o.opacity;
}
function change(props){selected().forEach(o=>{o.set(typeof props==='function'?props(o):props);o.dirty=true;o.setCoords()});canvas.requestRenderAll();record()}
$('pText').oninput=e=>change({text:e.target.value});
$('pFont').onchange=async e=>{const f=e.target.value;try{await document.fonts.load(`20px "${f}"`)}catch(x){}fabric.util.clearFabricFontCache(f);change({fontFamily:f})};
$('pSize').oninput=e=>+e.target.value>0&&change(o=>({fontSize:e.target.value/o.scaleY}));
$('pBold').onclick=()=>change(o=>({fontWeight:o.fontWeight==='bold'?'normal':'bold'}));
$('pItalic').onclick=()=>change(o=>({fontStyle:o.fontStyle==='italic'?'normal':'italic'}));
$('pUnder').onclick=()=>change(o=>({underline:!o.underline}));
document.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>change({textAlign:b.dataset.align}));
$('pSpace').oninput=e=>change(o=>({charSpacing:DEV.test(o.text)?0:+e.target.value}));
$('pLine').oninput=e=>change({lineHeight:+e.target.value});
$('pFill').oninput=e=>change({fill:e.target.value});
$('pStroke').oninput=e=>change(o=>({stroke:e.target.value,strokeWidth:o.strokeWidth||Math.min(W,H)/200,paintFirst:'stroke'}));
$('pStrokeW').oninput=e=>change({stroke:+e.target.value?$('pStroke').value:null,strokeWidth:e.target.value*Math.min(W,H)/1000,paintFirst:'stroke'});
$('pOpacity').oninput=e=>change({opacity:+e.target.value});
$('pShadow').onclick=()=>{const u=Math.min(W,H)/100;change(o=>({shadow:o.shadow?null:new fabric.Shadow({color:'rgba(0,0,0,.45)',blur:2*u,offsetX:u,offsetY:u})}))};
function order(fn){const list=selected();(fn==='sendToBack'||fn==='sendBackwards'?[...list].reverse():list).forEach(o=>canvas[fn](o));canvas.requestRenderAll();record()}
$('front').onclick=()=>order('bringToFront');$('fwd').onclick=()=>order('bringForward');$('bwd').onclick=()=>order('sendBackwards');$('back').onclick=()=>order('sendToBack');
function centre(x){const o=canvas.getActiveObject();if(!o)return;const p=o.getCenterPoint();o.setPositionByOrigin(new fabric.Point(x?W/2:p.x,x?p.y:H/2),'center','center');o.setCoords();canvas.requestRenderAll();record()}
$('midX').onclick=()=>centre(true);$('midY').onclick=()=>centre(false);
$('flipX').onclick=()=>change(o=>({flipX:!o.flipX}));$('flipY').onclick=()=>change(o=>({flipY:!o.flipY}));
function duplicate(){const list=selected();if(!list.length)return;commit();canvas.discardActiveObject();list.forEach(o=>o.clone(c=>{c.set({left:o.left+W*.03,top:o.top+W*.03});canvas.add(c);if(list.length===1)canvas.setActiveObject(c);record()},['locked','kpGraphic','kpGraphicName']))}
function remove(){const list=selected();if(!list.length)return;commit();canvas.discardActiveObject();canvas.remove(...list);canvas.requestRenderAll();commit()}
function setLock(o,v){o.set({locked:v,selectable:!v,evented:!v})}
$('dup').onclick=duplicate;$('del').onclick=remove;
$('lock').onclick=()=>{const l=selected();canvas.discardActiveObject();l.forEach(o=>setLock(o,true));canvas.requestRenderAll();record();toast('Locked. Use “Unlock all” to edit again.')};
$('unlockAll').onclick=()=>{canvas.getObjects().forEach(o=>setLock(o,false));record();toast('All items unlocked.')};
$('undo').onclick=()=>step(-1);$('redo').onclick=()=>step(1);
addEventListener('keydown',e=>{
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||canvas.getActiveObject()?.isEditing)return;
 const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey;
 if(m&&k==='z'){e.preventDefault();step(e.shiftKey?1:-1)}else if(m&&k==='y'){e.preventDefault();step(1)}
 else if(m&&k==='d'){e.preventDefault();duplicate()}else if(k==='delete'||k==='backspace'){e.preventDefault();remove()}
 else if(k.startsWith('arrow')&&canvas.getActiveObject()){e.preventDefault();const o=canvas.getActiveObject(),n=e.shiftKey?10:1;o.left+=k==='arrowleft'?-n:k==='arrowright'?n:0;o.top+=k==='arrowup'?-n:k==='arrowdown'?n:0;o.setCoords();canvas.requestRenderAll();record()}
});

/* ---------- save, open, download ---------- */
function toast(t){const m=$('msg');m.textContent=t;m.style.display='block';clearTimeout(m.t);m.t=setTimeout(()=>m.style.display='none',3000)}
/* plain browsers use a download link; hosted previews may provide their own save function */
const host=window.claude?.use?window.claude.use('downloads'):null;
async function saveFile(filename,blob){
 try{const d=host&&await host;if(d){await d.save({filename,data:blob});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 }catch(e){toast('The file was not saved. Please try again.')}
}
function outInfo(){const s=+$('scale').value,w=Math.round(W*s),h=Math.round(H*s);$('outSize').textContent=`Output: ${w} × ${h} px`+(w*h>16e6?' (very large: use a computer, or a smaller scale)':'')}
$('scale').onchange=outInfo;
$('download').onclick=async()=>{
 const fmt=$('fmt').value,s=+$('scale').value;canvas.discardActiveObject();canvas.requestRenderAll();
 try{
  const url=canvas.toDataURL({format:fmt==='png'?'png':'jpeg',quality:.95,multiplier:s/zoom,enableRetinaScaling:false});
  if(url.length<100)throw 0;
  if(fmt==='pdf'){const k=72/(DPI||300),w=W*k,h=H*k,pdf=new jspdf.jsPDF({unit:'pt',format:[w,h],orientation:w>h?'l':'p'});pdf.addImage(url,'JPEG',0,0,w,h);await saveFile('poster.pdf',pdf.output('blob'))}
  else await saveFile(`poster-${Math.round(W*s)}x${Math.round(H*s)}.${fmt==='png'?'png':'jpg'}`,await(await fetch(url)).blob());
 }catch(e){toast('Export failed. Try a smaller scale.')}
};
$('new').onclick=()=>{commit();busy=true;canvas.clear();canvas.backgroundColor='#fff';busy=false;canvas.requestRenderAll();commit();showProps();go('add',true);toast('Blank canvas created. Undo to restore the previous design.')};
$('save').onclick=()=>saveFile('poster-project.json',new Blob([snapshot()],{type:'application/json'}));
$('open').onclick=()=>$('fProj').click();
readFile($('fProj'),s=>{try{const d=JSON.parse(s);if(!(d.W>0&&d.H>0&&d.c))throw 0;commit();restore(s,()=>{commit();gridReset()})}catch(e){toast('That is not a PosterForge project file.')}},true);

/* ---------- start ---------- */
(async()=>{
 const want=FONTS.slice(0,14).flatMap(f=>[`20px "${f}"`,`bold 20px "${f}"`]);
 await Promise.race([Promise.allSettled(want.map(f=>document.fonts.load(f,'Aa नेपाल'))),new Promise(r=>setTimeout(r,6000))]);
 let last;try{last=localStorage.getItem('posterforge')}catch(e){}
 const ready=()=>{commit();gridReset();fit();canvas.renderAll()};
 if(last){try{restore(last,ready);return}catch(e){busy=false}}
 fit();apply(festival(0,FESTS[1],0,W,H));hist=[];at=-1;ready();$('msg').style.display='none';
})();
