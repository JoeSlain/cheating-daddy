const test = require('node:test');
const assert = require('node:assert/strict');
const { subscription } = require('../src/utils/subscription');

for (const [kind, binary] of Object.entries({ chatgpt: 'codex', claude: 'claude', gemini: 'agy' })) {
    test(kind + ' uses stdin and returns the final reply', async () => {
        const session = subscription(kind, 'selected-model', (cmd, args, options, done) => {
            assert.equal(cmd, binary);
            assert.equal(args[args.indexOf('--model') + 1], 'selected-model');
            if (kind === 'chatgpt') assert.equal(args.at(-1), '-');
            assert.ok(!args.join(' ').includes('private prompt'));
            assert.ok(!Object.keys(options.env).some(key => key.includes('API_KEY')));
            return { stdin: { on() {}, end(input) {
                const prompt = kind === 'gemini' ? JSON.parse(input).message.content : input;
                assert.match(prompt, /private prompt/);
                done(null, kind === 'gemini' ?
                    '{"event":"init"}\n{"event":"result","result":{"response":"hello"}}\n' : 'hello\n');
            } } };
        });
        assert.equal(await session.answer([{ role: 'user', content: 'private prompt' }]), 'hello');
        await assert.rejects(session.answer([{ content: [] }]), /text and speech/);
        session.close();
    });
}

test('rejects unknown binaries and hides CLI error output', async () => {
    assert.throws(() => subscription('other'), /Unknown/);
    const session = subscription('chatgpt', '', (_, args, options, done) => {
        done(new Error('private data'));
        return {};
    });
    await assert.rejects(session.answer([]), /^Error: codex failed\. Check installation, sign-in and quota\.$/);
});
