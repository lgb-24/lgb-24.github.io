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
        var canvas = document.createElement("canvas");
        canvas.className = "lgb-stars";
        canvas.setAttribute("aria-hidden", "true");
        head.appendChild(canvas);
        var ctx = canvas.getContext("2d");
        var stars = [], w = 0, h = 0;
        function resize() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = head.clientWidth; h = head.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.min(170, Math.floor(w * h / 10000));
            stars = Array.from({ length: count }, function () {
                return {
                    x: Math.random() * w, y: Math.random() * h,
                    r: Math.random() * 2.3 + 0.6,
                    s: Math.random() * 0.35 + 0.08,
                    phase: Math.random() * Math.PI * 2
                };
            });
        }
        function draw(t) {
            ctx.clearRect(0, 0, w, h);
            stars.forEach(function (st) {
                var tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 900 + st.phase));
                ctx.beginPath();
                ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
                var palette = ["47,127,224", "224,91,181", "123,108,240", "20,184,166"];
                var rgb = palette[Math.floor(st.phase * 10) % palette.length];
                ctx.fillStyle = "rgba(" + rgb + "," + (0.85 * tw) + ")";
                ctx.shadowColor = "rgba(" + rgb + ",.9)";
                ctx.shadowBlur = 8 * tw;
                ctx.fill();
                if (!reduced) {
                    st.y -= st.s;
                    st.x += Math.sin(t / 1600 + st.phase) * 0.08;
                    if (st.y < -4) { st.y = h + 4; st.x = Math.random() * w; }
                }
            });
            if (!reduced) requestAnimationFrame(draw);
        }
        resize();
        window.addEventListener("resize", resize);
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
