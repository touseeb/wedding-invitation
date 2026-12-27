export const f=n=>+(+n).toFixed(1);
export const rot=(x,y,a,cx=0,cy=0)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return [f(cx+x*c-y*s),f(cy+x*s+y*c)]};
export const petal=(cx,cy,len,w,a,fill,tip=0)=>{const P=(x,y)=>rot(x,y,a,cx,cy).join(' ');
 return `<path d="M${P(0,0)}C${P(-w,-len*.3)} ${P(-w*.95,-len*.86)} ${P(-tip,-len)}${tip?`L${P(0,-len*.86)}L${P(tip,-len)}`:''}C${P(w*.95,-len*.86)} ${P(w,-len*.3)} ${P(0,0)}Z" fill="${fill}"/>`};
export const leaf=(x,y,len,w,a,c1,c2)=>{const P=(u,v)=>rot(u,v,a,x,y).join(' ');
 return `<path d="M${P(0,0)}C${P(-w,-len*.3)} ${P(-w*.7,-len*.75)} ${P(0,-len)}Z" fill="${c1}"/><path d="M${P(0,0)}C${P(w,-len*.3)} ${P(w*.7,-len*.75)} ${P(0,-len)}Z" fill="${c2}"/>`};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const bez=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
