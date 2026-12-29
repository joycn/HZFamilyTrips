(function(){
  'use strict';
  const data=JSON.parse(document.getElementById('daily-route-data').textContent);
  const config=data.dailyRoutes, points=config.points, days=config.days;
  const colors=['#a45b2c','#26776b','#365e98'];
  const tabs=document.getElementById('map-tabs'), list=document.getElementById('top-route-list'), status=document.getElementById('map-status'), node=document.getElementById('trip-map');
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
  const mapped=p=>Array.isArray(p.p)&&p.p.length===2&&p.p.every(Number.isFinite);
  const nav=p=>{const a=el('a','高德导航 ↗');a.href='https://www.amap.com/search?query='+encodeURIComponent(p.navigationQuery||p.name);a.target='_blank';a.rel='noopener noreferrer';return a};
  let map,layer,tileFailed=false;
  if(window.L){
    node.replaceChildren();
    map=L.map(node,{scrollWheelZoom:false});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map).on('tileerror',()=>{tileFailed=true;status.textContent='底图暂不可用，仍可使用路线点位和高德导航。'});
    layer=L.layerGroup().addTo(map);
  }else{
    node.textContent='地图组件暂不可用；请查看下方完整路线和高德导航。';
  }
  function render(index){
    const indices=index===-1?days.map((_,i)=>i):[index];
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.day)===index)));
    list.replaceChildren();
    if(map)for(const [label,i,ids] of [['老城放大',0,['street','museum8','wanshou','yang']],['园区放大',1,['haihun','haihunmuseum','tomb']],['市区放大',1,['hotel','tang','bayi']]]){
      let b=document.getElementById('zoom-'+label);
      if(!b){
        b=el('button',label);b.type='button';b.id='zoom-'+label;
        b.onclick=()=>map.fitBounds(ids.map(id=>points[id].p),{padding:[45,45],maxZoom:17});
        tabs.append(b);
      }
      b.hidden=index!==i;
    }
    const visits=new Map();
    let missing=0;
    if(layer)layer.clearLayers();
    indices.forEach(i=>{
      const r=days[i];
      if(index===-1){const title=el('li',data.days[i].date.slice(5)+'｜'+data.days[i].theme);title.className='route-heading';list.append(title)}
      let previous=null;
      r.stops.forEach((id,j)=>{
        const p=points[id],item=el('li');item.className='map-stop';
        item.append(el('b',String(j+1)+' · '+p.name),el('small',p.address||''),el('small',p.note||''),nav(p));
        if(p.guide)item.append(tripGuide(p));
        if(!mapped(p)){item.append(el('small','坐标待核；地图不标点'));missing++}
        if(j<r.legs.length)item.append(el('small','↓ '+r.legs[j]));
        list.append(item);
        if(!mapped(p)){previous=null;return;}
        if(!visits.has(id))visits.set(id,[]);
        visits.get(id).push({day:i,order:j+1});
        if(layer&&previous&&previous!==id)L.polyline([points[previous].p,p.p],{color:colors[i],weight:4,dashArray:'7 6',opacity:.85}).addTo(layer).bindPopup(el('span',data.days[i].date.slice(5)+' · '+points[previous].name+' → '+p.name+'（到访顺序示意）'));
        previous=id;
      });
    });
    if(!layer){status.textContent='地图组件加载失败，日期切换、地点及导航仍可使用。';return;}
    visits.forEach((v,id)=>{
      const p=points[id], detail=el('div');
      detail.append(el('b',p.name),el('p',p.address||''),el('p',p.note||''),el('small',v.map(x=>data.days[x.day].date.slice(5)+' 第'+x.order+'站').join(' · ')),el('p',''),nav(p));
      if(p.guide)detail.append(tripGuide(p,true));
      const icon=p.kind==='hotel'?'宿':p.kind==='station'?'站':p.kind==='restaurant'?'餐':index===-1?'景':v.map(x=>x.order).join('/');
      const color=p.kind==='hotel'?'#254a48':p.kind==='restaurant'?'#a45b2c':colors[v[0].day];
      const mark=L.marker(p.p,{title:p.name,icon:L.divIcon({className:'trip-pin',html:'<span style="background:'+color+'">'+icon+'</span>',iconSize:[34,34],iconAnchor:id==='zong'?[-17,17]:[17,17]})}).addTo(layer).bindPopup(detail,{maxHeight:245,minWidth:210,maxWidth:260});
      mark.bindTooltip(el('span',p.name),{permanent:false,direction:'top',offset:[0,-18],className:'city-sight-label'});
    });
    if(visits.size)map.fitBounds([...visits.keys()].map(id=>points[id].p),{padding:[45,45],maxZoom:13});
    status.textContent=(tileFailed?'部分底图可能无法加载；':'')+'点击点位查看介绍及高德导航。'+(missing?'本路线部分餐厅未核坐标，保留清单与导航。':'')+' 虚线为到访顺序，不是实际道路。';
  }
  [['全部路线',-1],...days.map((d,i)=>[d.date.slice(5).replace('-','/')+' '+data.days[i].weekday,i])].forEach(([label,i])=>{
    const b=el('button',label);b.type='button';b.dataset.day=i;b.setAttribute('aria-pressed','false');b.onclick=()=>render(i);tabs.append(b);
  });
  render(0);
})();
