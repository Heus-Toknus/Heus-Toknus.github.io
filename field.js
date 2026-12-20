(()=>{
  const canvas=document.querySelector('#field'), c=canvas.getContext('2d')
  if(!c)return
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight,m=w<=760,d=Math.min(devicePixelRatio,2)
    canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
    let seed=371
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const x=w*(m?.76:.744),y=h*(m?.307:.391),r=Math.min(h*.103,w*.097)
    const dot=(a,b,s,color)=>{c.fillStyle=color;c.beginPath();c.arc(a,b,s,0,7);c.fill()}
    function glow(a,b,s,color){
      const g=c.createRadialGradient(a,b,0,a,b,s)
      g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(a,b,s,g)
    }
    let sky=c.createLinearGradient(0,0,0,h)
    ;['#080910','#171722','#453831','#b47b3b','#211914'].forEach((color,i)=>sky.addColorStop(i/4,color))
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    glow(x,y+r*2,r*6,'#ffbf5e88')
    for(let i=0;i<w*.69;i++){
      const a=rand()*w,b=rand()*h*.64,s=rand()**5*1.4+.24
      dot(a,b,s,'rgba(255,231,186,'+rand()+')')
      if(s>1.48)glow(a,b,10,'#ffcf7060')
    }
    glow(x,y,r*2.4,'#ffda73a6')
    dot(x,y,r,'#fff0c2')
    for(let i=0;i<3400;i++){
      let t=rand()*6.28,q=Math.sqrt(rand())*.96*r
      dot(x+Math.cos(t)*q,y+Math.sin(t)*q,rand()*r*.043,'#93551b0d')
    }
    for(let i=0;i<110;i++){
      c.save();c.translate(rand()*w,h*(.34+rand()*.34));c.scale(1,.025+rand()*.06)
      glow(0,0,rand()*w*.21,'#ffd98d24');c.restore()
    }
    function pine(a,b,size){
      c.beginPath();c.moveTo(a,b-size)
      for(let sign of [1,-1]){
        for(let j=0;j<18;j++){
          let k=sign===1?j:17-j
          c.lineTo(a+sign*(k+1)*size*(.004+rand()*.008),b-size*(1-k/19))
        }
        c.lineTo(a,sign===1?b+3:b-size)
      }
      c.fill()
    }
    const layers=['#85613f','#644b36','#453629','#2e241e','#191719','#0b0b0e']
    layers.forEach((color,i)=>{
      c.fillStyle=color
      const ridge=a=>h*((m?.44:.53)+i*.063+.039*Math.sin(a/w*8+i*3)+.021*Math.sin(a/w*19+i)+.008*Math.sin(a/14+i)+.003*Math.sin(a/4)-.13*Math.max(0,a/w-.8)*5)
      c.beginPath();c.moveTo(0,h)
      for(let a=0;a<=w+1;a++)c.lineTo(a,ridge(a)+rand()*2)
      c.lineTo(w,h);c.fill()
      if(i>1)for(let a=0;a<w;a+=2+rand()*4)pine(a,ridge(a)+4,(4+rand()**3*i*i*1.6)*(a/w>.84?1.4:.6))
      if(i<4)glow(x,h*(m?.53:.64),w*.28,'#ffb7513a')
    })
    for(let i=0;i<8;i++){
      let a=x-r*2.6+rand()*r*1.7,b=y+rand()*r*.8,s=rand()*6+2
      c.strokeStyle='#291f1a';c.beginPath();c.moveTo(a-s,b-s*.4);c.quadraticCurveTo(a,b,a,b+s*.3);c.quadraticCurveTo(a+s*.3,b-s*.45,a+s,b-s*.55);c.stroke()
    }
    for(let i=0;i<w*5;i++){
      let a=rand()*w,p=i/(w*5),b=h*(.84+.23*p+.038*Math.sin(a/w*10)-.11*(a/w)**5)
      let len=(.16+rand()**3)*h*(.07+p*.18),dx=-len*(.14+rand()*.63)
      c.lineWidth=.4+p*rand()*2
      c.strokeStyle=rand()<.24?'rgba(240,179,83,'+rand()*.68+')':'#100e0c'
      c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+dx*.19,b-len*.62,a+dx,b-len);c.stroke()
      if(rand()<.048){
        c.fillStyle=rand()<.58?'#e2ad60a8':'#15110e'
        c.beginPath();c.ellipse(a+dx,b-len,1+p,len*.11,-.8,0,7);c.fill()
      }
    }
    for(let i=0;i<w*.2;i++){
      let a=rand()*w,b=h*(.52+rand()*.45),s=.45+rand()**3*2
      glow(a,b,s*7,'#ffc24388');dot(a,b,s,'#ffe096')
    }
  }
  new ResizeObserver(paint).observe(canvas)
})()

;(()=>{
  const scene=document.querySelector('.night')
  for(let i=1;i<=22;i++){
    const spark=document.createElement('i')
    spark.className='spark'
    spark.style.cssText='left:'+(40+i*23%55)+'%;top:'+(56+i*13%34)+'%;animation-delay:-'+(i*.73)+'s;animation-duration:'+(6+i%7)+'s'
    scene.append(spark)
  }
})()
