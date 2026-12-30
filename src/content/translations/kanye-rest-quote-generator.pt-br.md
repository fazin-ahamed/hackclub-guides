---
title: "Gerador de Citações KanyeRest"
description: "Faça um gerador de citações do Kanye West com Flask"
lang: "pt-BR"
source: "https://workshops.hackclub.com/flask_quote_generator/pt-br/"
authors:
  - { name: "s1ntaxe770r", github: "s1ntaxe770r" }
  - { name: "vitorvavolizza", github: "vitorvavolizza" }
---

Você já deve ter escutado "Stronger", "POWER" e "FourFiveSeconds". Agora você deve estar procurando pela inspiração do Kanye? Sim, eu também!! Neste workshop, você construirá um gerador de citações do Kanye West. Ao final deste workshop, você aprenderá a fazer três coisas:

- Buscar em uma API usando solicitações da web.
- Interpretar dados da solicitação.
- Renderizar esses dados.

Este workshop pressupõe um conhecimento básico de Python, HTML e CSS.

Vamos começar!

## Mas o que é Flask?

O Flask é um framework para Python. Com ele, você pode construir com muita facilidade APIs web totalmente funcionais. Se você não entender totalmente o que isso significa, não se preocupe - você começará a entender à medida que for avançando.

## Começando

[Prepare o Python](/docs/place-to-code/#python) (em inglês) e crie uma pasta para o projeto, com `main.py`, `templates/index.html` e `static/style.css`. Depois [adicione os pacotes](/docs/place-to-code/#add-a-package):

```sh
python -m pip install flask requests
```

### Mas onde estão os dados?

![onde](https://cdn.hackclub.com/019c258d-8de1-7493-af79-96738c76d7d2/0where.gif)

Vamos buscar nossas citações do Kanye da [kanye.rest](https://kanye.rest), uma API gratuita que gera citações aleatórias do Kanye.

### Muito bem, vamos fazer isso!

Vamos começar importando algumas bibliotecas no arquivo `main.py`:

```python
from flask import Flask, render_template
import requests
```

Na primeira linha, importamos `Flask` e `render_template`. O `render_template` nos permite retornar um "template" - no nosso caso, o arquivo HTML na pasta `templates` - junto com alguns dados.

## Criando sua primeira rota do Flask

Uma rota liga um caminho da URL a uma função Python. Quando você abre `http://127.0.0.1:5000/`, o caminho é `/`.

Vamos criar uma instância do `Flask` e criar nossa primeira rota. Abaixo das duas primeiras linhas que você escreveu, acrescente:

```python
app = Flask(__name__)

@app.route("/")
def index():
  return "Olá!"
```

Primeiro, estamos atribuindo uma instância do Flask a uma variável chamada `app`. Em seguida, criamos nossa primeira rota.

O decorador `@app.route("/")` fica logo acima da função `index`. Cada vez que alguém acessa a página inicial, o Flask chama essa função e devolve a resposta ao navegador.

## Obtendo esses dados!

Anteriormente, importamos o módulo `requests`, que utilizaremos para fazer [requisições HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Messages).

Substitua o trecho que começa em `@app.route("/")` pelo código abaixo. Mantenha os imports e a linha `app = Flask(__name__)`.

```python
@app.route("/")
def index():
  url = "https://api.kanye.rest"
  try:
    dados = requests.get(url, timeout=5)
    dados.raise_for_status()
    resposta = dados.json()
    citacao = resposta["quote"]
  except (requests.RequestException, ValueError, KeyError):
    citacao = "Não foi possível buscar uma citação. Tente atualizar a página."

  return render_template("index.html", citacao=citacao)
```

- Começamos declarando uma variável `url` que contém a url da API que estamos tentando buscar
- Então, fazemos uma [requisição HTTP GET](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Methods/GET) para a url utilizando a biblioteca de `requests` e atribuímos a uma variável `dados`.
- `raise_for_status()` sinaliza erros HTTP. Se a consulta funcionar, `dados.json()` converte a resposta em um dicionário. Se a API falhar ou não responder a tempo, vamos mostrar uma mensagem no lugar da citação.
  - A resposta da API parece com isso:
  ```json
  {"quote":"Sometimes I push the door close button on people running towards the elevator. I just need my own elevator sometimes. My sanctuary."}
  ```
- Então, obtemos a "quote" (citação) da resposta HTTP e a atribuímos a uma variável `citacao`.
- Finalmente, nós disponibilizamos os dados em uma página web utilizando a função `render_template`.

**Dica de mestre!**

Se você quiser ver a resposta que você obtém da `resposta`, adicione:

```python
print(resposta)
```

logo após a linha que começa com `resposta =`, com o mesmo recuo.

## Renderizando os dados

![presente](https://cdn.hackclub.com/019c258d-81e6-747f-8cd1-c814de53982b/0garfield.gif)

Por padrão, o Flask procura os arquivos usados em `render_template` na pasta `templates`. Abra `templates/index.html` e cole o código abaixo.

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/blocks.css/dist/blocks.min.css" />
    <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
    <title>Citações do Kanye</title>
</head>
<body>
  <div class="titulo block">
   <h1>Kanye disse uma vez</h1> 
  </div>
      <div class="citacao block">
      <h3> {{ citacao }} </h3>
   </div>
   <a href="{{ url_for('index') }}" class="block atualizar round">atualizar</a>
</body>
</html>
```

O Flask usa a linguagem de modelos [Jinja](https://jinja.palletsprojects.com/en/stable/). O que está entre `{{` e `}}` é uma expressão que o Jinja avalia e coloca na página. Por exemplo, `{{ citacao }}` mostra o texto que passamos para `render_template`.

Há três trechos principais para se prestar atenção aqui:

```html
<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
```
- Aqui nós utilizamos `url_for` para falar para o Flask para procurar na pasta estática (static) do diretório atual e devolver um arquivo chamado `style.css`.

```html
<h3> {{ citacao }} </h3>
```
- Aqui nós mostramos a citação que passamos para a função `render_template` mais cedo.

```html
<a href="{{ url_for('index') }}" class="block atualizar round">atualizar</a>
```
- Mais uma vez utilizamos a função `url_for()`, mas desta vez passamos o nome da função que manipula a rota do índice (index), já que cada página carrega uma nova citação.

## CSS!!!

Para fazer as coisas parecerem um pouco mais agradáveis, abra o arquivo `style.css` localizado na pasta `static`. Sinta-se à vontade para brincar com ele e adicionar seus próprios estilos, ou você pode utilizar o CSS abaixo:

```css
.titulo {
  margin: 4em auto 0 auto;
  width: 60%;
}

h1 {
  text-align: center;
}

.citacao { 
  text-align: center;
  font-size: 2em;
  margin: 0 auto;
  margin-top: 2em;
}

.atualizar {
  text-decoration: none;
  text-align: center;
  font-size: 2em;
  width: 6em;
  margin: 0 auto;
  margin-top: 2em;
}
```

Depois de adicionar seus estilos, navegue de volta para o arquivo `main.py` e acrescente isto ao final do arquivo:

```python
if __name__ == "__main__":
  app.run()
```

Execute `python main.py` na pasta do projeto e abra `http://127.0.0.1:5000/`. O servidor de desenvolvimento roda no seu computador. Para encerrá-lo, pressione Ctrl+C no terminal.

Esse é o código final:

`main.py`:

```python
from flask import Flask, render_template
import requests

app = Flask(__name__)

@app.route("/")
def index():
  url = "https://api.kanye.rest"
  try:
    dados = requests.get(url, timeout=5)
    dados.raise_for_status()
    resposta = dados.json()
    citacao = resposta["quote"]
  except (requests.RequestException, ValueError, KeyError):
    citacao = "Não foi possível buscar uma citação. Tente atualizar a página."

  return render_template("index.html", citacao=citacao)

if __name__ == "__main__":
  app.run()
```

`templates/index.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/blocks.css/dist/blocks.min.css" />
    <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
    <title>Citações do Kanye</title>
</head>
<body>
  <div class="titulo block">
   <h1>Kanye disse uma vez</h1> 
  </div>
      <div class="citacao block">
      <h3> {{ citacao }} </h3>
   </div>
   <a href="{{ url_for('index') }}" class="block atualizar round">atualizar</a>
</body>
</html>
```

`static/style.css`:

```css
.titulo {
  margin: 4em auto 0 auto;
  width: 60%;
}

h1 {
  text-align: center;
}

.citacao { 
  text-align: center;
  font-size: 2em;
  margin: 0 auto;
  margin-top: 2em;
}

.atualizar {
  text-decoration: none;
  text-align: center;
  font-size: 2em;
  width: 6em;
  margin: 0 auto;
  margin-top: 2em;
}
```

Para ver o que você fez, execute `python main.py` no terminal e abra o endereço que ele mostra.

Viva!!! Você conseguiu!!!!

## Hackeando

![hackeando](https://cdn.hackclub.com/019c258b-f374-73a2-b625-8769e9e9be36/0hacker_cat.gif)

Confira o que outros Hack Clubbers fizeram!

- Khushraj Rathod usou a API de piadas de pai para fazer um gerador de piadas de pai
- Jason Antwi-Appah usou uma API de alimentos para construir um aplicativo de sugestão de alimentos

Confira [esta](https://apilist.fun) lista de outras APIs legais com as quais você poderia construir coisas.

O código fonte para esta oficina pode ser encontrado [aqui](https://github.com/s1ntaxe770r/KQG)

## Outros recursos

- A documentação do [Flask](https://flask.palletsprojects.com/en/stable/) é super amigável, então vale a pena conferir.
- Se você é mais um aprendiz visual, confira o [Pretty Printed](https://prettyprinted.com) - eles têm ótimos tutoriais do Flask.

Mostre o projeto a um amigo. Para executá-lo em outro computador, compartilhe os arquivos do projeto e as instruções de instalação.
