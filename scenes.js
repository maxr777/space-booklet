// What the points act out, scene by scene.
//
// A scene is a function (i, t, s) that says where point i belongs: i is the point's number,
// t the time in seconds, s the seconds since the scene began (or its button was pressed).
// It answers by calling put(x, y, glow, extraSize). x and y run from -1 to 1 across the clear
// part of the sky, whatever the screen. rest(i, t, dim) leaves a point as an ordinary star.
//
// Extras a scene can have: .colours (a palette from sky.js), .start() run when it begins,
// .status(s) for the line of text in the corner, .over(g, s, X, Y) to draw on top.
function makeScenes({ N, a, b, c, d, put, rest, landings }) {
	const { sin, cos, sqrt, abs, min, max, floor, exp, PI, hypot } = Math, TAU = 2*PI;
	const S = {};
	const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;
	const ease = v => { v = clamp(v); return v*v*(3 - 2*v); };
	const mix = (p, q, u) => p + (q - p)*u;
	const hash = n => { const v = sin(n*127.1 + 11.7)*43758.5453; return v - floor(v); };
	const twinkle = (i, t) => 0.8 + 0.2*sin(t*(0.8 + c[i]*2) + i);

	// ---- shapes used by several scenes ----

	// a filled ball of radius r at (x, y), brighter in the middle
	const ball = (i, x, y, r, glow = 0.8, size = 0) => { const q = r*sqrt(a[i]), an = b[i]*TAU; put(x + q*cos(an), y + q*sin(an), glow, size); };
	const ring = (i, x, y, r, glow = 0.8, thick = 0.01, flat = 1) => { const an = a[i]*TAU, q = r + d[i]*thick; put(x + q*cos(an), y + q*sin(an)*flat, glow); };

	// a flat sheet seen at an angle; h(x, z) lifts it. x and z run from -1 to 1
	const COLS = 90, ROWS = 60;
	function sheet(i, t, h, glow = 0.62) {
		if (i >= COLS*ROWS) return rest(i, t, 0.25);
		const x = (i % COLS)/(COLS - 1)*2 - 1, z = floor(i/COLS)/(ROWS - 1)*2 - 1, up = h(x, z), near = 0.78 + 0.22*z;
		put(x*near*1.05, 0.12 + z*0.46 - up, glow*(0.5 + 0.25*(z + 1)) + clamp(up*2.2, -0.2, 0.55));
	}
	const ripple = (r, s, speed = 0.6) => { const u = r - s*speed; return 0.16*cos(u*26)*exp(-u*u*60)/(1 + r*1.5); };

	// a dial: a ring with a hand at angle an
	function dial(k, x, y, r, an, glow = 0.7) {
		if (k < 60) return put(x + r*cos(k/60*TAU), y + r*sin(k/60*TAU), glow*0.55);
		const u = (k - 60)/30; put(x + r*0.8*u*sin(an), y - r*0.8*u*cos(an), glow);
	}

	// a spiral galaxy, seen at a tilt. turn is how far it has spun
	const armR = new Float32Array(N), armA = new Float32Array(N);
	for (let i = 0; i < N; i++) {
		if (i % 6 === 0) { armR[i] = abs(d[i])*0.32; armA[i] = a[i]*TAU; continue; }
		const r = 0.08 + 0.92*a[i]**0.75; armR[i] = r;
		armA[i] = Math.log(r + 0.05)*2.7 + (b[i] < 0.5 ? 0 : PI) + d[i]*(0.45 + 0.4*c[i]);
	}
	const spot = [0, 0];
	function inGalaxy(i, turn, size = 1) {
		const an = armA[i] + turn, p = cos(an)*armR[i]*size, q = sin(an)*armR[i]*size*0.45 + (hash(i) - 0.5)*0.03;
		spot[0] = p*0.94 + q*0.34; spot[1] = -p*0.34 + q*0.94;
	}

	// a loose lattice of little galaxies
	const G = 15, PER = 28;
	const cell = i => floor(i/PER) % (G*G), cellX = k => (k % G) - 7 + (hash(k) - 0.5)*0.7, cellY = k => floor(k/G) - 7 + (hash(k + 999) - 0.5)*0.7;
	function lattice(i, t, scale, ox, oy, lit, dim = 1) { // (ox, oy) is the cell that stays put
		const k = cell(i); if (i >= G*G*PER) return rest(i, t, 0.12);
		const x = ox*0.2 + (cellX(k) - ox)*scale, y = oy*0.2 + (cellY(k) - oy)*scale;
		const edge = clamp((1.08 - max(abs(x), abs(y)))*7), me = k === lit;
		const an = b[i]*TAU + t*0.3, r = 0.022*sqrt(a[i])*(me ? 1.7 : 1);
		put(x + r*cos(an), y + r*sin(an)*0.6, edge*(me ? 1 : 0.55)*dim, me ? 1 : 0);
	}

	// ---- Part 1: time and space ----

	// A lamp flashes in the middle of a carriage. v is the carriage's speed, light goes at 0.5.
	function carriage(i, t, s, v) {
		const T = s % 5.2, HALF = 0.55, LIGHT = 0.5, FLASH = 0.5;
		const mid = v ? -0.4 + v*T : 0, x0 = v ? -0.4 + v*FLASH : 0, go = T - FLASH;
		const back = HALF/(LIGHT + v), front = HALF/(LIGHT - v);
		if (i < 1300) { // the carriage
			const u = i/1300*2.9; let x, y, hit = 0;
			if (u < 1.1) { x = -HALF + u; y = -0.3; } else if (u < 2.2) { x = -HALF + u - 1.1; y = 0.3; }
			else if (u < 2.55) { x = -HALF; y = (u - 2.2)/0.35*0.6 - 0.3; hit = go > back ? 1 : 0; }
			else { x = HALF; y = (u - 2.55)/0.35*0.6 - 0.3; hit = go > front ? 1 : 0; }
			return put(mid + x + (hit ? d[i]*0.02 : 0), y + d[i]*0.008, hit ? 1 : 0.5, hit ? 1.6 : 0);
		}
		if (i < 1420) { const w = i % 4; return ring(i, mid + [-0.4, -0.25, 0.25, 0.4][w], 0.37, 0.05, 0.5, 0.006); }
		if (i < 1470) return ball(i, mid, -0.04, 0.02, go > 0 && go < 0.3 ? 1 : 0.55, 1);
		if (i < 1950) { // the light, going both ways
			const left = i % 2 === 0, far = left ? back : front;
			if (go < 0) return put(mid, -0.04, 0);
			return put(x0 + (left ? -1 : 1)*LIGHT*min(go, far) + d[i]*0.012, -0.04 + (b[i] - 0.5)*0.46*min(1, go*3), go > far ? 0 : 0.95, 0.6);
		}
		if (i < 2250) { let u = (i - 1950)/300*2.2 + (v ? 0 : 1 - (t*0.28) % (2.2/30)); return put(u - 1.1 + (v ? 0 : -1), 0.45 + (i % 2)*0.02, 0.4); }
		rest(i, t, 0.3);
	}
	S.train = (i, t, s) => carriage(i, t, s, 0);
	S.platform = (i, t, s) => carriage(i, t, s, 0.28);

	// Space and time as a stack of frames, with "now" sweeping through.
	S.slices = (i, t) => {
		const n = 13, k = i % n; if (i >= 5200) return rest(i, t, 0.25);
		const x = (k/(n - 1) - 0.5)*1.5, u = (a[i] - 0.5)*0.42, v = (b[i] - 0.5)*1.1, edge = i % 3 === 0;
		const eu = edge ? (i % 2 ? (hash(i) < 0.5 ? -0.21 : 0.21) : u) : u, ev = edge ? (i % 2 ? v : (hash(i) < 0.5 ? -0.55 : 0.55)) : v;
		const now = abs(k - (t*0.9) % (n + 1));
		put(x + eu, ev - eu*0.55, (edge ? 0.35 : 0.12) + 0.65*clamp(1 - now), now < 0.6 ? 0.5 : 0);
	};

	const ORBITS = [0.28, 0.48, 0.7, 0.94];
	function planets(i, t, s, gone) {
		const front = gone ? max(0, s - 0.4)*0.24 : 0; // how far the news has got
		if (i < 900) return ball(i, 0, 0, 0.09, gone && s > 0.4 ? 0 : 0.95, 0.8);
		if (i < 1300) { // the planets themselves
			const k = i % 4, R = ORBITS[k], w = 0.16/R**1.5, T = gone ? s : 0, base = t - T;
			const tr = 0.4 + R/0.24, on = !gone || s < tr, an = k*2 + w*(on ? t : base + tr), off = on ? 0 : (s - tr)*w*R;
			return ball(i, R*cos(an) - off*sin(an), R*sin(an) + off*cos(an), 0.028 + 0.006*k, on ? 0.95 : 0.4, 0.5);
		}
		if (i < 3300) { const k = i % 4, R = ORBITS[k]; return ring(i, 0, 0, R, gone && front > R ? 0.05 : 0.2, 0.003); }
		if (i < 4300 && gone) return ring(i, 0, 0, front, front > 0 && front < 1.15 ? 0.55 : 0, 0.02);
		rest(i, t, 0.4);
	}
	S.solar = (i, t, s) => planets(i, t, s, false);
	S.sunoff = (i, t, s) => planets(i, t, s, true);

	S.ship = (i, t) => {
		if (i < 420) { const u = a[i]; return put(0.2 - u*0.34 + 0, (b[i] - 0.5)*0.13*sqrt(u)*(u > 0.85 ? 1.7 : 1), 0.9); }
		if (i < 700) { const u = (a[i] + t*(1 + c[i])) % 1; return put(-0.15 - u*0.3, d[i]*0.05*(1 + u), 0.8*(1 - u)); }
		if (i > 4500) return rest(i, t, 0.35);
		const speed = 0.15 + 1.1*c[i]**2, u = (a[i] - t*speed*0.5) % 1, x = (u < 0 ? u + 1 : u)*2.2 - 1.1;
		put(x, b[i]*2 - 1, (0.15 + 0.6*c[i]**2)*clamp((1.1 - abs(x))*6));
	};

	S.clocks = (i, t, s) => {
		const k = floor(i/90), col = k % 4, row = floor(k/4); if (k >= 16) return rest(i, t, 0.3);
		dial(i % 90, (col - 1.5)*0.5, (row - 1.5)*0.52, 0.19, s*0.9*(1 + (3 - row)*0.09), 0.9);
	};

	S.falling = (i, t, s) => {
		const T = s % 5, y = min(0.72, -0.72 + 0.32*max(0, T - 0.7)**2);
		if (i < 800) return ball(i, 0, y, 0.085, 0.95, 0.5);
		if (i < 830) return put(0.012 + a[i]*0.03, y - 0.085 - a[i]*0.06, 0.8);
		if (i < 1300) return put(a[i]*2 - 1, 0.82 + b[i]*0.02, 0.6);
		if (i < 5300) { // rows that beat more slowly towards the ground
			const row = i % 16, up = 1 - row/15, x = (a[i]*2 - 1), beat = 0.5 + 0.5*cos(t*(1 + up*1.6));
			return put(x, -0.9 + row*0.11, 0.05 + 0.24*beat**3);
		}
		rest(i, t, 0.25);
	};

	S.dip = (i, t) => {
		if (i >= 6200 && i < 6700) return ball(i, 0, 0.36, 0.1, 1, 0.8);
		if (i >= 6700 && i < 6900) { const u = (a[i] + t*0.18) % 1, x = u*2.2 - 1.1; return put(x, -0.18 + 0.2*exp(-x*x*5) + 0.12*clamp(x), 0.95*clamp((1 - abs(x))*6), 0.6); }
		sheet(i, t, (x, z) => -0.42/(1 + 14*(x*x + z*z)));
	};

	// ---- Part 2: matter ----

	const cloud = (i, t, r, glow = 0.5) => { const q = r*sqrt(-2*Math.log(a[i] + 1e-4))*0.62, an = b[i]*TAU + t*(c[i] - 0.5)*0.4; put(q*cos(an), q*sin(an), glow*twinkle(i, t)); };
	S.blur = (i, t) => i < 5000 ? cloud(i, t, 0.55 + 0.04*sin(t*0.7)) : rest(i, t, 0.25);
	S.pinned = (i, t, s) => { const T = s % 4.6; i < 5000 ? cloud(i, t, 0.035 + max(0, T - 1.3)*0.75, clamp(1 - (T - 1.3)*0.24, 0, 1)) : rest(i, t, 0.25); };
	S.atom = (i, t) => {
		if (i < 160) return ball(i, 0, 0, 0.022, 1, 0.6);
		if (i > 5200) return rest(i, t, 0.25);
		const q = -Math.log(a[i]*0.98 + 0.02)*0.24, an = b[i]*TAU + t*(c[i] - 0.5); put(q*cos(an), q*sin(an), 0.5*twinkle(i, t*3));
	};
	S.tunnel = (i, t, s) => {
		if (i < 900) return put(0.05 + b[i]*0.09, a[i]*1.5 - 0.75, 0.6);
		if (i > 4200) return rest(i, t, 0.25);
		const T = s % 4.8, through = hash(i) < 0.1, y = d[i]*0.42; let x = -0.95 + T*0.52 + (a[i] - 0.5)*0.55;
		if (x > 0.05) x = through ? x + 0.09 : 0.1 - x;
		put(x, y, 0.7*clamp((1.05 - abs(x))*5));
	};
	const starBall = (i, t, r, n = 5000) => { if (i >= n) return rest(i, t, 0.3); const q = r*sqrt(a[i])*(1 + 0.03*sin(t*2 + i)), an = b[i]*TAU + t*0.08; put(q*cos(an), q*sin(an), 0.55 + 0.4*c[i], 0.4); };
	S.star = (i, t) => starBall(i, t, 0.42); S.star.colours = 'warm';

	// The game: 1,000 rounds stack up in a box, with a line at 75%.
	let won = [], rounds = 0;
	const deal = p => () => { rounds = 1000; won = []; let w = 0; for (let k = 0; k <= 1000; k++) { won.push(w); if (Math.random() < p) w++; } };
	const played = s => min(rounds, floor(max(0, s - 0.4)*230));
	const game = (i, t, s) => {
		const wins = won[played(s)] || 0, W = 0.62;
		if (i < 3000) { const k = floor(i/3); if (k >= wins) return rest(i, t, 0.15); const col = k % 40, row = floor(k/40); return put((col + 0.5)/40*2*W - W + d[i]*0.008, 0.9 - (row + 0.5)/25*1.7 + (hash(i) - 0.5)*0.02, 0.85, 0.4); }
		if (i < 3700) { const u = (i - 3000)/700*4.64; return u < 1.7 ? put(-W - 0.03, 0.9 - u, 0.35) : u < 3.4 ? put(W + 0.03, 0.9 - (u - 1.7), 0.35) : put(-W + (u - 3.4), 0.93, 0.35); }
		if (i < 4000) return put((i - 3700)/300*2*(W + 0.14) - W - 0.14, 0.9 - 0.75*1.7, 1, 0.5);
		rest(i, t, 0.25);
	};
	game.over = (g, s, X, Y) => { g.fillStyle = '#ebe8e0'; g.font = '16px Literata, Georgia, serif'; g.textAlign = 'left'; g.fillText('75%', X(0.68), Y(0.9 - 0.75*1.7) - 9); };
	game.status = s => { const n = played(s); return n ? `${won[n]} / ${n.toLocaleString(document.documentElement.lang)}  ·  ${Math.round(won[n]/n*100)}%` : ''; };
	S.game = (i, t, s) => game(i, t, s); S.gameq = (i, t, s) => game(i, t, s);
	Object.assign(S.game, { start: deal(0.75), over: game.over, status: game.status });
	Object.assign(S.gameq, { start: deal(0.8536), over: game.over, status: game.status });

	S.pair = (i, t) => {
		const side = i % 2 ? 1 : -1; if (i > 4200) return rest(i, t, 0.3);
		if (i < 900) { const x = a[i]*2 - 1; return put(x*0.62, 0.05*sin(x*18 + t*2)*(1 - x*x), 0.12 + 0.25*max(0, sin(x*9 - t*3))); }
		const an = b[i]*TAU + side*t*0.8, r = 0.2*sqrt(a[i]); put(side*0.68 + r*cos(an), r*sin(an)*(0.75 + 0.25*sin(t + side)), 0.35 + 0.6*c[i]);
	};

	S.collapse = (i, t, s) => {
		if (i > 4500) return rest(i, t, 0.25);
		const n = floor(s/4.4), T = s - n*4.4; if (T < 2.4) return cloud(i, t, 0.1 + 0.5*ease(T/1.4));
		const q = 0.4*sqrt(hash(n + 5)), an = hash(n + 77)*TAU; i < 260 ? ball(i, q*cos(an), q*sin(an), 0.018, 1, 0.8) : put(q*cos(an), q*sin(an), 0);
	};

	// A tree that forks again and again. Each point runs along its own route.
	S.branch = (i, t, s) => {
		if (i > 6000) return rest(i, t, 0.25);
		const DEEP = 6, grown = min(1, s*0.22), u = c[i]*grown*DEEP, k = min(DEEP - 1, floor(u)); let y = 0, gap = 0.48;
		for (let j = 0; j < k; j++) { y += (hash(i*7 + j) < 0.5 ? -1 : 1)*gap; gap *= 0.5; }
		if (k > 0 || u > 0) y += (hash(i*7 + k) < 0.5 ? -1 : 1)*gap*ease(u - k);
		put(-0.95 + u/DEEP*1.9, y*0.95 + d[i]*0.008, 0.35 + 0.5*max(0, sin(u*3 - t*2.5)));
	};

	// Particles carried by a wave: through a slit, then steered into stripes.
	S.pilot = (i, t) => {
		if (i < 420) { const u = i/420*1.72 - 0.86, x = u < -0.35 ? u - 0.12 : u < 0.35 ? u : u + 0.12; return put(x*0.95, 0.72 + (i % 3)*0.01, 0.85); }
		if (i > 5200) return rest(i, t, 0.25);
		const gap = b[i] < 0.5 ? -0.39 : 0.39, end = abs(landings[i % landings.length])*2*Math.sign(gap), u = (a[i] + t*0.07) % 1;
		const from = gap + (c[i] - 0.5)*0.1, w = ease(u*1.25), path = mix(from, end, w);
		put(path + 0.012*sin(u*40 + i), 0.72 - u*1.6, 0.55*clamp(u*12)*clamp((1 - u)*10));
	};

	S.field = (i, t, s) => { const T = s % 5; sheet(i, t, (x, z) => ripple(hypot(x, z*0.8), T) + 0.006*sin(x*30 + t*2 + z*20)); };
	S.smash = (i, t, s) => {
		const T = s % 5, go = T - 1.1; if (i > 3600) return rest(i, t, 0.25);
		if (go < 0) { const side = i % 2 ? 1 : -1; return ball(i, -side*go*0.95, 0, 0.045, 1, 0.4); }
		const k = i % 34, an = hash(k)*TAU, curl = (hash(k + 50) - 0.5)*3.4, far = min(1.15, go*(0.35 + hash(k + 9)*0.8)), u = c[i]*far;
		const an2 = an + curl*u; put(u*cos(an2), u*sin(an2), clamp(1.2 - go*0.24)*(0.35 + 0.6*(u/far)));
	};
	S.proton = (i, t) => {
		if (i > 5200) return rest(i, t, 0.25);
		const quark = k => [0.3*sin(t*3.1 + k*2.09) + 0.1*sin(t*5.3 + k), 0.3*cos(t*2.7 + k*2.09) + 0.1*cos(t*4.6 + k*3)];
		const k = i % 3, p = quark(k); if (i < 700) return ball(i, p[0], p[1], 0.04, 1, 0.9);
		if (i < 3400) { const q = quark((k + 1) % 3), u = a[i], w = sin(u*PI); return put(mix(p[0], q[0], u) + d[i]*0.09*w + 0.03*sin(u*20 + t*9)*w, mix(p[1], q[1], u) + (hash(i) - 0.5)*0.16*w, 0.5); }
		const r = 0.56*sqrt(a[i]), an = b[i]*TAU + t*(1 + c[i]); put(r*cos(an) + 0.02*sin(t*11 + i), r*sin(an), 0.22);
	};
	S.proton.colours = 'warm';

	// a person, from a few rounded sticks: x1, y1, x2, y2, half-width
	const BODY = [[0, -0.7, 0, -0.68, 0.12], [0, -0.42, 0, 0.05, 0.15], [-0.17, -0.44, -0.33, 0.08, 0.05], [0.17, -0.44, 0.33, 0.08, 0.05], [-0.08, 0.1, -0.13, 0.85, 0.065], [0.08, 0.1, 0.13, 0.85, 0.065]];
	const WEIGHT = [0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5];
	function inBody(i) { const [x1, y1, x2, y2, w] = BODY[WEIGHT[i % WEIGHT.length]], an = b[i]*TAU, r = w*sqrt(a[i]), u = c[i]; spot[0] = mix(x1, x2, u) + r*cos(an); spot[1] = mix(y1, y2, u) + r*sin(an); }
	S.person = (i, t) => { if (i > 5600) return rest(i, t, 0.35); inBody(i); const [x, y] = spot; put(x + 0.012*sin(y*14 - t*3), y, 0.3 + 0.55*max(0, sin(y*9 - x*3 - t*2.4))); };

	S.vacuum = (i, t) => sheet(i, t, (x, z) => 0.018*(sin(x*37 + t*5) *sin(z*31 - t*4) + sin(x*61 - t*7 + z*17)), 0.6);
	S.plates = (i, t, s) => {
		const gap = mix(0.42, 0.05, ease((s - 0.8)/3.4)**2);
		if (i < 1800) return put((i % 2 ? 1 : -1)*(gap + 0.02 + b[i]*0.035), a[i]*1.5 - 0.75, 0.9);
		if (i > 5400) return rest(i, t, 0.2);
		const k = i % 14, y = (k - 6.5)*0.11; // ripples: plenty outside, only the short ones between
		if (i % 7 === 0) { const x = (a[i]*2 - 1)*gap; return put(x, y + 0.02*sin((x/gap + 1)*PI*(1 + k % 3))*cos(t*4 + k), 0.4); }
		const side = i % 2 ? 1 : -1, x = side*(gap + 0.07 + a[i]*(1.05 - gap)); put(x, y + 0.035*sin(x*(6 + k*2.2) - side*t*2.2), 0.4*clamp((1.08 - abs(x))*6));
	};
	S.higgs = (i, t, s) => { const T = s % 4.5; sheet(i, t, (x, z) => 0.16 + 1.3*ripple(hypot(x, z*0.8), T, 0.55), 0.75); };

	// ---- Part 3: beginnings ----

	const grow = s => 0.08 + 0.022*(s % 7);
	S.expand = (i, t, s) => lattice(i, t, grow(s), 0, 0, 112);
	S.expand2 = (i, t, s) => lattice(i, t, grow(s), cellX(144), cellY(144), 144);
	S.horizon = (i, t) => {
		if (i < 700) return ring(i, 0, 0, 0.86, 0.75, 0.006);
		if (i < 760) return ball(i, 0, 0, 0.018, 1, 0.8);
		const x = (a[i]*2 - 1)*1.35, y = (b[i]*2 - 1)*1.15, inside = hypot(x, y) < 0.86;
		put(x, y, (inside ? 0.55 : 0.09)*(0.3 + 0.7*c[i])*twinkle(i, t));
	};
	const lumps = (x, y) => sin(x*9 + 1)*sin(y*11 + 2) + 0.7*sin(x*17 - y*13) + 0.5*sin(x*29 + y*23 + 3);
	const oval = i => { const r = sqrt(a[i]), an = b[i]*TAU; spot[0] = r*cos(an)*1.02; spot[1] = r*sin(an)*0.56; };
	S.seeds = (i, t) => { if (i > 6600) return rest(i, t, 0.25); oval(i); const [x, y] = spot; put(x, y, clamp(0.32 + 0.3*lumps(x, y), 0.05, 0.95)*twinkle(i, t)); };
	S.twosides = (i, t) => { if (i > 6000) return rest(i, t, 0.25); oval(i); const [x, y] = spot, near = hypot(abs(x) - 0.82, y) < 0.13; put(x, y, near ? 0.95 : 0.2, near ? 0.6 : 0); };
	S.inflate = (i, t, s) => { const T = s % 5; const R = T < 1.4 ? 0.022 : 0.022*exp(min(4.3, (T - 1.4)*7)); if (i > 6500) return rest(i, t, 0.15); const q = R*sqrt(a[i]), an = b[i]*TAU, x = q*cos(an), y = q*sin(an); put(x, y, max(abs(x), abs(y)) > 1.15 ? 0 : 0.75 - 0.2*ease(T - 1.5)); };
	S.seeds.colours = S.twosides.colours = S.inflate.colours = 'warm';

	S.forces = (i, t) => { // one stream that splits into four
		if (i > 6000) return rest(i, t, 0.25);
		const k = i % 4, u = (a[i] + t*0.05) % 1, x = u*2 - 1; let y = 0;
		y += (k === 0 ? 0.62 : -0.21)*ease((x + 0.8)/0.45); if (k > 0) y += (k === 1 ? 0.36 : -0.18)*ease((x + 0.35)/0.4); if (k > 1) y += (k === 2 ? 0.2 : -0.2)*ease((x - 0.2)/0.4);
		put(x, y + d[i]*(0.05 - 0.02*u), 0.6*clamp(u*14)*clamp((1 - u)*14));
	};
	S.melt = (i, t) => { // everything everywhere, moving fast and in no order
		if (i > 5000) return rest(i, t, 0.25); const r = 0.8*sqrt(a[i]) + 0.05*sin(t*(3 + c[i]*4) + i), an = b[i]*TAU + 0.12*sin(t*(2 + c[i]*3) + i*2); put(r*cos(an)*1.1, r*sin(an), 0.7, 0.3);
	};
	S.freeze = (i, t) => {
		if (i > 5000) return rest(i, t, 0.25);
		if (i % 5 < 2) { const k = floor(i/5) % 144; return put(-0.86 + (k % 12)*0.062 + d[i]*0.01, -0.36 + floor(k/12)*0.066 + (hash(i) - 0.5)*0.012, 0.75); }
		const u = (a[i] + t*0.08) % 1, k = i % 7; put(0.06 + u*0.9, (k - 3)*0.12 + 0.045*sin(u*24 + k), 0.6*clamp(u*10)*clamp((1 - u)*10));
	};
	S.melt.colours = 'warm'; S.freeze.colours = 'two';

	// Matter is cold-coloured, antimatter warm. Partners share a slot of ten numbers.
	const mate = i => floor(i/5)*4 + [0, 1, -1, 1, 0][i % 5], matter = i => i % 5 < 2;
	S.pairs = (i, t) => {
		const k = floor(i/300); if (k >= 14 || i % 5 === 2) return rest(i, t, 0.3);
		const x = (k % 4 - 1.5)*0.52 + (floor(k/4) % 2)*0.12, y = (floor(k/4) - 1.4)*0.5, an = t*0.7 + k, side = matter(i) ? 1 : -1;
		ball(i, x + side*0.085*cos(an), y + side*0.085*sin(an), 0.035, 0.8);
	};
	S.annihilate = (i, t, s) => {
		if (i % 5 === 2) return rest(i, t, 0.12);
		const n = mate(i), end = 1 + hash(n)*3.4, left = matter(i) && n % 211 === 0, x = hash(n + 0.3)*2 - 1, y = hash(n + 0.6)*2 - 1;
		if (left) return put(x*0.9, y*0.9, 0.9, 1.4);
		const u = clamp(s/end), side = matter(i) ? 1 : -1, an = hash(n + 0.9)*TAU, r = 0.12*(1 - u*u);
		put(x + side*r*cos(an), y + side*r*sin(an), s > end + 0.25 ? 0 : s > end ? 1 : 0.5, s > end - 0.05 && s < end + 0.25 ? 2 : 0);
	};
	S.leftover = (i, t) => { const n = mate(i); if (!matter(i) || n % 211 !== 0) return rest(i, t, 0.06); put((hash(n + 0.3)*2 - 1)*0.9 + 0.02*sin(t*0.5 + i), (hash(n + 0.6)*2 - 1)*0.9 + 0.02*cos(t*0.4 + i), 0.9, 1.4); };
	S.pairs.colours = S.annihilate.colours = S.leftover.colours = 'two';

	S.nova = (i, t, s) => {
		if (i > 5600) return rest(i, t, 0.4); if (s < 1.2) return starBall(i, t, 0.3, 7000);
		if (s < 1.45) return starBall(i, t, 0.3*(1 - (s - 1.2)*3.4), 7000);
		const T = s - 1.45, v = 0.12 + 0.88*c[i]**0.6, r = 1.05*v*(1 - exp(-T*1.3)) + T*0.02, an = b[i]*TAU, lump = 1 + 0.11*sin(an*3 + 1) + 0.08*sin(an*7 + i % 3) + 0.07*sin(an*17);
		if (i < 60) return ball(i, 0, 0, 0.012, 1, 0.4);
		put(r*lump*cos(an), r*lump*sin(an), max(0.22, 1 - T*0.3), T < 0.4 ? 1.2 : 0);
	};
	S.nova.colours = 'warm';
	S.merge = (i, t, s) => {
		if (i > 3600) return rest(i, t, 0.35); const CRASH = 4;
		if (s < CRASH) { const side = i % 2 ? 1 : -1, r = 0.5*(1 - s/CRASH)**0.4, an = 22*(1 - (1 - s/CRASH)**0.6); return ball(i, side*r*cos(an), side*r*sin(an)*0.7, 0.032, 0.95, 0.3); }
		const T = s - CRASH, r = (0.2 + 0.8*c[i])*(1 - exp(-T*1.1)), jet = i % 4 === 0, an = jet ? (i % 8 ? -PI/2 : PI/2) + d[i]*0.22 : b[i]*TAU;
		put(r*cos(an)*(jet ? 1 : 0.8), r*sin(an)*(jet ? 1.15 : 0.5), max(0.3, 1 - T*0.25), T < 0.3 ? 2 : 0.2);
	};
	S.merge.colours = 'gold';
	S.birth = (i, t, s) => {
		const u = ease((s - 0.6)/4.2); if (i > 5400) return rest(i, t, 0.35);
		const cx = d[i]*1.3, cy = (hash(i) - 0.5)*1.3; let r, glow = 0.55;
		if (i < 1300) { r = 0.09*sqrt(a[i]); glow = 0.95; } else { r = 0.2 + 0.78*a[i]; for (const R of [0.36, 0.56, 0.8]) if (abs(r - R) < 0.07) { r = R; glow = 0.75; } }
		const planet = r === 0.36 || r === 0.56 || r === 0.8, an = (planet ? r*40 + (hash(i) - 0.5)*0.09*u + (1 - u)*b[i]*TAU : b[i]*TAU) + t*0.13/max(0.12, r)**1.5;
		put(mix(cx, r*cos(an), u), mix(cy, r*sin(an)*(i < 1300 ? 1 : 0.42), u), glow*mix(0.6, 1, u), planet ? 0.5*u : 0);
	};
	S.birth.colours = 'warm';

	S.galaxy = (i, t) => { if (i % 9 === 1) return rest(i, t, 1); inGalaxy(i, t*0.03); put(spot[0], spot[1], 0.25 + 0.6*c[i]**2 + (armR[i] < 0.14 ? 0.25 : 0)); };
	S.spin = (i, t, s) => { if (i % 5 > 2) return rest(i, t, 0.3); inGalaxy(i, t*0.32, 0.72); put(spot[0], spot[1], 0.35 + 0.6*c[i]**2); };
	S.halo = (i, t, s) => { if (i % 5 <= 2) return S.spin(i, t, s); const r = 1.08*a[i]**0.6, an = b[i]*TAU + t*0.02; put(r*cos(an), r*sin(an)*0.92, 0.85*(1.2 - r), 0.25); };
	S.spin.colours = S.halo.colours = 'halo';
	S.accelerate = (i, t, s) => { const T = s % 7; lattice(i, t, 0.1 + 0.012*T + 0.0011*exp(T*0.82), 0, 0, 112); };

	S.dials = (i, t) => { const k = floor(i/90); if (k >= 20) return rest(i, t, 0.3); dial(i % 90, (k % 5 - 2)*0.42, (floor(k/5) - 1.5)*0.5, 0.15, hash(k)*TAU + 0.05*sin(t*1.7 + k*2), 0.9); };
	const BUB = []; for (let k = 0; k < 400 && BUB.length < 22; k++) { const r = 0.06 + 0.2*hash(k + 0.1)**2, x = (hash(k + 0.2)*2 - 1)*(1 - r), y = (hash(k + 0.4)*2 - 1)*(1 - r); if (BUB.every(q => hypot(q[0] - x, q[1] - y) > q[2] + r + 0.02)) BUB.push([x, y, r]); }
	S.bubbles = (i, t, s) => {
		if (i > 6000) return rest(i, t, 0.15); const k = i % BUB.length, [x, y, r] = BUB[k], g = ease((s - hash(k + 3)*2.5)/1.6), ours = k === 4;
		if (i % 3) return ring(i, x, y, r*g, ours ? 0.95 : 0.4, 0.004);
		const q = r*g*sqrt(a[i])*0.85, an = b[i]*TAU + t*(hash(k) - 0.5); put(x + q*cos(an*(1 + k % 3)), y + q*sin(an), ours ? 0.95 : 0.1 + 0.4*hash(k + 8), ours ? 0.4 : 0);
	};
	S.bounce = (i, t, s) => { const w = abs(cos(s*0.75)), R = 0.03 + 1.0*w**0.8, q = R*sqrt(a[i]), an = b[i]*TAU; i > 6200 ? rest(i, t, 0.12) : put(q*cos(an), q*sin(an), mix(0.95, 0.4, w)); };
	S.bounce.colours = 'warm';

	// ---- Part 4: where reality breaks ----

	S.hole = (i, t) => {
		if (i < 900) return ring(i, 0, 0, 0.27, 0.9, 0.008); if (i > 5600) return rest(i, t, 0.35);
		const r = 0.34 + 0.72*a[i]**1.3, an = b[i]*TAU + t*0.22/r**1.5, x = r*cos(an), y = r*sin(an)*0.3, behind = y < 0 && hypot(x, y*1.2) < 0.27;
		put(x*0.97 + y*0.25, y - x*0.22, behind ? 0 : (0.8 - 0.45*a[i])*(1 + 0.45*sin(an + PI)*0 - 0.4*cos(an)));
	};
	S.hole.colours = 'warm';
	S.river = (i, t, s) => {
		if (i < 700) return ring(i, 0, 0, 0.24, 0.55, 0.006); if (i > 6000) return rest(i, t, 0.15);
		const u = (a[i] + t*0.13) % 1, r = 0.05 + 1.02*(1 - u)**0.62, an = b[i]*TAU + u*1.1, wave = s < 4 && abs(r - (1.05 - s*0.33)) < 0.07;
		put(r*cos(an), r*sin(an), (r < 0.24 ? 0.12 : 0.3 + 0.35*u)*clamp(u*10) + (wave ? 0.5 : 0), wave ? 0.9 : 0);
	};
	S.tuesday = (i, t) => { if (i > 5600) return rest(i, t, 0.1); const k = i % 16, u = (k/16 + t*0.055) % 1, r = 1.05*(1 - u)**1.5; ring(i, 0, 0, r, 0.6*clamp(u*8)*(0.4 + u), 0.006); };
	S.hawking = (i, t, s) => {
		const T = s % 12, left = clamp(1 - T/10), R = 0.3*left**(1/3), flash = T > 10 && T < 10.8;
		if (i < 1100) return flash ? put((T - 10)*1.3*cos(a[i]*TAU), (T - 10)*1.3*sin(a[i]*TAU), 1, 1.5) : ring(i, 0, 0, R, left > 0 ? 0.85 : 0, 0.006);
		if (i > 2600) return rest(i, t, 0.3);
		const u = (a[i] + t*0.22) % 1, an = b[i]*TAU; if (c[i] > 0.25 + 0.75*(1 - left)) return put(R*cos(an), R*sin(an), 0);
		put((R + u*0.9)*cos(an), (R + u*0.9)*sin(an), left > 0 ? 0.6*(1 - u) : 0);
	};
	S.burn = (i, t, s) => { // lines of print that go up in smoke
		if (i > 5200) return rest(i, t, 0.25);
		const row = i % 22, x = (a[i] - 0.5)*1.0, y = -0.62 + row*0.058, gap = sin(floor((a[i] + row*0.37)*17)*12.9 + row) > 0.72, go = max(0, s - 1 - (0.7 - y)*1.3 - hash(i)*0.7);
		put(x + sin(y*5 + t + b[i]*4)*0.2*min(1, go) + d[i]*0.25*go, y - go*0.42*(0.6 + c[i]), gap ? 0 : (go > 0 ? 0.65*exp(-go*0.33) : 0.7));
	};
	S.burn.colours = 'warm';

	// Two sheets joined by a tube. neck is how wide the tube is.
	function throat(i, t, neck, open = 1) {
		if (i > 5600) return rest(i, t, 0.2);
		const v = (floor(i/70)/79*2 - 1), an = (i % 70)/70*TAU + t*0.05, r = sqrt(neck*neck + (abs(v)*1.0)**2*1.05), y = Math.sign(v)*(0.62*(1 - exp(-abs(v)*5)))*1;
		const cut = neck < 0.02 && abs(v) < 0.12 ? 0 : 1; put(min(r, 1.1)*cos(an), y*open + min(r, 1.1)*sin(an)*0.24, (0.25 + 0.4*(sin(an) + 1)/2)*cut*clamp((1.1 - r)*6));
	}
	S.wormhole = (i, t, s) => {
		if (i > 5600 && i < 5800) { const u = clamp((s % 5)/4.4), v = u*2 - 1, r = sqrt(0.0196 + v*v*0.8), y = Math.sign(v)*0.62*(1 - exp(-abs(v)*5)); return ball(i, -r*0.8, y + 0.08, 0.025, u < 1 ? 1 : 0, 1); }
		throat(i, t, 0.17);
	};
	S.pinch = (i, t, s) => { const T = s % 5, k = clamp((T - 0.8)/1.6); throat(i, t, T < 4.2 ? 0.17*(1 - ease(k)) : 0.17*ease((T - 4.2)/0.8)); };
	S.warp = (i, t, s) => {
		const x0 = ((s*0.22 + 0.5) % 1.5) - 0.75;
		if (i > 5400 && i < 5700) { const u = a[i]; return put(x0 + 0.06 - u*0.12, 0.12 + (b[i] - 0.5)*0.05*u, 1, 0.5); }
		sheet(i, t, (x, z) => { const u = x - x0, q = exp(-z*z*7); return 0.3*q*(exp(-((u + 0.2)**2)*50) - exp(-((u - 0.2)**2)*50)); });
	};
	S.loop = (i, t) => { if (i > 5000) return rest(i, t, 0.25); const an = a[i]*TAU, lead = ((an - t*0.7) % TAU + TAU) % TAU; const r = 0.72 + d[i]*0.05; put(r*cos(an), r*sin(an)*0.5, 0.15 + 0.8*exp(-(TAU - lead)*1.1)); };

	S.smooth = (i, t) => sheet(i, t, (x, z) => 0.05*sin(x*3 + t*0.4)*cos(z*2.4));
	S.foam = (i, t, s) => { const k = 0.02 + 0.1*ease(s/3); sheet(i, t, (x, z) => k*(sin(x*23 + t*3 + sin(z*19 - t*2)*2) + sin(z*29 - t*4 + sin(x*31)*2)*0.8 + sin((x + z)*47 + t*6)*0.5)); };
	S.strings = (i, t) => {
		const k = i % 12, n = 2 + k % 5, R = 0.13 + 0.05*hash(k); if (i > 5000) return rest(i, t, 0.25);
		const an = a[i]*TAU, r = R*(1 + 0.32*sin(an*n + k)*sin(t*(1.5 + n*0.7) + k)); put((k % 4 - 1.5)*0.52 + r*cos(an), (floor(k/4) - 1)*0.62 + r*sin(an), 0.75);
	};
	S.weave = (i, t) => { // triangles, linked edge to edge
		if (i > 6300) return rest(i, t, 0.2); const k = i % 300, col = k % 20, row = floor(k/20), dir = floor(i/300) % 3;
		const node = (p, q) => [(p + (q % 2)*0.5 - 9.8)*0.115 + 0.03*sin(t*0.8 + p*2.1 + q*1.3), (q - 7)*0.135 + 0.03*cos(t*0.7 + p*1.7 + q*2.3)];
		const p = node(col, row), q = dir === 0 ? node(col + 1, row) : dir === 1 ? node(col + (row % 2), row + 1) : node(col - 1 + (row % 2), row + 1);
		const u = a[i]*0.0 + (floor(i/900) + 0.5)/7; put(mix(p[0], q[0], u), mix(p[1], q[1], u), u < 0.1 || u > 0.9 ? 0.95 : 0.5, u < 0.1 ? 0.7 : 0);
	};

	S.library = (i, t, s) => {
		const T = s % 7.5, full = clamp(T/3.8), gone = ease((T - 4)/0.7); if (i > 5400) return rest(i, t, 0.2);
		const k = floor(i/5400*12), y = 0.7 - k*0.12; if (i/5400 > full) return put((a[i] - 0.5)*1.3, y, 0);
		const an = a[i]*TAU; put(mix((a[i] - 0.5)*1.3, 0.3*cos(an), gone), mix(y + d[i]*0.025, 0.3*sin(an), gone), 0.65);
	};
	function globe(i, t, r) { // a turning ball: r = 1 is the surface
		const z = b[i]*2 - 1, q = sqrt(1 - z*z), an = a[i]*TAU + t*0.25; return [q*cos(an)*r, z*r, q*sin(an)*r];
	}
	S.inside = (i, t, s) => { if (i > 6000) return rest(i, t, 0.2); const p = globe(i, t, c[i]**(1/3)); put(p[0]*0.78, p[1]*0.78, i/6000 < s*0.3 ? 0.35 + 0.35*p[2] : 0); };
	S.surface = (i, t, s) => { if (i > 6000) return rest(i, t, 0.2); const p = globe(i, t, 1); put(p[0]*0.78, p[1]*0.78, (i/6000 < 0.25 + s*0.3 ? 0.4 : 0)*(1.1 + p[2]), p[2] > 0 ? 0.3 : 0); };

	// ---- Part 5: anybody out there ----

	let homeX = 0.4, homeY = 0.1;
	S.spread = (i, t, s) => {
		if (i % 9 === 1) return rest(i, t, 0.4); inGalaxy(i, 0); const [x, y] = spot, far = hypot(x - homeX, y - homeY), lit = far < (s - 0.7)*0.24 + (hash(i) - 0.7)*0.16;
		put(x, y, lit ? 0.95 : 0.2, lit ? 0.7 : 0);
	};
	S.spread.start = () => { inGalaxy(floor(Math.random()*N), 0); homeX = spot[0]; homeY = spot[1]; };
	S.quiet = (i, t) => { if (i % 9 === 1) return rest(i, t, 0.6); if (i < 40) return ball(i, 0.42, 0.06, 0.008, 1, 1.1); inGalaxy(i, 0); put(spot[0], spot[1], 0.24*(0.5 + c[i])); };
	S.filter = (i, t, s) => {
		if (i < 1500) { const k = i % 5; return put(-0.62 + k*0.34, a[i]*1.5 - 0.75, 0.32 + 0.12*(k === 2)); } if (i > 5200) return rest(i, t, 0.2);
		const T = s % 8, x = -1.05 + T*0.3 - a[i]*0.25; let stop = 9;
		for (let k = 0; k < 5; k++) if (hash(i*3 + k*17) > (k === 2 ? 0.08 : 0.55)) { stop = -0.62 + k*0.34 - 0.015; break; }
		put(min(x, stop), (b[i] - 0.5)*1.3, x > stop ? 0.8*max(0.08, 1 - (x - stop)*3) : 0.85, stop > 5 ? 1.2 : 0);
	};
	S.early = (i, t, s) => { // a year of days; we're in the first
		const k = i % 365, m = floor(k/30.5), day = floor(k - m*30.5), x = (day - 15)*0.062, y = (m - 5.5)*0.15; if (i > 3650) return rest(i, t, 0.15);
		const swept = s*70 % 520, on = k <= swept; put(x + d[i]*0.012, y + (hash(i) - 0.5)*0.02, k === 0 ? 1 : on ? 0.35 : 0.1, k === 0 ? 1.8 : 0);
	};
	S.forest = (i, t, s) => {
		if (i > 6000) return rest(i, t, 0.1); if (i < 400) { const T = s, lit = T > 0.8 && T < 3.2; return ball(i, -0.3, 0.32, lit ? 0.035 + 0.006*sin(t*20) : 0.05, lit ? 1 : 0, 0.8); }
		if (i < 520) { const u = clamp((s - 2.6)/0.6); return ball(i, mix(0.8, -0.3, u), mix(-0.5, 0.32, u), 0.01, u > 0 && u < 1 ? 1 : 0, 0.6); }
		const k = i % 46, x = (hash(k)*2 - 1)*1.05, base = -0.05 + hash(k + 60)*0.95, h = 0.5 + 0.5*hash(k + 90), u = a[i], near = s > 0.8 && s < 3.2 ? 0.55*exp(-((x + 0.3)**2 + (base - 0.32)**2)*9) : 0;
		if (i % 3 === 0) return put(x + d[i]*0.01, base - u*h*0.3, 0.2 + near); put(x + (b[i] - 0.5)*0.26*(1 - u)*(0.6 + hash(k)), base - h*(0.2 + 0.8*u), 0.17 + near);
	};
	S.forest.colours = 'warm';

	// ---- Part 6: endings ----

	const RACK = []; for (let r = 0; r < 5; r++) for (let q = 0; q <= r; q++) RACK.push([0.15 + r*0.105, (q - r/2)*0.122]);
	S.bounceballs = (i, t, s) => { // the break, forwards and then backwards
		if (i > 4000) return rest(i, t, 0.25); const T = s % 8, f = T < 4 ? T : 8 - T, go = max(0, f - 0.9), k = i % 16;
		if (k === 15) { const x = f < 0.9 ? -0.9 + f*1.05 : 0.04 - go*0.05; return ball(i, x, go*0.03, 0.05, 1, 0.5); }
		const an = (hash(k + 4) - 0.5)*4.2, v = 0.25 + 0.6*hash(k + 20), far = v*(1 - exp(-go*0.9)); let x = RACK[k][0] + far*cos(an), y = RACK[k][1] + far*sin(an);
		if (x > 0.95) x = 1.9 - x; if (abs(y) > 0.8) y = Math.sign(y)*1.6 - y; ball(i, x, y, 0.05, 0.7);
	};
	S.mix = (i, t, s) => {
		if (i % 5 === 2) { if (i > 2500) return rest(i, t, 0.1); const u = (i/2500)*4; return u < 1 ? put(u*1.8 - 0.9, -0.7, 0.4) : u < 2 ? put(u*1.8 - 2.7, 0.7, 0.4) : u < 3 ? put(-0.9, (u - 2)*1.4 - 0.7, 0.4) : put(0.9, (u - 3)*1.4 - 0.7, 0.4); }
		const T = max(0, s - 1), far = 0.33*sqrt(T), left = i % 5 < 2; let x = (left ? -a[i] : a[i])*0.87 + far*(sin(T*0.9*c[i] + i) + sin(T*0.53 + i*1.7) - sin(i) - sin(i*1.7))*0.8, y = (b[i] - 0.5)*1.34 + 0.4*far*(sin(T*0.7 + i*2.3) - sin(i*2.3));
		const fold = (v, m) => { v = ((v + m) % (4*m) + 4*m) % (4*m); return v < 2*m ? v - m : 3*m - v; }; put(fold(x, 0.88), fold(y, 0.68), 0.75, 0.2);
	};
	S.mix.colours = 'two';
	const slope = x => 0.75 - 1.25*exp(-x*x*3.2) + 0.03*sin(x*19);
	S.tidy = (i, t, s) => {
		if (i > 5200) return rest(i, t, 0.35); const T = s % 9, x = 1.05*(1 - exp(-(max(0, T - 2)**2.2)*0.05));
		if (i < 700) return ball(i, x, slope(x) - 0.1, 0.09, x > 1.02 ? 0.3 : 0.95, 0.4);
		const u = a[i]*2.1 - 1.05, y0 = slope(u); put(u, i < 2000 ? y0 : y0 + (1 - y0)*b[i]**1.5, i < 2000 ? 0.7 : 0.16);
	};
	S.fade = (i, t, s) => { const T = s % 13; lattice(i, t, 0.12*exp(T*0.42), 0, 0, 112, T < 7 ? 1 : max(0, 1 - (T - 7)*0.22)); };
	S.rip = (i, t, s) => {
		if (i % 9 === 1) return rest(i, t, 0.3); const T = s % 8, start = 1 + (1.05 - armR[i])*3.4, go = max(0, T - start); inGalaxy(i, t*0.1, 0.8 + 0.05*T*0.4); const k = exp(min(5, go*1.6)) - 1;
		const x = spot[0]*(1 + k) + d[i]*0.3*k, y = spot[1]*(1 + k) + (hash(i) - 0.5)*0.3*k; put(x, y, max(abs(x), abs(y)) > 1.2 ? 0 : 0.7);
	};
	S.crunch = (i, t, s) => { const T = s % 8, k = T < 1.5 ? 0.13 + 0.012*T : max(0.0015, 0.148*(1 - ((T - 1.5)/4.8)**2)); lattice(i, t, k, 0, 0, -1, 1.5); };
	S.crunch.colours = 'warm';
	S.decay = (i, t, s) => {
		const T = s % 7, R = max(0, T - 1)*0.3; if (i < 1600) return ring(i, 0.25, -0.1, R, T > 1 && R < 1.7 ? 0.8 : 0, 0.012);
		const x = (a[i]*2 - 1)*1.1, y = b[i]*2.1 - 1.05; put(x, y, hypot(x - 0.25, y + 0.1) < R ? 0 : (0.2 + 0.7*c[i]**2)*twinkle(i, t));
	};
	S.redgiant = (i, t, s) => { const R = 0.13 + 0.55*ease(s/7); if (i >= 5000 && i < 5480) { const k = i % 4; const q = [0.24, 0.4, 0.62, 0.95][k], an = k*2.2 + t*0.09/q**1.5; return ball(i, q*cos(an), q*sin(an), 0.014, q < R ? 0 : 0.9, 0.2); } starBall(i, t, R); };
	S.redgiant.colours = 'red';
	S.lastred = (i, t, s) => { const k = i % 70, out = 1.5 + hash(k + 2)*8 + (k === 5 ? 4 : 0), T = s % 17; if (i > 2100) return rest(i, t, T < 1 ? 0.1 : 0.02); ball(i, (hash(k)*2 - 1)*0.95, (hash(k + 0.5)*2 - 1)*0.9, 0.009, T < out ? 0.8 : 0, 0.3); };
	S.lastred.colours = 'red';
	S.empty = (i, t) => i % 900 === 7 ? put(d[i]*1.4 + 0.05*sin(t*0.1), b[i]*1.6 - 0.8, 0.35) : put(a[i]*2 - 1, b[i]*2 - 1, 0);
	S.boltz = (i, t, s) => { // static, which for one moment happens to be a face
		const T = s % 8.5, u = ease((T - 3)/0.9)*(1 - ease((T - 5.2)/0.8)), n = floor(t*9), sx = hash(i + n*0.37)*2 - 1, sy = hash(i*1.3 + n*0.71)*2 - 1; let x, y; const k = i % 10, an = a[i]*TAU;
		if (k < 4) { x = 0.52*cos(an); y = 0.68*sin(an); } else if (k < 6) { const e = i % 20 < 10 ? 1 : -1; x = e*0.2 + 0.075*cos(an)*sqrt(b[i]); y = -0.14 + 0.05*sin(an)*sqrt(b[i]); }
		else if (k < 8) { const v = a[i]*2 - 1; x = v*0.26; y = 0.26 + 0.12*(1 - v*v); } else { x = 0.03*(b[i] - 0.5) - 0.02 - 0.05*a[i]; y = -0.08 + 0.24*a[i]; }
		put(mix(a[i]*2 - 1 + sx*0.05, x + d[i]*0.012, u), mix(b[i]*2 - 1 + sy*0.05, y + (hash(i) - 0.5)*0.02, u), mix(sx > 0.35 ? 0.32 : 0.05, 0.75, u));
	};

	// The moment to show when the reader has asked for no motion (3 seconds in, unless it says so here).
	const still = { train: 1.4, platform: 1.3, sunoff: 3.6, falling: 2.3, tunnel: 2.6, game: 9, gameq: 9, collapse: 1.4, branch: 9, smash: 2.4, plates: 1.5, expand: 5, expand2: 5, annihilate: 3,
		nova: 3, merge: 5.5, birth: 6, accelerate: 5, hawking: 5, tidy: 5, bounceballs: 2.2, mix: 30, library: 3.4, inside: 9, surface: 9, early: 7, filter: 6, forest: 2, crunch: 4, redgiant: 6, lastred: 4, boltz: 4.5 };
	for (const k in still) S[k].still = still[k];
	return S;
}
