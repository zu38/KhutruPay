/* Original bilingual event catalog. Month indices in lunar rules are AMANTA
   (Baisakh=0, Chaitra=11); bright tithis 0..14, dark tithis 15..29.
   Published dates take precedence over the calculated observance rules.
   All non-published festival dates are labelled estimates, not official holidays. */
(function(root){
'use strict';
const catalog={},fixed=[],lunar=[];
function event(id,ne,en,cat='festival',noteNe='',noteEn=''){catalog[id]={id,ne,en,cat,noteNe,noteEn};return id}
function f(id,ne,en,cat,cal,m,d,from=0){fixed.push({id:event(id,ne,en,cat),cal,m,d,from})}
function l(id,ne,en,m,t,at='dawn',cat='festival',noteNe='',noteEn=''){lunar.push({id:event(id,ne,en,cat,noteNe,noteEn),m,t,at})}
// Nepali solar dates and civic commemorations. They are not automatic holidays.
f('newyear','नयाँ वर्ष','Nepali New Year','culture','bs',1,1);
f('bisket','बिस्का जात्रा / नयाँ वर्ष उत्सव','Biska Jatra / New Year festivities (Bhaktapur)','culture','bs',1,1);
f('maghe','माघे सङ्क्रान्ति / माघी','Maghe Sankranti / Maghi','festival','bs',10,1);
f('saune','साउने सङ्क्रान्ति','Saune Sankranti','festival','bs',4,1);
f('tamu','तमु ल्होसार','Tamu Lhosar','culture','bs',9,15);
f('prithvi','पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस','Prithvi Jayanti / National Unity Day','civic','bs',9,27);
f('martyrs','शहीद दिवस','Martyrs’ Day','civic','bs',10,16,1951);
f('democracy','प्रजातन्त्र दिवस','Democracy Day','civic','bs',11,7,1951);
f('republic','गणतन्त्र दिवस','Republic Day','civic','bs',2,15,2008);
f('constitution','संविधान दिवस','Constitution Day','civic','bs',6,3,2015);
f('loktantra','लोकतन्त्र दिवस','Loktantra Day','civic','bs',1,11,2006);
f('bhanu','भानु जयन्ती','Bhanu Jayanti','culture','bs',3,29);
f('phalgunanda','फाल्गुनन्द जयन्ती','Phalgunanda Jayanti','culture','bs',7,25);
f('children-ne','राष्ट्रिय बाल दिवस','National Children’s Day (Nepal)','civic','bs',5,29,2006);
f('education-ne','राष्ट्रिय शिक्षा दिवस','National Education Day (Nepal)','civic','bs',6,2,2023);
f('dhans','राष्ट्रिय धान दिवस / दही चिउरा','National Paddy Day / Dahi Chiura','culture','bs',3,15,2004);
f('khir','खीर खाने दिन','Khir Khane Din','culture','bs',4,15);
f('sahid','राष्ट्रिय सहिद सप्ताह प्रारम्भ','Martyrs’ Week begins','civic','bs',10,10,1951);
// International and Gregorian occasions.
for(const [id,ne,en,m,d,from] of [
 ['adnew','अङ्ग्रेजी नयाँ वर्ष','Gregorian New Year',1,1,0],['valentine','प्रणय दिवस','Valentine’s Day',2,14,0],
 ['motherlanguage','अन्तर्राष्ट्रिय मातृभाषा दिवस','International Mother Language Day',2,21,2000],
 ['women','अन्तर्राष्ट्रिय महिला दिवस','International Women’s Day',3,8,1911],
 ['forest','अन्तर्राष्ट्रिय वन दिवस','International Day of Forests',3,21,2013],['water','विश्व पानी दिवस','World Water Day',3,22,1993],
 ['health','विश्व स्वास्थ्य दिवस','World Health Day',4,7,1950],['earth','पृथ्वी दिवस','Earth Day',4,22,1970],
 ['labour','विश्व मजदुर दिवस','International Workers’ Day',5,1,1890],['press','विश्व प्रेस स्वतन्त्रता दिवस','World Press Freedom Day',5,3,1994],
 ['redcross','विश्व रेडक्रस दिवस','World Red Cross and Red Crescent Day',5,8,1948],
 ['family','अन्तर्राष्ट्रिय परिवार दिवस','International Day of Families',5,15,1994],
 ['everest','सगरमाथा दिवस','International Everest Day',5,29,2008],['tobacco','विश्व धूम्रपानरहित दिवस','World No Tobacco Day',5,31,1988],
 ['environment','विश्व वातावरण दिवस','World Environment Day',6,5,1974],['blood','विश्व रक्तदाता दिवस','World Blood Donor Day',6,14,2005],
 ['yoga-day','अन्तर्राष्ट्रिय योग दिवस','International Day of Yoga',6,21,2015],['population','विश्व जनसङ्ख्या दिवस','World Population Day',7,11,1990],
 ['youth','अन्तर्राष्ट्रिय युवा दिवस','International Youth Day',8,12,2000],['literacy','अन्तर्राष्ट्रिय साक्षरता दिवस','International Literacy Day',9,8,1967],
 ['peace','अन्तर्राष्ट्रिय शान्ति दिवस','International Day of Peace',9,21,2002],['tourism','विश्व पर्यटन दिवस','World Tourism Day',9,27,1980],
 ['elderly','अन्तर्राष्ट्रिय ज्येष्ठ नागरिक दिवस','International Day of Older Persons',10,1,1991],['teachers','विश्व शिक्षक दिवस','World Teachers’ Day',10,5,1994],
 ['mental','विश्व मानसिक स्वास्थ्य दिवस','World Mental Health Day',10,10,1992],['food','विश्व खाद्य दिवस','World Food Day',10,16,1981],
 ['un','संयुक्त राष्ट्र दिवस','United Nations Day',10,24,1948],['halloween','ह्यालोविन','Halloween',10,31,0],
 ['children','विश्व बाल दिवस','World Children’s Day',11,20,1954],['aids','विश्व एड्स दिवस','World AIDS Day',12,1,1988],
 ['disability','अन्तर्राष्ट्रिय अपाङ्गता दिवस','International Day of Persons with Disabilities',12,3,1992],
 ['humanrights','मानव अधिकार दिवस','Human Rights Day',12,10,1950],['mountain','अन्तर्राष्ट्रिय पर्वत दिवस','International Mountain Day',12,11,2003],
 ['christmas','क्रिसमस','Christmas Day',12,25,0],['nye','नयाँ वर्षको पूर्वसन्ध्या','New Year’s Eve',12,31,0],
 ['education','अन्तर्राष्ट्रिय शिक्षा दिवस','International Day of Education',1,24,2019],
 ['wetlands','विश्व सिमसार दिवस','World Wetlands Day',2,2,1997],
 ['radio','विश्व रेडियो दिवस','World Radio Day',2,13,2012],
 ['socialjustice','विश्व सामाजिक न्याय दिवस','World Day of Social Justice',2,20,2009],
 ['wildlife','विश्व वन्यजन्तु दिवस','World Wildlife Day',3,3,2014],
 ['happiness','अन्तर्राष्ट्रिय खुसी दिवस','International Day of Happiness',3,20,2013],
 ['tb','विश्व क्षयरोग दिवस','World Tuberculosis Day',3,24,1996],
 ['autism','विश्व अटिजम सचेतना दिवस','World Autism Awareness Day',4,2,2008],
 ['innovation','विश्व सिर्जनशीलता तथा नवीनता दिवस','World Creativity and Innovation Day',4,21,2018],
 ['book','विश्व पुस्तक दिवस','World Book and Copyright Day',4,23,1996],
 ['malaria','विश्व मलेरिया दिवस','World Malaria Day',4,25,2008],
 ['biodiversity','अन्तर्राष्ट्रिय जैविक विविधता दिवस','International Day for Biological Diversity',5,22,2001],
 ['parents','विश्व अभिभावक दिवस','Global Day of Parents',6,1,2012],
 ['oceans','विश्व महासागर दिवस','World Oceans Day',6,8,2009],
 ['childlabour','विश्व बालश्रमविरुद्धको दिवस','World Day Against Child Labour',6,12,2002],
 ['refugee','विश्व शरणार्थी दिवस','World Refugee Day',6,20,2001],
 ['friendship','अन्तर्राष्ट्रिय मित्रता दिवस','International Day of Friendship',7,30,2011],
 ['indigenous','आदिवासी जनजातिको अन्तर्राष्ट्रिय दिवस','International Day of the World’s Indigenous Peoples',8,9,1995],
 ['humanitarian','विश्व मानवीय सहायता दिवस','World Humanitarian Day',8,19,2009],
 ['ozone','विश्व ओजोन तह संरक्षण दिवस','International Day for the Preservation of the Ozone Layer',9,16,1995],
 ['girl','अन्तर्राष्ट्रिय बालिका दिवस','International Day of the Girl Child',10,11,2012],
 ['poverty','गरिबी उन्मूलन दिवस','International Day for the Eradication of Poverty',10,17,1993],
 ['diabetes','विश्व मधुमेह दिवस','World Diabetes Day',11,14,1991],
 ['tolerance','अन्तर्राष्ट्रिय सहिष्णुता दिवस','International Day for Tolerance',11,16,1996],
 ['violence-women','महिलामाथि हुने हिंसा उन्मूलन दिवस','International Day for the Elimination of Violence against Women',11,25,2000],
 ['volunteer','अन्तर्राष्ट्रिय स्वयंसेवक दिवस','International Volunteer Day',12,5,1986],
 ['anticorruption','अन्तर्राष्ट्रिय भ्रष्टाचारविरोधी दिवस','International Anti-Corruption Day',12,9,2004],
 ['migrants','अन्तर्राष्ट्रिय आप्रवासी दिवस','International Migrants Day',12,18,2000]
])f(id,ne,en,'world','ad',m,d,from);
// Amanta lunar festivals — an overview rule, not a substitute for an approved Panchang.
l('buddha','बुद्ध जयन्ती / उभौली / चण्डी पूर्णिमा','Buddha Jayanti / Ubhauli / Chandi Purnima',0,14);
l('mata','मातातीर्थ औँसी','Mata Tirtha Aunsi (Mother’s Day)',11,29);
l('akhaya','अक्षय तृतीया','Akshaya Tritiya',0,2);
l('sita','सीता जयन्ती','Sita Navami',0,8);
l('sithi','सिथि नखः','Sithi Nakha',1,5,'dawn','culture');
l('ganga','गङ्गा दशहरा','Ganga Dashahara',1,9);
l('jagannath','जगन्नाथ रथयात्रा','Jagannath Rath Yatra',2,1);
l('guru','गुरु पूर्णिमा / व्यास पूर्णिमा','Guru Purnima',2,14);
l('gunla','गुँला पर्व प्रारम्भ','Gunla month begins',3,0,'dawn','culture');
l('gathamuga','गठेमङ्गल / घण्टाकर्ण','Gathamuga / Ghantakarna',2,28,'dawn','culture');
l('hariyali','हरियाली तीज','Hariyali Teej',3,2);
l('nag','नाग पञ्चमी','Nag Panchami',3,4);
l('janai','जनै पूर्णिमा / रक्षाबन्धन','Janai Purnima / Raksha Bandhan',3,14);
l('gai','गाईजात्रा','Gai Jatra',3,15);
l('krishna','श्रीकृष्ण जन्माष्टमी','Krishna Janmashtami',3,22,'night');
event('gaura','गौरा पर्व','Gaura Parva'); // local tradition: use published records
l('kushe','कुशे औँसी / बाबुको मुख हेर्ने दिन','Kushe Aunsi (Father’s Day)',3,29);
l('dar','दर खाने दिन','Dar Khane Din',4,1);
l('teej','हरितालिका तीज','Haritalika Teej',4,2);
l('ganesh','गणेश चतुर्थी','Ganesh Chaturthi',4,3,'noon');
l('rishi','ऋषि पञ्चमी','Rishi Panchami',4,4);
l('radha','राधाष्टमी','Radhashtami',4,7);
l('indra','इन्द्रजात्रा','Indra Jatra',4,13);
l('jitiya','जितिया व्रत','Jitiya Vrat',4,22);
l('pitri-start','सोह्र श्राद्ध प्रारम्भ','Pitri Paksha begins',4,15);
l('sarvapitri','सर्वपितृ औँसी / महालय','Sarvapitri Amavasya',4,29);
l('ghata','घटस्थापना / नवरात्रि प्रारम्भ','Ghatasthapana / Navaratri',5,0);
l('phulpati','फूलपाती','Phulpati',5,6);
l('astami','महाअष्टमी / कालरात्रि','Maha Ashtami / Kalaratri',5,7);
l('nawami','महानवमी','Maha Navami',5,8);
l('dashami','विजया दशमी / दशैँ टीका','Vijaya Dashami / Dashain Tika',5,9,'noon');
l('kojagrat','कोजाग्रत पूर्णिमा','Kojagrat Purnima',5,14,'night');
l('kag','काग तिहार','Kaag Tihar',5,27);
l('dhanteras','धनतेरस / धन्वन्तरि जयन्ती','Dhanteras / Dhanvantari Jayanti',5,27,'sunset');
event('yama-start','यमपञ्चक प्रारम्भ','Yama Panchak begins');
l('kukur','कुकुर तिहार','Kukur Tihar',5,28);
l('laxmi','लक्ष्मी पूजा / दीपावली','Laxmi Puja / Deepawali',5,29,'sunset');
l('mha','गोवर्धन पूजा / गोरु तिहार / म्हः पूजा / नेपाल संवत् नयाँ वर्ष','Govardhan Puja / Goru Tihar / Mha Puja / Nepal Sambat New Year',6,0);
l('bhai','भाइटीका / किजा पूजा','Bhai Tika / Kija Puja',6,1,'noon');
l('chhath-nahai','छठ — नहाय खाय','Chhath — Nahai Khai',6,3);
l('chhath-kharna','छठ — खरना','Chhath — Kharna',6,4,'sunset');
l('chhath','छठ पर्व — साँझको अर्घ्य','Chhath — evening Arghya',6,5,'sunset');
l('chhath-end','छठ — बिहानको अर्घ्य','Chhath — morning Arghya',6,6);
l('tulsi','हरिबोधिनी एकादशी / तुलसी विवाह','Haribodhini Ekadashi / Tulsi Vivah',6,10);
l('balachatur','बाला चतुर्दशी / शतबीज छर्ने दिन','Bala Chaturdashi',6,28,'dawn');
l('kartik-full','कार्तिक पूर्णिमा / देव दीपावली','Kartik Purnima / Dev Deepawali',6,14);
l('sikh','गुरु नानक जयन्ती (अनुमानित)','Guru Nanak Jayanti (estimated)',6,14,'dawn','culture');
l('vivah','विवाह पञ्चमी','Vivah Panchami',7,4);
l('yomari','योमरी पुन्हि / उधौली / धान्य पूर्णिमा','Yomari Punhi / Udhauli / Dhanya Purnima',7,14);
l('swasthani','श्री स्वस्थानी व्रत प्रारम्भ','Swasthani Vrat begins',8,14);
l('swasthani-end','श्री स्वस्थानी व्रत समापन','Swasthani Vrat concludes',9,14);
l('magh-full','माघ पूर्णिमा','Magha Purnima',9,14);
l('basant','श्रीपञ्चमी / सरस्वती पूजा','Basanta Panchami / Saraswati Puja',9,4);
l('bhishma','भीष्म अष्टमी','Bhishma Ashtami',9,7);
l('ratha','रथ सप्तमी','Ratha Saptami',9,6);
l('shivaratri','महाशिवरात्रि','Maha Shivaratri',9,28,'night');
l('holi','फागु पूर्णिमा — पहाड','Fagu Purnima / Holi (Hills)',10,14,'night');
l('holi-terai','होली — तराई','Holi (Terai)',10,15);
l('ghode','घोडेजात्रा','Ghode Jatra',10,29);
l('chaite','चैते दशैँ','Chaite Dashain',11,7);
l('chaitra-nav','चैत्र नवरात्रि प्रारम्भ','Chaitra Navaratri begins',11,0);
l('ram','राम नवमी','Rama Navami',11,8,'noon');
l('hanuman','हनुमान जयन्ती (चैत्र पूर्णिमा)','Hanuman Jayanti (Chaitra Purnima)',11,14);
l('harishayani','हरिशयनी एकादशी / चातुर्मास प्रारम्भ','Harishayani Ekadashi / Chaturmas begins',2,10);
// Recurring observances and ritual windows. A day may have multiple entries.
event('purnima','पूर्णिमा','Purnima (full moon)','vrat','सत्यनारायण पूजा, पूर्णिमा व्रतको परम्परागत अवसर।','Traditional occasion for Satyanarayan Puja and Purnima observance.');
event('amavasya','औँसी / अमावस्या','Amavasya (new moon)','vrat','पितृ तर्पण/श्राद्धका लागि परम्परागत दिन। कुलपरम्परा अनुसार जाँच गर्नुहोस्।','Traditionally associated with ancestor rites; confirm family custom.');
event('pradosh','प्रदोष व्रत','Pradosh Vrat','vrat','त्रयोदशी र सूर्यास्तसँग सम्बन्धित शिव पूजा।','Shiva observance associated with Trayodashi around sunset.');
event('masik-shiva','मासिक शिवरात्रि','Masik Shivaratri','vrat');
event('sankashti','सङ्कष्टी चतुर्थी','Sankashti Chaturthi','vrat');
event('vinayaka','विनायक चतुर्थी','Vinayaka Chaturthi','vrat');
event('ashtami','अष्टमी व्रत','Ashtami Vrat','vrat');
event('ekadashi','एकादशी व्रत','Ekadashi Vrat','vrat','सूर्योदय-आधारित सामान्य अनुमान; हरिवासर, सम्प्रदाय र पारणा पुष्टि गर्नुहोस्।','Sunrise-based estimate; verify sampradaya, Harivasara and Parana.');
event('sankranti','वि.सं. मासारम्भ','BS month begins','ritual');
event('solar-ingress','सूर्य सङ्क्रान्ति','Sidereal solar ingress (Sankranti)','ritual');
event('solar-eclipse','सूर्यग्रहण','Solar eclipse','ritual');
event('lunar-eclipse','चन्द्रग्रहण','Lunar eclipse','ritual');
event('shiva-monday','सोमवार शिव पूजा / रुद्री','Monday Shiva Puja / Rudri','ritual','सोमवार सामान्य परम्परागत शिव उपासना दिन हो, व्यक्तिगत मुहूर्त होइन।','Monday is a customary day for Shiva worship, not a personalized Muhurta.');
event('shiva-shravan','साउन सोमवार व्रत','Shravan Monday observance','vrat');
event('pitri','पितृ पक्ष — श्राद्ध','Pitri Paksha — Shraddha','ritual');
event('navaratri','नवरात्रि दुर्गा पूजा','Navaratri Durga Puja','ritual');
event('easter','इस्टर','Easter Sunday','world');event('goodfriday','गुड फ्राइडे','Good Friday','world');
event('mothers-world','अन्तर्राष्ट्रिय आमाको दिन','Mother’s Day (second Sunday of May)','world');event('fathers-world','अन्तर्राष्ट्रिय बुबाको दिन','Father’s Day (third Sunday of June)','world');
event('eid','इद उल फित्र (अनुमानित)','Eid al-Fitr (estimated)','culture');
event('eid-adha','बकर इद (अनुमानित)','Eid al-Adha (estimated)','culture');
event('ramadan','रमजान प्रारम्भ (अनुमानित)','Ramadan begins (estimated)','culture');
event('milad','मोहम्मद जयन्ती (अनुमानित)','Mawlid (estimated)','culture');
event('sonam','सोनाम ल्होसार','Sonam Lhosar','culture');event('gyalpo','ग्याल्पो ल्होसार','Gyalpo Lhosar','culture');
event('bhoto','भोटो जात्रा','Bhoto Jatra','culture');event('siruwa','सिरुवा पावनी','Siruwa Pawani','culture');
event('gai-tihar','गाई तिहार','Gai Tihar','festival');event('devkota','देवकोटा जयन्ती','Devkota Jayanti','culture');
event('dashain-leave','दशैँ बिदा','Dashain holiday','holiday');event('tihar-leave','तिहार बिदा','Tihar holiday','holiday');
event('after-bhai','भाइटीकाको भोलिपल्ट','Day after Bhai Tika','holiday');
event('sat','शनिवार','Saturday','holiday');
event('pachali','पचली भैरव जात्रा','Pachali Bhairav Jatra','culture');
event('dura','दुरा म्हेपु्र नकुमा','Dura Mhaipru Nakuma','culture');
const ekadashiNames={
 en:[['Mohini','Apara'],['Nirjala','Yogini'],['Devshayani','Kamika'],['Putrada','Aja'],['Parivartini','Indira'],['Papankusha','Rama'],['Devutthana','Utpanna'],['Mokshada','Saphala'],['Putrada','Shattila'],['Jaya','Vijaya'],['Amalaki','Papamochani'],['Kamada','Varuthini']],
 ne:[['मोहिनी','अपरा'],['निर्जला','योगिनी'],['हरिशयनी','कामिका'],['पुत्रदा','अजा'],['परिवर्तिनी','इन्दिरा'],['पापाङ्कुशा','रमा'],['हरिबोधिनी','उत्पन्ना'],['मोक्षदा','सफला'],['पुत्रदा','षट्तिला'],['जया','विजया'],['आमलकी','पापमोचनी'],['कामदा','वरुथिनी']]
};
const sources={
 moha:{en:'Ministry of Home Affairs · 2083 public holidays',ne:'गृह मन्त्रालय · २०८३ सार्वजनिक बिदा',url:'https://moha.gov.np/en/page/government-and-public-holidays-in-2083'},
 nrb83:{en:'Nepal Rastra Bank · 2083 holiday dates',ne:'नेपाल राष्ट्र बैंक · २०८३ बिदा',url:'https://www.nrb.org.np/contents/uploads/2026/03/Holiday-List-2083-English.pdf'},
 nrb82:{en:'Nepal Rastra Bank · 2082 bank holidays',ne:'नेपाल राष्ट्र बैंक · २०८२ बैंक बिदा',url:'https://www.nrb.org.np/contents/uploads/2025/03/NRB-Public-Holiday-List-B.S.-2082.pdf'},
 dash82:{en:'Calendar committee via Radio Nepal · 2082 Dashain',ne:'पञ्चाङ्ग समितिको सूचना · रेडियो नेपाल',url:'https://radionepalonline.com/en/2025/09/17/416770.html'},
 dash83:{en:'Calendar committee via Himalayan Times · 2083 Dashain',ne:'पञ्चाङ्ग समितिको सूचना · २०८३ दशैँ',url:'https://thehimalayantimes.com/nepal/dashain-tika-set-for-1026-am-on-oct-21'},
 tihar83:{en:'Calendar committee via Radio Nepal · 2083 Tihar',ne:'पञ्चाङ्ग समितिको सूचना · २०८३ तिहार',url:'https://radionepalonline.com/en/2026/11/03/438309.html'},
 tihar82:{en:'Calendar committee via Radio Nepal · 2082 Tihar',ne:'पञ्चाङ्ग समितिको सूचना · २०८२ तिहार',url:'https://radionepalonline.com/en/2025/10/14/418177.html'},
 un:{en:'United Nations international observances',ne:'संयुक्त राष्ट्रसङ्घका अन्तर्राष्ट्रिय दिवस',url:'https://www.un.org/observances/list-days-weeks'},
 lalitpur:{en:'Lalitpur Metropolitan City · intangible heritage',ne:'ललितपुर महानगरपालिका · अमूर्त सम्पदा',url:'https://lalitpurmun.gov.np/sites/lalitpurmun.gov.np/files/documents/Report%20On%20Intangible%20Heritage%20of%20Lalitpur.pdf'},
 panchang:{en:'Nepal National Panchang 2083 (reference)',ne:'राष्ट्रिय पञ्चाङ्ग २०८३',url:'https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf'},
 astro:{en:'Astronomy Engine · astronomical calculations',ne:'Astronomy Engine · खगोलीय गणना',url:'https://github.com/cosinekitty/astronomy'},
 rules:{en:'Ekadashi observance timing reference',ne:'एकादशी तिथि र व्रत समय',url:'https://www.drikpanchang.com/faq/ekadashi/about-ekadashi-timings.html'}
};
// Published Gregorian dates where available; BS dates otherwise use the existing converter.
// scope national = government holiday; local = regional; group = community/eligible group;
// bank = explicitly NRB dates, not guaranteed statewide government holiday.
const published=[];
function add(y,id,date,scope,source,time=''){published.push({y,id,date,scope,source,time})}
for(const [id,date,scope] of [
 ['newyear','2026-04-14','national'],['labour','2026-05-01','national'],['buddha','2026-05-01','national'],
 ['republic','2026-05-29','national'],['janai','2026-08-28','national'],['gai','2026-08-29','local'],
 ['krishna','2026-09-04','national'],['gaura','2026-09-04','group'],['teej','2026-09-14','group'],
 ['constitution','2026-09-19','national'],['indra','2026-09-25','local'],['jitiya','2026-10-04','group'],
 ['ghata','2026-10-11','national'],['chhath','2026-11-15','national'],
 ['phalgunanda','2026-11-11','group'],['disability','2026-12-03','group'],
 ['yomari','2026-12-24','national'],['christmas','2026-12-25','national'],['tamu','2026-12-30','national'],['dura','2026-12-30','group'],
 ['prithvi','2027-01-11','national'],['maghe','2027-01-15','national'],['martyrs','2027-01-30','national'],
 ['sonam','2027-02-07','national'],['basant','2027-02-11','group'],['democracy','2027-02-19','national'],['shivaratri','2027-03-06','national'],['women','2027-03-08','group'],['gyalpo','2027-03-09','national'],['holi','2027-03-21','local'],['holi-terai','2027-03-22','local'],['ghode','2027-04-06','local']
])add(2083,id,date,scope,'moha');
for(let x=17;x<=23;x++)add(2083,'dashain-leave','2026-10-'+x,'national','moha');
for(let x=8;x<=12;x++)add(2083,'tihar-leave','2026-11-'+String(x).padStart(2,'0'),'national','moha');
for(const [id,date,time] of [['ghata','2026-10-11','11:47'],['pachali','2026-10-15',''],['phulpati','2026-10-17',''],['astami','2026-10-18',''],['nawami','2026-10-20',''],['dashami','2026-10-21','10:26']])add(2083,id,date,id==='ghata'?'national':'observance','dash83',time);
for(const [id,date,time] of [['yama-start','2026-11-06',''],['dhanteras','2026-11-06',''],['kag','2026-11-07',''],['kukur','2026-11-08',''],['laxmi','2026-11-08',''],['gai-tihar','2026-11-10',''],['mha','2026-11-10',''],['bhai','2026-11-11','11:07']])add(2083,id,date,'observance','tihar83',time);
for(const [id,date,time] of [['yama-start','2025-10-18',''],['dhanteras','2025-10-19',''],['kag','2025-10-19',''],['kukur','2025-10-20',''],['laxmi','2025-10-20',''],['gai-tihar','2025-10-22',''],['mha','2025-10-22',''],['bhai','2025-10-23','11:39']])add(2082,id,date,'observance','tihar82',time);
// The earlier year's dated NRB list. BS month/day entries refer to its bank schedule;
// festival-specific dates reported by the Calendar Committee supplement Dashain.
for(const [id,m,d,scope] of [
 ['newyear',1,1,'bank'],['labour',1,18,'bank'],['buddha',1,29,'bank'],['republic',2,15,'bank'],['janai',4,24,'bank'],['gai',4,25,'local'],['krishna',4,31,'bank'],['teej',5,10,'group'],['gaura',5,11,'group'],['indra',5,17,'local'],['jitiya',5,30,'group'],['constitution',6,3,'bank'],['chhath',7,10,'bank'],['yomari',8,15,'bank'],['tamu',9,15,'bank'],['prithvi',9,27,'bank'],['maghe',10,1,'bank'],['sonam',10,2,'bank'],['martyrs',10,16,'bank'],['shivaratri',11,1,'bank'],['gyalpo',11,6,'bank'],['democracy',11,7,'bank'],['holi',11,18,'local'],['holi-terai',11,19,'local']
])add(2082,id,[2082,m,d],scope,'nrb82');
for(const [id,date,time] of [['ghata','2025-09-22','09:30'],['phulpati','2025-09-29',''],['astami','2025-09-30',''],['nawami','2025-10-01',''],['dashami','2025-10-02','11:53'],['kojagrat','2025-10-06','']])add(2082,id,date,'observance','dash82',time);
for(let d=10;d<=17;d++)add(2082,'dashain-leave',[2082,6,d],'bank','nrb82');
for(let d=2;d<=6;d++)add(2082,'tihar-leave',[2082,7,d],'bank','nrb82');
// Additional annually verified events can be maintained in annual-events.js.
// User changes require a real HTTPS source, a valid date, and both display names.
for(const x of Array.isArray(root.KPPatroAnnual)?root.KPPatroAnnual:[]){
 if(!x||typeof x.id!=='string'||!/^[-a-z0-9_]{1,70}$/.test(x.id)||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!/^https:\/\//.test(x.sourceUrl||'')||!x.sourceName)continue;
 const scope=['national','local','group','bank','observance'].includes(x.scope)?x.scope:'observance';
 if(!catalog[x.id]){if(!x.ne||!x.en)continue;event(x.id,String(x.ne),String(x.en),['festival','culture','vrat','ritual','world','civic','holiday'].includes(x.cat)?x.cat:'culture')}
 const source='annual-'+x.id+'-'+x.date;sources[source]={ne:String(x.sourceName),en:String(x.sourceName),url:x.sourceUrl};
 published.push({id:x.id,date:x.date,scope,source,time:/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time||'')?x.time:'',custom:true})
}
// Useful context for regional and community observances.
const notes={
 gai:['नेवार समुदाय र काठमाडौँ उपत्यकाको परम्परागत पर्व। प्रकाशित बिदा सम्बन्धित क्षेत्र/समुदायमा मात्र हुन सक्छ।','Newar tradition, particularly Kathmandu Valley. Published holiday scope may be regional or community-specific.'],
 indra:['काठमाडौँ उपत्यकाको जात्रा; बिदाको लागू क्षेत्र वार्षिक सूचनामा हेर्नुहोस्।','Kathmandu Valley festival; consult the annual notice for the applicable holiday region.'],
 ghode:['काठमाडौँ उपत्यकाको परम्परागत जात्रा।','Traditional Kathmandu Valley procession.'],
 teej:['शिव–पार्वती उपासना र हरितालिका व्रत; प्रकाशित बिदाको पात्रता वार्षिक सूचना अनुसार।','Shiva–Parvati observance; employment holiday eligibility follows the annual notice.'],
 gaura:['सुदूरपश्चिम लगायतका समुदायको पर्व; स्थानीय पञ्चाङ्गअनुसार मिति पुष्टि गर्नुहोस्।','Community observance especially in Far-Western Nepal; confirm the locally approved date.'],
 basant:['सरस्वती पूजा; विद्यालय बिदाको लागू क्षेत्र आधिकारिक सूचना अनुसार।','Saraswati Puja; school holiday eligibility follows the applicable official notice.'],
 sithi:['नेवार समुदायको कुमार पूजा तथा जलस्रोत सरसफाइसँग सम्बन्धित पर्व।','Newar observance associated with Kumar Puja and care of water sources.'],
 sonam:['तामाङ समुदायसँग सम्बन्धित ल्होसार; वर्षको प्रकाशित मिति र स्थानीय परम्परा पुष्टि गर्नुहोस्।','Associated with Tamang communities; confirm annual published dates and local practice.'],
 gyalpo:['शेर्पा लगायत हिमाली समुदायको ल्होसार; वार्षिक सूचना आवश्यक।','Associated with Sherpa and other Himalayan communities; confirm the annual date.']
};
for(const [id,[ne,en]] of Object.entries(notes))Object.assign(catalog[id],{noteNe:ne,noteEn:en});
const pending=['bhoto','siruwa','eid','eid-adha','milad','sikh','gaura','sonam','gyalpo'];
root.KPPatroData={catalog,fixed:fixed.filter(x=>x.d>0),lunar,published,pending,sources,ekadashiNames};
})(typeof globalThis!=='undefined'?globalThis:this);
