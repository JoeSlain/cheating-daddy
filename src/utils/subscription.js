const { execFile } = require('node:child_process');
const { mkdtemp, rm } = require('node:fs/promises');
const { homedir, tmpdir } = require('node:os');
const path = require('node:path');

const commands = new Map([
    ['chatgpt', ['codex', 'exec', '--ephemeral', '--ignore-user-config', '--no-subagents',
        '--skip-git-repo-check', '--sandbox', 'read-only', '--disable', 'shell_tool', '-']],
    ['claude', ['claude', '-p', '--restricted', '--tools', '', '--strict-mcp-config',
        '--no-session-persistence', '--disable-slash-commands']],
    ['gemini', ['agy', '--input-format', 'stream-json', '--output-format', 'stream-json',
        '--sandbox', '--mode', 'plan', '--disable-slash-commands']],
]);

function subscription(kind, model = '', run = execFile) {
    if (!commands.has(kind)) throw new Error('Unknown subscription');
    const [command, ...args] = commands.get(kind);
    if (model) {
        if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/.test(model)) throw new Error('Invalid model ID');
        args.splice(kind === 'chatgpt' ? args.length - 1 : args.length, 0, '--model', model);
    }
    const controller = new AbortController();

    async function answer(messages) {
        if (messages.some(message => typeof message.content !== 'string')) {
            throw new Error('Subscription mode supports text and speech only. Select a vision API for screenshots.');
        }
        const prompt = 'Respond directly to the last user turn. Never use tools or access files. Conversation:\n' + JSON.stringify(messages);
        const input = kind === 'gemini' ? JSON.stringify({ event: 'user', message: { content: prompt } }) : prompt;
        const cwd = await mkdtemp(path.join(tmpdir(), 'assistant-'));
        try {
            const env = {};
            for (const name of ['HOME', 'USER', 'LANG', 'TMPDIR', 'SystemRoot', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA']) {
                if (process.env[name]) env[name] = process.env[name];
            }
            env.PATH = [process.env.PATH, path.join(homedir(), '.local/bin'), '/opt/homebrew/bin',
                '/usr/local/bin', process.env.NVM_BIN].filter(Boolean).join(path.delimiter);
            const output = await new Promise((resolve, reject) => {
                const child = run(command, args, { cwd, env, timeout: 90000, signal: controller.signal }, (error, stdout) => {
                    if (error) reject(new Error(command + ' failed. Check installation, sign-in and quota.'));
                    else resolve(stdout.trim());
                });
                child.stdin?.on('error', () => {});
                child.stdin?.end(input + '\n');
            });
            if (kind === 'gemini') {
                for (const line of output.split('\n')) {
                    let event;
                    try { event = JSON.parse(line); } catch { continue; }
                    if (event.event === 'result' && event.result?.status !== 'ERROR' && event.result?.response) {
                        return event.result.response;
                    }
                }
                throw new Error('No Gemini reply. Check agy login and available models.');
            }
            if (!output) throw new Error(command + ' returned no response');
            return output;
        } finally {
            await rm(cwd, { recursive: true, force: true });
        }
    }
    return { answer, close: () => controller.abort() };
}

module.exports = { subscription };
