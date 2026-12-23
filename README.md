# Carol no CAR

Protótipo para o Desafio 1 do InovaCAR (retificação do Cadastro Ambiental Rural).
A Carol explica o aviso do CAR em linguagem simples e guia o produtor, passo a passo, até a resposta.

Isto é uma demonstração. O sítio, os avisos e a entrada pelo gov.br são simulados. Não é um sistema do governo.

## O que tem aqui

- `docs/`: o protótipo. É a pasta que o GitHub Pages publica. Abra `docs/index.html` no navegador.
- `docs/conversa.js`: os textos fixos da conversa, usados pelo protótipo e pela automação.
- `netlify/`: a automação de teste para o WhatsApp oficial. Está desligada.
- `test/`: os testes da automação. Rode com `npm install` e `npm test`.
- `gravacao/`: a lista de falas para gravar.

As chaves do WhatsApp não ficam no código. Elas são lidas das variáveis `WA_TOKEN`, `WA_PHONE_ID`, `WA_VERIFY_TOKEN`, `WA_APP_SECRET` e `WA_VERSAO`.

## Licença

Código sob licença MIT. Os créditos da fotografia aérea, das fontes e do visual estão em `LICENSE`.

A imagem da Carol foi criada com inteligência artificial, no Gemini, e fica fora da licença MIT. Os termos que valem para ela estão em `LICENSE`.
