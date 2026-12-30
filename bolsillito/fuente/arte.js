// Dibujo sobre cuadrícula. El mismo sello sirve para el icono y para los paisajes.
// Pix mantiene en caché los dibujos, con las variantes del pack que haya elegido cada persona.
(function () {
const colors = {
 k:'#763f4d', b:'#a45a60', d:'#c47a50', a:'#edaa67', t:'#ffcf92', c:'#fff3d7', w:'#fffef9',
 r:'#c84e71', p:'#fa779e', l:'#ffacc2', h:'#ffdae3', y:'#ffdb5e', s:'#fff29d',
 f:'#436b72', g:'#62ae83', m:'#a5df96', v:'#5985ae', u:'#94d2ee', i:'#d4f2ff',
 z:'#815e9e', j:'#cda6ef', e:'#f6dbff'
};
function brush(rect) {
  function map(x,y,rows){
    rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')rect(x+i,y+j,1,1,c);}));
  }
  function oval(x,y,w,h,c){
    for(let j=1-h;j<h;j++){
      const r=Math.round(w*Math.sqrt(1-(j/h)**2));
      rect(x-r,y+j,r*2+1,1,c);
    }
  }
  function panel(x,y,w,h,c){
    rect(x+1,y,w-2,h,c);rect(x,y+1,w,h-2,c);
  }
  const heart=(x,y,c='r')=>map(x,y,['pp.pp','ppppp','.ppp.','..p..'].map(a=>a.replaceAll('p',c)));
  const shine=(x,y)=>map(x,y,['.w.','www','.w.']);
  return {rect,oval,panel,map,heart,shine};
}
// Para que funcionen los packs de fresa, menta, noche y chocolate se guarda la paleta de cada icono.
const models = {};
function icon(ids,draw) {
  const pal=Object.keys(colors);
  const grid=Array.from({length:20},()=>Array(20).fill('.'));
  draw(brush((x,y,w,h,c)=>{
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=c==='.'?'.':pal.indexOf(c).toString(36);
  }));
  const def={raw:grid.map(r=>r.join('')),pal:Object.values(colors).join(',')};
  for(const id of ids.split(' ')) { models[id]=draw; Pix.define(id,def); }
}
icon('m_inicio home casita',({rect:R,panel:P,map:M,heart})=>{
  P(3,8,14,11,'k');R(4,9,12,8,'c');R(4,16,12,2,'t');R(4,10,12,1,'a');
  R(13,2,4,6,'k');R(14,3,2,4,'t');
  for(let i=0;i<8;i++){
    R(8-i,1+i,4+2*i,1,'k'); R(9-i,1+i,2+2*i,1,i%2?'p':'l');
  }
  R(1,9,18,1,'k');R(2,9,16,1,'r');R(5,8,3,1,'w');heart(8,4,'w');
  P(5,12,5,6,'b');R(6,13,3,5,'a');R(8,15,1,1,'y');
  M(11,12,['bvvb','viuv','vuwv','bbbb','mgmg']);
  M(2,15,['.p..','gm.g','gggg','.kkk']);
});
icon('m_billetera monedero billetera',({rect:R,panel:P,shine})=>{
  P(2,4,15,13,'k');R(3,5,13,6,'b');P(6,1,9,7,'f');R(7,2,7,6,'m');R(9,3,3,3,'g');
  P(1,6,18,13,'k');P(2,7,16,10,'a');R(3,7,14,1,'t');R(2,16,16,1,'d');R(3,17,14,1,'b');
  for(let i=4;i<16;i+=3){R(i,9,2,1,'c');R(i,15,2,1,'t');}
  P(12,10,7,5,'k');R(13,11,5,3,'d');R(14,11,2,2,'y');R(14,11,1,1,'w');shine(3,10);
});
icon('m_mes month',({rect:R,panel:P,heart})=>{
  P(1,3,18,16,'k');P(2,4,16,14,'p');R(2,8,16,9,'w');R(2,7,16,1,'r');R(2,4,16,1,'l');
  for(const x of [5,13]){P(x,1,3,6,'k');R(x+1,2,1,4,'t');}
  for(const x of [4,7,10,13])for(const y of [10,13])R(x,y,2,2,'t');
  R(9,11,7,6,'w');heart(10,12);
});
icon('m_journal book',({rect:R,panel:P,heart})=>{
  P(2,1,16,18,'k');P(3,2,14,16,'r');R(4,15,13,2,'c');R(4,16,12,1,'t');
  R(4,2,12,12,'l');R(4,2,12,1,'h');R(4,3,1,11,'w');R(6,2,1,12,'p');
  P(8,5,7,6,'w');heart(9,6,'r');R(12,15,3,5,'r');R(12,15,2,4,'p');R(13,18,1,2,'.');
  R(16,5,2,3,'s'); R(16,9,2,3,'u');
});
function coin({rect:R,oval:O,shine},plus){
  O(10,10,9,10,'b');O(10,10,8,9,'a');O(10,9,8,8,'y');O(10,9,6,7,'c');
  O(10,10,6,6,'d');O(10,10,5,6,'y');
  if (plus) {
    R(9,6,3,9,'d');R(6,9,9,3,'d');R(9,6,2,8,'w');R(6,9,8,2,'w');
  } else {
    R(9,6,3,8,'d');R(9,6,1,7,'s');
  }
  shine(3,4);shine(14,13);
}
icon('m_anotar',b=>coin(b,true));
icon('moneda',b=>coin(b,false));
icon('m_mas more',({rect:R,panel:P,map:M})=>{
  P(1,3,18,13,'k');P(2,4,16,11,'t');P(2,4,16,9,'c');R(4,4,12,1,'w');
  M(4,14,['kcccck','kccck.','kcck..','kck...','kk....']);
  for(const x of [5,9,13]){R(x,8,2,3,'r');R(x,8,2,1,'p');}
});
icon('negocio_ic',({rect:R,panel:P,map:M})=>{
  P(2,5,16,14,'k');R(3,6,14,11,'t');R(4,9,6,9,'b');R(5,10,4,8,'a');R(5,10,4,3,'i');R(8,14,1,1,'s');
  R(11,9,5,6,'b');R(12,10,3,4,'u');R(12,10,1,2,'w');
  P(1,1,18,7,'k');R(2,2,16,4,'c');
  for(let x=2;x<17;x+=3){const red=(x-2)%6===0;R(x,2,red?3:2,4,red?'p':'w');R(x,6,red?3:2,1,red?'r':'a');}
  R(3,2,14,1,'h');M(11,14,['.p..p.','gmggmg','bbbbbb','.dddd.']);
});
icon('wish_box',({rect:R,panel:P,map:M,heart,shine})=>{
  P(2,9,16,10,'k');R(3,10,14,8,'p');R(4,11,12,5,'l');R(9,10,2,8,'c');
  R(3,10,14,1,'r');P(2,7,16,4,'k');R(3,8,14,2,'y');
  M(5,0,['.kkk..kkk.','klhlkkllpk','klwllppprk','kllllpprrk','.klppprrk.','..kppprk..','...kprk...','....kk....']);
  shine(1,2);shine(16,4);heart(8,12,'r');
});
icon('gift',({rect:R,panel:P,map:M})=>{
  P(3,7,14,12,'k');R(4,8,12,8,'p');R(4,16,12,2,'r');R(5,10,2,5,'l');
  R(8,8,4,10,'y');R(8,10,1,7,'s');P(1,5,18,5,'k');R(2,6,16,3,'l');R(3,6,14,1,'h');R(8,6,4,3,'y');
  M(4,1,['.bbb....bbb.','bsysb..bsyyb','byybbbbbsyyb','.bbbyyyabbb.','....baab....']);
});
icon('tarjeta',({rect:R,panel:P,shine})=>{
  P(1,3,18,14,'k'); P(2,4,16,12,'p');R(2,4,15,2,'l');R(2,7,16,2,'k');R(1,9,18,1,'k');R(2,9,16,1,'r');
  R(4,11,4,3,'y');R(4,11,4,1,'s');R(10,13,5,1,'w');R(3,15,14,1,'r');shine(14,4);
});
icon('banco',({rect:R,panel:P})=>{
  for(let i=0;i<6;i++){const x=8-Math.floor(i*1.4);R(x,i+1,20-2*x,1,'k');if(i)R(x+2,i+1,16-2*x,1,i===5?'v':'u');}
  P(2,7,16,2,'v');R(9,4,2,2,'y');
  for(const x of [3,8,13]){R(x,9,4,6,'v');R(x+1,9,2,6,'i');R(x+1,10,1,5,'w');}
  P(1,15,18,4,'k');R(2,16,16,1,'i');R(2,17,16,1,'u');
});
icon('bolsa',({rect:R,panel:P,heart})=>{
  P(6,1,8,8,'k');R(8,3,4,3,'.');P(3,5,14,14,'k');R(4,6,12,11,'j');R(4,6,12,2,'e');
  R(5,8,1,8,'e');R(15,7,1,10,'z');R(5,17,10,1,'z');heart(8,10,'w');
});
icon('game',({rect:R,panel:P})=>{
  P(1,5,18,10,'k');
  for(const x of [1,13]){P(x,10,6,7,'k');P(x+1,9,4,7,'z');}
  P(2,6,16,7,'j');R(3,6,14,1,'e');R(4,9,5,1,'k');R(6,7,1,5,'k');
  R(12,10,2,2,'r');R(15,8,2,2,'s');R(9,12,2,1,'z');
});
// Cerdito de perfil con su moneda y una colita en espiral.
icon('alcancia',({map:M})=>M(0,0,[
  '.........ddd........',
  '........dysyd.......',
  '........dysyd.......',
  '....kk..dyyyd.......',
  '...klpkkkdddbkk.....',
  '...khhplhkkkkhlk....',
  '...khlplhhhhhhllk...',
  '..klhllhhhhwhhhlk.rr',
  '..khhlkhhhhhhhhhlkrp',
  '.rrrhlkhhhhhhwhhlkrr',
  'rlhlrlhllhhhhhhllk..',
  'rpkprlpppllllllllk..',
  'rpkprllplllllllppk..',
  '.rrrllllllllllppk...',
  '...kplllllllppprk...',
  '....krppppppprrk....',
  '....kplkkkkkkplk....',
  '....kppk....kppk....',
  '.....kk......kk.....'
]));

icon('m_movs',({rect:R,panel:P,map:M})=>{
  P(2,2,16,16,'k');P(3,3,14,14,'t');P(4,3,12,13,'w');
  P(6,0,8,5,'k');P(7,1,6,3,'p');R(8,1,4,1,'h');
  for(let i=0;i<3;i++){R(5,6+3*i,2,2,i===0?'g':'p');R(8,6+3*i,6,1,'b');}
  M(11,11,['..kkk..','.kyyyk.','kyssyyk','kyykyyk','kyyyyak','.kayak.','..kkk..']);
});
icon('goal',({rect:R,panel:P,shine,heart})=>{
  P(3,5,14,14,'k');P(4,6,12,12,'v');R(4,7,11,10,'i');P(5,2,10,4,'k');
  R(6,3,8,2,'a');R(6,3,7,1,'t');R(4,6,12,1,'u');
  P(5,12,4,3,'d');R(5,12,4,2,'y');R(6,15,7,2,'a');R(7,15,6,1,'s');
  P(11,13,4,3,'d');R(11,13,4,2,'y');heart(8,8,'p');shine(3,6);
  R(5,9,1,3,'w');shine(14,1);
});
icon('planta',({rect:R,panel:P,map:M})=>{
  R(9,5,2,9,'f');
  M(1,3,['ffffff..','fmmmgff.','fmsmmmgf','.fggmmgf','..ffgggf','....ffff']);
  M(11,1,['...fffff','..fgmmgf','.fgmmsmf','fgmmmggf','fgmmggf.','fgggff..','ffff....']);
  P(4,11,12,8,'k');R(5,13,10,5,'d');R(5,14,9,3,'a');P(2,10,16,4,'k');R(3,11,14,2,'p');R(4,11,11,1,'l');R(5,11,2,1,'w');
  M(8,14,['w.w','www','.w.']);
});
icon('trofeo',({rect:R,panel:P,heart})=>{
  P(0,3,20,7,'k');P(1,4,18,5,'a');P(2,5,16,3,'.');
  P(6,16,8,3,'k');R(7,16,6,2,'d');R(8,13,4,4,'k');R(9,13,2,4,'y');
  P(5,6,10,8,'k');P(6,7,8,6,'a');P(4,1,12,11,'k');P(5,2,10,9,'y');
  R(5,2,10,1,'s');R(5,3,1,7,'c');R(14,3,1,7,'a');R(6,10,8,1,'a');
  R(6,4,1,3,'w');heart(8,5,'d');R(7,17,5,1,'t');
});
icon('lupa',({panel:P,oval:O,shine})=>{
  for(let i=0;i<6;i++)P(10+i,10+i,5,5,'k');
  for(let i=0;i<6;i++)P(11+i,11+i,3,3,'p');
  O(8,8,7,8,'k');O(8,8,6,7,'p');O(8,8,5,6,'v');O(8,8,4,5,'u');O(7,7,3,4,'i');shine(5,4);
});
icon('heart',({map:M})=>{
  M(1,2,[
    '...kkkk....kkkk...','..kllllk..kllllk..','.klhhlllkklpppllk.','klhwwhllllllllpppk',
    'klhwhllppppppppppk','kllhlpppppppppprrk','klpppppppppppprrrk','.klpppppppppprrrk.',
    '..klpppppppprrrk..','...kppppppprrrk...','....kppppprrrk....','.....kppprrrk.....',
    '......kprrrk......','.......krrk.......','........kk........'
  ]);
});
icon('moon',({map:M})=>{
  M(1,1,[
    '......kk........','....kksk.....y..','...ksysk....ysy.','..ksysk......y..',
    '.kswysk.........','.kswysk.........','kswwysk.........','ksyyysak........',
    'ksyyysak.......k','ksyyyysak.....kk','.ksyyyysakkkkysk','.ksyyyyyssssyyak',
    '..ksyyyyyyyyyak.','...ksyyyyyyaak..','....kkaaaaakk...','......kkkkk.....'
  ]);
});
icon('x_burbuja',({oval:O,shine,map:M})=>{
  O(8,12,7,8,'f');O(8,12,6,7,'u');O(8,11,6,6,'i');O(10,14,3,3,'e');
  O(15,5,4,5,'v');O(15,5,3,4,'u');O(14,4,2,3,'i');shine(4,7);shine(13,2);
  M(15,14,['.z.','zjz','.z.']);
});


// Familias de iconos. La forma se comparte, pero cada variante mantiene su color original.
function variant(id,base,swap={}) {
  icon(id,b=>models[base](brush((x,y,w,h,c)=>b.rect(x,y,w,h,swap[c]||c))));
}
variant('house2','casita',{l:'i',r:'v',p:'u',a:'t'});
variant('book2','book',{l:'i',r:'v',p:'u',h:'c'});
variant('list','m_movs',{p:'g',h:'m'});
variant('brote','planta',{p:'d',l:'t'});
variant('tarjeta_debito','tarjeta',{r:'f',p:'g',l:'m'});
variant('tarjeta_rosa','tarjeta',{r:'p',p:'l',l:'h',k:'b'});
variant('banco_azul','banco',{k:'f'});
variant('banco_verde','banco',{u:'m',v:'g',i:'c',k:'f'});
variant('banco_rosa','banco',{u:'l',v:'p',i:'h'});
variant('banco_lila','banco',{u:'j',v:'z',i:'e'});
variant('heartS','heart',{p:'l',l:'h',r:'p'});
variant('heartB','heart',{p:'u',l:'i',r:'v',k:'f',h:'i'});
variant('heartY','heart',{p:'y',l:'s',r:'a',k:'b',h:'c'});

icon('estrellita',({map:M})=>M(0,0,[
  '.........bb.........','........byyb........','.......bywwyb.......','.......byswyb.......',
  '......bysssyyb......','.....bysssyyyyb.....','.bbbbyssyyyyyyybbbb.','byssssyyyyyyyyyyyyyb',
  'bywssyyyyyyyyyyyyyab','.byyyykyyyyyykyyyab.','..byyykyyyyyykyyab..','...byyllyyyyllyab...',
  '....byyyyyyyyyab....','....byyyyyyyyaab....','...byyyyaaaayaab....','...byyaabbbbaaaab...',
  '...baabb....bbaab...','...bbb........bbb...'
]));
variant('star','estrellita',{l:'y',k:'y'});
icon('sparkle',({map:M,shine})=>{
  M(2,2,['.......bb......','......byyb.....','......bsyb.....','.....bssyyb....','....bbssyybb...','...bsssyyyayb..','.bbsssyyyyaaybb','bsyyyyyyyyaaayb','.bbsyyyyyyaabb.','...bsyyyyaab...','....bbyyaab....','.....byyab.....','......byab.....','......byb......','.......b.......']);
  M(15,1,['.z.','zjz','.z.']);M(1,14,['.r.','rpr','.r.']);shine(6,6);
});
icon('plus',({rect:R,oval:O})=>{
  O(10,10,9,10,'k');O(10,10,8,9,'d');O(10,9,8,8,'y');R(6,3,8,1,'s');
  R(8,5,4,10,'a');R(5,8,10,4,'a');R(8,5,3,9,'w');R(5,8,9,3,'w');
});
icon('year',({rect:R,panel:P})=>{
  P(1,2,18,16,'k');R(2,3,16,14,'c');R(3,4,14,12,'w');
  for(const [x,h,c,d] of [[4,4,'m','g'],[8,7,'y','a'],[12,10,'l','r']]){
    R(x,15-h,3,h,c);R(x+2,15-h,1,h,d);R(x,15-h,2,1,'c');
  }
  R(3,15,14,1,'b');R(4,5,6,1,'p');R(4,7,3,1,'t');
});
variant('inversion','year',{p:'g',l:'m',r:'g',y:'u',a:'v'});
icon('gear',({rect:R,oval:O,panel:P})=>{
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4,x=Math.round(7*Math.cos(t))+8,y=Math.round(7*Math.sin(t))+8;
    P(x,y,5,5,'k');P(x+1,y+1,3,3,'j');
  }
  O(10,10,7,8,'k');O(10,10,6,7,'j');R(7,4,6,1,'e');O(10,10,4,5,'z');O(10,10,3,3,'w');R(9,9,3,1,'h');
});
icon('repeat',({map:M})=>{
  M(1,2,['..........f.......','..........ff......','.....fffffmff.....','...ffmmmmmmmff....','..fgmmffffmff.....','.fgmff....ff......','.fgmf.....f.......','.fgmf.............','.............fmgf.','.......f.....fmgf.','......ff....ffmgf.','.....ffmffffmmgf..','....ffmmmmmmmff...','.....ffmfffff.....','......ff..........','.......f..........']);
});
icon('maletin',({rect:R,panel:P})=>{
  P(6,2,8,6,'k');R(8,4,4,3,'.');P(1,6,18,12,'k');R(2,7,16,10,'d');R(2,7,16,5,'a');
  R(2,7,16,1,'t');R(2,11,16,1,'b');R(4,12,1,4,'a');R(15,12,1,4,'b');P(8,10,4,4,'k');R(9,11,2,2,'y');
});
variant('bag','maletin',{a:'t',t:'c',d:'a'});
icon('phone',({rect:R,panel:P,shine})=>{
  P(4,0,12,20,'k');R(5,1,10,18,'v');R(6,3,8,13,'u');R(6,3,8,7,'i');R(9,1,2,1,'w');R(9,17,2,1,'w');shine(7,4);
});
icon('billetera_digital',b=>{models.phone(b);b.oval(10,9,3,4,'d');b.oval(10,9,2,3,'y');b.rect(9,7,1,3,'s')});
icon('tienda_app',b=>{models.phone(b);b.panel(8,6,4,4,'r');b.rect(9,7,2,1,'w');b.rect(7,8,6,5,'p');b.rect(8,9,2,1,'l')});
icon('pago_movil',b=>{models.phone(b);b.map(6,6,['......gg','.....gg.','g...gg..','gg.gg...','.ggg....','..g.....'])});
icon('laptop',({rect:R,panel:P,shine})=>{
  P(2,2,16,13,'k');R(3,3,14,11,'v');R(4,4,12,9,'u');R(4,4,12,6,'i');shine(6,5);
  P(0,14,20,4,'k');R(1,15,18,2,'j');R(8,15,4,1,'w');
});
icon('diamante',({rect:R,map:M,shine})=>{
  M(0,3,['....zzzzzzzzzzzz....','...zeezzjjjjzzeez...','..zeezejzjjzjezeez..','.zeezejjjzzjjjezeez.','zeezjejjjjjjjjjejzez','zzzzzzzzzzzzzzzzzzzz','.zjjjzeeeeeejjzzzz..','..zjjjzeeeejjzzzz...','...zjjjzeejjzzzz....','....zjjjzzjzzzz.....','.....zjjjjzzzz......','......zjjzzzz.......','.......zjzzz........','........zzz.........']);
  shine(4,4);R(9,10,2,2,'w');
});
variant('gem','diamante',{z:'v',j:'u',e:'i'});
icon('crystal',({oval:O,panel:P,rect:R,shine})=>{
  O(10,8,7,8,'z');O(10,8,6,7,'j');O(9,7,5,5,'e');shine(6,4);
  P(4,14,12,5,'k');R(5,15,10,2,'a');R(7,15,4,1,'s');R(10,9,3,1,'w');R(11,8,1,3,'w');
});
icon('med',({rect:R,panel:P})=>{
  P(6,2,8,5,'b');R(8,3,4,3,'.');P(1,5,18,13,'k');R(2,6,16,11,'p');R(3,6,14,9,'l');R(4,7,12,7,'h');R(8,7,4,8,'r');R(6,9,8,4,'r');R(9,7,1,2,'p');
});
icon('check',({oval:O,map:M})=>{
  O(10,10,9,10,'f');O(10,10,8,9,'g');O(10,9,7,7,'m');
  M(4,5,['..........ff','.........fwf','........fwwf','.......fwwf.','.ff...fwwf..','fwwf.fwwf...','fwwwfwwf....','.fwwwwf.....','..fwwf......','...ff.......']);
});
icon('candado',({panel:P,rect:R})=>{
  P(5,1,10,11,'k');P(6,2,8,9,'u');P(8,4,4,6,'.');P(3,8,14,11,'k');R(4,9,12,9,'a');R(4,9,11,7,'y');R(5,9,9,1,'s');R(8,11,4,3,'b');R(9,13,2,3,'b');
});
icon('cart',({panel:P,rect:R,oval:O,map:M})=>{
  R(0,3,5,2,'k');R(3,5,2,6,'k');P(5,5,14,9,'k');R(6,6,12,6,'l');
  for(let x=7;x<=16;x+=3) R(x,7,1,4,'w');
  R(6,8,12,1,'p');R(5,14,12,1,'b');
  for(const x of [7,15]){O(x,16,2,3,'k');R(x,15,1,2,'t');}
});
icon('car',({rect:R,panel:P,oval:O})=>{
  P(5,4,10,9,'k');R(6,5,8,5,'u');R(6,5,7,2,'i');R(10,5,1,4,'k');P(1,9,18,7,'k');R(2,10,16,5,'r');R(2,10,16,3,'l');R(2,11,2,2,'s');R(16,11,2,2,'y');
  for(const x of [5,15]){O(x,15,2,3,'k');R(x,14,1,2,'h');}
});
icon('bus',({rect:R,panel:P,oval:O})=>{
  for(const x of [5,14])O(x,16,2,3,'k');
  P(1,2,18,14,'k');R(2,3,16,12,'a');R(2,3,16,10,'y');R(3,3,14,1,'s');
  for(const x of [3,8,13]) {R(x,5,4,5,'v');R(x,5,3,4,'u');R(x,5,3,2,'i');}
  R(2,11,16,1,'p');R(3,13,2,1,'w');R(15,13,2,1,'w');
});

icon('shirt',({map:M,heart})=>{
  M(0,2,['.....kkk....kkk.....','...kklhlkkkkllpkk...','..klhhllpppplllppk..','.klhhllllllhlhlpppk.','klhhhhlllllhlhhlpppk','klhhllhhhhhhhhllpppk','.kllklhhhhhhhhllkpk.','..kkklhllllllhllkk..','....klhllllllhllk...','....kllllllllllpk...','....kllllllllllpk...','....kllllllllllpk...','....klppppppppppk...','....kpppppppppprk...','.....kkkkkkkkkkk....']);
  heart(8,6,'r');
});
icon('pan',({oval:O,rect:R,panel:P})=>{
  P(2,3,16,11,'k');P(4,10,12,8,'k');P(3,4,14,9,'a');R(5,9,10,8,'a');
  P(4,5,12,7,'t');R(6,9,8,7,'c');R(5,6,10,5,'c');
  R(7,9,1,2,'k');R(12,9,1,2,'k');R(6,11,2,1,'l');R(12,11,2,1,'l');R(9,11,2,1,'b');
});
icon('coffee',({rect:R,panel:P,map:M,heart})=>{
  M(6,0,['.b..b','b..b.','.b..b','..b..']);P(12,7,8,7,'k');R(14,9,4,3,'.');
  P(2,5,14,11,'k');R(3,6,12,9,'l');R(4,7,10,7,'h');R(4,6,10,2,'d');R(6,6,4,1,'t');
  P(1,16,17,3,'b');R(2,16,15,1,'c');heart(6,9,'r');
});
icon('apple',({rect:R,map:M,oval:O,shine})=>{
  R(9,1,2,8,'b');M(11,1,['.fffff','fgmmgf','fgggf.','ffff..']);
  for(const x of [7,12])O(x,12,5,7,'k');
  for(const x of [7,12])O(x,12,4,6,'r');
  O(9,11,6,5,'p');O(12,10,4,4,'p');shine(5,8);R(5,12,1,1,'l');
});
icon('helado',({rect:R,oval:O,map:M,shine})=>{
  M(5,10,['bbbbbbbbbb','bttaataatb','.battatab.','.btaattab.','..batatb..','..btatab..','...btab...','...bab....','....bb....']);
  O(10,8,6,6,'k');O(10,8,5,5,'l');R(5,9,10,2,'p');O(10,3,2,2,'r');R(11,1,2,1,'g');shine(6,5);
});
icon('pastel',({rect:R,panel:P,oval:O,map:M})=>{
  P(2,7,16,11,'k');R(3,8,14,9,'t');R(3,13,14,2,'p');R(3,9,14,1,'c');
  P(1,6,18,5,'b');R(2,7,16,3,'h');for(let i=3;i<17;i+=4)R(i,8,2,4,'w');
  for(let i=5;i<=15;i+=5){O(i,5,2,3,'r');R(i-1,4,2,1,'l');R(i,2,2,1,'g');}
});
icon('ticket',({panel:P,rect:R,heart})=>{
  P(1,4,18,12,'k');R(2,5,16,10,'a');R(2,5,16,8,'y');R(3,6,13,1,'s');
  for(let y=5;y<15;y+=3)R(12,y,1,2,'b');
  heart(4,8,'r');R(14,8,2,4,'c');
});
icon('music',({panel:P,rect:R,oval:O})=>{
  for(const x of [5,15]) {R(x,6,2,9,'k');O(x-2,x===5?15:13,3,4,'k');O(x-2,x===5?15:13,2,3,'j');}
  P(5,3,12,5,'k');R(6,4,10,2,'j');R(7,4,5,1,'e');R(14,2,3,3,'k');R(15,3,1,2,'j');
});
icon('audif',({rect:R,panel:P})=>{
  P(2,2,16,14,'k');P(3,3,14,12,'l');P(5,5,10,12,'.');R(6,3,8,1,'h');
  for(const x of [1,13]){P(x,9,6,9,'k');R(x+1,10,4,7,'p');R(x+1,10,2,6,'l');R(x+1,10,2,1,'w');}
});
icon('pic',({panel:P,rect:R,oval:O})=>{
  P(1,3,18,14,'k');R(2,4,16,12,'c');R(3,5,14,10,'u');O(13,7,2,2,'s');R(3,12,14,3,'g');
  for(let i=0;i<4;i++)R(7-i,9+i,2*i+2,1,'m');
  R(6,9,4,1,'w');R(4,6,4,1,'i');
});
icon('foco',({rect:R,oval:O,shine})=>{
  R(7,11,6,8,'k');R(8,14,4,3,'u');R(8,15,4,1,'v');
  O(10,8,6,7,'b');O(10,8,5,6,'y');O(9,7,4,4,'s');shine(6,4);R(9,10,2,3,'a');R(1,7,2,1,'a');R(17,7,2,1,'a');
});
icon('bolt',({map:M})=>M(3,0,[
  '.......bbbbbb','......bssssb.','.....bsssyb..','....bsssyb...','...bsssyb....','..bsssyb.....','.bsssybbbbbb.','bssyyyyyyyyb.','bsyyyyyyyab..','bbbbbyyyab...','....byyab....','...byyab.....','...byab......','..byab.......','..bab........','.bab.........','.bb..........','b............'
]));
icon('flower',({panel:P,rect:R,oval:O})=>{
  R(9,10,2,9,'f');P(11,13,6,4,'f');R(12,14,4,2,'m');
  for(const [x,y] of [[10,4],[15,7],[13,11],[7,11],[5,7]]){O(x,y,3,4,'r');O(x,y,2,3,'l');R(x-1,y-1,1,1,'h');}
  O(10,8,3,4,'d');O(10,8,2,3,'y');R(9,7,2,1,'s');
});
icon('paw',({oval:O,heart})=>{
  for(const [x,y] of [[3,8],[7,5],[13,5],[17,8]]){O(x,y,2,3,'k');O(x,y,1,2,'t');}
  O(10,14,6,5,'k');O(10,14,5,4,'t');heart(8,12,'p');
});


// Mostrador y cortinas para el probador. Piezas independientes de los muebles que se pueden mover.
Pix.define('boutique',{w:168,h:54,flat:true,fn(p){
  const {rect:R,panel:P,map:M,shine,heart}=brush((x,y,w,h,c)=>p.r(x,y,w,h,colors[c]||c));
  R(0,0,168,54,'b');R(2,1,164,50,'t');
  for(let x=3;x<166;x+=6){R(x,2,1,45,'a');R(x+1,2,1,43,'c');}
  // Dos escaparates con cajitas y macetas
  for(const x of [4,124]){
    P(x,6,40,41,'b');R(x+2,8,36,35,'d');R(x+3,9,34,32,'u');
    for(let j=0;j<2;j++){
      const y=23+16*j;
      for(let i=0;i<3;i++){
        const a=x+4+i*11, h=[7,10,8][(i+j)%3],c=['j','p','y','m'][(i+j+(x>5?2:0))%4];
        P(a,y-h,9,h,'k');R(a+1,y-h+1,7,h-2,c);R(a+4,y-h,1,h-1,'w');R(a,y-h+2,9,1,'c');
        M(a+2,y-h-2,['ww.ww','.www.']);
      }
      R(x+1,y,38,3,'b');R(x+1,y,38,1,'c');
    }
  }
  R(44,10,80,35,'d');R(46,12,76,31,'h');
  for(let x=46;x<118;x+=6)R(x,12,2,31,'l');
  for(let x=0;x<168;x+=12){
    const c=x%24?'c':'p';
    R(x,0,12,10,c);R(x+1,10,10,2,c);R(x+3,12,6,1,c);
    R(x,8,12,1,x%24?'t':'r');R(x+2,1,2,6,x%24?'w':'l');R(x+8,3,2,2,'w');
  }
  R(0,42,168,12,'b');R(1,43,166,8,'a');R(1,43,166,2,'c');
  for(let x=4;x<162;x+=8){R(x,47,6,4,'t');R(x+6,47,1,4,'d');}
  for(const x of [40,126]){
    R(x,9,1,16,'k');P(x-4,22,9,10,'d');P(x-3,23,7,7,'y');shine(x-2,24);
    R(x-3,29,7,2,'b');R(x-1,31,3,2,'d');
  }
  for(const x of [0,154]){
    P(x+2,38,10,6,'b');R(x+3,39,8,4,'p');R(x+3,39,8,1,'h');
    for(const i of [0,4,8]){P(x+i,32+i%3,6,6,'f');P(x+i+1,32+i%3,4,5,'g');R(x+i+2,33+i%3,2,2,'m');}
    heart(x+4,31,'r');
  }
}});
Pix.define('telon',{w:24,h:90,flat:true,fn(p){
  for(let y=0;y<88;y++){
    const w=y<50?24-Math.floor(y/5)-Math.floor(y*y/480):10+Math.floor((y-50)/4);
    for(let x=0;x<w;x++){
      const t=Math.floor(x*22/w);
      const c=x===w-1?'#96395e':y>45&&y<52?(y===46||y===51?'#b96e43':'#ffd579'):['#9c365f','#d84775','#f76991','#ff98ae','#f9749e','#da5078','#bc426d'][t%7];
      if(y<84+t%4)p.px(x,y,c);
    }
  }
  p.r(6,50,2,12,'#d88b42');p.r(7,52,1,10,'#ffe493');p.r(5,60,4,4,'#ffcb5e');
}});


// Fondos a 192 × 96. Una semilla por diseño evita saltos al volver a la misma pantalla.
const names = {manzana:'Manzana con estrellas',picnic:'Picnic rosa',cielo:'Cielo celeste',
  pradera:'Pradera de manzanas',noche:'Noche de luna',atardecer:'Atardecer rosa',
  jardin:'Jardín de hongos',nubes:'Nubes pastel',estrellas:'Lluvia de estrellas',
  cerezo:'Cerezo',menta:'Bosque de menta',tiendita:'Tiendita'};
for(const [id,name] of Object.entries(names)){
  Pix.BANNERS[id]={name,w:192,h:96,draw:(ctx,w,h,random)=>scene(ctx,w,h,random,id)};
}
function scene(ctx,W,H,random,id){
  const rnd=n=>Math.floor(random()*n);
  const {rect:R,oval:O,map:M,heart,shine}=brush((x,y,w,h,c)=>{
    ctx.fillStyle=colors[c]||c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  });
  function sky(...cs){
    for(let y=0;y<H;y+=2){
      const t=(cs.length-1)*y/H, n=Math.floor(t);
      const rgb=[1,3,5].map(i=>parseInt(cs[n].slice(i,i+2),16)*(1-t+n)+parseInt(cs[n+1].slice(i,i+2),16)*(t-n));
      R(0,y,W,2,'rgb('+rgb.map(Math.round)+')');
    }
  }
  function sparkles(n,h){
    for(let i=0;i<n;i++){
      const x=rnd(W),y=rnd(h);
      if(i%6)R(x,y,1,1,'w');else shine(x,y);
    }
  }
  function cloud(x,y,r,c='w',shade='#f0dce9'){
    for(const [dy,col] of [[2,shade],[0,c]]){
      for(const [a,b,m] of [[-2,0,1],[-.8,-.6,1.35],[.6,-.35,1],[1.7,.12,.9]])
        O(x+a*r,y+b*r+dy,Math.round(r*m),Math.round(r*m*.85),col);
      R(x-3*r,y+dy,6*r+2,r*.64,col);
    }
    R(x-3*r-4,y+2,5,1,c);R(x+2*r,y+6,r+3,1,c);
  }
  const star=(x,y)=>M(x-5,y-5,['.....d.....','....dsd....','....dsd....','ddddsssdddd','dswsssyyyyd','.dskyyykyd.','..dyyyyyd..','..dyyyyyd..','.dyyydyyyd.','.dydd.ddyd.','.dd.....dd.']);
  const apple=(x,y)=>M(x-6,y-6,['.....bb.gg..','......bgmgg.','......bgg...','..bbbb.bbbb.','.blllpbppprb','blwwlppppprb','blwwpppppprb','blpppppppprb','bpppppppprrb','.bpppppprrb.','..brrrbrrb..','...bbb.bb...']);
  const bow=(x,y)=>M(x-6,y-4,['.rrr.....rrr.','rlhlr...rlhlr','rplplrrrlplpr','rplprlhlrplpr','rppprlllrpppr','.rrr.prp.rrr.','...rpp.ppr...','..rpp...ppr..','..rp.....pr..']);
  function flower(x,y,c='w'){
    R(x-1,y-3,3,7,c);R(x-3,y-1,7,3,c);R(x-1,y-1,3,3,'a');R(x-1,y-1,2,1,'s');
  }
  function lace(y){
    R(0,y,W,24,'w');
    for(let x=0;x<=W;x+=12){
      O(x,y,6,5,'w');R(x-1,y-3,3,2,'h');O(x,y+7,6,5,'#f68bab');
    }
    R(0,y+7,W,18,'#f68bab');
    for(let x=1;x<W;x+=6)R(x,y+9,3,1,'h');
  }
  function hills(...cs){
    cs.forEach((c,i)=>{for(let x=0;x<W;x++)R(x,56+i*13+6*Math.sin(x/24+i*3)+3*Math.cos(x/13+i),1,70,c);});
  }
  function flowers(y){
    for(let i=0;i<76;i++){
      const x=rnd(W),t=y+rnd(96-y);
      R(x,t,2,1,['s','w','l','g'][i%4]);
      if(i%8===0)flower(x,t,i%3?'w':'l');
    }
  }
  function pine(x,y,s,light,dark){
    R(x-1,y-s,3,s,'#93605d');
    for(let k=0;k<3;k++)for(let j=0;j<1.5*s;j++){
      const w=Math.floor(j*(.34+k*.07)), top=y-3*s+k*s*.65+j;
      R(x-w,top,2*w+1,1,j>s*1.25?dark:light);
      if(j>2)R(x+1,top,w,1,dark);
    }
    R(x-3,y-1,7,1,'#60294c25');
  }
  function cottage(x,y){
    O(x,y,21,3,'#2f533e33');R(x-13,y-18,27,20,'b');R(x-12,y-17,25,17,'t');
    R(x+7,y-29,5,11,'k');R(x+8,y-28,3,9,'l');
    for(let i=0;i<=15;i++){
      R(x-i-2,y-32+i,2*i+5,2,'b');R(x-i,y-32+i,2*i+1,1,i%4===3?'p':'l');
    }
    R(x-16,y-16,33,2,'b');R(x-16,y-17,33,1,'h');
    for(const a of [-8,8]){
      R(x+a-3,y-11,7,8,'b');R(x+a-2,y-10,5,5,'s');R(x+a,y-10,1,5,'a');
      R(x+a-2,y-8,5,1,'a');R(x+a-4,y-4,9,1,'d');
      M(x+a-4,y-3,['.mlm..mm.','ggggggggg','baaaaaaab']);
    }
    R(x-3,y-10,7,11,'b');R(x-2,y-9,5,9,'d');R(x+1,y-5,1,1,'s');
    heart(x-2,y-25,'w');for(let j=0;j<3;j++)O(x+11+j*3,y-34-j*5,2+j,2,'#ffffffbf');
  }
  function moon(x,y){
    for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++)
      if(i*i+j*j<=141&&(i-5)**2+(j+4)**2>100)R(x+i,y+j,1,1,i+j>10?'t':'s');
  }
  if(id==='manzana'){
    R(0,0,W,H,'#fff6df');
    for(let x=0;x<W;x+=20){
      R(x,0,10,H,'#ffeac8');R(x+1,0,1,H,'#ffefda');
      for(let y=4;y<76;y+=6)R(x+14,y,1,3,'#ffe0be');
    }
    for(let x=0;x<W;x++)R(x,4+8*Math.abs(Math.sin((x+6)*Math.PI/58)),1,1,'#dfac82');
    for(const [i,x] of [10,25,40,58,77,94,112,130,147,164,182].entries()){
      const y=4+8*Math.abs(Math.sin((x+6)*Math.PI/58)),end=y+[9,16,8][i%3];
      R(x,y,1,end-y,'#dfac82');R(x-1,y,3,2,'w');
      if(i%3===0)heart(x-2,end,'p');else if(i%3===1)star(x,end);else bow(x,end);
    }
    cloud(10,60,9);cloud(183,65,9);sparkles(45,76);apple(18,45);apple(169,42);lace(81);
  } else if(id==='picnic'){
    R(0,0,W,H,'#fff0ef');
    for(let x=0;x<W;x+=18)R(x,0,9,H,'#f58aad55');
    for(let y=0;y<H;y+=18)R(0,y,W,9,'#f58aad55');
    for(let i=0;i<6;i++){heart(i*31+14,11+i%2*10);flower(28+i*31,25-i%2*14);}
    sparkles(30,46);O(99,73,67,8,'#e6859b66');
    O(92,53,19,21,'b');O(92,53,17,19,'a');O(92,53,15,17,'h');
    for(let i=0;i<3;i++){
      O(79+i*8,52-i*2,6,12,'d');O(79+i*8,52-i*2,5,11,'#ffbc65');
      for(let j=0;j<3;j++)R(76+i*8,44-i*2+j*4,6,2,'s');
    }
    apple(104,50);apple(113,53);
    R(66,53,54,21,'b');R(68,56,50,16,'#f4b763');
    for(let y=57;y<71;y+=4)for(let x=68+y%8;x<115;x+=8)R(x,y,5,2,'d');
    R(63,52,60,6,'b');R(64,53,58,3,'t');
    for(let i=0;i<5;i++)O(77+5*i,55,3,5,'w');
    bow(89,57);
    R(127,48,16,27,'b');R(128,49,14,24,'w');R(129,53,12,18,'#ffc453');
    for(let y=39;y<=62;y++)R(140-(y-39)/3,y,1,1,'r');
    R(140,39,7,1,'r');O(137,60,4,4,'w');O(137,60,3,3,'y');R(130,52,2,13,'w');
    for(const [x,y] of [[46,66],[56,61],[62,68],[120,72],[157,67]])apple(x,y);
    for(let i=0;i<4;i++)flower(22+i*49,55+(i%2)*19);
    lace(84);
  } else if(id==='noche'||id==='estrellas'){
    sky(...(id==='noche'?['#393982','#7a65c1','#dc94cc','#ffbecc']:['#23244f','#41367e','#7b61bd']));
    sparkles(120,80);
    if(id==='noche')moon(139,24);
    for(const [x,y] of id==='noche'?[[58,21]]:[[39,30],[106,18],[137,46]]){
      for(let i=0;i<21;i++)R(x+i,y-Math.floor(i/2),2,1,i<6?'s':'#ffaecb88');
      star(x,y);
    }
    hills('#7360a4','#564c92','#39396b');
    for(let i=0;i<26;i++)pine(8*i,80+rnd(10),5+rnd(5),'#504881','#413a71');
    cloud(13,46,8,'#efcaee','#b88ecf');cloud(177,55,9,'#ffd9ed','#af84c7');
    if(id==='noche')cottage(85,80);
    for(let i=0;i<20;i++)R(rnd(W),78+rnd(15),1,1,'y');
  } else if(id==='cielo'||id==='nubes'){
    sky(...(id==='cielo'?['#8dcdf9','#c2ecff','#fffced']:['#a5bdf9','#e2c9fa','#ffcedc']));
    for(const [i,c] of ['#fa91a6','#ffc58e','#fff3a8','#9ae2bd','#8cc7ee','#c3adf2'].entries()){
      for(let x=31+i*3;x<161-i*3;x++)R(x,79-Math.sqrt(Math.max(0,(65-i*3)**2-(x-96)**2)),1,6,c);
    }
    cloud(24,29,6);cloud(162,25,5);sparkles(54,72);
    for(const [x,y,r] of [[5,65,9],[50,68,13],[112,90,14],[160,65,11],[192,78,12],[16,93,14]])cloud(x,y,r,'w','#e1cdf2');
    star(30,46);star(139,60);star(92,52);
    if(id==='nubes'){moon(106,52);heart(72,56,'p');}else heart(108,49,'p');
  } else if(id==='atardecer'){
    sky('#ea8fb3','#ffba99','#ffe7ad');
    O(99,54,20,20,'s');O(99,54,17,17,'#fff9d6');
    cloud(30,30,6,'#ffe4d4','#ffb2ad');cloud(147,18,8,'#ffe5dd','#ffacb6');
    for(let x=0;x<W;x++)R(x,47+Math.sin(x/20)*7+Math.sin(x/6)*2,1,30,'#d88ca7');
    R(0,55,W,50,'#ed96aa');
    for(let i=0;i<110;i++)R(rnd(W),56+rnd(38),rnd(9)+1,1,i%2?'#ffc2b2':'#db86a1');
    for(let y=55;y<92;y+=2)R(76+rnd(21),y,10+rnd(22),1,'s');
    for(const x of [16,31,178,187])pine(x,95,12+rnd(8),'#89567b','#774e77');
    for(const [x,y] of [[65,21],[74,17],[116,28]])M(x,y,['b...bb','.b.b..','..b...']);
  } else if(id==='tiendita'){
    R(0,0,W,H,'c');
    for(let x=0;x<W;x+=12){
      const c=x%24?'w':'l';R(x,0,12,13,c);O(x+6,13,6,6,c);
    }
    for(const y of [44,73]){
      R(6,y,W-12,4,'a');R(6,y+4,W-12,2,'d');
      for(let x=15;x<183;x+=18){
        if(rnd(2)){apple(x,y-7);apple(x+5,y-6);}
        else{
          R(x-6,y-16,13,16,'b');R(x-5,y-15,11,14,'w');R(x-4,y-12,9,10,['l','y','m'][rnd(3)]);R(x-6,y-17,13,3,'d');heart(x-2,y-10,'w');
        }
      }
    }
    lace(84);
  } else {
    const forest=id==='menta',sakura=id==='cerezo';
    sky(...(forest?['#93dfd2','#dcfae4','#ffedc4']:sakura?['#fdc7df','#ffeddc','#fff3dc']:['#9edbfd','#e6f9fc','#fff9dd']));
    cloud(27,27,8);cloud(116,17,5);cloud(173,37,7);sparkles(38,52);
    hills(...(forest?['#90cfb6','#6db59c','#8fd1a8']:['#badf93','#96d293','#76bc85']));
    if(forest){
      for(let i=0;i<19;i++)pine(i*11,65+rnd(7),10+rnd(6),'#71b59f','#5ca48c');
      for(const x of [12,35,54,141,155,182])pine(x,78+rnd(7),13+rnd(8),'#509781','#418974');
      cottage(99,73);
      for(let y=75;y<H;y++)R(95-(y-75)/2+Math.sin(y/3)*4,y,y-67,1,'#ffdfac');
    } else if(sakura){
      for(let i=0;i<65;i++){
        const x=rnd(W),y=3+rnd(13)+Math.abs(x-96)*.12;
        O(x,y,11,8,'#dc799f');O(x,y-3,12,9,'#f599b7');
      }
      for(let i=0;i<80;i++)flower(rnd(W),rnd(21),i%2?'h':'l');
      for(let i=0;i<35;i++)R(rnd(W),18+rnd(55),2,2,'l');
      R(0,68,W,19,'u');for(let i=0;i<50;i++)R(rnd(W),69+rnd(14),rnd(8),1,'i');
    } else if(id==='jardin'){
      for(const x of [9,42,71,139,175])pine(x,72,10,'#75ba98','#62ab91');
      for(const [x,y,r,c] of [[58,76,14,'#e96994'],[79,82,8,'#ff986d'],[137,78,11,'#a58cd9'],[151,83,6,'#ed809d']]){
        O(x,y-2,r,3,'#65a679');O(x,y-r,Math.floor(r/2),r,'#ffd59a');O(x-1,y-r,Math.floor(r/2)-1,r,'c');
        O(x,y-2*r+1,r+1,r-2,'#b06b77');O(x,y-2*r,r,r-2,c);R(x-r,y-2*r,2*r+1,4,c);
        O(x-4,y-2*r-3,3,3,'w');O(x+4,y-2*r,2,2,'w');
        R(x-3,y-r,1,2,'b');R(x+3,y-r,1,2,'b');R(x-1,y-r+2,2,1,'p');
      }
    } else {
      for(const x of [40,141]){
        R(x-3,43,7,30,'d');R(x-2,51,2,20,'a');
        for(const [a,b] of [[-11,0],[10,0],[0,-10]]){
          O(x+a,42+b,15,16,'#549b69');O(x+a,39+b,14,14,'#8bc868');O(x+a-2,33+b,10,7,'#afd969');
        }
        for(const [a,b] of [[-15,0],[0,-12],[13,-1],[0,6]])apple(x+a,42+b);
      }
      for(let x=66;x<120;x+=8){R(x,60,3,14,'c');R(x,64,9,2,'w');}
    }
    flowers(sakura?86:80);
  }
}
})();
