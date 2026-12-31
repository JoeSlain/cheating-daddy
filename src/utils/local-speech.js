const fs = require('fs');
const os = require('os');
const path = require('path');

const HEADER_BYTES = 64 * 1024;

function readDirectory(directoryPath) {
    try {
        return fs.readdirSync(directoryPath);
    } catch {
        return [];
    }
}

function getModelDirectories(home) {
    const applicationSupport = path.join(home, 'Library', 'Application Support');
    const huggingFaceHub = path.join(home, '.cache', 'huggingface', 'hub');
    const huggingFaceSnapshots = readDirectory(huggingFaceHub)
        .filter(name => name.startsWith('models--handy-computer--'))
        .flatMap(name => {
            const snapshots = path.join(huggingFaceHub, name, 'snapshots');
            return readDirectory(snapshots).map(revision => path.join(snapshots, revision));
        });

    return [
        { source: 'Meetingly', directory: path.join(applicationSupport, 'Meetingly', 'models') },
        { source: 'Handy', directory: path.join(applicationSupport, 'com.pais.handy', 'models') },
        { source: 'Whisper', directory: path.join(home, '.cache', 'whisper') },
        ...huggingFaceSnapshots.map(directory => ({ source: 'Hugging Face', directory })),
    ];
}

function readHeader(filePath) {
    const file = fs.openSync(filePath, 'r');
    try {
        const header = Buffer.alloc(HEADER_BYTES);
        return header.subarray(0, fs.readSync(file, header, 0, HEADER_BYTES, 0));
    } finally {
        fs.closeSync(file);
    }
}

// GGUF is also used for chat models, so look for the speech-to-text metadata that transcribe.cpp requires.
function isMultilingualSpeechModel(filePath) {
    const name = path.basename(filePath);
    if (/^ggml-.+\.bin$/.test(name)) {
        return !/\.en\b/.test(name) && !name.includes('silero');
    }
    if (!name.endsWith('.gguf')) {
        return false;
    }

    const header = readHeader(filePath);
    return header.subarray(0, 4).toString('latin1') === 'GGUF' && header.includes('stt.variant');
}

function listLocalSpeechModels(home = os.homedir()) {
    const models = [];
    for (const { source, directory } of getModelDirectories(home)) {
        for (const name of readDirectory(directory)) {
            const filePath = path.join(directory, name);
            try {
                if (!isMultilingualSpeechModel(filePath)) continue;
                const megabytes = Math.round(fs.statSync(filePath).size / 1e6);
                models.push({ path: filePath, label: `${name.replace(/\.(gguf|bin)$/, '')} (${megabytes} MB, ${source})` });
            } catch (error) {
                console.warn('[LocalSpeech] Skipping unreadable model:', filePath, error.message);
            }
        }
    }
    return models;
}

// Models disagree on tags: Nemotron lists "fr-FR", Parakeet and Whisper list "fr".
function matchLanguage(language, supportedLanguages) {
    const base = language.split('-')[0].replace('cmn', 'zh');
    return (
        supportedLanguages.find(tag => tag === language) ||
        supportedLanguages.find(tag => tag === base) ||
        supportedLanguages.find(tag => tag.split('-')[0] === base)
    );
}

function pcm16ToFloat32(pcm16Buffer) {
    const samples = new Float32Array(Math.floor(pcm16Buffer.length / 2));
    for (let i = 0; i < samples.length; i++) {
        samples[i] = pcm16Buffer.readInt16LE(i * 2) / 32768;
    }
    return samples;
}

async function loadSpeechModel(modelPath, language) {
    if (!fs.existsSync(modelPath)) {
        throw new Error(`Speech model does not exist: ${modelPath}`);
    }

    const { TranscribeModel } = await import('transcribe-cpp');
    const model = await TranscribeModel.load(modelPath);
    const matchedLanguage = matchLanguage(language, model.capabilities.languages);
    if (!matchedLanguage) {
        model.dispose();
        throw new Error(`${path.basename(modelPath)} does not support ${language}`);
    }

    return {
        language: matchedLanguage,
        async transcribe(pcm16Buffer) {
            const result = await model.transcribe(pcm16ToFloat32(pcm16Buffer), { language: matchedLanguage });
            return result.text.trim();
        },
        close: () => model.dispose(),
    };
}

module.exports = { listLocalSpeechModels, loadSpeechModel, matchLanguage };
