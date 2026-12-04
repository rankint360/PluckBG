import fs from 'node:fs';
export default class MobileReport{
 rows=[];
 onTestEnd(test,result){const attachment=result.attachments.find(x=>x.name==='route-layout'),row=attachment?.body?JSON.parse(attachment.body.toString()):{route:test.title.replace('mobile layout ',''),layouts:[],errors:result.errors.map(e=>e.message)};this.rows.push({...row,status:result.status});if(this.rows.length%100===0)console.log('MOBILE_PROGRESS '+this.rows.length);}
 onEnd(result){const report={date:'2026-12-03',scope:'Every static HTML route in Chromium at320/390/768px. Automated overflow/runtime checks, not physical-device or pixel-perfect visual certification.',status:result.status,checked:this.rows.length,passed:this.rows.filter(x=>x.status==='passed').length,failed:this.rows.filter(x=>x.status!=='passed').length,width_checks:this.rows.reduce((n,x)=>n+x.layouts.length,0),routes:this.rows.sort((a,b)=>a.route.localeCompare(b.route))};fs.mkdirSync('results',{recursive:true});fs.writeFileSync('results/mobile-summary.json',JSON.stringify(report,null,2));console.log('MOBILE_SUMMARY '+JSON.stringify({...report,routes:undefined}));}
}
