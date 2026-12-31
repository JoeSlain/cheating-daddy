const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { listLocalSpeechModels, loadSpeechModel, matchLanguage } = require('../src/utils/local-speech');

function writeFile(root, relativePath, content) {
    const filePath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
    return filePath;
}

test('lists multilingual speech models and ignores other files', t => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'local-speech-'));
    t.after(() => fs.rmSync(home, { recursive: true, force: true }));
    const meetingly = 'Library/Application Support/Meetingly/models/';
    const huggingFace = '.cache/huggingface/hub/models--handy-computer--nemotron-gguf/snapshots/abc/';

    const expected = [
        writeFile(home, meetingly + 'parakeet.gguf', 'GGUF....stt.variant....tdt'),
        writeFile(home, '.cache/whisper/ggml-small.bin', 'lmgg'),
        writeFile(home, huggingFace + 'nemotron.gguf', 'GGUF....stt.variant....rnnt'),
    ];
    writeFile(home, meetingly + 'chat-model.gguf', 'GGUF....general.architecture....qwen3');
    writeFile(home, meetingly + 'partial.gguf', '');
    writeFile(home, '.cache/whisper/ggml-small.en.bin', 'lmgg');
    writeFile(home, '.cache/whisper/notes.txt', 'stt.variant');

    const models = listLocalSpeechModels(home);
    assert.deepEqual(models.map(model => model.path).sort(), expected.sort());
    assert.match(models[0].label, /^parakeet \(0 MB, Meetingly\)$/);
});

test('returns no models when nothing is installed', () => {
    assert.deepEqual(listLocalSpeechModels(path.join(os.tmpdir(), 'missing-home')), []);
});

test('maps the app language to the tag each model expects', () => {
    assert.equal(matchLanguage('fr-FR', ['en-US', 'fr-FR', 'fr-CA']), 'fr-FR');
    assert.equal(matchLanguage('fr-FR', ['en', 'fr']), 'fr');
    assert.equal(matchLanguage('en-AU', ['fr-FR', 'en-US']), 'en-US');
    assert.equal(matchLanguage('cmn-CN', ['en-US', 'zh-CN']), 'zh-CN');
    assert.equal(matchLanguage('th-TH', ['en', 'fr']), undefined);
});

test('rejects a speech model that was moved or deleted', async () => {
    await assert.rejects(loadSpeechModel('/missing/model.gguf', 'fr-FR'), /does not exist/);
});

test('a session with a local speech model transcribes without downloading Whisper', async t => {
    const noop = () => {};
    const never = name => () => assert.fail(name + ' must not run');
    const turns = [];
    const received = [];
    let closed = 0;
    const mock = (request, exports) => {
        require.cache[require.resolve(request)] = { loaded: true, exports };
    };
    mock('../src/utils/gemini', { sendToRenderer: noop, initializeNewSession: noop, saveConversationTurn: (...turn) => turns.push(turn) });
    mock('../src/utils/native-ai-runtime', {
        ensureNativeBinary: never('ensureNativeBinary'),
        ensureWhisperModel: never('ensureWhisperModel'),
        startNativeServer: never('startNativeServer'),
        getModelsDirectory: () => __dirname,
        stopNativeServer: noop,
    });
    mock('../src/utils/local-speech', {
        loadSpeechModel: async (modelPath, language) => {
            received.push(modelPath, language);
            return { transcribe: async audio => (received.push(audio.length > 16000), 'Bonjour à tous'), close: () => closed++ };
        },
    });
    const replied = new Promise(resolve => {
        mock('../src/utils/provider', {
            createProvider: () => ({
                answer: async messages => {
                    assert.match(messages[0].content, /Always answer in French/);
                    resolve(messages.at(-1).content);
                    return 'Bonjour';
                },
            }),
        });
    });

    const ai = require('../src/utils/localai');
    t.after(() => ai.closeLocalSession());
    assert.ok(await ai.initializeLocalSession('', '/models/nemotron.gguf', 'interview', '', { baseUrl: 'x', model: 'y' }, 'fr-FR'));

    const loud = Buffer.alloc(4800);
    for (let i = 0; i < loud.length; i += 2) loud.writeInt16LE(i % 4 ? 8000 : -8000, i);
    for (let i = 0; i < 20; i++) ai.processLocalAudio(loud);
    for (let i = 0; i < 20; i++) ai.processLocalAudio(Buffer.alloc(4800));

    assert.equal(await replied, 'Bonjour à tous');
    assert.deepEqual(received, ['/models/nemotron.gguf', 'fr-FR', true]);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(turns, [['Bonjour à tous', 'Bonjour']]);
    ai.closeLocalSession();
    assert.equal(closed, 1);
});
