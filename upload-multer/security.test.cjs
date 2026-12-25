const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('./app');
test('upload synthetic file, server name and size limits', async t => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(),'fixture-upload-'));
    const server = createApp(dir).listen(0,'127.0.0.1');
    await new Promise(resolve => server.once('listening',resolve));
    t.after(async()=>{ await new Promise(resolve=>server.close(resolve)); await fs.rm(dir,{recursive:true,force:true});});
    const url='http://127.0.0.1:'+server.address().port;
    const send=(bytes,extra=false)=>{
        const body=new FormData();
        body.append('file',new Blob([bytes]),'<b>fixture</b>.txt');
        if(extra) body.append('unexpected','fixture');
        return fetch(url+'/upload',{method:'POST',body});
    };
    assert.equal((await send('fixture')).status,200);
    const files=await fs.readdir(dir);
    assert.equal(files.length,1);
    assert.match(files[0],/^[0-9a-f-]{36}$/);
    assert.equal(await fs.readFile(path.join(dir,files[0]),'utf8'),'fixture');
    assert.equal((await send('fixture',true)).status,400);
    assert.equal((await send(new Uint8Array(10*1024*1024+1))).status,413);
    assert.deepEqual(await fs.readdir(dir),files);
    assert.equal((await fetch(url+'/uploads/'+files[0])).status,404);
});
