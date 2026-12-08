# Олимпиадная комбинаторика

Запускай сборку из этой папки. Нужны XeLaTeX, latexmk, пакеты из `preamble.tex` и шрифты Liberation и Latin Modern Math.

```sh
latexmk -xelatex handbook.tex
latexmk -xelatex exercises.tex chapter1.tex chapter2.tex chapter3.tex chapter4.tex chapter5.tex chapter6.tex chapter7.tex chapter8.tex chapter9.tex chapter10.tex chapter11.tex chapter12.tex
```

Теория хранится в `chapterN/content.tex`, практикум — в `chapterN/exercises.tex`. Сначала собирай `handbook.tex`: отдельные выпуски глав с перекрёстными ссылками и практикум используют `handbook.aux` для ссылок на теорию. Держи PDF справочника и практикума в одной папке для переходов по ссылкам.
