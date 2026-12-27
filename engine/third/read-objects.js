import {panels,choices,sets,joined,ids,eq,check} from './judge.js';

export function readObjects(b){
  const [a,z]=panels(b),o=b.options;
  switch(b.mode){
    case 'lookingglass':{
      const glass=joined(a.values,z.values);
      return choices(o,x=>x.pattern.every((v,i)=>{
        const across=i%b.w,down=Math.floor(i/b.w);
        return glass[b.vertical?(2-down)*b.w+across:down*b.w+b.w-1-across]===v;
      }));
    }
    case 'lining':{
      check(z.woods.length===o.length&&new Set(z.woods.map(p=>p.label)).size===o.length);
      return choices(o,x=>{
        const wood=z.woods.find(p=>p.label===x.label).wood;
        const allowance=a.gauges.find(p=>p.wood===wood).lip;
        check(x.inside>0&&x.tall-x.inside>=allowance);
        return x.tall-x.inside>allowance;
      });
    }
    case 'powder':
    case 'lantern':{
      const pattern=joined(a.values,z.values);
      return sets(o,([left,right])=>pattern.every((v,i)=>v===(b.mode==='powder'
        ?left.print[i]+right.print[i]:left.holes[i]*right.holes[i])),2);
    }
    case 'compass':
      return choices(o,x=>[...a.bearings,...z.bearings].every(p=>
        p.x===Math.sign(x.cell%b.w-p.cell%b.w)&&p.y===Math.sign(Math.floor(x.cell/b.w)-Math.floor(p.cell/b.w))));
    case 'threadpath':{
      let cord=a.tags.indexOf(a.flag);
      check(cord>=0);
      for(const row of [...a.paths,...z.paths]){
        check(eq([...row].sort((x,y)=>x-y),ids(o)));
        cord=row[cord];
      }
      return choices(o,x=>x.label===z.ends[cord]);
    }
    case 'shifted':{
      const picture=b.mirror?z.tray.slice().reverse():z.tray;
      check(o.every(x=>picture.includes(x.label)&&a.tray.includes(x.label)));
      const moved=ids(o).filter(i=>picture.indexOf(o[i].label)!==a.tray.indexOf(o[i].label));
      return moved.length?[moved]:[];
    }
    default:throw Error('Unknown observation');
  }
}
