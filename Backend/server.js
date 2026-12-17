import { createServer } from 'node:http';
import { getNotes, updateNote, createNote, deleteNote } from './db.js';

const PORT = 3000
const HOST = '127.0.0.1'

const server = createServer(async (req, res) => { /* обновление заметки */
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'PUT' && req.url.startsWith('/notes')) {
        try {
            const id = Number(req.url.split('/')[2])
            const buffers = []
            for await (const chunk of req) buffers.push(chunk)
            const { description } = JSON.parse(Buffer.concat(buffers).toString())
            await updateNote(id, description)
            res.writeHead(200, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ status: true }))
        } catch (err) {
            console.error(err)
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Update failed' }))
        }
        return
        }

        if (req.method === 'OPTIONS') { /* можно ли отправлять более сложные запросы */
            res.writeHead(204);
            res.end();
            return;
        }

        if(req.method === 'POST' && req.url === '/notes') { /* создание заметки */
            try {
                const buffers = []

                for await (const chunk of req) {
                    buffers.push(chunk)
                }

                const rawBody = Buffer.concat(buffers).toString();
                const parseData = JSON.parse(rawBody);
                const result = await createNote(parseData)
                res.writeHead(200, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify(result))
            } catch (err) {
                console.error(err)
                res.writeHead(500, { 'Content-Type': 'application/json' })
                res.end(JSON.stringify({ status: false, error: 'Create failed' }))
            }
            return
    }

    if (req.method === 'GET' && req.url === '/notes') { /* получение списка */
        try {
            const { rows } = await getNotes()
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(rows))
        } catch (err) {
            console.error(err)
            res.writeHead(500, { 'Content-Type': 'application/json' })
            res.end(JSON.stringify({ error: 'Internal Server Error' }))
        }
        return
    }

    if (req.method === 'DELETE' && req.url.startsWith('/notes')) { /* удаление */
        const id = Number(req.url.split('/')[2])
        await deleteNote(id)
        res.end(JSON.stringify({status: true}))
        return
    }

    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Not Found' }))
});

server.listen(PORT, HOST, () => {
    console.log(`Listening on ${HOST}:${PORT}`);
});