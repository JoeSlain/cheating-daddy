## Fork setup

No Cheating Daddy account is required. Build this branch from source using the commands below. Upstream downloads do not include these changes.

### Use a subscription

Choose **Subscriptions, custom provider or local AI**, expand **Language model**, and select your signed-in CLI. Choose **Subscription model** to change models. The app remembers the last provider and each provider’s model independently. Model suggestions are built in and availability depends on your plan. Run the corresponding login command in a terminal if needed.

| Choice | Login |
| --- | --- |
| ChatGPT | `codex login` with ChatGPT |
| Claude | `claude auth login` with a Claude plan |
| Gemini | `agy login` with Google (see available models in `agy models`) |

The CLI must be available on PATH. Local Whisper downloads on first use. Each request sends the prompt, recent conversation and transcribed speech to the selected CLI. Replies appear when complete. CLI settings, retention, plan limits and possible overage charges apply. Screenshots require a vision-capable API or local model.

### Use Cerebras

Under **Subscriptions, custom provider or local AI → Language model**, choose **Cerebras API**. Enter a session key and select a model or type its ID. The default is `gpt-oss-120b`. Whisper runs locally. Prompts and transcripts go to Cerebras for streaming text replies. Screenshots are disabled in this mode.

### Use a custom API

1. Choose **Subscriptions, custom provider or local AI** and expand **Language model**.
2. Select **OpenAI-compatible API**. Enter the API base URL including any version prefix, the exact model ID and an optional bearer key. The app appends `/chat/completions`. Settings for this form are temporary.
3. Choose a Whisper model and start. Whisper runs locally and downloads on first use. The provider receives transcripts, conversation context and any submitted screenshots. Screenshots require a vision model.

Use HTTPS or a loopback URL such as `http://localhost:11434/v1`. Providers with a different protocol require a compatible gateway supporting streaming Chat Completions.

<img width="1299" height="424" alt="cd (1)" src="https://github.com/user-attachments/assets/b25fff4d-043d-4f38-9985-f832ae0d0f6e" />

## Recall.ai - API for desktop recording

If you’re looking for a hosted desktop recording API, consider checking out [Recall.ai](https://www.recall.ai/product/desktop-recording-sdk/?utm_source=github&utm_medium=sponsorship&utm_campaign=sohzm-cheating-daddy), an API that records Zoom, Google Meet, Microsoft Teams, in-person meetings, and more.

This project is sponsored by Recall.ai.

---

<h1 align="center">Cheating Daddy</h1>

<p align="center">
  <strong>A free, open-source desktop AI assistant that listens to your interview, meeting or call, sees your screen, and suggests answers in real time. Hidden from screen sharing. Windows and macOS.</strong>
</p>

<p align="center">
  A free, open-source alternative to Cluely, Final Round AI, Interview Coder, Parakeet AI and LockedIn AI.
</p>

<p align="center">
  <a href="https://cheatingdaddy.com/download"><img alt="Download for macOS" src="https://img.shields.io/badge/Download-macOS-000000?style=for-the-badge&logo=apple&logoColor=white"></a>
  <a href="https://cheatingdaddy.com/download"><img alt="Download for Windows" src="https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://github.com/sohzm/cheating-daddy/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/sohzm/cheating-daddy?style=flat-square"></a>
  <img alt="127k+ downloads" src="https://img.shields.io/badge/downloads-127k%2B-brightgreen?style=flat-square">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/sohzm/cheating-daddy?style=flat-square"></a>
  <a href="https://discord.gg/By8HjKQm5G"><img alt="Discord" src="https://img.shields.io/badge/chat-Discord-5865F2?style=flat-square&logo=discord&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://cheatingdaddy.com">Website</a> ·
  <a href="https://cheatingdaddy.com/download">Download</a> ·
  <a href="https://cheatingdaddy.com/help/setup">Setup guide</a> ·
  <a href="https://cheatingdaddy.com/help">Help</a> ·
  <a href="https://cheatingdaddy.com/compare">Compare</a> ·
  <a href="https://cheatingdaddy.com/blog">Blog</a> ·
  <a href="https://discord.gg/By8HjKQm5G">Discord</a>
</p>


---

## What is Cheating Daddy?

Cheating Daddy is a real-time AI copilot for live conversations. It transcribes what the other person says, looks at what's on your screen, and shows suggested answers in a small overlay that only you can see. It was one of the first open-source tools of its kind and has **5.7k+ GitHub stars** and **127k+ downloads**.

Use it for:

- **[Coding interviews](https://cheatingdaddy.com/for/coding-interviews):** LeetCode-style problems, live coding, explaining your code
- **[System design interviews](https://cheatingdaddy.com/for/system-design-interviews)**
- **[Behavioral interviews](https://cheatingdaddy.com/for/behavioral-interviews)**
- **Product management, consulting case and finance interviews**
- **[Sales calls](https://cheatingdaddy.com/for/sales-calls) and negotiations**
- **[Meetings and presentations](https://cheatingdaddy.com/for/meetings)**

It works with Zoom, Google Meet, Microsoft Teams and any other app that plays audio and shows on your screen.

## Features

- **Live answers as the conversation happens:** real-time transcription turns spoken questions into suggested answers while the call is still going.
- **Sees your screen and hears the call:** answers use both the audio and what's on screen, such as a coding problem or a shared slide.
- **Hidden from screen sharing:** the overlay doesn't appear in screen shares, recordings or other capture software.
- **Click-through overlay:** keep typing in your editor or browser through the assistant, without switching windows.
- **Stays out of the way:** hidden from the Windows taskbar, plus a [System Host build](https://cheatingdaddy.com/download) with a neutral name and icon.
- **Personalized answers:** add your resume, the job description, company info or any other context.
- **Profiles:** interview, sales call, business meeting, presentation and negotiation.
- **Keyboard-first:** move, hide and control everything with shortcuts.
- **Run it your way:** fully [local with no API key](https://cheatingdaddy.com/help/local-mode), free with your own Gemini or Groq API key, or an OpenAI-compatible provider.

## How it compares

|  | Cheating Daddy | Cluely | Final Round AI | LockedIn AI |
|---|:---:|:---:|:---:|:---:|
| Open source, code you can audit | ✅ | ❌ | ❌ | ❌ |
| Free forever with your own API key | ✅ | ❌ | ❌ | ❌ |
| Live answers from audio and screen | ✅ | ✅ | ✅ | ✅ |
| Desktop app for Windows and macOS | ✅ | ✅ | ✅ | ✅ |
| Hidden from screen sharing | ✅ | ✅ | ✅ | ✅ |

Looking for a free, open-source **[Cluely alternative](https://cheatingdaddy.com/alternatives/cluely)**, **[Final Round AI alternative](https://cheatingdaddy.com/alternatives/final-round-ai)**, **[Interview Coder alternative](https://cheatingdaddy.com/alternatives/interview-coder)**, **[Parakeet AI alternative](https://cheatingdaddy.com/alternatives/parakeet-ai)** or **[LockedIn AI alternative](https://cheatingdaddy.com/alternatives/lockedin-ai)**? That's what Cheating Daddy is. See the [full comparison](https://cheatingdaddy.com/compare) and [what each tool costs](https://cheatingdaddy.com/pricing-compared).

## Getting started

1. Build from source.
2. Choose a custom provider, Gemini or a local model.
3. Pick a profile and add any context, like your resume or the job description.
4. Start a session before your call. Answers appear in the overlay as questions are asked.

> [!NOTE]
> Use the latest version of macOS or Windows; older versions have limited support. On macOS, grant screen recording and audio permissions ([guide](https://cheatingdaddy.com/help/macos-audio)).

> [!TIP]
> When testing on your own, it answers questions from the *other* side of the call. Play an interview video or have a friend ask you something, instead of asking it directly.

## Keyboard shortcuts

| Action | macOS | Windows |
|---|---|---|
| Move window | `Option` + arrow keys | `Ctrl` + arrow keys |
| Show or hide | `Cmd` + `\` | `Ctrl` + `\` |
| Toggle click-through | `Cmd` + `M` | `Ctrl` + `M` |
| Send a manual prompt / next step | `Cmd` + `Enter` | `Ctrl` + `Enter` |
| Previous / next response | `Cmd` + `[` / `]` | `Ctrl` + `[` / `]` |
| Scroll response | `Cmd` + `Shift` + `Up` / `Down` | `Ctrl` + `Shift` + `Up` / `Down` |
| Emergency erase | `Cmd` + `Shift` + `E` | `Ctrl` + `Shift` + `E` |

You can change any shortcut in settings.

## FAQ

**Is Cheating Daddy free?**
Yes. The app is 100% free and open source. You can use it with your own API key and pay only your AI provider.

**Is it open source?**
Yes, the code is in this repository.

**Which platforms does it support?**
Windows and macOS.

**Is it visible on screen share?**
No. It doesn't appear in screen shares, recordings or capture software.

**Does it work with Zoom, Google Meet and Teams?**
Yes. It listens to your system audio and reads your screen, so it works with any meeting app.

**Is it automatic?**
Yes. It answers from screen and audio automatically. Press `Ctrl`/`Cmd` + `Enter` to send a manual prompt.

**Can I customize the answers?**
Yes. Add your resume, the job description, company info or any other context.

**How do I get help?**
Join the [Discord](https://discord.gg/By8HjKQm5G) or [open an issue](https://github.com/sohzm/cheating-daddy/issues).

## Build from source

```bash
git clone -b feat/direct-providers https://github.com/JoeSlain/cheating-daddy.git
cd cheating-daddy
npm install
npm start
```

Audio capture uses [SystemAudioDump](https://github.com/Mohammed-Yasin-Mulla/Sound) on macOS and loopback capture on Windows. Linux builds are experimental and use microphone input only.

## License

GPL-3.0. See [LICENSE](LICENSE).
