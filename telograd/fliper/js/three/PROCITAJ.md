# Three.js за флипер

`three.fliper.min.js` је Three.js 0.188.0 (MIT, види `LICENSE-three.txt`) са додацима које флипер користи,
спакован у један фајл да страна нема корак градње и не зависи од туђих сервера.

Како је направљен (само кад се мења верзија или списак додатака у `ulaz.js`):

    npm install esbuild@0.25 three@0.188.0
    npx esbuild ulaz.js --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=three.fliper.min.js

Остатак игре (`../*.js`) се не пакује: то су обични модули које прегледач учитава директно.
