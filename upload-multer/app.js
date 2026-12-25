const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

function createApp(uploadDir = path.join(__dirname, 'uploads')) {
    const app = express();
    fs.mkdirSync(uploadDir, { recursive: true });
    app.disable('x-powered-by');
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.use(express.static(path.join(__dirname, 'public')));

    const storage = multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, uploadDir),
        filename: (_req, _file, cb) => cb(null, randomUUID())
    });
    const upload = multer({
        storage,
        limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 0, parts: 2 }
    });
    app.get('/', (_req, res) => res.render('index'));
    app.post('/upload', upload.single('file'), (req, res) => {
        if (!req.file) return res.status(400).type('text/plain').send('Envie um arquivo');
        return res.type('text/plain').send('Arquivo enviado!');
    });
    app.use((err, _req, res, _next) => {
        if (err instanceof multer.MulterError) {
            return res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({error: 'Upload inválido'});
        }
        return res.status(500).json({error: 'Falha no upload'});
    });
    return app;
}
if (require.main === module) {
    createApp().listen(Number(process.env.PORT || 8080), process.env.HOST || '127.0.0.1', () => console.log('estamos online'));
}
module.exports = { createApp };
