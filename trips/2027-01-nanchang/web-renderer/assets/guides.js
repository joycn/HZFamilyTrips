function tripGuide(p,expanded=false){
  const box=document.createElement('details');
  box.className='guide '+p.kind;
  box.open=expanded;
  const add=(tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    box.append(node);
    return node;
  };
  add('summary',p.kind==='restaurant'?'不辣点单与口碑':p.kind==='station'?'往返班次与换乘':'游玩攻略');
  add('small',p.slot);
  for(const [title,body] of p.guide){
    add('strong',title);
    add('p',body);
  }
  if(p.ref && /^https?:/.test(p.ref[1])){
    const a=add('a',p.ref[0]+' ↗');
    a.href=p.ref[1];a.target='_blank';a.rel='noopener noreferrer';
  }
  return box;
}
