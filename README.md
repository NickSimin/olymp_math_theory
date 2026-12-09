# Олимпиадная комбинаторика

Запускай сборку из этой папки. Нужны XeLaTeX, latexmk, пакеты из `preamble.tex` и шрифты Liberation и Latin Modern Math.

```sh
latexmk -xelatex handbook.tex
latexmk -xelatex exercises.tex chapter1.tex chapter2.tex chapter3.tex chapter4.tex chapter5.tex chapter6.tex chapter7.tex chapter8.tex chapter9.tex chapter10.tex chapter11.tex chapter12.tex
```

Теория хранится в `chapterN/content.tex`, практикум — в `chapterN/exercises.tex`. Сначала собирай `handbook.tex`: отдельные выпуски глав с перекрёстными ссылками и практикум используют `handbook.aux` для ссылок на теорию. Держи PDF справочника и практикума в одной папке для переходов по ссылкам.

## Комбинаторная геометрия

Глава 12А завершает часть I расширенного издания. Её исходник —
`chapter12a/content.tex`, отдельный выпуск — `chapter12a/chapter12a.pdf`.
В `handbook-with-geometry.pdf` глава вставлена перед частью II и добавлена
в оглавление. Номера прежних страниц и глав сохранены.

Полные LaTeX-исходники 90-страничного издания с главами 0–20 в репозитории
отсутствуют. Для сборки объединённого PDF понадобится опубликованный
`handbook-with-additions.pdf` и MuPDF. Запусти из корня репозитория:

~~~sh
latexmk -xelatex chapter12a.tex geometry-toc.tex
mutool run insert-geometry.js handbook-with-additions.pdf chapter12a.pdf geometry-toc.pdf handbook-with-geometry.pdf
~~~

## Часть III. Перечислительная комбинаторика

Актуальное общее издание — [handbook-with-counting.pdf](handbook-with-counting.pdf).
Главы 21 и 22 идут подряд в начале части III. Отдельные выпуски находятся
в папках chapter21 и chapter22.

Для сборки части III и её добавления к изданию с главой 12А:

~~~sh
latexmk -xelatex chapter21.tex chapter22.tex counting-part.tex counting-toc.tex
mutool run append-counting.js handbook-with-geometry.pdf counting-part.pdf counting-toc.pdf handbook-with-counting.pdf
~~~
