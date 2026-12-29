// what the player keeps between trips: his money, what he put on the bus, and the stories he has seen
const KEY='basV4',get=(k)=>{try{return localStorage[k]}catch(e){}};
const fresh=()=>({w:Math.min(1000,+(get('basCash')||0)),own:['b0','c0','l0','h0','r0'],on:{b:'b0',c:'c0',l:'l0',h:'h0',r:'r0'},seen:[],last:{},n:0,taw:0,lite:0});
export const S=(()=>{const f=fresh();try{const o=JSON.parse(get(KEY)||'null');if(o&&typeof o=='object')return{...f,...o,on:{...f.on,...o.on}}}catch(e){}return f})();
export const keep=()=>{try{localStorage[KEY]=JSON.stringify(S)}catch(e){}};
// the stories of the bus, in the order of the notebook
export const TALE={pay:'والله ما بتدفع!',hajja:'دعوة الحجّة',jundi:'النشمي المروّح',shabbak:'حرب الشبّاك',tawjihi:'طالب التوجيهي',goal:'جول للنشامى',najah:'رجع ناجح'};
// which stories come on this trip: first the ones he never saw, then the oldest; the student comes back two trips after he was helped
export function plan(){const pool=['pay','hajja','jundi','shabbak','tawjihi'].filter(k=>k!='tawjihi'||!S.taw),ml=pool.map((k,i)=>[(S.last[k]??-9)+i*.01,k]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]).slice(0,3);if(S.taw&&S.n>=S.taw+1)ml.unshift('najah');return{ml,goal:S.n%2==0}}
export function done(G){const add=G.seen.filter((k,i,a)=>!S.seen.includes(k)&&a.indexOf(k)==i);S.n++;S.w+=G.m;for(const k of G.seen)S.last[k]=S.n;S.seen.push(...add);if(G.seen.includes('najah'))S.taw=0;if(G.taw)S.taw=S.n;keep();return add}
