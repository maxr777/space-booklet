// Quiet background sound, made on the spot from a few oscillators, so there is nothing to download.
// It stays off until the reader turns it on. Each part of the book has its own notes; the page says
// which part it is with data-part on its first section.
{
	// root: the lowest note, in Hz. notes: semitones above it to choose from. gap: seconds between
	// notes. tone: how bright they are, in Hz.
	const PARTS = [
		{ root: 73.4, notes: [12, 19, 24, 26, 31, 33], gap: 5, tone: 900 },       // cover and epilogue: open, like a night sky
		{ root: 73.4, notes: [12, 19, 24, 26, 31, 33, 38], gap: 4.5, tone: 900 }, // 1 time and space
		{ root: 82.4, notes: [19, 24, 27, 31, 34, 36, 43], gap: 3.5, tone: 1300 },// 2 matter: smaller and busier
		{ root: 65.4, notes: [12, 16, 19, 24, 28, 31, 35], gap: 4, tone: 1100 },  // 3 beginnings: warm
		{ root: 58.3, notes: [12, 15, 19, 20, 24, 27, 31], gap: 5.5, tone: 650 }, // 4 where reality breaks: low and uneasy
		{ root: 69.3, notes: [19, 24, 31, 36, 38, 43], gap: 7, tone: 1500 },      // 5 anybody out there: high and far apart
		{ root: 55.0, notes: [12, 15, 19, 22, 24, 27], gap: 7.5, tone: 600 },     // 6 how it ends: slow
	];
	const LOUD = 0.5;
	const pl = document.documentElement.lang === 'pl';
	let ctx = null, master, wet, hum = [], timer = 0, on = false, last = -1;

	const button = document.createElement('button');
	const label = () => { button.textContent = pl ? (on ? 'Dźwięk włączony' : 'Dźwięk wyłączony') : (on ? 'Sound on' : 'Sound off'); };
	button.id = 'sound'; label(); document.body.append(button);

	const part = () => PARTS[+document.getElementById('top')?.dataset.part || 0];
	const pitch = (p, semitones) => p.root*2**(semitones/12);

	function build() {
		ctx = new (window.AudioContext || window.webkitAudioContext)();
		const rate = ctx.sampleRate, noise = (seconds, shape) => {
			const buffer = ctx.createBuffer(2, rate*seconds, rate);
			for (let k = 0; k < 2; k++) { const q = buffer.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random()*2 - 1)*shape(i/q.length); }
			return buffer;
		};
		master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
		// A very large room: echoes that die away over six seconds.
		wet = ctx.createConvolver(); wet.buffer = noise(6, u => (1 - u)**3); wet.connect(master);
		// A hum that never stops, the root and the fifth, swelling at different speeds.
		for (const [step, level, speed] of [[0, 0.05, 0.05], [7, 0.03, 0.034], [12, 0.03, 0.021]]) {
			const o = ctx.createOscillator(), v = ctx.createGain(), swell = ctx.createOscillator(), depth = ctx.createGain();
			o.frequency.value = pitch(part(), step); v.gain.value = level; swell.frequency.value = speed; depth.gain.value = level*0.6;
			swell.connect(depth).connect(v.gain); o.connect(v).connect(master); o.start(); swell.start(); hum.push([o, step]);
		}
		// A breath of air underneath.
		const air = ctx.createBufferSource(), dull = ctx.createBiquadFilter(), level = ctx.createGain();
		air.buffer = noise(5, () => 1); air.loop = true; dull.type = 'lowpass'; dull.frequency.value = 260; level.gain.value = 0.02;
		air.connect(dull).connect(level).connect(master); air.start();
	}

	// One long soft note: two oscillators very slightly out of tune, fading in and out over seconds.
	function note() {
		const p = part(), now = ctx.currentTime, up = 2.5 + Math.random()*2, down = 5 + Math.random()*3;
		for (const [o, step] of hum) o.frequency.setTargetAtTime(pitch(p, step), now, 3); // slide over when the part changes
		let k; do k = Math.floor(Math.random()*p.notes.length); while (k === last); last = k; // never the same note twice running
		const soft = ctx.createBiquadFilter(), v = ctx.createGain(), loud = 0.15*(1 - 0.4*k/p.notes.length);
		soft.type = 'lowpass'; soft.frequency.value = p.tone;
		v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(loud, now + up); v.gain.setTargetAtTime(0, now + up, down/4);
		for (const cents of [-4, 4]) {
			const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = pitch(p, p.notes[k]); o.detune.value = cents;
			o.connect(soft); o.start(now); o.stop(now + up + down*1.6);
		}
		soft.connect(v); v.connect(master); v.connect(wet);
		timer = setTimeout(note, p.gap*(0.6 + Math.random()*0.8)*1000);
	}

	function turn(to) {
		on = to; clearTimeout(timer); label();
		try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {} // only a convenience
		if (on && !ctx) build();
		if (!ctx) return;
		const now = ctx.currentTime; master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(on ? LOUD : 0, now, on ? 1.5 : 0.4);
		if (on) { ctx.resume(); note(); } else timer = setTimeout(() => ctx.suspend(), 2500);
	}
	button.addEventListener('click', () => turn(!on));

	// Silent while the page is out of sight.
	document.addEventListener('visibilitychange', () => {
		if (!on) return; clearTimeout(timer);
		if (document.hidden) ctx.suspend(); else { ctx.resume(); note(); }
	});

	// Someone who had it on before gets it back, but browsers only allow sound after a tap or a key.
	let before = null; try { before = localStorage.getItem('sound'); } catch {}
	if (before === 'on') {
		const wake = e => { if (navigator.userActivation?.isActive === false) return; removeEventListener('pointerup', wake); removeEventListener('keydown', wake); if (!on && !button.contains(e.target)) turn(true); };
		addEventListener('pointerup', wake); addEventListener('keydown', wake);
	}
}
