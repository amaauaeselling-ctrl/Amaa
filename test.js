const assert = require('node:assert/strict');
const c = require('./calculations.js');
function near(actual,expected,tolerance=1e-8){assert.ok(Math.abs(actual-expected)<=tolerance,actual+' != '+expected);}
near(c.duct({flow:500,velocity:5,ratio:2}).area,0.1);
let d=c.duct({flow:500,velocity:5,ratio:2});near(d.width*d.height/1e6,0.1);near(d.width/d.height,2);
near(c.sensible({flow:1000,delta:10,density:1.2,cp:1.005}).kw,12.06);
near(c.current({power:2.3,voltage:230,powerFactor:1,phase:'1'}).amps,10);
near(c.current({power:10,voltage:400,powerFactor:0.9,phase:'3'}).amps,10000/(Math.sqrt(3)*400*0.9));
near(c.drop({current:10,length:100,resistance:2,reactance:0,voltage:230,powerFactor:1,phase:'1'}).v,4);
near(c.drop({current:20,length:100,resistance:2,reactance:0,voltage:400,powerFactor:1,phase:'3'}).v,4*Math.sqrt(3));
near(c.pipe({flow:2,velocity:1.5}).area,0.002/1.5);
near(c.boq({quantity:100,rate:25,waste:5,markup:10,tax:10}).total,3176.25);
assert.throws(()=>c.duct({flow:0,velocity:5,ratio:2}));
assert.throws(()=>c.current({power:10,voltage:400,powerFactor:1.5,phase:'3'}));
assert.throws(()=>c.pipe({flow:2,velocity:0}));
assert.throws(()=>c.current({power:10,voltage:400,powerFactor:.9,phase:'bad'}));
console.log('All 13 calculation checks passed.');
