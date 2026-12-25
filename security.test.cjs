const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./express/index');

test('HTML-like route and query parameters are literal text', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  const marker = encodeURIComponent('<b>fixture</b>');
  for (const path of ['/ola/' + marker + '/25', '/cadastro?nome=' + marker]) {
    const response = await fetch(url + path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/plain/);
    assert.match(await response.text(), /<b>fixture<\/b>/);
  }
  assert.deepEqual(await (await fetch(url)).json(), {msg: 'home'});
});
