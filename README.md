# Ponte Tech — Currículo ATS para quem está migrando para tecnologia

> **App publicado:** https://ponte-tech-curriculo-ats.lovable.app/

## O problema

Um currículo bom pode nunca chegar ao RH porque o sistema ATS (Applicant Tracking System) filtra antes, procurando as palavras-chave da vaga. Para quem está migrando para tecnologia, o risco é maior: a experiência existe, mas nem sempre está escrita com os termos que a vaga usa.

O Ponte Tech ajuda a pessoa a enxergar essa distância — sem inventar nada. A regra de ouro do app: **melhorar como a pessoa se apresenta, nunca inventar cargo, competência, tecnologia ou resultado que ela não tenha.**

## O que o app faz

1. Você cola a descrição completa da vaga.
2. Você cola o seu currículo atual.
3. O app mostra:
   - **percentual de match, com a fórmula explicada em texto** (quantos termos relevantes da vaga já aparecem no currículo);
   - **palavras-chave encontradas** no seu currículo;
   - **palavras-chave ausentes**, com a orientação honesta de só adicionar o que for verdade;
   - uma **versão ATS organizada e editável** do currículo (resumo, competências, experiência, formação), pronta para **copiar ou baixar em PDF**;
   - um checklist ATS simples: sem tabelas, sem imagens, sem duas colunas, títulos de seção claros.

Sem cadastro, sem login e sem banco de dados nesta versão: os textos ficam só no navegador de quem usa.

## Como a análise funciona

A análise principal **não depende de IA**. Ela usa regras claras e explicáveis:

- um dicionário interno de habilidades de tecnologia, com sinônimos (por exemplo: JavaScript/JS, React/React.js, API REST/REST API, Git/GitHub, testes automatizados, acessibilidade);
- palavras genéricas da descrição da vaga são ignoradas, para as listas mostrarem só termos relevantes;
- o match é a proporção entre os termos relevantes da vaga que já estão no currículo e o total de termos relevantes identificados.

A IA do Lovable entra só como apoio opcional, no botão "Melhorar texto com IA", para reorganizar e reescrever o currículo com fidelidade. Se a IA falhar ou estiver sem créditos, a versão organizada por regras continua disponível — o app não trava esperando a IA.

## Como foi construído (vibe coding com Lovable)

Este projeto foi construído com vibe coding no Lovable, dentro de um orçamento de até 10 créditos gratuitos, com a prioridade de entregar um app simples e funcional primeiro e deixar melhorias para depois.

### Mega prompt inicial

O primeiro prompt já pedia o app inteiro e utilizável, para não depender de muitas interações:

- problema e público definidos: pessoas migrando para vagas de tecnologia;
- regra de ouro visível na interface: nunca inventar experiência;
- visual limpo e responsivo, com prioridade para celular, botões grandes, fontes legíveis e alto contraste;
- três telas: página inicial, nova análise (vaga + currículo, com validação de campo vazio) e resultado;
- análise por regras com dicionário de habilidades e sinônimos, match com fórmula explicada;
- versão ATS editável, com IA opcional e plano B honesto se a IA não estiver disponível;
- exportação por copiar e PDF;
- fora da versão, de propósito: login, histórico, dashboard, banco de dados, upload de arquivo, .docx e integrações;
- sem testes automáticos do agente: o teste foi manual, feito por mim.

### O que aconteceu na prática

- O primeiro ciclo de créditos deixou a base pronta (tema, regra de análise, dicionário de habilidades, PDF e ligação com a IA), mas pausou antes das telas visíveis.
- Um prompt de continuação enxuto, só para as telas e proibindo refazer a base, concluiu a página inicial, a nova análise e a tela de resultado.
- No total, o app ficou funcional e testado dentro do orçamento de até 10 créditos, sem créditos restantes.

### Teste manual

Com uma vaga fictícia de desenvolvedor front-end júnior e um currículo fictício de transição:

- match de 55% (6 de 11 termos), com a fórmula explicada;
- encontradas: HTML, CSS, JavaScript, React, Git/GitHub e API REST;
- ausentes: TypeScript, acessibilidade, testes automatizados, Next.js e Figma;
- nenhuma palavra genérica nas listas;
- versão ATS sem inventar experiência (não acrescentou TypeScript);
- copiar funcionando com o texto íntegro e PDF baixando com texto selecionável;
- validação impedindo analisar com campo vazio, com mensagens claras.

Também testei com o meu próprio currículo de transição: o app criou a seção de competências a partir dos termos do meu texto, padronizou os títulos e não acrescentou tecnologia, cargo ou resultado que eu não tenha.

## Exemplo de uso

### Análise

![Resultado da análise com match de 55% e fórmula explicada](docs/analise-1.png)

![Palavras-chave encontradas e ausentes, com sugestões honestas](docs/analise-2.png)

![Sugestões finais, regra de ouro e botão para gerar a versão ATS](docs/analise-3.png)

### Versão ATS

![Versão ATS organizada, com exportação em PDF e copiar texto](docs/versao-ats-1.png)

![Checklist ATS, botão de melhorar texto com IA e regra de ouro](docs/versao-ats-2.png)

## O que aprendi

- **Escopo simples e completo primeiro.** Definir o que fica fora (login, banco, dashboard) foi o que permitiu entregar dentro dos créditos.
- **Prompt é orçamento.** Cada interação pode consumir um ciclo inteiro de créditos; planejar o primeiro prompt contando com isso — e reservar um ciclo só para as telas/correções — evitou ficar sem app no meio do caminho.
- **Núcleo sem depender de IA.** A análise por regras é explicável para o usuário e continua funcionando sem créditos de IA; a IA vira apoio, não ponto único de falha.
- **Teste manual guiado.** Testar com um caso fictício de resultado esperado conhecido, e depois com um caso real (meu currículo), mostrou rápido se o app estava honesto — principalmente se ele inventaria experiência, que era o maior risco.

## Próximos passos (depois, com calma)

- histórico de análises e login;
- upload de currículo em arquivo;
- exportação em .docx;
- dicionário de habilidades maior, cobrindo outras áreas de tecnologia.

---

Desafio de projeto da DIO.me: "Criando um gerador de currículos ATS Friendly com Lovable".

## Mega prompt usado

> **Ponte Tech — Currículo ATS para quem está migrando para tecnologia**
>
> Crie um app web completo e utilizável já nesta primeira versão, em português brasileiro, usando React, Tailwind e o design system shadcn/ui. Não rode testes automáticos; eu testo manualmente. Salve no histórico ao final, mostre a prévia e responda em poucas linhas o que foi feito e o que depende de configuração. Não simule nenhuma funcionalidade.
>
> **Problema e público**
>
> Currículo bom que nunca chega ao RH porque o sistema ATS barrou antes. Público: pessoas migrando para vagas de tecnologia. Regra de ouro, visível na interface: o app melhora como a pessoa se apresenta e nunca inventa cargo, competência, tecnologia ou resultado que ela não tenha.
>
> **Visual**
>
> Base neutra branca e cinza claro, texto cinza escuro. Cores análogas: azul-marinho #0F2A43, azul #2563EB e ciano #06B6D4. Âmbar #F59E0B, cor complementar, só em destaques pontuais como botão principal e percentual de match. Visual limpo, sério e transparente, responsivo com prioridade para celular, botões grandes, fontes legíveis, alto contraste e informação nunca só pela cor.
>
> **Telas e fluxo**
>
> 1. Página inicial curta: nome Ponte Tech, descritor "Currículo ATS para quem está migrando para tecnologia", explicação do problema, fluxo em 3 passos (cole a vaga, cole seu currículo, receba a análise), exemplo visual de match com palavras-chave encontradas e ausentes, aviso de que não inventa experiências e botão "Começar análise". Título e descrição da página com os termos currículo, vaga, ATS e tecnologia.
> 2. Nova análise em uma única tela com dois campos grandes: descrição completa da vaga e currículo atual, com validação que impede analisar com campo vazio. Sem cadastro, sem login, sem banco de dados; textos salvos apenas neste navegador.
> 3. Resultado da análise, calculado por regra clara no próprio app, sem depender de IA: extraia da vaga apenas habilidades e termos relevantes de tecnologia usando um dicionário interno de habilidades com sinônimos (por exemplo JavaScript/JS, React/React.js, API REST/REST API, Git/GitHub, testes automatizados, acessibilidade), ignore palavras genéricas da descrição e mostre percentual de match com a fórmula explicada em texto, palavras-chave encontradas, palavras-chave ausentes e sugestões honestas de melhoria, deixando claro para só adicionar o que for verdade.
> 4. Versão ATS do currículo: gere uma versão organizada e editável a partir do texto da própria pessoa, com seções claras (resumo, competências, experiência, formação), destacando somente competências que já existem no currículo. Se a IA do Lovable estiver disponível, ofereça o botão "Melhorar texto com IA" para reescrever com fidelidade, sem inventar nada; se a IA falhar ou estiver sem créditos, mantenha a versão organizada, avise com honestidade e ofereça tentar novamente, sem travar o app.
> 5. Exportação: copiar o texto e baixar em PDF a versão que estiver na tela, com ou sem IA. Checklist ATS simples ao lado: sem tabelas, sem imagens, sem duas colunas, títulos de seção claros.
>
> **Fora desta versão**
>
> Login, histórico de análises, dashboard, banco de dados, upload de arquivo, exportação em .docx, integrações e domínio próprio. Nada disso agora.

