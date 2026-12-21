export function tripMeter(){
  let last:GeolocationPosition|undefined;
  let distance=0;
  return (pos:GeolocationPosition)=>{
    const c=pos.coords;
    let speed=c.speed;
    if(c.accuracy<=40){
      if(last){
        const dt=(pos.timestamp-last.timestamp)/1000;
        const a=last.coords, r=Math.PI/180;
        const meters=6371000*r*Math.hypot(c.latitude-a.latitude,Math.cos((a.latitude+c.latitude)*r/2)*((c.longitude-a.longitude+540)%360-180));
        if(dt>0 && dt<=30 && meters/dt<100){
          if(speed!=null && speed>=0 && a.speed!=null && a.speed>=0){
            if(speed>0.45 || a.speed>0.45)distance+=(speed+a.speed)*dt/2;
          }else if(meters>=Math.max(3,(a.accuracy+c.accuracy)*0.55)){
            distance+=meters;
            speed??=meters/dt;
          }else return {distance,speed:Math.round(Math.max(0,speed||0)*3.6)};
        }
      }
      last=pos;
    }
    return {distance,speed:Math.round(Math.max(0,speed||0)*3.6)};
  };
}
