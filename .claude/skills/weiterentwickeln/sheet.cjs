// node sheet.cjs <out.png> <cols> <png...> : contact sheet via headless Chrome
const fs=require('fs'),path=require('path'),cp=require('child_process');
const [out,cols,...files]=process.argv.slice(2);
const html=`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},768px);gap:4px">`+files.map(f=>`<div style="width:768px;height:432px;overflow:hidden;position:relative"><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="position:absolute;width:1152px;left:-192px;top:-60px;transform-origin:192px 60px;transform:scale(1);image-rendering:pixelated"><span style="position:absolute;left:2px;bottom:2px;color:#fff;font:16px monospace">${path.basename(f)}</span></div>`).join('');
const h=out+'.html';fs.writeFileSync(h,html);
const rows=Math.ceil(files.length/cols);
cp.execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new',`--screenshot=${path.resolve(out)}`,`--window-size=${cols*772},${rows*436}`,'--hide-scrollbars',`--user-data-dir=${fs.mkdtempSync(require('os').tmpdir()+'/sh-')}`,'file:///'+path.resolve(h).split(path.sep).join('/')],{stdio:'ignore'});
