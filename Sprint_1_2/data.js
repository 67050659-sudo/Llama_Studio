/* LocalRig data — estimates as of December 2026.
   vram  = recommended graphics memory in GB (text models at 4-bit with an 8K context,
           image and video models at fp8).
   size  = download size in GB.
   kind  = llm | diffusion | audio  (decides how a model behaves when memory runs short)
   moe   = mixture-of-experts: runs acceptably with part of the model in system RAM.
   cpuOk = small enough to run on the processor alone.
   pick  = tasks for which this model is the default recommendation.
   server = files are public, but it needs data-centre graphics cards (not selectable).
   cloud  = no public files; only usable online (not selectable). */

const TASKS = [
  { id: 'chat',   name: 'Chat & writing',    desc: 'An assistant for questions, emails and texts', icon: 'chat' },
  { id: 'code',   name: 'Coding help',       desc: 'Write, explain and fix code', icon: 'code' },
  { id: 'reason', name: 'Reasoning & maths', desc: 'Step-by-step thinking for hard problems', icon: 'bulb' },
  { id: 'vision', name: 'Understand images', desc: 'Describe photos, read screenshots and documents', icon: 'eye' },
  { id: 'image',  name: 'Create images',     desc: 'Generate pictures from a text prompt', icon: 'image' },
  { id: 'video',  name: 'Create videos',     desc: 'Short clips from text or a picture', icon: 'video' },
  { id: 'stt',    name: 'Speech to text',    desc: 'Transcribe meetings, lectures and voice notes', icon: 'mic' },
  { id: 'tts',    name: 'Text to speech',    desc: 'Natural voices, read-aloud and voice cloning', icon: 'speaker' },
];

const OLLAMA = q => 'https://ollama.com/search?q=' + encodeURIComponent(q);
const HF = q => 'https://huggingface.co/models?search=' + encodeURIComponent(q);

const MODELS = [
  // Text models
  { id: 'qwen3-vl-4b',  name: 'Qwen3-VL 4B',              maker: 'Qwen',            tasks: ['vision'], vram: 5,   size: 3.3, kind: 'llm', note: 'Small and quick; reads photos and screenshots', url: OLLAMA('qwen3-vl') },
  { id: 'qwen3-8b',     name: 'Qwen3 8B',                 maker: 'Qwen',            tasks: ['chat', 'code', 'reason'], vram: 7, size: 5.2, kind: 'llm', note: 'Best all-rounder for 8 GB graphics cards', url: OLLAMA('qwen3') },
  { id: 'gemma4-e4b',   name: 'Gemma 4 E4B',              maker: 'Google',          tasks: ['chat', 'vision'], vram: 8, size: 6.6, kind: 'llm', note: 'Runs on almost any gaming PC; understands images and audio', url: OLLAMA('gemma4') },
  { id: 'qwen3-vl-8b',  name: 'Qwen3-VL 8B',              maker: 'Qwen',            tasks: ['vision'], vram: 8,   size: 6.2, kind: 'llm', pick: ['vision'], note: 'Sharp image understanding with a 256K context', url: OLLAMA('qwen3-vl') },
  { id: 'gemma4-12b',   name: 'Gemma 4 12B',              maker: 'Google',          tasks: ['chat', 'vision'], vram: 11, size: 8, kind: 'llm', pick: ['chat'], note: 'Strong writer for 12 GB cards; text, images and audio', url: OLLAMA('gemma4') },
  { id: 'qwen3-14b',    name: 'Qwen3 14B',                maker: 'Qwen',            tasks: ['code', 'chat'], vram: 12, size: 9.3, kind: 'llm', pick: ['code'], note: 'Reliable coding helper for 12 GB cards', url: OLLAMA('qwen3') },
  { id: 'r1-14b',       name: 'DeepSeek-R1 Distill 14B',  maker: 'DeepSeek',        tasks: ['reason'], vram: 12,  size: 9,   kind: 'llm', note: 'Thinks step by step; good at maths', url: OLLAMA('deepseek-r1') },
  { id: 'gpt-oss-20b',  name: 'gpt-oss 20B',              maker: 'OpenAI',          tasks: ['reason', 'chat', 'code'], vram: 16, size: 13, kind: 'llm', moe: true, pick: ['reason'], note: 'The standard pick for 16 GB cards', url: OLLAMA('gpt-oss') },
  { id: 'devstral-s2',  name: 'Devstral Small 2',         maker: 'Mistral',         tasks: ['code'], vram: 18,    size: 14,  kind: 'llm', note: 'Built for coding agents that edit whole projects', url: OLLAMA('devstral') },
  { id: 'gemma4-26b',   name: 'Gemma 4 26B A4B',          maker: 'Google',          tasks: ['chat', 'vision'], vram: 20, size: 18, kind: 'llm', moe: true, note: 'Fast mixture-of-experts; text and images', url: OLLAMA('gemma4') },
  { id: 'glm47-flash',  name: 'GLM-4.7-Flash',            maker: 'Z.ai',            tasks: ['code'], vram: 22,    size: 18,  kind: 'llm', moe: true, note: 'Quick local coding model; copes with RAM offload', url: OLLAMA('glm-4.7-flash') },
  { id: 'qwen38-27b',   name: 'Qwen3.8 27B',              maker: 'Qwen',            tasks: ['chat', 'code', 'reason', 'vision'], vram: 22, size: 18, kind: 'llm', note: 'Top all-rounder for 24 GB cards, with thinking mode', url: OLLAMA('qwen3.8') },
  { id: 'qwen36-35b',   name: 'Qwen3.6 35B A3B',          maker: 'Qwen',            tasks: ['chat', 'code'], vram: 24, size: 23, kind: 'llm', moe: true, note: 'Very fast for its size; works well with RAM offload', url: OLLAMA('qwen3.6') },
  { id: 'gemma4-31b',   name: 'Gemma 4 31B',              maker: 'Google',          tasks: ['chat', 'vision'], vram: 24, size: 20, kind: 'llm', note: 'Google\'s largest open model; text and images', url: OLLAMA('gemma4') },
  { id: 'r1-32b',       name: 'DeepSeek-R1 Distill 32B',  maker: 'DeepSeek',        tasks: ['reason'], vram: 24,  size: 20,  kind: 'llm', note: 'Deeper reasoning than the 14B version', url: OLLAMA('deepseek-r1') },
  { id: 'llama33-70b',  name: 'Llama 3.3 70B',            maker: 'Meta',            tasks: ['chat'], vram: 48,    size: 43,  kind: 'llm', note: 'Large classic model for long creative writing', url: OLLAMA('llama3.3') },
  { id: 'gpt-oss-120b', name: 'gpt-oss 120B',             maker: 'OpenAI',          tasks: ['chat', 'code', 'reason'], vram: 70, size: 65, kind: 'llm', moe: true, note: 'Near cloud quality; fits 96 GB cards or 128 GB unified memory', url: OLLAMA('gpt-oss') },
  { id: 'dsv4-flash',   name: 'DeepSeek V4 Flash',        maker: 'DeepSeek',        tasks: ['reason', 'code', 'chat'], vram: 150, size: 140, kind: 'llm', moe: true, note: '284B mixture-of-experts with 1M context; Mac Studio class', url: HF('DeepSeek-V4-Flash') },

  // Image models
  { id: 'sdxl',         name: 'Stable Diffusion XL',      maker: 'Stability AI',    tasks: ['image'], vram: 10,   size: 7,   kind: 'diffusion', note: 'Huge library of styles and add-ons', url: HF('stable-diffusion-xl-base-1.0') },
  { id: 'flux-schnell', name: 'FLUX.1 [schnell]',         maker: 'Black Forest Labs', tasks: ['image'], vram: 16, size: 17,  kind: 'diffusion', pick: ['image'], note: 'Fast, high quality, free for commercial use', url: HF('FLUX.1-schnell') },
  { id: 'flux-dev',     name: 'FLUX.1 [dev]',             maker: 'Black Forest Labs', tasks: ['image'], vram: 24, size: 24,  kind: 'diffusion', note: 'Finest detail of FLUX.1; non-commercial licence', url: HF('FLUX.1-dev') },
  { id: 'qwen-image',   name: 'Qwen-Image',               maker: 'Qwen',            tasks: ['image'], vram: 24,   size: 20,  kind: 'diffusion', note: 'Best at text inside images, such as posters', url: HF('Qwen-Image') },

  // Video models
  { id: 'wan21-1b',     name: 'Wan 2.1 1.3B',             maker: 'Alibaba Wan',     tasks: ['video'], vram: 8,    size: 8,   kind: 'diffusion', note: 'Short 480p clips on an 8 GB card', url: HF('Wan2.1-T2V-1.3B') },
  { id: 'wan22-5b',     name: 'Wan 2.2 5B',               maker: 'Alibaba Wan',     tasks: ['video'], vram: 16,   size: 12,  kind: 'diffusion', pick: ['video'], note: '720p clips from text or a picture', url: HF('Wan2.2-TI2V-5B') },
  { id: 'wan22-14b',    name: 'Wan 2.2 14B',              maker: 'Alibaba Wan',     tasks: ['video'], vram: 24,   size: 30,  kind: 'diffusion', note: 'Best open video quality', url: HF('Wan2.2-T2V-A14B') },
  { id: 'magi1-4b',     name: 'MAGI-1 4.5B',              maker: 'Sand AI',         tasks: ['video'], vram: 24,   size: 35.5, kind: 'diffusion', lowVram: 12, note: 'Open Magi model: text, a picture or a clip to video, built chunk by chunk. Its fp8 version also runs slowly on 12 GB.', url: 'https://huggingface.co/sand-ai/MAGI-1' },
  // Shown for comparison only: they cannot run on a PC, so they are not selectable.
  { id: 'magi2',        name: 'MAGI-2 Preview',           maker: 'Sand AI',         tasks: ['video'], vram: 640,  size: 307, kind: 'diffusion', moe: true, server: true, note: 'Open 114B model: 10-second clips with sound. Needs a server with 8 H100 graphics cards.', url: 'https://huggingface.co/sand-ai/MAGI-2-preview' },
  { id: 'seedance25',   name: 'Seedance 2.5',             maker: 'ByteDance',       tasks: ['video'], vram: null, size: null, kind: 'diffusion', cloud: true, note: 'Top cloud model: 30-second 4K clips with sound. ByteDance has not released the model files.', url: 'https://seed.bytedance.com/' },

  // Speech models
  { id: 'parakeet',     name: 'Parakeet TDT 0.6B',        maker: 'NVIDIA',          tasks: ['stt'], vram: 4,      size: 2.5, kind: 'audio', cpuOk: true, note: 'Extremely fast; English only', url: HF('parakeet-tdt-0.6b') },
  { id: 'whisper-turbo',name: 'Whisper large-v3 turbo',   maker: 'OpenAI',          tasks: ['stt'], vram: 6,      size: 1.6, kind: 'audio', cpuOk: true, pick: ['stt'], note: 'Fast, 99 languages; also runs on the processor', url: HF('whisper-large-v3-turbo') },
  { id: 'whisper-large',name: 'Whisper large-v3',         maker: 'OpenAI',          tasks: ['stt'], vram: 10,     size: 3.1, kind: 'audio', note: 'The most accurate Whisper', url: HF('whisper-large-v3') },
  { id: 'kokoro',       name: 'Kokoro 82M',               maker: 'hexgrad',         tasks: ['tts'], vram: 2,      size: 0.3, kind: 'audio', cpuOk: true, pick: ['tts'], note: 'Tiny, natural voices; runs on the processor', url: HF('Kokoro-82M') },
  { id: 'xtts',         name: 'XTTS v2',                  maker: 'Coqui',           tasks: ['tts'], vram: 4,      size: 2,   kind: 'audio', note: 'Clones voices in 17 languages; non-commercial licence', url: HF('XTTS-v2') },
  { id: 'chatterbox',   name: 'Chatterbox',               maker: 'Resemble AI',     tasks: ['tts'], vram: 6,      size: 3,   kind: 'audio', note: 'Voice cloning from a short sample', url: HF('chatterbox') },
];

/* Graphics-card PCs. Prices in euros, estimated December 2026. */
const BUILDS = [
  { id: 'starter', name: 'Starter build', vram: 16,
    gpu:  { name: 'GeForce RTX 5060 Ti 16 GB', price: 480 },
    cpu:  { name: 'AMD Ryzen 5 7600', price: 180 },
    base: { name: 'B650 board, 650 W power supply, case, cooler', price: 400 },
    minRam: 32, ready: 'Gaming PC RTX 5060 Ti 16GB', part: 'RTX 5060 Ti 16GB',
    note: 'Quiet and efficient. Runs every model up to 16 GB.' },
  { id: 'enthusiast', name: '24 GB build', vram: 24,
    gpu:  { name: 'GeForce RTX 3090 24 GB (used)', price: 750 },
    cpu:  { name: 'AMD Ryzen 7 7700', price: 260 },
    base: { name: 'B650 board, 1000 W power supply, airflow case, cooler', price: 600 },
    minRam: 64, ready: 'Gaming PC RTX 3090', part: 'RTX 3090 24GB',
    note: 'The most graphics memory per euro. Buy the card used, with a warranty.' },
  { id: 'pro', name: 'Pro build', vram: 32,
    gpu:  { name: 'GeForce RTX 5090 32 GB', price: 2600 },
    cpu:  { name: 'AMD Ryzen 9 9900X', price: 380 },
    base: { name: 'X870 board, 1200 W power supply, large case, 360 mm cooler', price: 900 },
    minRam: 64, ready: 'Gaming PC RTX 5090', part: 'RTX 5090',
    note: 'The fastest consumer graphics card. Fast for images and video too.' },
  { id: 'dual', name: 'Dual-GPU build', vram: 48, splitOnly: true,
    gpu:  { name: '2 × GeForce RTX 3090 24 GB (used)', price: 1500 },
    cpu:  { name: 'AMD Ryzen 9 9950X', price: 550 },
    base: { name: 'X870E board with two x8 slots, 1600 W power supply, large case', price: 1000 },
    minRam: 128, ready: 'Workstation 2x RTX 3090', part: 'RTX 3090 24GB',
    note: 'Large text models split across both cards. Image and video models use one card.' },
  { id: 'workstation', name: 'Workstation', vram: 96,
    gpu:  { name: 'NVIDIA RTX PRO 6000 Blackwell 96 GB', price: 9000 },
    cpu:  { name: 'AMD Ryzen 9 9950X', price: 550 },
    base: { name: 'X870E board, 1600 W power supply, workstation case', price: 1500 },
    minRam: 192, ready: 'Workstation RTX PRO 6000 Blackwell', part: 'RTX PRO 6000 Blackwell',
    note: 'Everything up to 96 GB at full speed.' },
];

/* Unified-memory machines: memory is shared between processor and graphics. */
const UNIFIED = [
  { id: 'aimini', name: 'AI mini PC', usable: 96, price: 2500,
    spec: 'AMD Ryzen AI Max+ 395, 128 GB unified memory, 2 TB SSD',
    link: 'https://geizhals.de/?fs=' + encodeURIComponent('Ryzen AI Max+ 395 128GB'), linkLabel: 'Find AI mini PCs',
    note: 'Fits big text models for little money, but slower, and weak for images and video.' },
  { id: 'mac256', name: 'Mac Studio, 256 GB', usable: 224, price: 7000,
    spec: 'Apple Mac Studio with Ultra chip, 256 GB unified memory, 2 TB SSD',
    link: 'https://www.apple.com/de/mac-studio/', linkLabel: 'Configure at Apple',
    note: 'Runs the largest open models quietly. Slower than NVIDIA cards for images and video.' },
  { id: 'mac512', name: 'Mac Studio, 512 GB', usable: 470, price: 11500,
    spec: 'Apple Mac Studio with Ultra chip, 512 GB unified memory, 4 TB SSD',
    link: 'https://www.apple.com/de/mac-studio/', linkLabel: 'Configure at Apple',
    note: 'The most memory in a single desktop computer.' },
];

const RAM_PRICES = { 32: 300, 64: 600, 96: 900, 128: 1200, 192: 1900, 256: 2600 };
const SSDS = [ { tb: 1, price: 90 }, { tb: 2, price: 160 }, { tb: 4, price: 320 }, { tb: 8, price: 700 } ];

/* Texts for the info buttons. */
const INFO = {
  local:    { title: 'What is a local model?', text: 'An AI that you download and run on your own computer. It works offline, costs nothing per use, and your texts, pictures and recordings never leave your PC.' },
  vram:     { title: 'Graphics memory (VRAM)', text: 'The memory on the graphics card. A model runs fast when it fits completely into it, so this is the most important number for local AI.' },
  ram:      { title: 'System memory (RAM)', text: 'The normal working memory of the PC. It loads the models and holds any part that does not fit on the graphics card. We plan about 1.5 times the graphics memory, at least 32 GB.' },
  ssd:      { title: 'SSD storage', text: 'Models are big files. This size fits your models, plus room for Windows, your apps and a few more models later.' },
  download: { title: 'Download size', text: 'How much disk space the model files take after downloading.' },
  moe:      { title: 'MoE (mixture of experts)', text: 'The model uses only a small part of itself for each word. That is why it stays usable when part of it sits in system memory instead of on the graphics card.' },
  together: { title: 'At the same time or one after another', text: 'Off: you use one model at a time, so your largest model decides how much memory you need. On: all models stay loaded together, so their memory adds up.' },
  total:    { title: 'Estimated total', text: 'The sum of the parts above, with prices estimated for December 2026. Ready-built PCs usually cost a little more, but arrive assembled and with a warranty.' },
  cloud:    { title: 'Cloud only', text: 'The maker has not released the model files. You can only use it on their website, in their apps or through a paid API, never on your own PC.' },
  server:   { title: 'Server only', text: 'The model files are free to download, but the model is so big that it needs a server with 8 data-centre graphics cards (NVIDIA H100, 80 GB each). No desktop PC can run it.' },
  gpu:      { title: 'Which graphics card do I have?', text: 'On Windows, press Ctrl + Shift + Esc to open Task Manager, then go to Performance and GPU. The name is at the top right; "Dedicated GPU memory" is your VRAM.' },
  ramfield: { title: 'How much RAM do I have?', text: 'On Windows, open Task Manager (Ctrl + Shift + Esc), then Performance and Memory. The total is shown at the top right.' },
  unified:  { title: 'Unified memory', text: 'Macs with Apple chips and AI mini PCs share one memory between the processor and the graphics chip. About two thirds to three quarters of it can be used for AI. On a Mac: Apple menu, then About This Mac.' },
  ok:       { title: 'Runs smoothly', text: 'The model fits completely into graphics memory or unified memory, so answers and pictures come quickly.' },
  slow:     { title: 'Runs, but slowly', text: 'The model does not fit completely. Part of it runs from system memory or on the processor. It works, but much slower.' },
  no:       { title: 'Too big', text: 'This computer does not have enough memory in total. You would need a bigger graphics card or more memory.' },
};

/* Parts of the 3D PC in "Why a local PC?", most important first. level = importance from 1 to 5. */
const PC_PARTS = [
  { id: 'gpu', name: 'Graphics card', short: 'GPU with its own memory (VRAM)', level: 5,
    why: 'The heart of local AI. The model is loaded into the card\'s own memory, the VRAM, and the card does almost all of the calculating. More VRAM fits bigger models; faster memory gives faster answers.',
    look: 'As much VRAM as you can afford: 16 GB to start, 24 to 32 GB for the big models. NVIDIA cards have the best software support.' },
  { id: 'ram', name: 'System memory', short: 'RAM', level: 4,
    why: 'Holds the model while it loads and takes the parts that do not fit on the graphics card. With too little RAM, big models do not start at all.',
    look: 'About 1.5 times your VRAM and at least 32 GB, ideally DDR5.' },
  { id: 'ssd', name: 'SSD', short: 'Storage for the model files', level: 3,
    why: 'Models are large files, from a few gigabytes to well over 100 GB. A fast SSD loads them in seconds instead of minutes, and most people collect more models than they planned.',
    look: 'An NVMe SSD with 2 TB or more.' },
  { id: 'psu', name: 'Power supply', short: 'PSU', level: 3,
    why: 'During AI work the graphics card runs at full load for minutes or hours. A strong card alone draws 350 to 575 W, and a weak power supply makes the PC crash or switch off.',
    look: 'A quality unit with headroom: 650 W for a mid-range card, 1000 W or more for an RTX 3090, an RTX 5090 or two cards.' },
  { id: 'cpu', name: 'Processor', short: 'CPU, under the cooler', level: 2,
    why: 'Mostly feeds the graphics card with work. It only does the heavy lifting for small speech models, or when a model does not fit into VRAM.',
    look: 'A modern processor with 6 to 8 cores is enough. Put the money into the graphics card instead.' },
  { id: 'cool', name: 'Cooling and case', short: 'Fans and airflow', level: 2,
    why: 'Long AI jobs heat the graphics card up. Good airflow stops it from slowing itself down and keeps the PC quiet.',
    look: 'A case with a mesh front and two or three front fans.' },
];

/* Graphics cards for "Check my PC". v = graphics memory in GB; null = enter it yourself. */
const GPUS = [
  { group: 'No graphics card', items: [ { n: 'None (processor only)', v: 0 } ] },
  { group: 'NVIDIA GeForce RTX 50', items: [
    { n: 'RTX 5060 8 GB', v: 8 }, { n: 'RTX 5060 Ti 8 GB', v: 8 }, { n: 'RTX 5060 Ti 16 GB', v: 16 },
    { n: 'RTX 5070 12 GB', v: 12 }, { n: 'RTX 5070 Ti 16 GB', v: 16 }, { n: 'RTX 5080 16 GB', v: 16 }, { n: 'RTX 5090 32 GB', v: 32 } ] },
  { group: 'NVIDIA GeForce RTX 40', items: [
    { n: 'RTX 4060 / 4060 Ti 8 GB', v: 8 }, { n: 'RTX 4060 Ti 16 GB', v: 16 }, { n: 'RTX 4070 / 4070 Super 12 GB', v: 12 },
    { n: 'RTX 4070 Ti 12 GB', v: 12 }, { n: 'RTX 4070 Ti Super 16 GB', v: 16 }, { n: 'RTX 4080 / 4080 Super 16 GB', v: 16 }, { n: 'RTX 4090 24 GB', v: 24 } ] },
  { group: 'NVIDIA GeForce RTX 30', items: [
    { n: 'RTX 3060 12 GB', v: 12 }, { n: 'RTX 3060 Ti / 3070 / 3070 Ti 8 GB', v: 8 }, { n: 'RTX 3080 10 GB', v: 10 },
    { n: 'RTX 3080 12 GB / 3080 Ti', v: 12 }, { n: 'RTX 3090 / 3090 Ti 24 GB', v: 24 } ] },
  { group: 'AMD Radeon', items: [
    { n: 'RX 7600 8 GB', v: 8 }, { n: 'RX 7700 XT 12 GB', v: 12 }, { n: 'RX 7800 XT 16 GB', v: 16 }, { n: 'RX 7900 XT 20 GB', v: 20 },
    { n: 'RX 7900 XTX 24 GB', v: 24 }, { n: 'RX 9060 XT 16 GB', v: 16 }, { n: 'RX 9070 / 9070 XT 16 GB', v: 16 } ] },
  { group: 'Intel Arc', items: [ { n: 'Arc B580 12 GB', v: 12 } ] },
  { group: 'Other', items: [ { n: 'Other card: enter its memory', v: null } ] },
];
