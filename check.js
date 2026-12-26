// 자료 검사: node check.js. 빠진 칸, 없는 그림, 한 갈래로 쏠린 것, 엉뚱한 좌표, 번호가 어긋난 판을 잡는다. 사실이 맞는지는 사람이 확인해야 한다.
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),{DATA,KIND}=require('./data.js'),{PICS,FILES}=require('./pics.js'),{MAP}=require('./map.js'),{ROAD}=require('./road.js');
let bad=0;const err=(w,m)=>{bad++;console.log(w,m)},ids=new Set(),ts=new Set();
for(const x of DATA){const e=m=>err(x.id,m);
 if(ids.has(x.id))e('번호 중복');ids.add(x.id);if(ts.has(x.t))e('제목 중복');ts.add(x.t);
 if(x.id[0]!=x.r||!'wk'.includes(x.r))e('세계/국내 표시');if(!KIND.includes(x.c))e('갈래');
 for(const f of['t','p','q'])if(!x[f])e(f+' 없음');
 for(const f of['m',...x.z?['z']:[]])if(!x[f]?.length||x[f].some(t=>!/[.]$/.test(t)))e(f+' 문단');
 if((x.c=='길과 동네')!=!!x.z)e('땅의 쓰임 칸');
 if((x.c=='길과 동네')!=!!x.d)e('짚어 보기 칸');if(x.d){const g=ROAD[x.id]?.g||[];if(x.d.length<3||x.d.length>4||g.length!=x.d.length)e('짚어 보기 개수가 길 지도와 다름');for(const[n,a,b,s]of x.d)if(!n||!(Math.abs(a-x.ll[0])<.5&&Math.abs(b-x.ll[1])<.5)||!/[.]$/.test(s))e('짚어 보기 '+n);for(const[X,Y]of g)if(X<8||X>352||Y<8||Y>232)e('번호가 지도 밖')}
 if(ROAD[x.id]&&!(ROAD[x.id].t&&ROAD[x.id].m&&ROAD[x.id].km))e('길 지도');
 for(const f of['s','y'])if(x[f]?.length<2||x[f].some(t=>!/[.]$/.test(t)))e(f+' 문단');
 const c=PICS[x.id],m=MAP[x.id];if(!m||!(x.r=='k'?m.m:m.l&&m.t.length))e('지도 없음');
 if(!c)e('pics.js에 없음');else{if(!c.km||!c.s)e('위성 사진 범위나 출처 없음');if(c.d&&!(c.a&&c.l&&c.w&&c.h))e('사진 출처 없음')}
 for(const f of FILES.filter(f=>f.startsWith('img/'+x.id)))if(!fs.existsSync(__dirname+'/'+f.split('?')[0]))e(f+' 없음');
 if(FILES.filter(f=>f.startsWith('img/'+x.id)).length!=(c?.d?2:1))e('사진 목록이 어긋남');
 const[a,b]=x.ll,inK=a>33&&a<38.7&&b>124.5&&b<132;if(Math.abs(a)>90||Math.abs(b)>180||inK!=(x.r=='k'))e('좌표');
 if(/[<>]|undefined|\s{2}/.test(JSON.stringify(x)))e('글자 섞임')}
for(const r of['w','k']){const L=DATA.filter(x=>x.r==r);if(L.length<25)err(r,'25편보다 적음');for(const c of KIND.filter(c=>r=='k'||c!='길과 동네')){const n=L.filter(x=>x.c==c).length;if(n<4)err(r,`${c} ${n}편뿐`)}}
const h=rd('index.html'),sw=rd('sw.js'),n=sw.match(/const N = (\d+)/)[1];
for(const m of h.matchAll(/\?v=(\d+)/g))if(m[1]!=n)err('번호',`index.html ${m[1]}, sw.js ${n}`);
if(!/meridian-v/.test(sw)||/cadence|["'`]daily-/.test(sw+h))err('이름','다른 앱과 겹치는 저장 이름');
for(const f of['icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'])if(!fs.existsSync(__dirname+'/'+f))err(f,'없음');
console.log(bad?`고칠 것 ${bad}개`:`이상 없음: 세계 ${DATA.filter(x=>x.r=='w').length}편, 국내 ${DATA.filter(x=>x.r=='k').length}편`);process.exit(bad?1:0);
