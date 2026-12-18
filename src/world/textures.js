import * as THREE from 'three';
// Procedural photoreal-ish canvas textures (no downloads)
function canvasTex(w,h,draw,rx=1,ry=1){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
function noise(g,w,h,n,colors,rMin=1,rMax=3){
  for(let i=0;i<n;i++){
    g.fillStyle=colors[Math.floor(Math.random()*colors.length)];
    g.globalAlpha=0.12+Math.random()*0.3;
    const r=rMin+Math.random()*(rMax-rMin);
    g.beginPath();g.arc(Math.random()*w,Math.random()*h,r,0,7);g.fill();
  }
  g.globalAlpha=1;
}

import { stoneData, wallData, grassData, hedgeData } from './photo-data.js';
const loader=new THREE.TextureLoader();
const PHOTO={ 'stone.webp':stoneData,'wall.webp':wallData,'grass.webp':grassData,'hedge.webp':hedgeData };
function photoTex(file,rx,ry){
  const t=loader.load(PHOTO[file]);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
export const stonePhoto=(rx=8,ry=8)=>photoTex('stone.webp',rx,ry);
export const wallPhoto=(rx=3,ry=2)=>photoTex('wall.webp',rx,ry);
export const grassPhoto=(rx=26,ry=26)=>photoTex('grass.webp',rx,ry);
export const hedgePhoto=(rx=6,ry=1)=>photoTex('hedge.webp',rx,ry);

export const stoneTiles=(rx=8,ry=8)=>canvasTex(512,512,(g,w,h)=>{
  g.fillStyle='#c9b18c';g.fillRect(0,0,w,h);
  const tile=128;
  for(let y=0;y<h/tile;y++)for(let x=0;x<w/tile;x++){
    const v=(Math.random()-0.5)*22;
    g.fillStyle=`rgb(${201+v},${177+v},${140+v})`;
    g.fillRect(x*tile+3,y*tile+3,tile-6,tile-6);
    // marble veins
    g.strokeStyle='rgba(120,100,70,0.35)';g.lineWidth=1.4;
    for(let i=0;i<4;i++){
      g.beginPath();let px=x*tile+Math.random()*tile,py=y*tile;
      g.moveTo(px,py);
      for(let s=0;s<5;s++){px+=(Math.random()-0.5)*36;py+=tile/5;g.lineTo(px,py);}
      g.stroke();
    }
  }
  noise(g,w,h,2600,['#a98f66','#e2cda4','#8f7752'],0.6,2.2);
  g.strokeStyle='rgba(90,72,48,0.85)';g.lineWidth=5;
  for(let i=0;i<=4;i++){
    g.beginPath();g.moveTo(i*tile,0);g.lineTo(i*tile,h);g.stroke();
    g.beginPath();g.moveTo(0,i*tile);g.lineTo(w,i*tile);g.stroke();
  }
},rx,ry);
export const marbleWall=(rx=3,ry=2)=>canvasTex(512,512,(g,w,h)=>{
  g.fillStyle='#e8dcc4';g.fillRect(0,0,w,h);
  const bh=86,bw=170;
  for(let y=0;y<h/bh;y++)for(let x=-1;x<w/bw+1;x++){
    const v=(Math.random()-0.5)*16,off=(y%2)*bw/2;
    g.fillStyle=`rgb(${232+v},${220+v},${196+v})`;
    g.fillRect(x*bw+off+2,y*bh+2,bw-4,bh-4);
  }
  noise(g,w,h,1800,['#cbb894','#f4ecd8','#b7a37e'],0.6,2);
  g.strokeStyle='rgba(150,130,96,0.7)';g.lineWidth=3;
  for(let y=0;y<=h/bh;y++){g.beginPath();g.moveTo(0,y*bh);g.lineTo(w,y*bh);g.stroke();}
},rx,ry);
export const grassTex=(rx=26,ry=26)=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#3d8a34';g.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){
    g.strokeStyle=['#2f7028','#4da243','#5cb84f','#357a2c'][i%4];
    g.globalAlpha=0.5+Math.random()*0.5;g.lineWidth=1.3;
    const x=Math.random()*w,y=Math.random()*h;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-0.5)*4,y-3-Math.random()*5);g.stroke();
  }
  g.globalAlpha=1;
},rx,ry);
export const asphaltTex=(rx=2,ry=14)=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#34373d';g.fillRect(0,0,w,h);
  noise(g,w,h,5200,['#26282e','#454a52','#565d66','#1d1f24'],0.5,1.8);
},rx,ry);
export const hedgeTex=(rx=6,ry=1)=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#1e4d1e';g.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){
    g.fillStyle=['#2c6b2c','#3a8a34','#1a3f1a','#4da243','#265e26'][i%5];
    g.globalAlpha=0.55+Math.random()*0.45;
    const r=2.5+Math.random()*5;
    g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,r,r*0.62,Math.random()*3,0,7);g.fill();
  }
  g.globalAlpha=1;
},rx,ry);
export const blackMarble=(rx=1,ry=1)=>canvasTex(512,512,(g,w,h)=>{
  g.fillStyle='#0d0e12';g.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){
    g.strokeStyle=i%3?'rgba(212,175,55,0.5)':'rgba(220,220,230,0.4)';
    g.lineWidth=0.8+Math.random()*2;
    g.beginPath();let x=Math.random()*w,y=0;g.moveTo(x,y);
    while(y<h){x+=(Math.random()-0.5)*70;y+=34+Math.random()*40;g.lineTo(x,y);}
    g.stroke();
  }
  noise(g,w,h,900,['#1a1c22','#05060a'],0.6,2.4);
},rx,ry);
export const suitFabric=()=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#f3ead8';g.fillRect(0,0,w,h);
  noise(g,w,h,1500,['#e4d6ba','#fffaf0','#d8c6a2'],0.5,1.6);
  g.strokeStyle='rgba(184,142,44,0.55)';g.lineWidth=2;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    const cx=x*64+32,cy=y*64+32;
    g.beginPath();g.arc(cx,cy,17,0,7);g.stroke();
    g.beginPath();g.arc(cx,cy,8,0,7);g.stroke();
    for(let i=0;i<6;i++){
      const a=i/6*Math.PI*2;
      g.beginPath();g.moveTo(cx+Math.cos(a)*10,cy+Math.sin(a)*10);
      g.lineTo(cx+Math.cos(a)*24,cy+Math.sin(a)*24);g.stroke();
    }
  }
},2,2);
export const furTex=(base='#e8dcc8',dark='#b39a72')=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<7000;i++){
    g.strokeStyle=[base,dark,'#f7efdd','#cbb894'][i%4];
    g.globalAlpha=0.35+Math.random()*0.5;g.lineWidth=1.1;
    const x=Math.random()*w,y=Math.random()*h;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-0.5)*3,y+4+Math.random()*7);g.stroke();
  }
  g.globalAlpha=1;
},2,2);
