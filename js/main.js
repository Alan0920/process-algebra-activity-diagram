import { parse } from './parser.js';
import { buildDiagram } from './diagramBuilder.js';
import { renderDiagram } from './renderer.js';
const input=document.getElementById('processInput');
const svg=document.getElementById('diagram');
const status=document.getElementById('parseResult');
function show(ast,options={}){renderDiagram(buildDiagram(ast,{addFinalNode:true,...options}),svg);status.textContent='';}
function generate(){try{const ast=parse(input.value);const steps=ast.items.filter(i=>i.type==='interaction').map(i=>({type:'action',label:i.name}));show({type:'sequence',steps},{addFinalNode:ast.items.at(-1)?.value==='◉'});}catch(e){status.textContent=e.message;}}
document.getElementById('generateBtn').addEventListener('click',generate);
document.getElementById('testSelect').addEventListener('change',async e=>{try{if(!e.target.value)return;const r=await fetch(`tests/${e.target.value}.json`);if(!r.ok)throw Error('Cannot load test');const t=await r.json();show(t.ast,t.options);input.value=t.expression||'';}catch(e){status.textContent=e.message;}});
generate();
