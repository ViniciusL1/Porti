# Inkvale

**Um portfólio que começa no alto de um mirante e segue uma gota de tinta até um escritório submerso.**

Sou o Vinicius, desenvolvedor fullstack e estudante de Ciência da Computação. Criei o Inkvale para mostrar meus projetos e experimentar uma ideia que me acompanha no desenvolvimento de interfaces. Como transformar a rolagem de uma página em um passeio por uma paisagem?

![O mirante de Inkvale à noite, com o rio entre as montanhas e o gato Vih em primeiro plano](public/assets/projects/home.webp)

[LinkedIn](https://www.linkedin.com/in/vini-lm/) · [GitHub](https://github.com/ViniciusL1) · [Currículo em português](public/assets/about/curPT.pdf) · [Résumé in English](public/assets/about/curEN.pdf)

## O percurso

No **Mirante**, a luz acompanha a hora local de quem visita. O vento passa pela vegetação, as nuvens se movem em ritmos diferentes e o Vih, meu gato, observa o vale.

Ao rolar a página, as letras do meu nome se juntam e formam uma gota. A câmera acompanha a queda até a superfície da água. No **Sobre**, a tinta vira um traço que se divide em dois caminhos, um para minha experiência profissional e outro para minha formação.

| A chegada ao lago | As trilhas e as tecnologias |
| --- | --- |
| ![Apresentação pessoal sob a água](public/assets/projects/about.webp) | ![Trajetória, tecnologias e Vih mergulhando](public/assets/projects/dive.webp) |

Mais abaixo, uma passagem leva ao **escritório**. Abra uma pasta no monitor para explorar as telas de cada projeto. Enquanto o teclado se move, o quadro ao lado mostra o objetivo e um desafio técnico do trabalho. Além do próprio Inkvale, você encontra o [Branchory](https://github.com/ViniciusL1/Branchory), uma aplicação desktop para acompanhar repositórios Git locais.

A câmera então vira em direção à escada. A subida leva de volta à margem do lago, onde ficam os links de **Contato**.

## Como a experiência funciona

- **Angular 20 e TypeScript** mantêm as quatro seções no mesmo documento. A posição de rolagem orienta a câmera e permite percorrer as cenas nos dois sentidos.
- **SVG e SCSS** dão profundidade à paisagem. A aplicação calcula as posições das árvores fora do documento e insere os elementos em grupos quando o visitante se aproxima do escritório.
- **Anime.js** anima o indicador do menu, o rosto do Vih nas trocas diretas de seção e as interações do escritório.
- **Português e inglês** podem ser alternados durante o percurso. A preferência fica salva no navegador e o link do currículo acompanha o idioma escolhido.
- **Movimento reduzido** respeita a preferência do sistema. O menu também permite ir direto a uma seção, e as capturas dos projetos podem ser ampliadas.

## Executar localmente

Use Node.js 22.12 ou posterior da série 22 e npm.

```sh
git clone https://github.com/ViniciusL1/Porti.git
cd Porti
npm ci
npm start
```

Abra [localhost:4200](http://localhost:4200).

| Comando | Finalidade |
| --- | --- |
| `npm run test:ci` | Executa os testes uma vez no Chrome sem interface. Para usar o Edge, defina `CHROME_BIN` com o caminho do executável. |
| `npm run build` | Gera os arquivos de produção em `dist/PortiV2/browser/`. |
| `npm run preview` | Recompila com a configuração de produção e serve a prévia em [localhost:4300](http://127.0.0.1:4300/). |

## Guia do código

| Caminho | Responsabilidade |
| --- | --- |
| [features](src/app/features/) | Paisagem, apresentação pessoal, escritório e contato |
| [motion](src/app/motion/) | Trajetória da gota, impacto e revelação do lago |
| [navigation](src/app/navigation/) | Menu, seção ativa e transição do Vih |
| [core](src/app/core/) | Horário, iluminação e textos em português e inglês |
| [shared](src/app/shared/) | Mascote e utilitários compartilhados |
| [profile.ts](src/app/profile.ts) e [projects.ts](src/app/features/world/projects.ts) | Perfil, currículos, tecnologias e catálogo de projetos |

Para incluir um projeto, adicione as capturas WebP em [public/assets/projects](public/assets/projects/), registre os textos alternativos no catálogo e complete as traduções em [language.ts](src/app/core/language.ts).

## Publicação

O [workflow do GitHub Actions](.github/workflows/angular.yml) instala as dependências, executa os testes, compila a aplicação e confere os arquivos públicos a cada push ou pull request.

Para hospedar na Vercel, importe este repositório com a raiz do projeto e Node.js 22.x. O [vercel.json](vercel.json) define a instalação, o build, o diretório de saída e o cache. A aplicação é estática e usa caminhos absolutos a partir de `/`. Não exige variáveis de ambiente.

Antes de promover uma prévia para produção, confira a navegação nos dois sentidos, as imagens dos projetos, os dois currículos e o movimento reduzido em desktop e celular.
