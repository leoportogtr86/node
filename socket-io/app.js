const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

function createServer() {
    const app = express();
    const server = http.createServer(app);
    const io = new Server(server, { maxHttpBufferSize: 16 * 1024 });
    app.disable('x-powered-by');
    app.use(express.static(path.join(__dirname,'public')));
    app.set('view engine','ejs');
    app.set('views',path.join(__dirname,'views'));
    app.get('/',(_req,res)=>res.render('index'));

    io.on('connection', socket => {
        socket.on('msg', (data, ack) => {
            const valid = data && typeof data.user === 'string' && typeof data.msg === 'string'
                && data.user.trim().length > 0 && data.user.length <= 80
                && data.msg.trim().length > 0 && data.msg.length <= 1000;
            if (valid) io.emit('resposta',{user:data.user,msg:data.msg});
            if(typeof ack === 'function') ack({ok:Boolean(valid)});
        });
    });
    return {app,server,io};
}
if (require.main === module) {
    const {server}=createServer();
    server.listen(Number(process.env.PORT || 3000),process.env.HOST || '127.0.0.1',()=>console.log('estamos online'));
}
module.exports={createServer};
