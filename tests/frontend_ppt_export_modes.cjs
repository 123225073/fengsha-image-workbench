const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('frontend/workbench.js', 'utf8');
function section(start, end) {
  const from = source.indexOf(start), to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from);
  return source.slice(from, to);
}
const manual = {text:'已校对', x:.1, y:.1, w:.2, h:.1};
const ppt = {stage:2, boards:['board1',null,'board3'], pages:['final1',null,'final3'],
  outline:[['封面','副标题','cover'],['待出图','正文','points'],['结论','末页','closing']],
  textboxes:{0:{board1:[manual],final1:[{...manual,text:'成稿文字'}]}}, pageEdits:{}, active:0};
const downloads = [], requests = [];
let imageOnly = '', review = '', error = null;
const context = vm.createContext({state:{ppt}, ui:{route:'ppt',ocrAvailable:false}, identity:1,
  requireAccount:()=>true, visualExists:id=>Boolean(id), jobSeconds:()=>1, notify(){}, render(){},
  URL:{createObjectURL:()=>'blob:test',revokeObjectURL(){}}, setTimeout(){}, esc:String,
  button:(label,action,value,level)=>`<button class="${level}" data-action="${action}" data-value="${value}">${label}</button>`,
  document:{createElement:()=>({click(){downloads.push(this.download);}})},
  workspacePptTemplates:{nativeTemplate:()=>({name:'default'})},
  fetch:async(_url,{body})=>{
    const data=JSON.parse(body); requests.push(data);
    if(error) return {ok:false,json:async()=>({error})};
    return {ok:true,blob:async()=>new Blob(['fixture']),
      headers:new Map([['X-PPT-Slide-Count',String(data.slides.length)],['X-PPT-Image-Only-Pages',imageOnly],['X-PPT-Review-Pages',review]])};
  }
});
vm.runInContext(section('function pptPlan(', 'function pptPagePrompt(') +
  section('function pptExportChoices(', 'const pptLayouts =') + section('async function savePpt(', 'function pptOutlineMutate('), context);
const status = () => context.ui.pptExportResult;
(async () => {
  assert.match(context.pptExportChoices(2,3,''), /class="primary" data-action="ppt-export" data-value="editable"/);
  assert.match(context.pptExportChoices(2,3,''), /<details><summary>仅使用大纲重新排版/);
  assert.doesNotMatch(context.pptExportChoices(0,3,''), /data-value="editable"/);
  for(const [stage,assets,words] of [[1,['board1','board3'],'已校对'],[2,['board1','board3'],'已校对'],[3,['final1','final3'],'成稿文字']]) {
    ppt.stage=stage; await context.savePpt('editable');
    const sent=requests.at(-1);
    assert.deepEqual(sent.slides.map(s=>s.assetId),assets);
    assert.equal(sent.slides[0].textboxes[0].text,words);
    assert.equal(sent.fallbackToImage,false);assert.equal(sent.auto,true);
    assert.equal(sent.format,'editable');assert.equal(status().editablePages,2);assert.equal(status().partial,true);
  }
  ppt.stage=2;
  let count=downloads.length;
  imageOnly='2';review='1';
  await context.savePpt('editable');
  assert.equal(downloads.length,count);assert.match(status().error,/大纲第 3 页/);assert.equal(status().reviewIndex,2);
  assert.match(context.pptExportStatus(ppt),/允许未识别页保留原图/);
  await context.savePpt('editable',{fallbackToImage:true});
  assert.equal(requests.at(-1).fallbackToImage,true);assert.equal(downloads.length,++count);
  assert.match(downloads.at(-1),/混合版/);assert.equal(status().imagePages,'3');assert.equal(status().reviewPages,'1');
  assert.equal(status().editablePages,1);
  ppt.pageEdits[2]={preserveImage:true}; await context.savePpt('editable');
  assert.equal(requests.at(-1).slides[1].preserveImage,true);assert.equal(downloads.length,++count);
  imageOnly='1,2';await context.savePpt('editable',{fallbackToImage:true});
  assert.equal(downloads.length,count);assert.equal(status().allowMixed,false);assert.match(status().error,/本次未下载/);
  await context.savePpt('image');
  assert.equal(requests.at(-1).editable,false);assert.equal(requests.at(-1).auto,false);
  assert.deepEqual(requests.at(-1).slides[0].textboxes,[]);assert.match(downloads.at(-1),/整页原图版/);
  await context.savePpt('native');
  assert.equal(requests.at(-1).format,'native');assert.equal(requests.at(-1).slides.length,3);
  assert.equal(requests.at(-1).slides.some(row=>'assetId' in row),false);assert.match(downloads.at(-1),/大纲重排版/);
  error='第 2 页转换失败。本机文字识别暂不可用。';
  await context.savePpt('editable');
  assert.equal(status().reviewIndex,2);assert.match(status().error,/大纲第 3 页/);
  assert.equal(status().allowMixed,true);
  error='未登录';await context.savePpt('editable');
  assert.equal(status().allowMixed,false);assert.doesNotMatch(context.pptExportStatus(ppt),/导出混合版/);
  console.log('PASS: all three export paths, stage-selected assets and textboxes, explicit mixed opt-in, exact source page reports, no editable label for image-only files');
})().catch(error=>{console.error(error);process.exitCode=1;});
