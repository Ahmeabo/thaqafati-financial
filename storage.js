(function(global){
  'use strict';
  const KEY='thaqafatiFinancialData';
  const VERSION=1;
  function empty(){return {transactions:[],budgets:[],projects:[]};}
  function validRecord(value){
    if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('تنسيق البيانات غير صالح.');
    const result=empty();
    for(const key of Object.keys(result)){
      const list=value[key]===undefined?[]:value[key];
      if(!Array.isArray(list))throw new Error('بيانات القسم '+key+' غير صالحة.');
      result[key]=list.map(item=>{
        if(!item||typeof item!=='object'||Array.isArray(item))throw new Error('يوجد سجل غير صالح.');
        return item;
      });
    }
    result.transactions.forEach(x=>{
      if(!['income','expense'].includes(x.type)||!Number.isFinite(Number(x.amount))||Number(x.amount)<0||typeof x.date!=='string')throw new Error('يوجد سجل حركة مالية غير صالح.');
    });
    result.budgets.forEach(x=>{
      ['income','needs','wants','save'].forEach(k=>{if(!Number.isFinite(Number(x[k]))||Number(x[k])<0)throw new Error('بيانات موازنة غير صالحة.');});
    });
    result.projects.forEach(x=>{
      ['revenue','materials','operating','fixed'].forEach(k=>{if(!Number.isFinite(Number(x[k]))||Number(x[k])<0)throw new Error('بيانات مشروع غير صالحة.');});
      if(typeof x.name!=='string')throw new Error('اسم مشروع غير صالح.');
    });
    return result;
  }
  function load(){
    try{const raw=global.localStorage.getItem(KEY);return raw?validRecord(JSON.parse(raw)):empty();}
    catch(error){console.warn('تعذر تحميل بيانات ثقافتي المالية:',error);return empty();}
  }
  function save(data){const clean=validRecord(data);global.localStorage.setItem(KEY,JSON.stringify(clean));}
  function exportBackup(data){
    const payload={app:'thaqafati-financial',version:VERSION,exportedAt:new Date().toISOString(),data:validRecord(data)};
    return JSON.stringify(payload,null,2);
  }
  function parseBackup(text){
    let parsed;try{parsed=JSON.parse(text);}catch(e){throw new Error('الملف ليس JSON صالحاً.');}
    if(!parsed||parsed.app!=='thaqafati-financial'||parsed.version!==VERSION||!parsed.data)throw new Error('هذا الملف ليس نسخة احتياطية مدعومة من ثقافتي المالية.');
    return validRecord(parsed.data);
  }
  global.AppStorage=Object.freeze({load,save,exportBackup,parseBackup,storageKey:KEY});
})(window);
