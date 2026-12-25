const {test}=require('node:test');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const fs=require('node:fs');
const vm=require('node:vm');
const {io:connect}=require('socket.io-client');
const {createServer}=require('./app');
test('invalid messages rejected and valid data relayed',async t=>{
    const {server,io}=createServer();
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const client=connect('http://127.0.0.1:'+server.address().port,{transports:['websocket']});
    t.after(()=>{client.close();return new Promise(resolve=>io.close(resolve));});
    await once(client,'connect');
    assert.deepEqual(await client.timeout(1000).emitWithAck('msg',{user:'fixture',msg:'x'.repeat(1001)}),{ok:false});
    const pending=once(client,'resposta');
    assert.deepEqual(await client.timeout(1000).emitWithAck('msg',{user:'fixture',msg:'<b>literal</b>',extra:'ignored'}),{ok:true});
    assert.deepEqual((await pending)[0],{user:'fixture',msg:'<b>literal</b>'});
});
test('browser callback inserts text, never HTML',()=>{
    const handlers={},elements={msg:{},user:{},enviar:{},chat:{append:p=>elements.last=p}};
    let htmlWrite=false;
    const doc={getElementById:id=>elements[id],createElement:()=>({set innerHTML(_){htmlWrite=true;},textContent:''})};
    const socket={on:(event,fn)=>handlers[event]=fn,emit:()=>{}};
    vm.runInNewContext(fs.readFileSync('public/js/script.js','utf8'),{document:doc,io:()=>socket,console:{log:()=>{}}});
    handlers.resposta({user:'fixture',msg:'<b>literal</b>'});
    assert.equal(elements.last.textContent,'fixture : <b>literal</b>');
    assert.equal(htmlWrite,false);
});
