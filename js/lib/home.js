mixins.home = {
    mounted() {
        let background = this.$refs.homeBackground;
        let images = background.dataset.images.split(",");
        let id = Math.floor(Math.random() * images.length);
        background.style.backgroundImage = `url('${images[id]}')`;
        this.menuColor = true;
    },
    methods: {
        homeClick() {
            window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
        },
    },
};

/* ===== lgb homepage refresh: typing hero + dynamic starfield ===== */
(function () {
    "use strict";
    var reduced = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function dedupeMenu() {
        ["#desktop-menu", "#mobile-menu .items"].forEach(function (sel) {
            var nav = document.querySelector(sel);
            if (!nav) return;
            var seen = {};
            nav.querySelectorAll("a").forEach(function (a) {
                var key = a.getAttribute("href") + "|" +
                    (a.textContent || "").replace(/\s+/g, " ").trim();
                if (seen[key]) a.remove();
                else seen[key] = true;
            });
        });
    }

    function typeTitle(el, text, done) {
        var i = 0;
        el.innerHTML = '<span class="lgb-cursor">|</span>';
        (function step() {
            i += 1;
            el.innerHTML = text.slice(0, i) +
                '<span class="lgb-cursor">|</span>';
            if (i < text.length) setTimeout(step, reduced ? 0 : 190);
            else if (done) setTimeout(done, reduced ? 0 : 350);
        })();
    }

    function rotateSubtitle(el, phrases) {
        var p = 0, i = 0, deleting = false;
        (function step() {
            var text = phrases[p];
            i += deleting ? -1 : 1;
            el.innerHTML = text.slice(0, i) +
                '<span class="lgb-cursor">|</span>';
            var wait = deleting ? 36 : 92;
            if (!deleting && i === text.length) {
                wait = 1900; deleting = true;
            } else if (deleting && i === 0) {
                deleting = false;
                p = (p + 1) % phrases.length;
                wait = 420;
            }
            setTimeout(step, reduced ? 0 : wait);
        })();
    }

    function starfield(head) {
        /* Aurora flow background: drifting colour blobs + soft rising
           particles, gentle mouse parallax. Light-theme friendly. */
        var canvas = document.createElement("canvas");
        canvas.className = "lgb-stars";
        canvas.setAttribute("aria-hidden", "true");
        head.appendChild(canvas);
        var ctx = canvas.getContext("2d");
        var w = 0, h = 0, mx = 0, my = 0, tx = 0, ty = 0;
        var blobs = [
            { c: "59,130,246",  r: .55, sx: .22, sy: .30, ax: .16, ay: .12, sp: .00016, ph: 0 },
            { c: "236,72,153",  r: .48, sx: .80, sy: .22, ax: .14, ay: .16, sp: .00013, ph: 2.1 },
            { c: "139,92,246",  r: .52, sx: .62, sy: .78, ax: .18, ay: .10, sp: .00011, ph: 4.2 },
            { c: "20,184,166",  r: .42, sx: .18, sy: .82, ax: .12, ay: .14, sp: .00019, ph: 1.3 },
            { c: "251,191,36",  r: .34, sx: .92, sy: .68, ax: .10, ay: .12, sp: .00015, ph: 5.4 }
        ];
        var dots = [];
        function resize() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = head.clientWidth; h = head.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.min(90, Math.floor(w * h / 16000));
            dots = Array.from({ length: count }, function () {
                return {
                    x: Math.random() * w, y: Math.random() * h,
                    r: Math.random() * 2 + .6,
                    s: Math.random() * .3 + .06,
                    phase: Math.random() * Math.PI * 2,
                    depth: Math.random() * .8 + .2
                };
            });
        }
        function draw(t) {
            mx += (tx - mx) * .04; my += (ty - my) * .04;
            ctx.clearRect(0, 0, w, h);
            ctx.globalCompositeOperation = "source-over";
            blobs.forEach(function (b) {
                var x = (b.sx + Math.sin(t * b.sp + b.ph) * b.ax) * w + mx * 26 * b.r;
                var y = (b.sy + Math.cos(t * b.sp * 1.3 + b.ph) * b.ay) * h + my * 20 * b.r;
                var rad = Math.max(w, h) * b.r;
                var g = ctx.createRadialGradient(x, y, 0, x, y, rad);
                g.addColorStop(0, "rgba(" + b.c + ",.34)");
                g.addColorStop(.55, "rgba(" + b.c + ",.14)");
                g.addColorStop(1, "rgba(" + b.c + ",0)");
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            });
            var palette = ["47,127,224", "224,91,181", "123,108,240", "20,184,166"];
            dots.forEach(function (d) {
                var tw = .4 + .6 * Math.abs(Math.sin(t / 1100 + d.phase));
                var rgb = palette[Math.floor(d.phase * 10) % palette.length];
                ctx.beginPath();
                ctx.arc(d.x + mx * 14 * d.depth, d.y + my * 10 * d.depth,
                        d.r, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(" + rgb + "," + (.75 * tw) + ")";
                ctx.shadowColor = "rgba(" + rgb + ",.85)";
                ctx.shadowBlur = 9 * tw;
                ctx.fill();
                if (!reduced) {
                    d.y -= d.s;
                    d.x += Math.sin(t / 1800 + d.phase) * .07;
                    if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; }
                }
            });
            ctx.shadowBlur = 0;
            if (!reduced) requestAnimationFrame(draw);
        }
        resize();
        window.addEventListener("resize", resize);
        if (!reduced) {
            head.addEventListener("pointermove", function (e) {
                var r = head.getBoundingClientRect();
                tx = (e.clientX - r.left) / r.width - .5;
                ty = (e.clientY - r.top) / r.height - .5;
            });
        }
        requestAnimationFrame(draw);
    }

    function revealCards() {
        var cards = document.querySelectorAll(".board-card, .board-lead");
        if (!("IntersectionObserver" in window) || reduced) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    e.target.classList.add("lgb-visible");
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.08 });
        cards.forEach(function (c) {
            c.classList.add("lgb-reveal");
            io.observe(c);
        });
    }

    function init() {
        var head = document.getElementById("home-head");
        if (!head || head.dataset.lgbRefresh) return false;
        var title = head.querySelector(".wrap h1");
        var oldSub = document.getElementById("typed-subtitle");
        if (!title || !oldSub) return false;
        head.dataset.lgbRefresh = "1";

        dedupeMenu();
        starfield(head);
        revealCards();

        var sub = document.createElement("h3");
        sub.id = "typed-subtitle";
        oldSub.replaceWith(sub);
        var quote = head.querySelector(".wrap h5");
        if (quote) quote.style.display = "none";

        typeTitle(title, "lgb的小站", function () {
            rotateSubtitle(sub, [
                "当我猜到谜底，才发现一切都已过去",
                "岁月已换了谜底 —— 席慕容《谜题》",
                "CTF · Web 安全 · 学习笔记",
                "把每一次踩坑，都写成下一次的捷径"
            ]);
        });
        return true;
    }

    var tries = 0;
    (function wait() {
        if (init() || ++tries > 40) return;
        setTimeout(wait, 250);
    })();
})();
