// One sky of N points for the whole book. Each scene only says where the points
// should be and how bright. The points then drift there, so every scene grows out
// of the one before it.
{
	const N = 7000;
	const calm = matchMedia('(prefers-reduced-motion: reduce)');
	const canvas = document.getElementById('sky'), g = canvas.getContext('2d', { alpha: false });
	const text = document.getElementById('text'), clock = document.getElementById('clock');

	// In the two-slit scenes the points take on jobs, by number.
	const DOTS = 3500;                      // 0 .. DOTS: electrons, stars until they land
	const WALL = 420, PLUG = 50;            // then the wall, and the piece that covers a gap
	const RIPPLES = 2500;                   // then the wave. The rest stay in the sky.

	// where each point is, how bright, how big
	const x = new Float32Array(N), y = new Float32Array(N), glow = new Float32Array(N), size = new Float32Array(N);
	// fixed random numbers for each point, reused by every scene
	const a = new Float32Array(N), b = new Float32Array(N), c = new Float32Array(N), d = new Float32Array(N), pace = new Float32Array(N);
	let seed = 4;
	const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
	const bell = () => (rnd() + rnd() + rnd() + rnd() - 2)*0.87; // roughly normal, spread 0.5
	for (let i = 0; i < N; i++) {
		a[i] = rnd(); b[i] = rnd(); c[i] = rnd(); d[i] = bell(); pace[i] = 1.2 + rnd()*2.4;
		size[i] = 0.7 + 1.5*rnd()**7;
	}

	// ---- the two-slit experiment ------------------------------------------
	// Units: the screen is 1 wide, the wall is L away from it.

	const WAVELENGTH = 0.06, GAPS = [-0.1, 0.1], GAP_W = 0.07, L = 0.8, SOURCE = 0.3, BINS = 400;
	const K = 2*Math.PI/WAVELENGTH, wave = [0, 0];
	function amplitude(s, px, z) {
		const dx = px - GAPS[s], r = Math.sqrt(z*z + dx*dx) + 1e-6, q = Math.PI*GAP_W*dx/r/WAVELENGTH;
		const v = (Math.abs(q) < 1e-4 ? 1 : Math.sin(q)/q)/Math.sqrt(r + 0.03);
		wave[0] = v*Math.cos(K*r); wave[1] = v*Math.sin(K*r);
	}
	const totals = {};
	for (const mode of ['both', 'covered', 'watched']) {
		const t = totals[mode] = new Float32Array(BINS + 1);
		for (let i = 0; i < BINS; i++) {
			const px = (i + 0.5)/BINS - 0.5;
			amplitude(0, px, L); const p = wave[0], q = wave[1];
			amplitude(1, px, L); const r = wave[0], s = wave[1];
			t[i+1] = t[i] + (mode === 'both' ? (p + r)**2 + (q + s)**2      // add the waves
			               : mode === 'covered' ? p*p + q*q
			               : p*p + q*q + r*r + s*s);                        // add the chances
		}
		for (let i = 0; i <= BINS; i++) t[i] /= t[BINS];
	}
	function land(mode) {
		const t = totals[mode], u = Math.random();
		let lo = 0, hi = BINS;
		while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (t[mid] <= u) lo = mid; else hi = mid; }
		return (lo + Math.random())/BINS - 0.5;
	}

	const landX = new Float32Array(DOTS), landY = new Float32Array(DOTS), gapX = new Float32Array(DOTS), age = new Float32Array(DOTS);
	const re = new Float32Array(RIPPLES), im = new Float32Array(RIPPLES), re1 = new Float32Array(RIPPLES), im1 = new Float32Array(RIPPLES);
	let built = false, count = 0, target = 0, owed = 0, seen = 0, seenAge = 9;

	function aimWave() {
		const s0 = scene !== 'watched' || seen === 0, s1 = scene === 'both' || (scene === 'watched' && seen === 1);
		for (let k = 0; k < RIPPLES; k++) {
			const i = DOTS + WALL + PLUG + k; let p = 0, q = 0;
			if (scene !== 'balls') {
				if (s0) { amplitude(0, rippleX(i, k), rippleZ(k)); p += wave[0]; q += wave[1]; }
				if (s1) { amplitude(1, rippleX(i, k), rippleZ(k)); p += wave[0]; q += wave[1]; }
			}
			re1[k] = p*0.62; im1[k] = q*0.62;
		}
	}
	// ripples sit on a jittered grid, so that no part of the wave goes unseen
	const COLS = 72, LINES = Math.ceil(RIPPLES/COLS);
	const rippleX = (i, k) => (k % COLS + 0.1 + a[i]*0.8)/COLS - 0.5;
	const rippleZ = k => (Math.floor(k/COLS) + 0.1 + b[DOTS + WALL + PLUG + k]*0.8)/LINES*L;

	function fire(dt) {
		if (count >= target) return;
		owed += dt*(scene === 'balls' ? 34 : (built ? 90 : 2.5) + count*1.5); // slow the first time, to see single dots
		let n = calm.matches ? target - count : Math.min(target - count, Math.floor(owed));
		owed -= Math.floor(owed);
		for (; n > 0; n--, count++) {
			if (scene === 'balls') {
				gapX[count] = GAPS[Math.random() < 0.5 ? 0 : 1] + (Math.random() - 0.5)*GAP_W*0.75;
				landX[count] = gapX[count]*(SOURCE + L)/SOURCE;
			} else landX[count] = land(scene);
			landY[count] = Math.random(); age[count] = calm.matches ? 9 : 0;
		}
		if (count > 1000) built = true;
		if (scene === 'watched' && seenAge > 0.6) { seen = Math.random() < 0.5 ? 0 : 1; seenAge = 0; aimWave(); }
	}

	// ---- shapes that need working out once --------------------------------

	// The cosmic web: points strung along lines between neighbouring knots.
	const webX = new Float32Array(N), webY = new Float32Array(N);
	{
		const knots = []; for (let k = 0; k < 46; k++) { // spread out: take the best of a few tries
			let best, far = -1;
			for (let j = 0; j < 8; j++) { const p = [rnd()*1.3 - 0.15, rnd()*1.3 - 0.15]; let m = 9; for (const q of knots) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); if (m > far) { far = m; best = p; } }
			knots.push(best);
		}
		const lines = [];
		knots.forEach((p, k) => knots.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((m, n) => m[0] - n[0]).slice(1, 4).forEach(([, j]) => { if (j > k || rnd() < 0.3) lines.push([p, knots[j], bell()*0.05]); }));
		for (let i = 0; i < N; i++) {
			const [p, q, bend] = lines[Math.floor(rnd()*lines.length)];
			let u = rnd(); if (rnd() < 0.55) u = u < 0.5 ? u*u*u*4 : 1 - (1 - u)**3*4; // crowd towards the knots
			const loose = 0.008 + 0.03*rnd()**2, arc = Math.sin(u*Math.PI)*bend;
			webX[i] = p[0] + (q[0] - p[0])*u - (q[1] - p[1])*arc + bell()*loose;
			webY[i] = p[1] + (q[1] - p[1])*u + (q[0] - p[0])*arc + bell()*loose;
		}
	}
	// A spiral galaxy, as distance from the centre and angle.
	const galR = new Float32Array(N), galA = new Float32Array(N);
	for (let i = 0; i < N; i++) {
		if (i % 6 === 0) { galR[i] = Math.abs(bell())*0.17; galA[i] = rnd()*6.283; continue; }
		const r = 0.08 + 0.92*rnd()**0.75; galR[i] = r + bell()*0.05;
		galA[i] = Math.log(r + 0.05)*2.7 + (rnd() < 0.5 ? 0 : Math.PI) + bell()*(0.35 + 0.35*rnd());
	}

	// ---- where everything belongs ------------------------------------------

	let scene = 'sky', W = 0, H = 0, dpr = 1;
	let narrow = false, fx = 0, fy = 0, fw = 0, fh = 0;   // the clear part of the sky, beside or above the text
	let unit = 1, since = 0;                              // what 1 means in a scene, and the seconds since it began
	let sw = 0, sx = 0, wallY = 0, screenH = 0;           // the experiment, within that
	let big = 1;                                          // how large to draw the points
	let heat = 0;                              // 0: night. 1: the hot beginning.
	const HEAT = { speck: 1, hot: 1, free: 0.62, dark: 0.1 };
	const SPREAD = { hot: 1, free: 1.25, dark: 1.9 };     // space growing: the same points, further apart
	// The Big Bang: everything we can see is a round patch, squeezed to a speck and entered again.
	// tight runs from 0 (the patch fills the screen) to 1 (a speck).
	let tight = 0, zoom = 1, midX = 0, midY = 0;
	const SPECK = Math.log(260);                          // how many times smaller the speck is
	const lab = s => s === 'balls' || s === 'both' || s === 'covered' || s === 'watched';

	function resize() {
		W = innerWidth; H = innerHeight; dpr = devicePixelRatio || 1; narrow = W < 820; big = narrow ? 1.05 : Math.min(1.7, W/900);
		canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr);
		// One canvas pixel for each screen pixel, or the browser stretches the picture and blurs it.
		canvas.style.width = canvas.width/dpr + 'px'; canvas.style.height = canvas.height/dpr + 'px';
		if (narrow) { fx = W*0.05; fw = W*0.9; fy = H*0.05; fh = H*0.37; }
		else { const left = Math.max(W*0.06, 24) + Math.min(W*0.4, 540) + W*0.04; fx = left; fw = W*0.96 - left; fy = H*0.08; fh = H*0.8; }
		unit = Math.min(fw, fh)/2; sw = Math.min(fw, fh*1.25, 700); sx = fx + fw/2; screenH = fh*0.46; wallY = fy + fh*0.9;
	}

	// The scenes in scenes.js run from the moment they begin. A scene the reader scrolls to waits
	// a little first, so that the points can gather.
	let now = 0, began = 0;
	const begin = wait => { began = now + wait; if (scenes[scene]?.start) scenes[scene].start(); };
	const setScene = s => {
		if (s === scene) return;
		const stay = lab(s) && lab(scene);
		scene = s; owed = 0; count = 0; settle = 0; begin(0.8);
		if (lab(s)) { aimWave(); if (!stay) { re.fill(0); im.fill(0); } }
	};

	// Where point i belongs right now. Results go in tx, ty, tg (glow).
	let tx = 0, ty = 0, tg = 0, more = 0; // more: extra size, on top of the star's own
	function starPlace(i, t) {
		let u = a[i] + t*0.0009*(0.4 + c[i]); u -= Math.floor(u);       // a very slow drift
		tx = u*(W + 8) - 4; ty = b[i]*H;
		// a faint band, like the Milky Way: some stars gather along a slanted line
		if (i % 3 === 0) ty = H*(0.86 - 0.62*u) + d[i]*H*0.24;
		tg = (0.2 + 0.8*c[i]**3)*(1 + 0.22*Math.sin(t*(0.5 + c[i]*1.3) + i));
	}
	const landings = Float32Array.from({ length: 997 }, () => land('both'));
	const scenes = makeScenes({ N, a, b, c, d, landings,
		put(px, py, light, extra = 0) { tx = fx + fw/2 + px*unit; ty = fy + fh/2 + py*unit; tg = light; more = extra*big; },
		rest(i, t, dim) { starPlace(i, t); tg *= dim; } });

	// Squeeze a place on the screen into the patch, rounding its corners off on the way.
	function pack() {
		const u = (tx - W/2)/(W/2), v = (ty - H/2)/(H/2), R = Math.hypot(W, H)/2, round = Math.min(1, tight*7);
		const cx = u*W/2 + (u*Math.sqrt(Math.max(0, 1 - v*v/2))*R - u*W/2)*round;
		const cy = v*H/2 + (v*Math.sqrt(Math.max(0, 1 - u*u/2))*R - v*H/2)*round;
		tx = midX + cx*zoom; ty = midY + cy*zoom;
		tg += (1 - tg)*tight*0.8;
	}
	// History: where point i belongs in one era.
	function eraPlace(i, t, era) {
		if (era === 'sky') return starPlace(i, t);
		if (era in SPREAD) {
			const s = SPREAD[era], shake = era === 'hot' ? 7 : era === 'free' ? 2 : 1;
			tx = W/2 + (a[i] - 0.5)*W*1.06*s + Math.sin(t*(2 + c[i]*4) + i)*shake;
			ty = H/2 + (b[i] - 0.5)*H*1.06*s + Math.cos(t*(2 + c[i]*3) + i*2)*shake;
			const lumps = Math.sin(a[i]*17 + 1)*Math.sin(b[i]*13 + 2) + Math.sin(a[i]*31 + b[i]*23)*0.6;
			tg = era === 'hot' ? 0.55 + 0.4*c[i] : era === 'free' ? 0.42 + 0.26*lumps : 0.10 + 0.07*lumps;
			return;
		}
		if (era === 'web') {
			tx = W/2 + (webX[i] - 0.5)*Math.max(W, H*0.8)*(1 + 0.01*Math.sin(t*0.1)); ty = webY[i]*H; tg = 0.22 + 0.7*c[i]**2;
			return;
		}
		if (i % 9 === 1) return starPlace(i, t); // the galaxy, and a few nearer stars
		const R = Math.min(fw*0.56, fh*0.66), an = galA[i] + t*0.03, p = Math.cos(an)*galR[i]*R, q = Math.sin(an)*galR[i]*R*0.42 + d[i]*R*0.02;
		tx = fx + fw/2 + p*0.94 + q*0.34; ty = fy + fh/2 - p*0.34 + q*0.94; tg = 0.25 + 0.6*c[i]**2 + (galR[i] < 0.14 ? 0.25 : 0);
	}

	// History between two eras: from, to, and how far along (0..1). All three come from the scroll.
	let from = 'sky', to = 'sky', along = 0, settle = 0;
	function historyPlace(i, t) {
		if (to === 'speck') { starPlace(i, t); if (tight > 0) pack(); return; }     // squeeze tonight's sky
		if (from === 'speck') { eraPlace(i, t, along > 0 ? to : 'sky'); if (tight > 0) pack(); return; } // and come out in the hot one
		eraPlace(i, t, from); if (along === 0) return;
		const ox = tx, oy = ty, og = tg;
		eraPlace(i, t, to);
		tx = ox + (tx - ox)*along; ty = oy + (ty - oy)*along; tg = og + (tg - og)*along;
	}

	function place(i, t) {
		if (scene === 'history') return historyPlace(i, t);
		if (scene === 'sky') return starPlace(i, t);
		if (scenes[scene]) return scenes[scene](i, t, since);
		// the two-slit scenes
		let k = i - DOTS;
		if (k < 0) { starPlace(i, t); tg *= 0.3; return; } // waiting stars dim, so that landed ones stand out
		if (k < WALL) {
			// share the wall's points between its three pieces, by length
			const g0 = GAPS[0] - GAP_W/2, g1 = GAPS[0] + GAP_W/2, g2 = GAPS[1] - GAP_W/2;
			const side = 0.5 + g0, mid = g2 - g1, all = 2*side + mid; let u = k/WALL*all;
			u = u < side ? u - 0.5 : u < side + mid ? g1 + u - side : g2 + GAP_W + u - side - mid;
			tx = sx + u*sw; ty = wallY + (k % 3 - 1)*2.4; tg = 0.85; return;
		}
		if ((k -= WALL) < PLUG) {
			if (scene !== 'covered') { starPlace(i, t); tg *= 0.3; return; }
			tx = sx + (GAPS[1] + (k/PLUG - 0.5)*GAP_W)*sw; ty = wallY + (k % 5 - 2)*2.6; tg = 1; return;
		}
		if ((k -= PLUG) < RIPPLES) {
			tx = sx + rippleX(i, k)*sw; ty = wallY - 6 - rippleZ(k)/L*(wallY - fy - screenH - 20);
			tg = 0.03 + Math.max(0, re[k]*wc + im[k]*ws); if (tg > 0.95) tg = 0.95;
			return;
		}
		starPlace(i, t); tg *= 0.3;
	}
	let wc = 1, ws = 0;

	// ---- drawing ----------------------------------------------------------

	// Star colours, as real stars have them, and the same five when everything was hot.
	const COLD = [[201, 217, 255], [255, 255, 255], [255, 246, 230], [255, 226, 184], [255, 198, 148]];
	const HOT = [[255, 236, 196], [255, 206, 138], [255, 176, 96], [255, 150, 72], [255, 122, 56]];
	// Colours for scenes that need to tell things apart, or aren't about stars.
	const PALETTES = {
		warm: HOT,
		red: [[255, 190, 140], [255, 150, 104], [255, 124, 80], [255, 104, 66], [240, 88, 58]],
		gold: [[255, 236, 180], [255, 220, 140], [255, 205, 110], [245, 190, 90], [255, 228, 160]],
		two: [[150, 196, 255], [176, 210, 255], [235, 232, 224], [255, 170, 104], [255, 192, 132]],
		halo: [[255, 255, 255], [255, 240, 214], [255, 220, 172], [146, 150, 255], [122, 134, 240]],
	};
	const ink = COLD.map(q => [...q]); // the colours in use, which fade from one set to the next
	const mix = (p, q, u) => `rgb(${p.map((v, k) => Math.round(v + (q[k] - v)*u))})`;

	// A round light that fades smoothly to nothing, with no edge.
	function softLight(px, py, r, rgb, alpha) {
		const f = g.createRadialGradient(px, py, 0, px, py, r);
		for (let k = 0; k <= 6; k++) f.addColorStop(k/6, `rgba(${rgb},${alpha*(1 - k/6)**2.6})`);
		g.globalAlpha = 1; g.fillStyle = f; g.fillRect(px - r, py - r, 2*r, 2*r);
	}

	// The part of the universe we can see: hotter and brighter the smaller it gets.
	function drawPatch() {
		const R = Math.hypot(W, H)/2*zoom*1.06, bright = tight**3.5;
		softLight(midX, midY, R*1.5 + 60*tight, '255,150,70', 0.55*tight**3);
		const f = g.createRadialGradient(midX, midY, 0, midX, midY, R);
		const c = mix([8, 9, 12], [74, 27, 10], heat).slice(4, -1).split(',').map(Number), hot = mix(c, [255, 236, 205], bright).slice(4, -1);
		f.addColorStop(0, `rgb(${hot})`); f.addColorStop(0.72, `rgb(${hot})`); f.addColorStop(1, `rgba(${hot},0)`);
		g.fillStyle = f; g.fillRect(midX - R, midY - R, 2*R, 2*R);
	}

	let last = 0;
	function frame(ms) {
		requestAnimationFrame(frame);
		const dt = Math.min(0.05, (ms - last)/1000), t = calm.matches ? 0 : ms/1000; last = ms; now = t;
		if (innerWidth !== W || innerHeight !== H || devicePixelRatio !== dpr) resize();
		const still = calm.matches;
		if (scene === 'history') followScroll(dt, still);
		else { tight = 0; zoom = 1; heat = Math.max(0, heat - dt*2); }
		midX = W/2 + (fx + fw/2 - W/2)*tight; midY = H/2 + (fy + fh/2 - H/2)*tight;
		seenAge += dt;
		const act = scenes[scene], wanted = PALETTES[act?.colours] || COLD;
		since = still ? act?.still ?? 3 : Math.max(0, t - began); // when motion is off, show one telling moment
		for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) ink[k][j] += (wanted[k][j] - ink[k][j])*(still ? 1 : 1 - Math.exp(-dt*3));
		if (act) say(act.status ? act.status(since) : '');
		if (lab(scene)) {
			fire(dt);
			const k = still ? 1 : 1 - Math.exp(-dt*5);
			for (let i = 0; i < RIPPLES; i++) { re[i] += (re1[i] - re[i])*k; im[i] += (im1[i] - im[i])*k; }
			wc = Math.cos(t*3.2); ws = Math.sin(t*3.2); // crests travel away from the wall
		}

		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		g.globalAlpha = 1; g.fillStyle = zoom < 1 ? '#08090c' : mix([8, 9, 12], [74, 27, 10], heat); g.fillRect(0, 0, W, H);
		if (zoom < 1) drawPatch();

		const inLab = lab(scene), column = narrow ? 0 : inLab ? fx - W*0.02 : fx + 90, lower = narrow ? H*0.44 : H + 9;
		// History sticks closely to the scroll. Give the points a moment to gather when it starts.
		settle += dt; const hold = scene === 'history' ? Math.min(45, settle*18) : act ? Math.min(40, Math.max(0, settle - 0.4)*22) : 0;
		g.setTransform(1, 0, 0, 1, 0, 0); // the stars are drawn in screen pixels
		for (let tint = 0; tint < 5; tint++) {
			g.fillStyle = mix(ink[tint], HOT[tint], heat);
			for (let i = tint; i < N; i += 5) {
				let extra = 0; more = 0;
				if (inLab && i < count) { // landed, or on its way
					const old = age[i] += dt, lx = sx + landX[i]*sw, ly = fy + landY[i]*screenH;
					if (scene === 'balls' && old < 1.1) { // a ball has a path
						const u = old/1.1, from = wallY + fh*0.09;
						if (u < 0.35) { x[i] = sx + gapX[i]*sw*u/0.35; y[i] = from + (wallY - from)*u/0.35; }
						else { const v = (u - 0.35)/0.65; x[i] = sx + (gapX[i] + (landX[i] - gapX[i])*v)*sw; y[i] = wallY + (ly - wallY)*v; }
						glow[i] = 1; extra = 1.6;
					} else if (scene !== 'balls' && old < 0.3) glow[i] *= 0.8; // an electron has none: it goes dark...
					else { x[i] = lx; y[i] = ly; glow[i] = 0.8; extra = scene === 'balls' ? 1.5 : Math.max(0, 1.6 - old)*(count < 60 ? 2.4 : 0.5); if (count < 60) extra += 0.8; } // ...and is found
				} else {
					place(i, t); extra = more;
					const k = still ? 1 : 1 - Math.exp(-dt*(pace[i] + hold));
					if (!inLab && zoom === 1 && Math.abs(tx - x[i]) > W*0.9) x[i] = tx; // drifted off one edge, back on the other
					x[i] += (tx - x[i])*k; y[i] += (ty - y[i])*k;
					glow[i] += (tg - glow[i])*(still ? 1 : 1 - Math.exp(-dt*((tg > glow[i] ? 9 : 5) + hold)));
				}
				let v = glow[i]; const px = x[i], py = y[i];
				if (px < column) v *= Math.max(0.3, 1 - (column - px)/130); // keep it dim behind the words
				else if (py > lower) v *= Math.max(0.3, 1 - (py - lower)/60);
				if (v < 0.02 || px < -4 || px > W + 4 || py < -4 || py > H + 4) continue;
				const s = (size[i] + 0.35 + heat*0.7*zoom)*big*(1 - 0.5*tight) + extra;
				g.globalAlpha = v > 1 ? 1 : v;
				// Sharp stars: a whole number of screen pixels wide, and lined up with them.
				const wide = Math.max(1, Math.round((s < 1.7 ? s : s*1.2)*dpr)), left = Math.round(px*dpr - wide/2), top = Math.round(py*dpr - wide/2);
				if (wide < 3) g.fillRect(left, top, wide, wide);
				else { g.beginPath(); g.arc(left + wide/2, top + wide/2, wide/2, 0, 7); g.fill(); }
			}
		}
		g.setTransform(dpr, 0, 0, dpr, 0, 0);
		if (act?.over) { g.globalAlpha = Math.min(1, settle); act.over(g, since, v => fx + fw/2 + v*unit, v => fy + fh/2 + v*unit); }
		if (scene === 'watched') for (const k of [0, 1]) { // two detectors; the one that clicked is lit
			const px = sx + (GAPS[k] + (k ? 1 : -1)*(GAP_W/2 + 0.03))*sw, py = wallY - 13, lit = seen === k && count ? Math.max(0.45, 1.3 - seenAge) : 0;
			g.globalAlpha = 1; g.strokeStyle = '#ffc98a'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, 5, 0, 7); g.stroke();
			g.globalAlpha = Math.min(1, lit); g.fillStyle = '#ffc98a'; g.beginPath(); g.arc(px, py, 4, 0, 7); g.fill();
			softLight(px, py, 26, '255,201,138', Math.min(1, lit)*0.5);
		}
	}

	// ---- reading ----------------------------------------------------------

	let sections = [], eras = [];
	const head = s => (s.querySelector('h1, h2') || s).getBoundingClientRect().top;
	let current = null, when = 0, whenTo = 0; // when: 2.4 means 40% of the way from era 2 to era 3

	function read() {
		const h = innerHeight, small = innerWidth < 820, line = h*(small ? 0.82 : 0.72);
		// Each era starts to arrive once the one before has been read, and has arrived when its heading is in place.
		whenTo = 0;
		for (const s of eras.slice(1)) {
			const top = s.getBoundingClientRect().top, up = head(s) - top, start = h*0.8, end = h*(small ? 0.60 : 0.45) - up;
			whenTo += Math.max(0, Math.min(1, (start - top)/(start - end)));
		}
		let best = sections[0];
		for (const s of sections) if (head(s) < line) best = s; // the section whose heading has passed the line
		if (whenTo > 0 && !best.dataset.era && sections.indexOf(best) < sections.indexOf(eras[0])) best = eras[0];
		if (best === current) return;
		current = best;
		const was = scene; if (!best.dataset.era) say('');
		setScene(best.dataset.era ? 'history' : best.dataset.scene);
		if (scene === 'history' && was !== 'history') when = whenTo;
		target = Math.min(DOTS, +best.dataset.n || 0); if (count > target) count = 0;
		press();
	}

	function followScroll(dt, still) {
		when += (whenTo - when)*(still ? 1 : 1 - Math.exp(-dt*9)); // takes the jerks out of a mouse wheel
		if (Math.abs(whenTo - when) < 0.0005) when = whenTo;
		const k = Math.min(eras.length - 2, Math.floor(when)), u = when - k;
		from = eras[k].dataset.era; to = eras[k + 1].dataset.era; along = u*u*(3 - 2*u);
		tight = to === 'speck' ? along : from === 'speck' ? 1 - along : 0;
		zoom = Math.exp(-SPECK*tight);
		heat = (HEAT[from] || 0) + ((HEAT[to] || 0) - (HEAT[from] || 0))*along;
		say(when > 0.02 ? ageLabel(+eras[k].dataset.years, +eras[k + 1].dataset.years, along) : '');
	}

	// The line in the corner. Empty means hidden; the old words stay while they fade.
	function say(words) {
		clock.classList.toggle('on', words !== '');
		if (words && clock.textContent !== words) clock.textContent = words;
	}

	// The age of the universe between two eras. Going forward it moves in multiples, since the early
	// steps are so short. Rewinding from tonight, it runs down through the billions.
	function ageLabel(p, q, u) {
		const least = 3e-8; // a second, in years
		const y = q < p ? p*(1 - u)**4 : Math.exp(Math.log(Math.max(p, least))*(1 - u) + Math.log(Math.max(q, least))*u);
		const round = v => +v.toPrecision(v < 10 ? 1 : 2);
		if (y < 6e-8 || (q < p && y < 100)) return POLISH ? 'początek' : 'the beginning';
		if (y < 1.9e-6) return inWords(round(y*3.156e7), 'second');
		if (y < 1.1e-4) return inWords(round(y*5.26e5), 'minute');
		if (y < 2.7e-3) return inWords(round(y*8766), 'hour');
		if (y < 1) return inWords(round(y*365.25), 'day');
		if (y < 1e6) return inWords(round(y), 'year');
		if (y < 1e9) return inWords(round(y/1e6), 'million');
		return inWords(y > 13.7e9 ? 13.8 : +(y/1e9).toFixed(1), 'billion');
	}

	// Polish has separate words for one, for a few (2 to 4, 22 to 24...), for many, and for fractions.
	const POLISH = document.documentElement.lang === 'pl';
	const WORDS = POLISH ? {
		second: ['sekunda', 'sekundy', 'sekund'], minute: ['minuta', 'minuty', 'minut'], hour: ['godzina', 'godziny', 'godzin'],
		day: ['dzień', 'dni', 'dni'], year: ['rok', 'lata', 'lat'], million: ['milion lat', 'miliony lat', 'milionów lat'], billion: ['miliard lat', 'miliardy lat', 'miliardów lat', 'miliarda lat'],
	} : {
		second: ['second', 'seconds'], minute: ['minute', 'minutes'], hour: ['hour', 'hours'], day: ['day', 'days'], year: ['year', 'years'],
		million: ['million years', 'million years'], billion: ['billion years', 'billion years'],
	};
	function inWords(v, unit) {
		const w = WORDS[unit], n = v.toLocaleString(POLISH ? 'pl' : 'en');
		if (!POLISH) return `${n} ${w[v === 1 ? 0 : 1]} in`;
		const ten = v % 10, few = ten > 1 && ten < 5 && !(v % 100 > 11 && v % 100 < 15);
		return `wiek: ${n} ${v % 1 ? w[3] : v === 1 ? w[0] : few ? w[1] : w[2]}`;
	}

	function press() { for (const b of document.querySelectorAll('[data-to]')) b.setAttribute('aria-pressed', b.dataset.to === scene); }

	document.addEventListener('click', e => {
		const link = e.target.closest('a[href]'); if (link) return follow(e, link);
		const b = e.target.closest('button'); if (!b) return;
		if (b.dataset.fire) target = Math.min(DOTS, Math.max(target, count) + +b.dataset.fire);
		const to = b.dataset.to || b.dataset.again; if (!to) return;
		if (to === scene) begin(0); else setScene(to); // pressing the current one plays it again
		press();
	});

	// ---- turning pages ----------------------------------------------------
	// Every link works as a plain link. When it can, this swaps the words in place instead, so that
	// the sky carries over into the next chapter. Pages opened straight from a disk can't be
	// fetched, and simply load.

	function follow(e, link) {
		if (link.classList.contains('lang')) { if (current) link.hash = current.id; return; } // same section, other language
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.origin !== new URL(document.baseURI).origin || !link.pathname.endsWith('.html') || location.protocol === 'file:') return;
		e.preventDefault(); turnTo(link.href, true);
	}
	async function turnTo(url, forward, top = 0) {
		let page;
		try { const r = await fetch(url); if (!r.ok) throw r; page = new DOMParser().parseFromString(await r.text(), 'text/html'); }
		catch { location.href = url; return; }
		if (forward) try { history.replaceState({ top: text.scrollTop }, ''); history.pushState({ top: 0 }, '', url); } catch {} // some viewers forbid it
		document.title = page.title; text.innerHTML = page.getElementById('text').innerHTML;
		text.scrollTop = top; open();
	}
	addEventListener('popstate', e => { if (e.state) turnTo(location.href, false, e.state.top); });

	function open() {
		sections = [...text.querySelectorAll('section')]; eras = [...text.querySelectorAll('[data-era]')];
		current = null; read(); text.focus({ preventScroll: true });
	}

	resize();
	for (let i = 0; i < N; i++) { starPlace(i, 0); x[i] = tx; y[i] = ty; glow[i] = tg; }
	text.addEventListener('scroll', read, { passive: true });
	addEventListener('resize', read);
	open();
	requestAnimationFrame(frame);
	window.skyState = () => ({ scene, since, count, target, when, clock: clock.classList.contains('on') ? clock.textContent : '' }); // for checking from the console
}
