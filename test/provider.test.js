const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createProvider } = require('../src/utils/provider');

test('rejects insecure remote endpoints and embedded credentials', () => {
    for (const baseUrl of ['http://example.org', 'https://user@example.org', 'https://example.org/?key=x']) {
        assert.throws(() => createProvider({ baseUrl, model: 'example' }));
    }
});

test('custom session streams text and sends images without llama.cpp', async t => {
    const requests = [];
    const replies = [];
    const server = http.createServer(async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        requests.push({ path: req.url, auth: req.headers.authorization, ...JSON.parse(body) });
        res.end('data: {"choices":[{"delta":{"content":"OK"}}]}\n\ndata: [DONE]\n\n');
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    t.after(() => server.close());
    const noop = () => {};
    require.cache[require.resolve('../src/utils/gemini')] = { loaded: true, exports: {
        sendToRenderer: noop, initializeNewSession: noop, saveConversationTurn: (_, text) => replies.push(text),
    }};
    require.cache[require.resolve('../src/utils/native-ai-runtime')] = { loaded: true, exports: {
        ensureNativeBinary: name => { assert.equal(name, 'whisper'); return __filename; },
        ensureWhisperModel: () => __filename, getModelsDirectory: () => __dirname,
        getAvailablePort: () => 1234, startNativeServer: noop, stopNativeServer: noop, waitForServer: noop,
    }};
    const ai = require('../src/utils/localai');
    const baseUrl = 'http://127.0.0.1:' + server.address().port + '/api/v1/';
    assert.ok(await ai.initializeLocalSession('', 'tiny.en', 'interview', '', { baseUrl, model: 'custom' }));
    assert.ok((await ai.sendLocalText('hello')).success);
    assert.deepEqual(replies, ['OK']);
    assert.ok((await ai.sendLocalImage('AA==', 'describe')).success);
    assert.equal(requests[0].path, '/api/v1/chat/completions');
    assert.equal(requests[0].auth, undefined);
    assert.equal(requests[0].model, 'custom');
    assert.equal(requests[1].messages.at(-1).content[1].type, 'image_url');
    ai.closeLocalSession();
    assert.equal((await ai.sendLocalText('closed')).success, false);
});
