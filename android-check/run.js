const {execSync}=require('child_process'),fs=require('fs');fs.mkdirSync('out',{recursive:true});
const api=process.argv[2],L=[];const log=s=>{console.log(s);L.push(s);fs.writeFileSync(`out/r${api}.txt`,L.join('\n'))};
const sh=(c)=>{try{return execSync(c,{encoding:'utf8',timeout:40000,stdio:['ignore','pipe','pipe']})}catch(e){return 'ERR '+(e.stderr||e.message)}};
const adb=c=>sh(`adb shell "${c}"`),zz=ms=>new Promise(r=>setTimeout(r,ms));
const shot=n=>sh(`adb exec-out screencap -p > out/${n}.png`);
async function ev(x){const t=JSON.parse(sh('curl -s http://127.0.0.1:9222/json')).filter(t=>t.type=='page'&&/miora/.test(t.url))[0];if(!t)return null;
 const w=new WebSocket(t.webSocketDebuggerUrl);return await new Promise((ok,no)=>{setTimeout(()=>ok(null),8000);w.onopen=()=>w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:x,returnByValue:true}}));w.onmessage=m=>{w.close();ok(JSON.parse(m.data).result.result.value)};w.onerror=()=>ok(null)})}
const M=`(()=>{const r=i=>document.getElementById(i).getBoundingClientRect();const g=r('go');return JSON.stringify({w:innerWidth,h:innerHeight,btn:Math.round(g.bottom),btnH:Math.round(g.height),tip:Math.round(r('tip').bottom),pic:Math.round(r('pic').height),side:document.documentElement.scrollWidth-innerWidth,imgs:[...document.images].every(i=>i.naturalWidth>0),btnTop:g.top,btnLeft:g.left,bw:g.width})})()`;
(async()=>{
 sh('adb root');await zz(4000);
 adb(`echo 'chrome --disable-fre --no-default-browser-check --no-first-run' > /data/local/tmp/chrome-command-line`);
 adb('am set-debug-app --persistent com.android.chrome');
 adb('settings put global window_animation_scale 0');
 log('android '+adb('getprop ro.build.version.release').trim()+' '+(adb('dumpsys package com.android.chrome').match(/versionName=\S+/)||[''])[0]);
 log('webview_shell '+adb('pm list packages org.chromium.webview_shell').trim());
 const sizes=[['720x1280',320],['720x1600',320],['1080x2400',420]];
 adb('pm grant com.android.chrome android.permission.POST_NOTIFICATIONS');
 for(const [s,d] of sizes)for(const f of ['1.0']){
  adb(`wm size ${s}`);adb(`wm density ${d}`);adb(`settings put system font_scale ${f}`);await zz(3000);
  for(const a of ['A04']){
   if(f=='1.0'&&s!='720x1280'&&a!='A04')continue;
   adb('am force-stop com.android.chrome');
   adb(`am start -n com.android.chrome/com.google.android.apps.chrome.Main -a android.intent.action.VIEW -d 'https://miora-th.github.io/miora-go/test/?ad=${a}'`);
   await zz(5000);sh('adb forward tcp:9222 localabstract:chrome_devtools_remote');
   let v=null;for(let i=0;i<4&&!v;i++){try{v=await ev(M)}catch(e){}if(!v)await zz(3000)}
   const o=v&&JSON.parse(v);
   log([s,f,a,o?(o.btn<=o.h?'btn-ok':'BTN-CUT')+' '+(o.tip<=o.h?'tip-ok':'TIP-CUT'):'NO-DATA',v].join(' '));
   shot(`${api}_${s}_${f}_${a}`);
  }}
 // tap button
 adb('settings put system font_scale 1.0');await zz(2000);
 const o=JSON.parse(await ev(M)||'{}');
 adb('uiautomator dump /sdcard/u.xml');shot(api+'_before_tap');const x=adb('cat /sdcard/u.xml');const m=[...x.matchAll(/(?:text|content-desc)="([^"]*LINE[^"]*)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].map(k=>k.slice(1));
 log('ui '+JSON.stringify(m));const b=m.find(k=>/ทาง LINE/.test(k[0]));
 {if(b)adb(`input tap ${(+b[1]+ +b[3])/2|0} ${(+b[2]+ +b[4])/2|0}`);else adb(`input tap 540 ${Math.round((o.btnTop+29)*2.625+ (api==34?275:210))}`);await zz(7000);
  log('after tap '+adb('dumpsys activity activities').split('\n').filter(l=>/mResumedActivity|topResumedActivity/.test(l)).join('|').trim());
  log('tabs '+JSON.stringify(JSON.parse(sh('curl -s http://127.0.0.1:9222/json')||'[]').map(t=>t.url)));shot(api+'_after_tap')}
 if(0)log('assetlinks '+sh('curl -s -m 20 https://line.me/.well-known/assetlinks.json').slice(0,600));
})().catch(e=>log('FAIL '+e.stack));
