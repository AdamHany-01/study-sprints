'use strict';

(function () {
    const PLAN = window.PLAN;
    const days = PLAN.days;
    const thursday = PLAN.thursday;
    const methods = PLAN.methods;
    const dayFor = PLAN.dayFor;

    const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const view = document.getElementById('view');
    const factEl = document.getElementById('fact');

    let timerId = null;
    let state = { route: '/', which: 0, phase: 'idle', left: 0, day: null, storageOk: true };

    function cairoWeekday() {
        try {
            const short = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short' }).format(new Date());
            const index = WEEKDAYS.indexOf(short);
            return index === -1 ? new Date().getDay() : index;
        } catch (e) {
            return new Date().getDay();
        }
    }

    function cairoDate() {
        try {
            return new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'short' }).format(new Date());
        } catch (e) {
            return '';
        }
    }

    function clock(total) {
        const safe = Math.max(0, total);
        const m = Math.floor(safe / 60);
        const s = safe % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function keyFor(name) {
        return 'sprint.' + name + '.v1';
    }

    function readRecord(name) {
        try {
            return JSON.parse(window.localStorage.getItem(keyFor(name)) || '{}');
        } catch (e) {
            state.storageOk = false;
            return {};
        }
    }

    function writeRecord(name, value) {
        try {
            window.localStorage.setItem(keyFor(name), JSON.stringify(value));
            state.storageOk = true;
        } catch (e) {
            state.storageOk = false;
        }
    }

    function clearTimer() {
        if (timerId) {
            window.clearInterval(timerId);
            timerId = null;
        }
    }

    function line(label, value) {
        return '<div class="sp-line"><span class="sp-label">' + label + '</span><span class="sp-value">' + value + '</span></div>';
    }

    function freeDay(day) {
        return '<section class="group">' +
            '<p class="label">Free day</p>' +
            '<h2 class="sec">Thursday is free</h2>' +
            '<p class="muted">Nothing scheduled</p>' +
            '<p>' + day.free + '</p>' +
            '</section>';
    }

    function stuckPanel() {
        return '<div class="sp-stuck"><p>Instinct will explain the rule in three lines, looking it up rather than guessing. That is the one thing worth asking for when a question blocks you.</p></div>';
    }

    function renderToday() {
        const day = dayFor(cairoWeekday());
        state.day = day;
        if (!day.sprints.length) {
            view.innerHTML = freeDay(day);
            return;
        }
        const record = readRecord(day.name);
        const status = record[String(state.which)] || '';
        const total = day.sprints.length;
        const sprint = day.sprints[state.which];
        let html = '';

        if (status === 'done' && state.which === total - 1) {
            html += '<section class="group">' +
                '<p class="label">Day done</p>' +
                '<h2 class="sec">Both sprints finished</h2>' +
                '<p class="muted">' + day.name + '</p>' +
                '<p>That is the day. Nothing else to open, and nothing to catch up on.</p>' +
                '<div class="callout"><p class="callout-title">Next sprint</p><p>The next study day starts fresh. You do not need to look at anything else today.</p></div>' +
                '</section>';
            view.innerHTML = html;
            return;
        }

        if (status === 'done') {
            const next = day.sprints[1];
            html += '<section class="group">' +
                '<p class="label">Sprint 1 done</p>' +
                '<h2 class="sec">That is one</h2>' +
                '<p class="muted">Next: ' + next.subject + ', ' + next.minutes + ' minutes, at 2:00</p>' +
                '<p>Start the second one now if you have the time. It is the same ' + next.subject + '.</p>' +
                '<div class="sp-big"><button class="btn-primary" data-act="next">Start sprint 2</button></div>' +
                '</section>';
            view.innerHTML = html;
            wire();
            return;
        }

        if (status === 'skip') {
            html += '<section class="group">' +
                '<p class="label">Skipped</p>' +
                '<h2 class="sec">Nothing piles up</h2>' +
                '<p class="muted">' + day.name + ', sprint ' + (state.which + 1) + '</p>' +
                '<p>Skipped. It does not come back as a debt. The next study day for ' + sprint.subject + ' starts fresh.</p>' +
                (state.which === 0
                    ? '<div class="sp-big"><button class="btn-primary" data-act="next">Go to sprint 2</button></div>'
                    : '<p>That is the day finished.</p>') +
                '</section>';
            view.innerHTML = html;
            wire();
            return;
        }

        const timeLabel = state.which === 0 ? '1:30' : '2:00';

        let body = '<section class="group">' +
            '<div class="sp-subject">' + sprint.subject + '</div>' +
            '<h3 class="sub">' + sprint.task + '</h3>' +
            '<p class="muted">' + sprint.minutes + ' minutes</p>';

        if (state.phase === 'idle') {
            body += line('First move', sprint.firstAction);
            body += line('Done when', sprint.finishLine);
            body += '<div class="sp-big"><button class="btn-primary" data-act="start">Start ' + sprint.minutes + ':00</button></div>';
        } else if (state.phase === 'running') {
            body += '<div class="sp-timer" id="timer" role="timer">' + clock(state.left) + '</div>';
            body += line('Done when', sprint.finishLine);
            body += actions();
        } else if (state.phase === 'over') {
            body += '<div class="sp-timer" id="timer">0:00</div>';
            body += '<p>Time. How far did you get?</p>';
            body += actions();
        }

        if (status === 'stuck') {
            body += stuckPanel();
            if (state.which === 0) {
                body += '<div class="sp-big"><button class="btn-ghost" data-act="next">Go to sprint 2</button></div>';
            }
        }

        body += '<p class="sp-why">' + sprint.why + '</p>';
        if (!state.storageOk) {
            body += '<p class="sp-status">Not saved. This browser is blocking storage, so the ticks last only while the page is open.</p>';
        }
        body += '</section>';

        html = '<section class="group">' +
            '<h2 class="sec">' + day.name + ' &middot; ' + timeLabel + ' &middot; sprint ' + (state.which + 1) + ' of ' + total + '</h2>' +
            '</section>' + body;

        view.innerHTML = html;
        wire();
        if (state.phase === 'running') startTimer();
    }

    function actions() {
        return '<div class="sp-actions">' +
            '<button class="btn-primary" data-act="done">Done</button>' +
            '<button class="btn-secondary" data-act="stuck">Stuck</button>' +
            '<button class="btn-ghost" data-act="skip">Skip</button>' +
            '</div>';
    }

    function startTimer() {
        clearTimer();
        timerId = window.setInterval(function () {
            state.left -= 1;
            const el = document.getElementById('timer');
            if (el) el.textContent = clock(state.left);
            if (state.left <= 0) {
                clearTimer();
                state.phase = 'over';
                renderToday();
            }
        }, 1000);
    }

    function mark(value) {
        const day = state.day;
        if (!day) return;
        const record = readRecord(day.name);
        record[String(state.which)] = value;
        writeRecord(day.name, record);
        state.phase = 'over';
        clearTimer();
        renderToday();
    }

    function wire() {
        const buttons = view.querySelectorAll('[data-act]');
        for (let i = 0; i < buttons.length; i += 1) {
            const el = buttons[i];
            el.addEventListener('click', function () {
                const act = el.getAttribute('data-act');
                if (act === 'start') {
                    const sprint = state.day.sprints[state.which];
                    state.phase = 'running';
                    state.left = sprint.minutes * 60;
                    renderToday();
                } else if (act === 'done') {
                    mark('done');
                } else if (act === 'stuck') {
                    mark('stuck');
                } else if (act === 'skip') {
                    mark('skip');
                } else if (act === 'next') {
                    state.which = 1;
                    state.phase = 'idle';
                    state.left = state.day.sprints[1].minutes * 60;
                    renderToday();
                }
            });
        }
    }

    function renderMethod() {
        let html = '<section class="group">' +
            '<h2 class="sec">The method</h2>' +
            '<p>Five ways to study. Each one has a first move you can do in the next ten seconds. That is the part nobody teaches.</p>' +
            '</section>';
        methods.forEach(function (method, index) {
            html += '<section class="group">' +
                '<p class="label">Method ' + (index + 1) + '</p>' +
                '<h2 class="sec">' + method.name + '</h2>' +
                '<p>' + method.what + '</p>' +
                line('First move', method.firstMove) +
                '<p class="sp-why">Where it goes: ' + method.where + '</p>' +
                '</section>';
        });
        html += '<section class="group">' +
            '<h2 class="sec">When you do not want to start</h2>' +
            '<ul class="bullets">' +
            '<li>Two minutes counts. Start the timer, do two minutes, and you are allowed to stop. You almost never will.</li>' +
            '<li>Phone in another room, not face down next to you. Face down is still in the room.</li>' +
            '<li>One page, one question, one tab. If the thing on the desk is the whole subject, you will not start.</li>' +
            '<li>The timer is on this page, not in your head. You do not have to watch it.</li>' +
            '</ul>' +
            '</section>';
        view.innerHTML = html;
    }

    function renderWeek() {
        const today = cairoWeekday();
        let html = '<section class="group">' +
            '<h2 class="sec">The week</h2>' +
            '<p>Six study days, two sprints each. The first is twenty minutes on the work that was set, or on the lesson itself when nothing was. The second is always the same: close it and reproduce it from memory. Thursday is empty.</p>' +
            '<p>Each day says which lesson its sprints are for, and Friday sits at the end because it is the day before Saturday\'s lessons. The week loops.</p>' +
            '</section>';
        days.forEach(function (day) {
            html += '<section class="group">' +
                '<p class="label">' + (day.weekday === today ? 'Today' : 'Study day') + '</p>' +
                '<h2 class="sec">' + day.name + '</h2>' +
                line('Sprints are', '<strong>' + day.forLesson + '</strong>') +
                line('On that day', day.dayLessons);
            day.sprints.forEach(function (sprint, index) {
                html += line(index === 0 ? '1:30' : '2:00',
                    '<strong>' + sprint.subject + '.</strong> ' + sprint.task + ' (' + sprint.minutes + ' min). ' + sprint.finishLine);
            });
            html += '</section>';
        });
        html += '<section class="group">' +
            '<p class="label">Free day</p>' +
            '<h2 class="sec">' + thursday.name + '</h2>' +
            '<p>' + thursday.free + '</p>' +
            '</section>';
        view.innerHTML = html;
    }

    function route() {
        const hash = window.location.hash.replace(/^#/, '') || '/';
        clearTimer();
        state.route = hash;
        state.which = 0;
        state.phase = 'idle';
        const links = document.querySelectorAll('.nav a');
        for (let i = 0; i < links.length; i += 1) {
            const el = links[i];
            if (el.getAttribute('data-route') === hash) {
                el.setAttribute('aria-current', 'page');
            } else {
                el.removeAttribute('aria-current');
            }
        }
        if (hash === '/method') {
            renderMethod();
        } else if (hash === '/week') {
            renderWeek();
        } else {
            renderToday();
        }
        window.scrollTo(0, 0);
    }

    factEl.textContent = cairoDate();
    window.addEventListener('hashchange', route);
    route();

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./sw.js').catch(function () {});
        });
    }
})();
