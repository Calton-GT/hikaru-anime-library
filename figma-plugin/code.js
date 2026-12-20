"use strict";
// Local-only authoring plugin. No fetch, UI iframe, old-layer edits or deletions.
// Run explicitly in Figma Desktop after reviewing this source.
const C = { bg: '#F8F6F1', paper: '#FFFFFF', ink: '#292622', muted: '#7B776E', line: '#E5E1D8', accent: '#ED7654', pale: '#FCE4DA', green: '#547865', soft: '#EEECE5' };
const frames = {};
const links = [];
const fonts = { regular: { family: 'Inter', style: 'Regular' }, medium: { family: 'Inter', style: 'Medium' }, bold: { family: 'Inter', style: 'Bold' } };
let section;
let buttonMaster;
let animeMaster;
const rgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255 });
const paint = (hex) => ({ type: 'SOLID', color: rgb(hex) });
function box(p, name, x, y, w, h, fill = C.paper, r = 0) {
    const n = figma.createFrame();
    n.name = name;
    p.appendChild(n);
    n.x = x;
    n.y = y;
    n.resize(w, h);
    n.fills = [paint(fill)];
    n.cornerRadius = r;
    n.clipsContent = true;
    return n;
}
function txt(p, value, x, y, w, size = 16, color = C.ink, weight = 'regular') {
    const n = figma.createText();
    p.appendChild(n);
    n.name = value.slice(0, 64);
    n.fontName = fonts[weight];
    n.fontSize = size;
    n.fills = [paint(color)];
    n.characters = value;
    n.resize(w, Math.ceil(size * 1.5));
    n.textAutoResize = 'HEIGHT';
    n.lineHeight = { unit: 'PERCENT', value: 145 };
    n.x = x;
    n.y = y;
    return n;
}
function line(p, x, y, w) { return box(p, 'Divider', x, y, w, 1, C.line); }
function click(node, to) { node.setPluginData('hikaru-to', to); links.push({ node, to }); return node; }
function button(p, label, x, y, w = 180, to, secondary = false) {
    const n = buttonMaster.createInstance();
    p.appendChild(n);
    n.name = 'Button / ' + label;
    n.x = x;
    n.y = y;
    n.resize(w, 48);
    n.fills = [paint(secondary ? C.soft : C.accent)];
    const t = n.findOne(v => v.type === 'TEXT');
    t.characters = label;
    t.fills = [paint(secondary ? C.ink : C.paper)];
    if (to)
        click(n, to);
    return n;
}
function input(p, label, value, x, y, w, error = false) {
    txt(p, label, x, y, w, 13, C.muted, 'medium');
    const f = box(p, 'Input / ' + label, x, y + 26, w, 48, C.paper, 10);
    f.strokes = [paint(error ? C.accent : C.line)];
    txt(f, value, 16, 13, w - 32, 14, value.startsWith('Введите') ? C.muted : C.ink);
    return f;
}
function pill(p, label, x, y, w = 120, active = false, to) {
    const f = box(p, 'Tab / ' + label, x, y, w, 40, active ? C.ink : C.soft, 20);
    txt(f, label, 14, 10, w - 25, 13, active ? C.paper : C.ink, 'medium');
    if (to)
        click(f, to);
    return f;
}
function header(f, active = 'Каталог', signed = true, mobile = false) {
    const w = f.width;
    txt(f, 'hikaru', mobile ? 20 : 64, 22, 180, 32, C.ink, 'bold');
    if (mobile) {
        button(f, '☰', w - 68, 20, 48, 'mobile-library', true);
        line(f, 20, 88, w - 40);
        return;
    }
    const nav = [['Главная', 'home'], ['Каталог', 'catalog'], ['Библиотека', 'library'], ['Подборки', 'collections'], ['Отзывы', 'reviews']];
    nav.forEach(([label, to], i) => { const n = box(f, 'Navigation / ' + label, 330 + i * 150, 28, 145, 40, C.bg, 8); txt(n, label, 10, 8, 135, 14, label === active ? C.accent : C.muted, label === active ? 'bold' : 'medium'); click(n, to); });
    button(f, signed ? 'Профиль' : 'Войти', 1196, 24, 180, signed ? 'profile' : 'auth', true);
    line(f, 64, 96, w - 128);
}
function screen(key, title, index, mobile = false) {
    const f = box(section, title, 64 + (index % 3) * 1540, 160 + Math.floor(index / 3) * 1120, mobile ? 390 : 1440, mobile ? 844 : 1000, C.bg, 0);
    f.name = title;
    frames[key] = f;
    f.setPluginData('hikaru-screen', key);
    return f;
}
function heading(f, title, subtitle) { txt(f, title, 64, 134, 1250, 38, C.ink, 'bold'); txt(f, subtitle, 64, 196, 1250, 15, C.muted); }
const titles = ['Провожающая в последний путь Фрирен', 'Стальной алхимик: Братство', 'Врата Штейна', 'Атака титанов 3. Часть 2', 'Гинтама: Финал', 'Гинтама 4'];
const colors = ['#AEC4B7', '#9BADC6', '#CAB59E', '#B5B4D8', '#D2B8A6', '#A2B7A8'];
function poster(p, x, y, w, h, color, title) {
    const f = box(p, 'Poster placeholder / editable vector', x, y, w, h, color, 14);
    box(f, 'Composition / sun', w * .55, h * .13, w * .26, w * .26, C.bg, w);
    const n = box(f, 'Composition / landscape', -w * .1, h * .58, w * 1.2, h * .7, '#657C72', w * .25);
    n.rotation = 12;
    txt(f, title.slice(0, 1), 20, 20, w - 40, 52, C.paper, 'bold');
    txt(f, 'ПОСТЕР ИЗ КАТАЛОГА', 16, h - 32, w - 32, 9, C.paper, 'medium');
    return f;
}
function animeCard(p, title, index, x, y, to = 'detail') {
    const n = animeMaster.createInstance();
    p.appendChild(n);
    n.name = 'AnimeCard / ' + title;
    n.x = x;
    n.y = y;
    const titleNode = n.findOne(v => v.name === 'Anime title');
    titleNode.characters = title;
    const bg = n.findOne(v => v.name === 'Poster color');
    bg.fills = [paint(colors[index % colors.length])];
    click(n, to);
    return n;
}
function cards(f, y = 320, count = 5) {
    for (let i = 0; i < count; i++)
        animeCard(f, titles[i % titles.length], i, 64 + (i % 5) * 264, y + Math.floor(i / 5) * 350);
}
function status(f, y = 250, active = 'Смотрю') {
    const options = ['Все', 'Смотрю', 'Просмотрено', 'Планирую', 'Отложено', 'Брошено', 'Избранное'];
    options.forEach((t, i) => pill(f, t, 64 + i * 184, y, 174, t === active, 'library'));
}
function collection(f, label, x, y, color, to = 'collection') {
    const n = box(f, 'CollectionCard / ' + label, x, y, 412, 300, C.paper, 18);
    box(n, 'Cover / editable', 16, 16, 380, 150, color, 12);
    txt(n, '✦', 40, 38, 160, 72, C.paper);
    txt(n, label, 24, 186, 360, 22, C.ink, 'bold');
    txt(n, 'Личная тематическая подборка', 24, 234, 360, 14, C.muted);
    click(n, to);
    return n;
}
function detail(key, title, index, mode = 'initial') {
    const f = screen(key, title, index);
    header(f);
    const back = box(f, 'Breadcrumb', 64, 120, 380, 40, C.bg);
    txt(back, 'Каталог  /  Фрирен', 0, 8, 380, 13, C.muted);
    click(back, 'catalog');
    poster(f, 64, 184, 300, 432, colors[0], titles[0]);
    txt(f, '2023  /  ТВ-сериал  /  Приключения', 408, 184, 900, 13, C.muted, 'medium');
    txt(f, titles[0], 408, 222, 900, 36, C.ink, 'bold');
    txt(f, 'Sousou no Frieren', 408, 340, 900, 16, C.muted);
    pill(f, 'Фэнтези', 408, 384, 110);
    pill(f, 'Драма', 530, 384, 100);
    txt(f, 'После завершения большого путешествия эльфийка Фрирен заново открывает для себя ценность времени и человеческих связей.', 408, 456, 900, 17);
    txt(f, 'Описание сокращено для макета. В приложении данные поступают из Shikimori.', 408, 542, 900, 12, C.muted);
    const a = box(f, 'Library controls', 64, 650, 1312, 290, C.paper, 18);
    txt(a, 'Моя библиотека', 24, 20, 480, 22, C.ink, 'bold');
    click(input(a, 'Статус', mode === 'initial' ? 'Планирую  ▾' : 'Смотрю  ▾', 24, 68, 280), 'status-menu');
    input(a, 'Избранное', '♡  Добавить в избранное', 328, 68, 280);
    txt(a, 'Моя оценка · 1–10', 632, 68, 600, 13, C.muted);
    for (let r = 1; r <= 10; r++) {
        const n = pill(a, String(r), 632 + (r - 1) * 61, 94, 52, mode !== 'initial' && r === 8, 'rated');
    }
    button(a, 'Сохранить', 24, 170, 280, 'saved');
    button(a, 'Написать отзыв', 328, 170, 280, 'review', true);
    button(a, 'В подборку', 632, 170, 280, 'collection-add', true);
    if (mode === 'saved')
        txt(a, '✓ Статус и оценка сохранены', 936, 184, 350, 14, C.green, 'medium');
    if (mode === 'review')
        txt(a, '✓ Отзыв сохранён', 936, 184, 350, 14, C.green, 'medium');
    return f;
}
function sourceScreen(node) {
    let p = node;
    while (p && p.type !== 'PAGE') {
        if (p.type === 'FRAME' && p.getPluginData('hikaru-screen'))
            return p;
        p = p.parent;
    }
    return undefined;
}
async function finishPrototype(existing) {
    await Promise.all(Object.values(fonts).map(font => figma.loadFontAsync(font)));
    const master = existing.findOne(n => n.type === 'COMPONENT' && n.name === 'Button / Primary');
    const label = master?.findOne(n => n.type === 'TEXT');
    if (label) {
        label.textAutoResize = 'WIDTH_AND_HEIGHT';
        label.textAlignHorizontal = 'CENTER';
    }
    const own = existing.children.filter(n => n.type === 'FRAME' && n.getPluginData('hikaru-screen'));
    const map = {};
    own.forEach(f => { map[f.getPluginData('hikaru-screen')] = f; });
    if (!map.home || !map['mobile-home'] || !map['404'])
        throw new Error('Incomplete Hikaru screen set');
    // A previous interrupted run may already have valid reactions; retain them.
    const targets = existing.findAll(n => ('reactions' in n) && Boolean(n.getPluginData('hikaru-to')));
    for (const n of targets) {
        const to = map[n.getPluginData('hikaru-to')];
        if (to && sourceScreen(n)?.id !== to.id)
            await n.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: to.id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', duration: 0.18, easing: { type: 'EASE_OUT' } }, resetScrollPosition: true }] }]);
    }
    const entries = [{ nodeId: map.home.id, name: 'Hikaru · Desktop scenario' }, { nodeId: map['mobile-home'].id, name: 'Hikaru · Mobile scenario' }, { nodeId: map['404'].id, name: 'Hikaru · 404 recovery' }];
    figma.currentPage.flowStartingPoints = [...figma.currentPage.flowStartingPoints.filter(p => !entries.some(e => e.nodeId === p.nodeId)), ...entries];
    const count = existing.findAll(n => 'reactions' in n && n.reactions.length > 0).length;
    const result = { frames: Object.fromEntries(Object.entries(map).map(([k, f]) => [k, f.id])), links: count };
    existing.setPluginData('hikaru-result', JSON.stringify(result));
    figma.currentPage.selection = [map.home];
    figma.viewport.scrollAndZoomIntoView([map.home]);
    console.log('HIKARU_RESULT', JSON.stringify(result));
    figma.closePlugin(`Hikaru: ${own.length} экранов, ${count} активных переходов. Старые слои сохранены.`);
}
async function main() {
    const existing = figma.currentPage.children.find(n => n.getPluginData('hikaru-native-prototype') === 'v1');
    if (existing?.type === 'SECTION') {
        await finishPrototype(existing);
        return;
    }
    await Promise.all(Object.values(fonts).map(font => figma.loadFontAsync(font)));
    const bottom = Math.max(0, ...figma.currentPage.children.map(n => n.y + n.height));
    section = figma.createSection();
    section.name = 'Hikaru · Native editable prototype · v1';
    section.x = 0;
    section.y = bottom + 500;
    section.resizeWithoutConstraints(4700, 10400);
    section.fills = [paint('#DDD9CF')];
    section.setPluginData('hikaru-native-prototype', 'v1');
    txt(section, 'HIKARU / РЕДАКТИРУЕМЫЙ ПРОТОТИП', 64, 36, 4200, 32, C.ink, 'bold');
    txt(section, 'Нативные слои и компоненты. Демонстрационные данные; не результаты UX. Постеры — редактируемые векторные заполнители.', 64, 92, 4200, 17, C.muted);
    // Native masters and reusable instances; never flatten the UI into a screenshot.
    const foundation = screen('components', '00 · Foundations & Components', 0);
    txt(foundation, 'Основы интерфейса', 64, 64, 1250, 38, C.ink, 'bold');
    Object.entries(C).forEach(([key, color], i) => { const x = 64 + (i % 5) * 250, y = 150 + Math.floor(i / 5) * 112; box(foundation, key, x, y, 220, 56, color, 10); txt(foundation, `${key}  ${color}`, x, y + 64, 240, 12, C.muted); });
    txt(foundation, 'Inter / 38 Bold / 22 Bold / 16 Regular / 13 Medium', 64, 410, 1250, 24);
    txt(foundation, 'Spacing: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64', 64, 460, 1250, 16, C.muted);
    buttonMaster = figma.createComponent();
    foundation.appendChild(buttonMaster);
    buttonMaster.name = 'Button / Primary';
    buttonMaster.x = 64;
    buttonMaster.y = 530;
    buttonMaster.resize(220, 48);
    buttonMaster.fills = [paint(C.accent)];
    buttonMaster.cornerRadius = 10;
    buttonMaster.layoutMode = 'HORIZONTAL';
    buttonMaster.primaryAxisAlignItems = 'CENTER';
    buttonMaster.counterAxisAlignItems = 'CENTER';
    buttonMaster.paddingLeft = 16;
    buttonMaster.paddingRight = 16;
    buttonMaster.itemSpacing = 8;
    const buttonLabel = txt(buttonMaster, 'Продолжить', 0, 0, 180, 14, C.paper, 'medium');
    buttonLabel.textAutoResize = 'WIDTH_AND_HEIGHT';
    buttonLabel.textAlignHorizontal = 'CENTER';
    animeMaster = figma.createComponent();
    foundation.appendChild(animeMaster);
    animeMaster.name = 'AnimeCard';
    animeMaster.x = 64;
    animeMaster.y = 610;
    animeMaster.resize(248, 320);
    animeMaster.fills = [];
    const post = poster(animeMaster, 0, 0, 248, 224, colors[0], 'Ф');
    post.name = 'Poster color';
    const title = txt(animeMaster, titles[0], 0, 240, 248, 16, C.ink, 'bold');
    title.name = 'Anime title';
    txt(animeMaster, 'Карточка внешнего каталога', 0, 297, 248, 11, C.muted);
    figma.createComponentFromNode(input(foundation, 'Input / Default', 'Введите название', 352, 530, 360));
    const selectMaster = figma.createComponentFromNode(input(foundation, 'LibraryStatusSelect', 'Смотрю  ▾', 1108, 530, 260));
    selectMaster.name = 'LibraryStatusSelect';
    const reviewMaster = figma.createComponentFromNode(box(foundation, 'ReviewForm', 1108, 650, 260, 120, C.paper, 10));
    txt(reviewMaster, 'Мой личный отзыв', 16, 14, 228, 14, C.ink, 'bold');
    txt(reviewMaster, 'Текст отзыва…', 16, 54, 228, 13, C.muted);
    const collectionMaster = figma.createComponentFromNode(box(foundation, 'CollectionCard', 1108, 800, 260, 130, C.pale, 12));
    txt(collectionMaster, 'Моя подборка', 16, 72, 228, 18, C.ink, 'bold');
    const loader = figma.createComponent();
    foundation.appendChild(loader);
    loader.name = 'Loader';
    loader.x = 352;
    loader.y = 660;
    loader.resize(360, 64);
    loader.fills = [paint(C.soft)];
    loader.cornerRadius = 10;
    txt(loader, '◌  Загружаем данные…', 20, 20, 320, 15, C.muted);
    const rating = figma.createComponent();
    foundation.appendChild(rating);
    rating.name = 'RatingStars / 1–10';
    rating.x = 352;
    rating.y = 760;
    rating.resize(740, 60);
    rating.fills = [];
    for (let i = 1; i <= 10; i++)
        pill(rating, String(i), (i - 1) * 70, 4, 60, i === 8);
    const home = screen('home', '01 · Главная / Flow start', 1);
    home.resize(1440, 1100);
    header(home, 'Главная', false);
    txt(home, 'ТВОИ ИСТОРИИ ОСТАЮТСЯ С ТОБОЙ', 64, 158, 900, 12, C.accent, 'bold');
    txt(home, 'Каждому аниме —\nсвоё место.', 64, 214, 800, 68, C.ink, 'bold');
    txt(home, 'Собирай личную библиотеку, сохраняй впечатления\nи находи истории, к которым хочется вернуться.', 64, 444, 800, 20, C.muted);
    button(home, 'Открыть каталог →', 64, 552, 260, 'catalog');
    button(home, 'Моя библиотека', 344, 552, 240, 'auth', true);
    poster(home, 982, 158, 330, 430, colors[0], 'Ф');
    txt(home, 'Недавно в каталоге', 64, 686, 1200, 28, C.ink, 'bold');
    cards(home, 750, 5);
    const catalog = screen('catalog', '02 · Каталог', 2);
    header(catalog);
    heading(catalog, 'Каталог аниме', 'Найди следующую историю для своей библиотеки.');
    input(catalog, 'Название', 'Введите название аниме', 64, 248, 560);
    input(catalog, 'Жанр', 'Все жанры  ▾', 648, 248, 280);
    input(catalog, 'Рейтинг', 'Любой  ▾', 952, 248, 200);
    button(catalog, 'Найти', 1176, 274, 200, 'search');
    cards(catalog, 378, 5);
    button(catalog, 'Ещё аниме', 600, 840, 240, 'catalog', true);
    const search = screen('search', '03 · Поиск / Фрирен', 3);
    header(search);
    heading(search, 'Результаты поиска', 'Сценарий: найти аниме и открыть карточку.');
    input(search, 'Название', 'Фрирен', 64, 248, 1060);
    button(search, 'Найти', 1148, 274, 228, 'search');
    animeCard(search, titles[0], 0, 64, 386);
    detail('detail', '04 · Карточка аниме', 4);
    const auth = screen('auth', '05 · Вход / Регистрация', 5);
    header(auth, '', false);
    txt(auth, 'Добро пожаловать в Hikaru', 440, 160, 640, 32, C.ink, 'bold');
    txt(auth, 'Личная библиотека доступна только тебе.', 440, 222, 620, 16, C.muted);
    const form = box(auth, 'Auth form', 440, 284, 560, 580, C.paper, 20);
    input(form, 'Имя', 'Демо-пользователь', 32, 28, 496);
    input(form, 'Email', 'demo@example.test', 32, 138, 496);
    input(form, 'Пароль', 'Не менее 10 символов', 32, 248, 496);
    button(form, 'Зарегистрироваться', 32, 366, 496, 'detail');
    button(form, 'Уже есть аккаунт? Войти', 32, 430, 496, 'detail', true);
    txt(form, 'Демонстрационное состояние, не реальная регистрация.', 32, 510, 496, 12, C.muted);
    const menu = screen('status-menu', '06 · Выбор статуса', 6);
    header(menu);
    heading(menu, 'Статус просмотра', 'Выбери нужный статус. В прототипе основной сценарий использует «Смотрю».');
    ['Смотрю', 'Просмотрено', 'Планирую', 'Отложено', 'Брошено'].forEach((s, i) => button(menu, s, 420, 300 + i * 88, 600, 'rated', i !== 0));
    button(menu, 'Назад к карточке', 64, 860, 300, 'detail', true);
    detail('rated', '07 · Оценка 8 / 10', 7, 'saved');
    detail('saved', '08 · Сохранено в библиотеку', 8, 'saved');
    const review = screen('review', '09 · Личный отзыв', 9);
    header(review, 'Отзывы');
    heading(review, 'Впечатления от просмотра', 'Отзыв виден только владельцу аккаунта.');
    txt(review, titles[0], 280, 280, 900, 26, C.ink, 'bold');
    const area = box(review, 'ReviewForm / Textarea', 280, 350, 880, 260, C.paper, 12);
    area.strokes = [paint(C.line)];
    txt(area, 'Пример текста для демонстрации сохранения отзыва.\nЭто не отзыв реального участника UX-исследования.', 24, 24, 832, 18);
    txt(review, 'В интерактивном макете показан готовый ввод; произвольный текст вводится в веб-приложении.', 280, 636, 880, 13, C.muted);
    button(review, 'Сохранить отзыв', 280, 700, 340, 'review-saved');
    button(review, 'Отмена', 644, 700, 240, 'detail', true);
    detail('review-saved', '10 · Отзыв сохранён', 10, 'review');
    const lib = screen('library', '11 · Моя библиотека', 11);
    header(lib, 'Библиотека');
    heading(lib, 'Моя библиотека', 'Всё, что ты смотришь, планируешь или хочешь сохранить.');
    status(lib);
    const row = box(lib, 'Library entry', 64, 352, 1312, 264, C.paper, 18);
    poster(row, 20, 20, 152, 224, colors[0], 'Ф');
    txt(row, titles[0], 204, 30, 820, 27, C.ink, 'bold');
    txt(row, 'Смотрю    /    Моя оценка: 8 из 10    /    ♡ Избранное', 204, 142, 1000, 16, C.muted);
    button(row, 'Открыть карточку', 204, 190, 260, 'detail');
    button(lib, 'Найти ещё аниме', 64, 690, 300, 'catalog', true);
    const collections = screen('collections', '12 · Тематические подборки', 12);
    header(collections, 'Подборки');
    heading(collections, 'Мои подборки', 'Объединяй истории по настроению, теме или собственной идее.');
    button(collections, '+ Создать подборку', 1040, 242, 336, 'collection-create');
    collection(collections, 'Тихие истории', 64, 340, colors[0]);
    collection(collections, 'К просмотру вечером', 514, 340, colors[3]);
    const create = screen('collection-create', '13 · Создание подборки', 13);
    header(create, 'Подборки');
    heading(create, 'Новая подборка', 'Название и описание можно изменить позднее.');
    input(create, 'Название', 'Тихие истории', 320, 300, 800);
    input(create, 'Описание', 'Моя подборка для спокойного вечера', 320, 416, 800);
    button(create, 'Создать подборку', 320, 580, 380, 'collection');
    button(create, 'Отмена', 724, 580, 260, 'collections', true);
    const add = screen('collection-add', '14 · Добавить в подборку', 14);
    header(add, 'Подборки');
    heading(add, 'Добавить аниме в подборку', 'Выбери одну из своих подборок.');
    input(add, 'Подборка', 'Тихие истории  ▾', 320, 330, 800);
    button(add, 'Добавить', 320, 490, 380, 'collection');
    button(add, 'Создать новую', 724, 490, 396, 'collection-create', true);
    const col = screen('collection', '15 · Страница подборки', 15);
    header(col, 'Подборки');
    heading(col, 'Тихие истории', 'Демонстрационная личная подборка.');
    animeCard(col, titles[0], 0, 64, 300);
    button(col, 'Открыть каталог', 64, 720, 300, 'catalog');
    button(col, 'Все подборки', 388, 720, 280, 'collections', true);
    const reviews = screen('reviews', '16 · Отзывы и рейтинги', 16);
    header(reviews, 'Отзывы');
    heading(reviews, 'Мои отзывы и оценки', 'Личные заметки доступны только в твоём аккаунте.');
    const r = box(reviews, 'Review card', 64, 300, 1312, 300, C.paper, 18);
    txt(r, titles[0], 28, 24, 1256, 26, C.ink, 'bold');
    txt(r, 'Моя оценка: 8 / 10', 28, 90, 1256, 17, C.accent, 'bold');
    txt(r, 'Пример текста для демонстрации сохранения отзыва.\nЭто не отзыв реального участника UX-исследования.', 28, 142, 1256, 17);
    button(r, 'Открыть аниме', 28, 228, 260, 'detail', true);
    const profile = screen('profile', '17 · Профиль', 17);
    header(profile, '');
    heading(profile, 'Профиль', 'Личные данные и управление сеансом.');
    input(profile, 'Имя', 'Демо-пользователь', 320, 300, 800);
    input(profile, 'Email', 'demo@example.test', 320, 420, 800);
    txt(profile, 'Все данные на экранах макета демонстрационные.', 320, 552, 800, 15, C.muted);
    button(profile, 'Моя библиотека', 320, 630, 380, 'library');
    button(profile, 'Выйти', 724, 630, 280, 'home', true);
    const missing = screen('404', '18 · Страница 404', 18);
    header(missing);
    txt(missing, '404', 520, 250, 600, 140, C.accent, 'bold');
    txt(missing, 'Кажется, эта история потерялась', 352, 474, 1000, 34, C.ink, 'bold');
    txt(missing, 'Страница не найдена. Вернёмся к каталогу?', 420, 552, 800, 20, C.muted);
    button(missing, 'Вернуться в каталог', 520, 650, 400, 'catalog');
    const states = screen('states', '19 · Loading / Error / Empty', 19);
    header(states);
    heading(states, 'Состояния разделов', 'Одинаковые паттерны для каталога, библиотеки, отзывов и подборок.');
    for (let i = 0; i < 3; i++) {
        const st = box(states, ['Loading', 'ErrorState', 'EmptyState'][i], 64 + i * 448, 320, 416, 420, C.paper, 18);
        txt(st, ['◌', '!', '◇'][i], 166, 48, 120, 60, i === 1 ? C.accent : C.muted, 'bold');
        txt(st, ['Загружаем данные…', 'Не удалось загрузить', 'Здесь пока пусто'][i], 24, 176, 368, 22, C.ink, 'bold');
        txt(st, ['Дождись завершения запроса.', 'Проверь соединение и повтори.', 'Найди аниме и добавь его в библиотеку.'][i], 24, 230, 368, 16, C.muted);
        if (i !== 0) {
            button(st, i === 1 ? 'Повторить' : 'В каталог', 24, 322, 368, 'catalog', i === 1);
            figma.createComponentFromNode(st);
        }
    }
    const mobile = screen('mobile-home', '20 · Mobile / Главная', 20, true);
    header(mobile, '', false, true);
    txt(mobile, 'ТВОЯ АНИМЕ-БИБЛИОТЕКА', 20, 122, 350, 11, C.accent, 'bold');
    txt(mobile, 'Каждому аниме —\nсвоё место.', 20, 172, 350, 42, C.ink, 'bold');
    txt(mobile, 'Сохраняй истории и впечатления.\nВсё важное — в одном месте.', 20, 326, 350, 17, C.muted);
    button(mobile, 'Открыть каталог →', 20, 420, 350, 'mobile-catalog');
    poster(mobile, 20, 500, 350, 300, colors[0], 'Ф');
    const mc = screen('mobile-catalog', '21 · Mobile / Каталог', 21, true);
    header(mc, 'Каталог', true, true);
    txt(mc, 'Каталог', 20, 118, 350, 32, C.ink, 'bold');
    input(mc, 'Поиск', 'Фрирен', 20, 188, 350);
    button(mc, 'Найти', 20, 286, 350, 'mobile-detail');
    const inst = animeCard(mc, titles[0], 0, 20, 366, 'mobile-detail');
    inst.resize(248, 320);
    const md = screen('mobile-detail', '22 · Mobile / Карточка', 22, true);
    header(md, 'Каталог', true, true);
    txt(md, titles[0], 20, 112, 350, 26, C.ink, 'bold');
    poster(md, 20, 240, 150, 210, colors[0], 'Ф');
    txt(md, '2023 / ТВ-сериал\nПриключения\nФэнтези', 192, 246, 178, 15, C.muted);
    input(md, 'Статус', 'Смотрю  ▾', 20, 482, 350);
    txt(md, 'Моя оценка: 8 из 10', 20, 584, 350, 17, C.accent, 'bold');
    button(md, 'Сохранить в библиотеку', 20, 642, 350, 'mobile-library');
    button(md, 'Написать отзыв', 20, 710, 350, 'review', true);
    const ml = screen('mobile-library', '23 · Mobile / Библиотека', 23, true);
    header(ml, 'Библиотека', true, true);
    txt(ml, 'Моя библиотека', 20, 120, 350, 30, C.ink, 'bold');
    pill(ml, 'Смотрю', 20, 202, 130, true);
    pill(ml, 'Избранное', 166, 202, 150);
    animeCard(ml, titles[0], 0, 20, 286, 'mobile-detail');
    button(ml, 'Каталог', 20, 700, 350, 'mobile-catalog', true);
    // Keep existing page flows unchanged; append only these new entry points.
    for (const { node, to } of links) {
        if (!frames[to])
            throw new Error('Unknown destination: ' + to);
        if (sourceScreen(node)?.id === frames[to].id)
            continue; // Figma rejects NAVIGATE to the source frame.
        await node.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: frames[to].id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', duration: 0.18, easing: { type: 'EASE_OUT' } }, resetScrollPosition: true }] }]);
    }
    await finishPrototype(section);
}
main().catch(e => { console.error(e); figma.closePlugin('Остановлено: ' + String(e) + '. Новые слои не удалялись; проверьте раздел Hikaru.'); });
