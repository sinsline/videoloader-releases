# VideoLoader — установщики и обновления

Страница программы: **https://videoloader.smart-widget.net/** (копия: https://sinsline.github.io/videoloader-releases/)

Здесь лежат только готовые версии (установщик для Windows и архив расширения для Chrome/Edge) — в разделе [Releases](https://github.com/sinsline/videoloader-releases/releases). Исходный код хранится отдельно.

Папка `docs/` — сама страница (GitHub Pages).

## Как править страницу

Тексты на трёх языках — `site/strings.js`, разметка — `site/template.html`. После правки:

```powershell
node site/build.js
```

Скрипт пересоберёт `docs/index.html` (русская), `docs/de/index.html` и `docs/en/index.html`.
