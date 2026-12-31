# «Тонус плюс» — сайт и мобильное приложение · презентация

Презентационная витрина проекта: промо-ролик 60 секунд, экраны нового сайта фитнес-клуба «Тонус плюс» (Гомель) и интерактивный прототип мобильного приложения.

**Онлайн-витрина:** https://nikkarpenkosik.github.io/tonus-plus-presentation/
**Прототип приложения:** https://nikkarpenkosik.github.io/tonus-plus-presentation/app/

## Что внутри

| Раздел | Описание |
|---|---|
| `index.html` | Витрина проекта: ролик, экраны сайта, приложение, «Что внутри» |
| `video/promo-web.mp4` | Промо-ролик 60 секунд (1080p, 11 МБ) |
| `poster.jpg`, `contact-sheet.jpg` | Обложка ролика и 20 кадров одним листом |
| `screens/` | Скриншоты сайта (`site-*`) и приложения (`app-*`) |
| `app/` | Интерактивный прототип приложения (статическая версия для GitHub Pages) |
| `PRESENTATION.md` | Подробное описание проекта, данных из Instagram и изменений |

## Материалы для письма клиенту

- Письмо-презентация (PDF, 2 страницы: текст + скриншоты + QR): [tonus-plus-letter.pdf](https://github.com/Nikkarpenkosik/tonus-plus-presentation/releases/download/v1.0/tonus-plus-letter.pdf)
- Архив для отправки (PDF, DOCX, TXT письма, 9 скриншотов, ролик, README): [tonus-plus-pismo-i-skriny.zip](https://github.com/Nikkarpenkosik/tonus-plus-presentation/releases/download/v1.0/tonus-plus-pismo-i-skriny.zip)
- Промо-ролик 60 секунд (MP4, 1080p): [лёгкая версия 11 МБ](https://github.com/Nikkarpenkosik/tonus-plus-presentation/releases/download/v1.0/tonus-plus-promo-1080p-web.mp4) · [полная версия 20 МБ](https://github.com/Nikkarpenkosik/tonus-plus-presentation/releases/download/v1.0/tonus-plus-promo-1080p.mp4)
- Все файлы релиза: [releases/tag/v1.0](https://github.com/Nikkarpenkosik/tonus-plus-presentation/releases/tag/v1.0)

## О проекте

- **Сайт** — тёмный графит + оранжевые акценты, тонкие оранжевые рамки с мягким свечением при наведении. Главная с оффером TEST DRIVE за 20 BYN, каталог из 44 позиций прайса с фильтрами и заявкой, расписание на 7 дней с записью, 13 тренеров с реальными фото, контакты двух локаций.
- **Данные** — из открытого Instagram [@tonus_plus](https://www.instagram.com/tonus_plus/) (закреплённые сторис «Прайс фитнес», «Прайс SPA», «Тренеры», «Солярий», «Сауна», «Оплата online», «NEW GYM» и публикации) и `taplink.cc/tonus_plus`.
- **Приложение** — 5 экранов: главная, расписание, абонементы, SPA & Beauty Tonus, профиль с клубной картой и QR.

## Важно

- Это **презентационный макет**. Онлайн-версия на GitHub Pages — статическая: заявки в прототипе приложения сохраняются локально в браузере.
- Полная версия сайта и приложения работает на **PHP 8 + MariaDB**: фильтры, модальное окно записи, сохранение заявок в базе, админка. Демо предоставляется по запросу.
- Реальное приложение клуба — **MoBiFitness** (App Store / Google Play). Сетка расписания в макете демонстрационная, новости — пересказ публикаций. Цены актуальны на декабрь 2026 года.

## Локальный просмотр

```bash
# любой статический сервер из папки репозитория, например:
php -S 127.0.0.1:8130
# открыть http://127.0.0.1:8130/
```

---

© 2026 «Тонус плюс» · презентационный макет. Реальные данные бренда — из открытых источников [@tonus_plus](https://www.instagram.com/tonus_plus/).
