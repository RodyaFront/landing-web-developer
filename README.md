# Rodion - landing

Сайт-визитка: сайты и Telegram-боты под ключ. React + Vite + TypeScript, три языка (укр / рус / англ).

## Стек

- React 18, Vite 5, TypeScript
- react-i18next, i18next
- Fontsource: Unbounded (display), Golos Text (body)
- Статическая сборка, без SSR

## Разработка

```bash
npm install
npm run dev
```

Откройте `/uk/`, `/ru/` или `/en/`. Корень `/` определяет язык по `navigator.language` и перенаправляет.

## Сборка

```bash
npm run build
npm run preview
```

Результат - в `dist/`. Три статических входа: `dist/uk/index.html`, `dist/ru/index.html`, `dist/en/index.html`; корень - редирект.

## Структура

```
index.html            # редирект по языку браузера
uk|ru|en/index.html   # локализованные meta/OG
src/
  App.tsx
  components/
  data/works.ts       # работы и размеры изображений
  locales/            # тексты и типы
  lib/analytics.ts
  styles.css
public/
  works/              # WebP 800w / 1600w
  og/                 # OG-превью 1200×630
```

## Галерея

Работы разделены на два избранных кейса и сетку остальных работ. Клик по карточке (или Enter/Space) открывает полноэкранный просмотр на нативном `<dialog>`: фокус-трап, возврат фокуса, `Esc` для закрытия, `←`/`→` для переключения, свайп на мобильном, клик по фону закрывает. В лайтбоксе - кейс-панель с задачей, фокусом, ролью, инструментом и CTA в Telegram. Длинные кейсы (Fastbite, Hostmetrics, Teotale, Ancient Lens) открываются как прокручиваемое изображение внутри панели. У живых проектов (Teotale, Ancient Lens) есть кнопка “Открыть сайт”. У карточек есть hover / focus / active состояния; на touch-устройствах иконка “открыть” видна постоянно.

## Атмосфера

- Фон: blueprint-сетка, тональные комнаты по секциям и световые пятна под работами.
- Курсор: двухслойный свет (медленный halo и быстрое ядро), accent работы и подсветка линий blueprint-сетки вокруг курсора. Оба слоя под контентом.
- Пыль: Canvas 2D, 100–140 частиц за контентом. Броуновское движение и медленные воздушные потоки; видна только в луче; при быстром движении мыши получает лёгкий воздушный импульс. На мобильном и при reduced motion - статичная разреженная пыль.

## Звук

- Ховер, нажатие и отжатие озвучены короткими WAV из одного liquid-семейства Lumina SFX (`Interface · Inventory & Rewards`); кредиты и лицензия в `public/sounds/SOUNDS.md`.
- На десктопе звук включён по умолчанию, на тач-устройствах и при `prefers-reduced-motion` выключен. Переключатель в шапке, выбор хранится в `localStorage`.
- AudioContext создаётся заранее, но запускается только после первого жеста. Ховер звучит только с мышью и только после разблокировки; клики озвучиваются на интерактивных элементах. Есть ограничение полифонии и вариация питча; каждый новый элемент и повторный вход звучат отдельно, движение внутри одного элемента не дублирует cue.
- Lumina SFX установлен локально через `skills add` (`.agents/` в git не попадает); `skills-lock.json` фиксирует источник. В репозиторий попадают только три экспортированных звука.

## Локали

- UA - по умолчанию и fallback
- RU
- EN

Тексты: `src/locales/*.ts`. Чтобы добавить язык - новый файл, ресурс в `src/i18n.ts`, HTML-вход и ссылку в `Header.tsx`.

## Аналитика

Cookieless Umami. Скопируйте `.env.example` в `.env` и заполните:

```
VITE_UMAMI_SRC=https://...
VITE_UMAMI_WEBSITE_ID=...
```

Событие `telegram_click` отправляется с параметром `placement` (header / hero / final / mobile-sticky).

## Деплой

Подходит Cloudflare Pages или Netlify (бесплатные тарифы допускают коммерческое использование).

- Build command: `npm run build`
- Output directory: `dist`
- Node: 20+

Домен в meta/OG сейчас - `rodyafront.pages.dev`. При смене домена обновите canonical, `hreflang` и `og:*` в `uk/index.html`, `ru/index.html`, `en/index.html`.

## Изображения

`public/works/*-800.webp` и large-версии (1440 или 1600 px) - сжатые скриншоты. Для `fastbite`, `hostmetrics`, `teotale` и `ancientlens` есть `*-expanded-*.webp` - полные презентации и страницы для прокручиваемого лайтбокса. `teotale` и `ancientlens` сняты с живых сайтов, `notionism` - из Figma. Галерея использует `srcset`; hero - версии 800w.

## React Bits

Справочный клон лежит в `vendor/react-bits` и исключён из git. Компоненты не подключены как пакет - их добавляют через реестр:

```bash
npx shadcn@latest add @react-bits/BlurText-TS-TW
```

или копируют исходник из `vendor/react-bits/src/ts-tailwind/...`. Лицензия MIT + Commons Clause: использовать в проекте можно, перепродавать компоненты нельзя.

## Права

© Rodion. Все права защищены.
