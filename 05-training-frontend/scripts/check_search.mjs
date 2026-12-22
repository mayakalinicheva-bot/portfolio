import assert from 'node:assert/strict';
import '../search.js';
const {compile,norm,distance}=globalThis.DiscoverySearch;
assert.equal(norm('  Ёлка—ОТЧЕ\u0308Т　Ｆｉｌｅ '),'елка отчет file');
for(const [a,b,k] of [['докумнет','документ',1],['serach','search',1],['presntatoin','presentation',2],['профель','профиль',1],['карта','карта',0]]){
  assert.equal(distance(a,b,k),k,[a,b,k].join(' / '));
}
const r=(kind,id,titles,body=[])=>({type:'record',kind,ids:[id],titles,body});
const index=compile([r('docs','a',['Диаграмма','Diagram']),r('matrix','PROF-01',['Аватар','Avatar'],['Доступен автору']),r('docs','aaa',['Avatar editor'],['Контекст']),r('docs','b',['Авторы','Authors'],['Диаграмма']),r('docs','c',['Исследование','Research'],['Матрица диаграмм'])]);
const test=(q,id,method)=>{const hit=index.find(q)[0];assert.equal(hit?.record.ids[0],id,q);assert.equal(hit?.method,method,q);};
test('diagarm','a','fuzzy');test('диагр','a','prefix');test('дИАГРАММа','a','exact');
test('PROF-01','PROF-01','exact');test('Prof01','PROF-01','exact');test('avatar','PROF-01','exact');
test('автар автору','PROF-01','fuzzy');test('avatar EDIT','aaa','prefix');
assert.equal(index.find('zzqqqwx').length,0);assert.equal(index.find('diagrama unreadable').length,0);assert.equal(index.find('avatar','docs')[0].record.ids[0],'aaa');
assert.equal(index.find('x').length,0);
console.log('PASS Unicode normalization, edit bounds, transposition, RU/EN exact, prefix, fuzzy, compound ID, multi-token AND, section scope, nonsense.');
