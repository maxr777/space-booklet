// Quiet background music. It stays off until the reader turns it on, and nothing is downloaded before that.
// The tracks play one after another, with a pause in between. Where they come from: music/CREDITS.txt
{
	const TRACKS = ['cosmic-waves.mp3', 'too-brief-a-time.mp3', 'meditation-6.mp3'];
	const LOUD = 1, PAUSE = 4; // the files are quiet already; PAUSE: seconds of quiet between tracks
	const folder = new URL('music/', document.currentScript.src);
	const pl = document.documentElement.lang === 'pl';
	let music = null, track = 0, on = false, fade = 0, next = 0;

	const button = document.createElement('button');
	const label = () => { // a loudspeaker, with waves when it's on and a cross when it's off
		button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="body" d="M3 9.5v5h3.5l5 4.5V5l-5 4.5z"/><path d="${on ? 'M15 9a4.2 4.2 0 0 1 0 6M17.7 6.3a8 8 0 0 1 0 11.4' : 'M15.5 9.5l5 5M20.5 9.5l-5 5'}"/></svg>`;
		button.title = pl ? (on ? 'Wyłącz dźwięk' : 'Włącz dźwięk') : (on ? 'Turn sound off' : 'Turn sound on');
		button.setAttribute('aria-label', button.title);
	};
	button.id = 'sound'; label(); document.body.append(button);

	// Fade to a level over about a second. iPhones ignore the volume, so there it just starts and stops.
	function fadeTo(level, then) {
		clearInterval(fade);
		const step = (level - music.volume)/25; let left = 25;
		fade = setInterval(() => {
			music.volume = Math.min(1, Math.max(0, --left ? music.volume + step : level));
			if (!left) { clearInterval(fade); then?.(); }
		}, 40);
	}

	const play = () => music.play().catch(e => { if (e.name !== 'AbortError') { on = false; label(); } }); // refused, or no file

	function turn(to) {
		on = to; label(); clearTimeout(next);
		try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {} // only a convenience
		if (on && !music) {
			music = new Audio(new URL(TRACKS[track], folder)); music.volume = 0;
			music.addEventListener('ended', () => {
				track = (track + 1)%TRACKS.length; music.src = new URL(TRACKS[track], folder);
				next = setTimeout(() => { if (on && !document.hidden) play(); }, PAUSE*1000);
			});
		}
		if (on) { play(); fadeTo(LOUD); } else if (music) fadeTo(0, () => music.pause());
	}
	button.addEventListener('click', () => turn(!on));

	// Silent while the page is out of sight.
	document.addEventListener('visibilitychange', () => {
		if (!on) return; clearTimeout(next);
		if (document.hidden) music.pause(); else play();
	});

	// Someone who had it on before gets it back, but browsers only allow sound after a tap or a key.
	let before = null; try { before = localStorage.getItem('sound'); } catch {}
	if (before === 'on') {
		const wake = e => { if (navigator.userActivation?.isActive === false) return; removeEventListener('pointerup', wake); removeEventListener('keydown', wake); if (!on && !button.contains(e.target)) turn(true); };
		addEventListener('pointerup', wake); addEventListener('keydown', wake);
	}
}
