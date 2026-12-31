/**
 * Интерактивный прототип приложения «Тонус плюс»:
 * экраны и нижняя навигация, расписание по дням, фильтры прайса и SPA,
 * нижний лист записи/оформления с отправкой в ../api/booking.php,
 * локальное состояние (заявки, записи, переключатели) в localStorage.
 */
(function () {
    'use strict';

    var app = document.querySelector('[data-app]');
    if (!app) {
        return;
    }

    var STORAGE_KEY = 'tonusAppProto_v1';
    var API_URL = '../api/booking.php';
    var main = app.querySelector('[data-app-main]');
    var navItems = Array.prototype.slice.call(app.querySelectorAll('.app-nav__item'));
    var screens = Array.prototype.slice.call(app.querySelectorAll('.app-screen'));
    var toastEl = app.querySelector('[data-app-toast]');

    var weekBtns = Array.prototype.slice.call(app.querySelectorAll('[data-app-week] [data-day]'));
    var dayPanels = Array.prototype.slice.call(app.querySelectorAll('[data-day-panel]'));
    var dayNameEl = app.querySelector('[data-app-day-name]');
    var dayCountEl = app.querySelector('[data-app-day-count]');

    var segBtns = Array.prototype.slice.call(app.querySelectorAll('[data-price-loc]'));
    var priceChips = Array.prototype.slice.call(app.querySelectorAll('[data-price-group]'));
    var priceChipsWrap = app.querySelector('[data-app-chips]');
    var priceCards = Array.prototype.slice.call(app.querySelectorAll('[data-app-price-list] .a-price'));

    var spaChips = Array.prototype.slice.call(app.querySelectorAll('[data-spa-group]'));
    var spaCards = Array.prototype.slice.call(app.querySelectorAll('[data-app-spa-list] .a-price'));

    var sheet = app.querySelector('[data-app-sheet]');
    var sheetPanel = sheet.querySelector('.a-sheet__panel');
    var sheetFormWrap = sheet.querySelector('[data-sheet-form-wrap]');
    var sheetSuccess = sheet.querySelector('[data-sheet-success]');
    var sheetForm = sheet.querySelector('[data-sheet-form]');
    var sheetKicker = sheet.querySelector('[data-sheet-kicker]');
    var sheetTitle = sheet.querySelector('[data-sheet-title]');
    var sheetPrice = sheet.querySelector('[data-sheet-price]');
    var sheetNote = sheet.querySelector('[data-sheet-note]');
    var sheetName = sheet.querySelector('[data-sheet-name]');
    var sheetPhone = sheet.querySelector('[data-sheet-phone]');
    var sheetLoc = sheet.querySelector('[data-sheet-loc]');
    var sheetError = sheet.querySelector('[data-sheet-error]');
    var sheetSubmit = sheet.querySelector('[data-sheet-submit]');
    var sheetSuccessText = sheet.querySelector('[data-sheet-success-text]');
    var sheetSuccessCard = sheet.querySelector('[data-sheet-success-card]');

    var reqWrap = app.querySelector('[data-app-reqs]');
    var reqEmpty = app.querySelector('[data-app-req-empty]');
    var reqCount = app.querySelector('[data-app-req-count]');

    var locLabel = app.querySelector('[data-app-loc-label]');
    var locVariants = ['Гагарина, 36', 'пр. Октября, 41'];
    var locIndex = 0;

    var dayNames = { 1: 'Понедельник', 2: 'Вторник', 3: 'Среда', 4: 'Четверг', 5: 'Пятница', 6: 'Суббота', 7: 'Воскресенье' };
    var priceGroupsByLoc = { all: ['visits', 'unlim', 'spec', 'extra'], oct: ['oct'] };
    var priceState = { loc: 'all', group: 'all' };
    var spaState = { group: 'all' };
    var sheetCtx = null;
    var isSubmitting = false;
    var toastTimer = null;
    var closeTimer = null;

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function plural(n, forms) {
        var n10 = n % 10, n100 = n % 100;
        if (n10 === 1 && n100 !== 11) { return forms[0]; }
        if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) { return forms[1]; }
        return forms[2];
    }

    function loadState() {
        var base = { requests: [], bookings: {}, settings: { push: true, remind: true } };
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) { return base; }
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                base.requests = Array.isArray(parsed.requests) ? parsed.requests : [];
                base.bookings = parsed.bookings && typeof parsed.bookings === 'object' ? parsed.bookings : {};
                base.settings = Object.assign(base.settings, parsed.settings || {});
            }
        } catch (e) { /* localStorage может быть недоступен */ }
        return base;
    }

    var state = loadState();

    function saveState() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { /* игнорируем */ }
    }

    /* ---------- Тосты ---------- */
    function toast(text) {
        if (!toastEl) { return; }
        toastEl.textContent = text;
        toastEl.classList.add('is-show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            toastEl.classList.remove('is-show');
        }, 2600);
    }

    /* ---------- Навигация по экранам ---------- */
    function go(name) {
        var found = false;
        screens.forEach(function (screen) {
            var on = screen.getAttribute('data-screen') === name;
            screen.classList.toggle('is-active', on);
            if (on) { found = true; }
        });
        if (!found) { return; }
        navItems.forEach(function (item) {
            var on = item.getAttribute('data-nav') === name;
            item.classList.toggle('is-active', on);
            if (on) { item.setAttribute('aria-current', 'page'); } else { item.removeAttribute('aria-current'); }
        });
        if (main) {
            main.scrollTop = 0;
        }
    }

    /* ---------- Расписание ---------- */
    function selectDay(day) {
        var key = String(day);
        var activePanel = null;
        weekBtns.forEach(function (btn) {
            var on = btn.getAttribute('data-day') === key;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        dayPanels.forEach(function (panel) {
            var on = panel.getAttribute('data-day-panel') === key;
            panel.hidden = !on;
            if (on) { activePanel = panel; }
        });
        if (dayNameEl && dayNames[key]) {
            dayNameEl.textContent = dayNames[key];
        }
        if (dayCountEl && activePanel) {
            var count = activePanel.querySelectorAll('.a-class').length;
            dayCountEl.textContent = count + ' ' + plural(count, ['занятие', 'занятия', 'занятий']);
        }
    }

    function applyBookings() {
        var btns = app.querySelectorAll('[data-book-class]');
        Array.prototype.forEach.call(btns, function (btn) {
            var card = btn.closest('.a-class');
            if (!card) { return; }
            var key = card.getAttribute('data-book-key');
            var booked = !!(state.bookings && state.bookings[key]);
            btn.classList.toggle('is-booked', booked);
            btn.textContent = booked ? 'Вы записаны ✓' : 'Записаться';
        });
    }

    /* ---------- Прайс ---------- */
    function renderPrices(animate) {
        var allowed = priceGroupsByLoc[priceState.loc] || priceGroupsByLoc.all;
        if (priceState.group !== 'all' && allowed.indexOf(priceState.group) === -1) {
            priceState.group = 'all';
        }
        priceCards.forEach(function (card) {
            var g = card.getAttribute('data-group');
            var inLoc = allowed.indexOf(g) !== -1;
            var inGroup = priceState.group === 'all' || priceState.group === g;
            var show = inLoc && inGroup;
            if (show) {
                var wasHidden = card.hidden;
                card.hidden = false;
                if (animate && wasHidden) {
                    card.classList.remove('is-filtered-in');
                    void card.offsetWidth;
                    card.classList.add('is-filtered-in');
                }
            } else {
                card.hidden = true;
            }
        });
        segBtns.forEach(function (btn) {
            var on = btn.getAttribute('data-price-loc') === priceState.loc;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        if (priceChipsWrap) {
            priceChipsWrap.hidden = priceState.loc === 'oct';
        }
        priceChips.forEach(function (chip) {
            chip.classList.toggle('is-active', chip.getAttribute('data-price-group') === priceState.group);
        });
    }

    function renderSpa(animate) {
        spaCards.forEach(function (card) {
            var g = card.getAttribute('data-group');
            var show = spaState.group === 'all' || spaState.group === g;
            if (show) {
                var wasHidden = card.hidden;
                card.hidden = false;
                if (animate && wasHidden) {
                    card.classList.remove('is-filtered-in');
                    void card.offsetWidth;
                    card.classList.add('is-filtered-in');
                }
            } else {
                card.hidden = true;
            }
        });
        spaChips.forEach(function (chip) {
            chip.classList.toggle('is-active', chip.getAttribute('data-spa-group') === spaState.group);
        });
    }

    /* ---------- Заявки в профиле ---------- */
    function renderRequests() {
        var list = state.requests || [];
        var count = list.length;
        if (reqCount) {
            reqCount.textContent = count ? count + ' ' + plural(count, ['запись', 'записи', 'записей']) : '';
        }
        if (reqEmpty) { reqEmpty.hidden = count > 0; }
        if (reqWrap) {
            reqWrap.hidden = count === 0;
            reqWrap.innerHTML = list.slice(0, 6).map(function (r) {
                var iconId = r.kind === 'class' ? 'ai-calendar' : (r.kind === 'spa' ? 'ai-sparkles' : 'ai-card');
                var sub = [r.location, r.price].filter(Boolean).join(' · ');
                return '<div class="a-req"><span class="a-req__ic"><svg class="ai ai--16"><use href="#' + iconId + '"/></svg></span>' +
                    '<div class="a-req__body"><b>' + esc(r.title) + '</b><span>' + esc(sub) + '</span>' +
                    '<i>№' + esc(String(r.id || '—')) + ' · ' + esc(r.status || 'Заявка отправлена') + '</i></div></div>';
            }).join('');
        }
    }

    /* ---------- Нижний лист ---------- */
    function clearSheetErrors() {
        sheetError.hidden = true;
        sheetError.textContent = '';
        sheetName.classList.remove('is-invalid');
        sheetPhone.classList.remove('is-invalid');
    }

    function setLocSelect(value) {
        if (!value) { return; }
        var opts = Array.prototype.slice.call(sheetLoc.options);
        var match = opts.filter(function (opt) { return opt.value === value; })[0];
        if (!match) {
            match = opts.filter(function (opt) { return opt.textContent.indexOf(value) !== -1; })[0];
        }
        if (match) {
            sheetLoc.value = match.value;
        } else {
            var option = new Option(value, value, true, true);
            sheetLoc.add(option);
            sheetLoc.value = value;
        }
    }

    function openSheet(ctx) {
        window.clearTimeout(closeTimer);
        sheetCtx = ctx;
        clearSheetErrors();
        sheetFormWrap.hidden = false;
        sheetSuccess.hidden = true;
        sheetSubmit.disabled = false;
        sheetSubmit.textContent = 'Отправить заявку';

        sheetKicker.textContent = ctx.kind === 'class' ? 'Запись на занятие' : (ctx.kind === 'spa' ? 'Запись в Beauty Tonus' : 'Оформление');
        sheetTitle.textContent = ctx.title || 'Заявка';
        sheetPrice.textContent = ctx.price || '';
        sheetPrice.hidden = !ctx.price;
        sheetNote.textContent = ctx.note || '';
        sheetNote.hidden = !ctx.note;
        setLocSelect(ctx.location || 'ул. Гагарина, 36');

        sheet.hidden = false;
        window.requestAnimationFrame(function () {
            sheet.classList.add('is-open');
        });
        window.setTimeout(function () {
            if (sheetName.value.trim()) {
                sheetPhone.focus();
            } else {
                sheetName.focus();
            }
        }, 120);
    }

    function closeSheet() {
        sheet.classList.remove('is-open');
        closeTimer = window.setTimeout(function () {
            sheet.hidden = true;
        }, 420);
        sheetCtx = null;
    }

    function showSheetSuccess(payload, ctx, location, name, phone) {
        var rows = [
            ['Услуга', ctx.title + (ctx.price ? ' · ' + ctx.price : '')],
            ['Локация', location],
            ['Имя', name],
            ['Телефон', phone],
            ['Номер заявки', '#' + (payload.id || '—')],
        ];
        sheetSuccessCard.innerHTML = rows.map(function (row) {
            return '<div><span>' + esc(row[0]) + '</span><b>' + esc(row[1]) + '</b></div>';
        }).join('');
        if (payload.message) {
            sheetSuccessText.textContent = payload.message;
        }
        sheetFormWrap.hidden = true;
        sheetSuccess.hidden = false;
        sheetPanel.scrollTop = 0;
        var okBtn = sheetSuccess.querySelector('[data-sheet-close]');
        if (okBtn) { okBtn.focus(); }
    }

    function digits(value) {
        return String(value || '').replace(/\D+/g, '');
    }

    function formatPhone(value) {
        var d = digits(value);
        if (!d.length) { return ''; }
        if (d.indexOf('375') === 0) { d = d.slice(3); }
        else if (d.indexOf('80') === 0) { d = d.slice(2); if (d.indexOf('375') === 0) { d = d.slice(3); } }
        d = d.slice(0, 9);
        var out = '+375';
        if (d.length) { out += ' (' + d.slice(0, 2); }
        if (d.length >= 2) { out += ')'; }
        if (d.length > 2) { out += ' ' + d.slice(2, 5); }
        if (d.length > 5) { out += '-' + d.slice(5, 7); }
        if (d.length > 7) { out += '-' + d.slice(7, 9); }
        return out;
    }

    sheetPhone.addEventListener('blur', function () {
        if (digits(sheetPhone.value).length >= 2) {
            sheetPhone.value = formatPhone(sheetPhone.value);
        }
    });

    sheetForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (isSubmitting || !sheetCtx) { return; }
        clearSheetErrors();

        var name = sheetName.value.trim();
        var phone = sheetPhone.value.trim();
        var ok = true;
        if (name.length < 2) {
            sheetName.classList.add('is-invalid');
            ok = false;
        }
        if (digits(phone).length < 9) {
            sheetPhone.classList.add('is-invalid');
            ok = false;
        }
        if (!ok) {
            sheetError.textContent = 'Заполните имя и телефон в формате +375 (29) XXX-XX-XX.';
            sheetError.hidden = false;
            (name.length < 2 ? sheetName : sheetPhone).focus();
            return;
        }

        var ctx = sheetCtx;
        var location = sheetLoc.value;
        isSubmitting = true;
        sheetSubmit.disabled = true;
        sheetSubmit.textContent = 'Отправляем заявку…';

        var payload = {
            name: name,
            phone: phone,
            item: ctx.title,
            item_id: ctx.itemId || '',
            location: location,
            comment: ctx.note || '',
            page: 'app',
            website: '',
        };

        fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload),
        })
            .then(function (response) {
                return response.json().catch(function () { return {}; }).then(function (data) {
                    return { status: response.status, data: data };
                });
            })
            .then(function (result) {
                if (result.status >= 200 && result.status < 300 && result.data && result.data.ok) {
                    state.requests.unshift({
                        id: result.data.id || 0,
                        kind: ctx.kind || 'order',
                        title: ctx.title,
                        price: ctx.price || '',
                        location: location,
                        name: name,
                        status: 'Заявка отправлена',
                        at: Date.now(),
                    });
                    state.requests = state.requests.slice(0, 12);
                    if (ctx.kind === 'class' && ctx.bookKey) {
                        state.bookings[ctx.bookKey] = true;
                        applyBookings();
                    }
                    saveState();
                    renderRequests();
                    showSheetSuccess(result.data, ctx, location, name, phone);
                    toast(ctx.kind === 'class' ? 'Вы записаны на занятие' : 'Заявка отправлена');
                    return;
                }
                sheetError.textContent = (result.data && result.data.error) || 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните в клуб.';
                sheetError.hidden = false;
            })
            .catch(function () {
                sheetError.textContent = 'Нет соединения с сервером. Позвоните нам: +375 (29) 111-09-04.';
                sheetError.hidden = false;
            })
            .then(function () {
                isSubmitting = false;
                sheetSubmit.disabled = false;
                sheetSubmit.textContent = 'Отправить заявку';
            });
    });

    /* ---------- Клики внутри приложения ---------- */
    app.addEventListener('click', function (event) {
        var target = event.target;

        var nav = target.closest('[data-nav]');
        if (nav) {
            event.preventDefault();
            go(nav.getAttribute('data-nav'));
            return;
        }

        var goto = target.closest('[data-go]');
        if (goto) {
            var screen = goto.getAttribute('data-go');
            if (goto.getAttribute('data-spa-filter')) {
                spaState.group = goto.getAttribute('data-spa-filter');
                renderSpa(false);
            }
            go(screen);
            return;
        }

        var weekBtn = target.closest('[data-app-week] [data-day]');
        if (weekBtn) {
            selectDay(weekBtn.getAttribute('data-day'));
            return;
        }

        var bookBtn = target.closest('[data-book-class]');
        if (bookBtn) {
            var card = bookBtn.closest('.a-class');
            if (!card) { return; }
            var ds = card.dataset;
            openSheet({
                kind: 'class',
                bookKey: ds.bookKey,
                itemId: 'class:' + ds.bookKey,
                title: ds.title + ' · ' + ds.dayShort + ', ' + ds.time,
                price: ds.price,
                location: ds.loc || 'ул. Гагарина, 36',
                note: 'Тренер: ' + ds.trainer + ' · ' + ds.hall + ' · ' + ds.duration + ' мин · ' + ds.level,
            });
            return;
        }

        var orderBtn = target.closest('[data-app-order]');
        if (orderBtn) {
            var od = orderBtn.dataset;
            var group = orderBtn.closest('.a-price');
            openSheet({
                kind: group && groupsIsSpa(group.getAttribute('data-group')) ? 'spa' : 'order',
                itemId: od.itemId || '',
                title: od.title || 'Заявка',
                price: od.price || '',
                location: od.loc || 'ул. Гагарина, 36',
                note: '',
            });
            return;
        }

        var seg = target.closest('[data-price-loc]');
        if (seg) {
            var loc = seg.getAttribute('data-price-loc');
            if (priceState.loc !== loc) {
                priceState.loc = loc;
                priceState.group = 'all';
                renderPrices(true);
            }
            return;
        }

        var pChip = target.closest('[data-price-group]');
        if (pChip) {
            priceState.group = pChip.getAttribute('data-price-group');
            renderPrices(true);
            return;
        }

        var sChip = target.closest('[data-spa-group]');
        if (sChip) {
            spaState.group = sChip.getAttribute('data-spa-group');
            renderSpa(true);
            return;
        }

        var locBtn = target.closest('[data-app-loc]');
        if (locBtn) {
            locIndex = (locIndex + 1) % locVariants.length;
            if (locLabel) { locLabel.textContent = locVariants[locIndex]; }
            toast('Локация: ' + (locIndex === 0 ? 'ул. Гагарина, 36' : 'пр. Октября, 41 · NEW GYM'));
            return;
        }

        var toastBtn = target.closest('[data-toast]');
        if (toastBtn) {
            toast(toastBtn.getAttribute('data-toast'));
            return;
        }

        if (target.closest('[data-sheet-close]')) {
            closeSheet();
        }
    });

    function groupsIsSpa(group) {
        return group === 'spa' || group === 'solarium' || group === 'sauna';
    }

    /* ---------- Переключатели в профиле ---------- */
    var toggles = Array.prototype.slice.call(app.querySelectorAll('[data-app-toggle]'));
    toggles.forEach(function (input) {
        var key = input.getAttribute('data-app-toggle');
        if (state.settings && typeof state.settings[key] === 'boolean') {
            input.checked = state.settings[key];
        }
        input.addEventListener('change', function () {
            state.settings[key] = input.checked;
            saveState();
            toast(input.checked ? 'Уведомления включены' : 'Уведомления отключены');
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && sheet && !sheet.hidden) {
            closeSheet();
        }
    });

    /* ---------- Старт ---------- */
    var today = new Date().getDay();
    today = today === 0 ? 7 : today;
    selectDay(today);
    applyBookings();
    renderPrices(false);
    renderSpa(false);
    renderRequests();
    go('home');
})();
