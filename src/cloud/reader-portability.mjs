export const slPortableFields=Object.freeze({'storyloom.collections.personal.v1':'storyloomPersonalCollections','storyloom.collections.saved.v1':'storyloomSavedCollections','storyloom.discovery.interests.v1':'storyloomReadingInterests'});
export function slPortableValid(field,value){
 const text=(v,max,required=false)=>typeof v==='string'&&v.length<=max&&(!required||!!v.trim());
 if(!Array.isArray(value))return false;
 if(field==='storyloomPersonalCollections')return value.length<=100&&value.every(c=>c&&typeof c==='object'&&!Array.isArray(c)&&text(c.id,200,true)&&text(c.title,100,true)&&text(c.description,500)&&Array.isArray(c.books)&&c.books.length<=200&&c.books.every(b=>Array.isArray(b)&&b.length===2&&b.every(v=>text(v,250,true))))&&new Set(value.map(c=>c.id)).size===value.length;
 if(field==='storyloomSavedCollections')return value.length<=1000&&value.every(v=>text(v,250,true))&&new Set(value).size===value.length;
 if(field==='storyloomReadingInterests')return value.length<=12&&value.every(v=>text(v,100,true))&&new Set(value).size===value.length;
 return false;
}
export function slPortableRead(tracker,key,legacyRead){const field=slPortableFields[key];if(!field)throw Error('Unknown reading preference');if(Object.hasOwn(tracker,field)){if(!slPortableValid(field,tracker[field]))throw Error('Invalid saved reading preference');return JSON.stringify(tracker[field]);}const raw=legacyRead(key);if(raw===null)return null;const data=JSON.parse(raw);if(!slPortableValid(field,data))throw Error('Invalid older reading preference');return raw;}
export function slPortableMigration(tracker,legacyRead){const changes={};for(const [key,field] of Object.entries(slPortableFields)){if(Object.hasOwn(tracker,field))continue;const raw=slPortableRead(tracker,key,legacyRead);if(raw!==null)changes[field]=JSON.parse(raw);}return changes;}
