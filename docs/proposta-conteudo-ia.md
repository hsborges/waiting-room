# Proposta: conteúdo gerado por IA para a sala

Avaliação pedida na issue [#49](https://github.com/hsborges/waiting-room/issues/49). Nada foi implementado, contratado nem criado, e a decisão é do mantenedor. Preços, limites e regras foram consultados em 25/12/2026 nas [fontes](#fontes). A parte jurídica é uma leitura das normas, não um parecer.

**Recomendação:** não criar backend agora. O agente do professor gera o conteúdo, o professor aprova e o link leva o texto para a sala.

## Caso de uso

Enquanto a turma espera, a tela mostra a agenda da aula, uma curiosidade ou um quiz curto sobre o tema.

- **Quem gera:** o professor, antes da aula, a partir do tema e da agenda. Ele revisa antes de exibir, porque a IA erra e a tela é vista por todos.
- **Quem vê:** a turma, na tela compartilhada ou abrindo o link. O aluno só lê: não digita nada, não se identifica e não conversa com a IA.

Respostas dos alunos, placar e conversa com a IA ficam fora. Eles exigiriam tratar dados de alunos e mudariam toda a análise de privacidade.

## Opções

| | A. Com backend | B. Sem backend, pelo link |
|---|---|---|
| Como funciona | Um botão no app chama um serviço nosso, que chama a API de IA | O agente do professor gera o texto e monta o link da [#46](https://github.com/hsborges/waiting-room/issues/46) |
| Quem consegue usar | Qualquer professor autorizado, sem ter um agente | Só quem já usa um agente de IA |
| Quem paga a IA | O projeto | O professor, no plano ou na conta que já tem |
| Chave de API | Guardada e trocada por nós | Nenhuma |
| Dados que passam pelo projeto | Tema, agenda e endereço IP | Nenhum serviço novo. O link passa pelo GitHub Pages, como hoje |
| Espaço para o texto | Livre | Hoje, título e subtítulo de até 100 caracteres cada. Mais que isso exige um parâmetro novo |
| Manutenção | Serviço, cota, abuso, custo e incidentes, sem data para acabar | Uma skill e, se for preciso, um parâmetro |
| Se falhar | O botão não gera; a sala continua | O professor escreve o texto à mão |

Existe ainda uma variante sem IA durante o uso: uma lista de curiosidades revisada em PR e publicada com o site. Não custa nada, mas é genérica e não conhece a aula.

## Arquitetura

### A. Com backend

```text
/config → função serverless → API de IA
             ├─ código de acesso do professor
             ├─ cota por código e total
             └─ chave de API (secret)
```

1. O professor informa o tema e a agenda em `/config` e pede a geração.
2. A função confere o código de acesso, o tamanho da entrada e a cota, e só então chama a API.
3. O app recebe uma lista de textos curtos, valida o tamanho e exibe como texto puro, nunca como HTML.
4. O professor aprova. O resultado fica no navegador e no link; o serviço não guarda nada.

A geração acontece **uma vez por sala**, em `/config`, e nunca quando um aluno abre o link.

O GitHub Pages só serve arquivos, então a função ficaria em outro provedor. A estimativa usa o Cloudflare Workers. O app também mudaria: a [Content Security Policy](../SECURITY.md#content-security-policy) precisaria liberar a nova origem em `connect-src`, e o modelo de ameaças ganharia uma superfície.

### B. Sem backend

1. **Já funciona:** o professor pede ao agente uma curiosidade ou o resumo da aula e a coloca no subtítulo com a skill [`prepare-room`](../.agents/skills/prepare-room/SKILL.md). A skill só aceita o subtítulo que o usuário informar; sugerir um texto exige uma pequena mudança nela, sem tocar no app.
2. **Se 100 caracteres forem pouco:** um parâmetro novo leva alguns textos curtos, que a sala alterna. Uma agenda de dois itens, uma curiosidade e um quiz com resposta (5 textos, 354 caracteres) levam o link de 140 para 638 caracteres, já codificado.

O texto do link continua sendo dado não confiável: passa por `parseLink`, tem limite e aparece como texto puro. Quem recebe o link lê tudo, inclusive a resposta do quiz.

## Custo

### Premissas

Os tokens são **estimados**, não medidos: 1.000 de entrada (instruções, tema e agenda) e 1.500 de saída (cinco textos e o raciocínio do modelo, que é cobrado como saída). Cada sala gera duas vezes: a primeira e uma correção. Valores em dólar, sem impostos nem câmbio.

Custo de uma geração = (1.000 × preço de entrada + 1.500 × preço de saída) ÷ 1.000.000

| Modelo | Entrada / saída por milhão de tokens | Conta | Por geração |
|---|---|---|---|
| Claude Haiku 5.5 | US$ 0,10 / US$ 0,50 | 0,0001 + 0,00075 | US$ 0,00085 |
| Claude Sonnet 5.6 | US$ 2 / US$ 10 | 0,002 + 0,015 | US$ 0,017 |
| Claude Opus 5.6 | US$ 4 / US$ 20 | 0,004 + 0,030 | US$ 0,034 |

### Uso em aulas, por mês

| Cenário | Gerações | Haiku 5.5 | Sonnet 5.6 | Opus 5.6 |
|---|---|---|---|---|
| Um professor: 4 aulas/dia × 20 dias × 2 | 160 | US$ 0,14 | US$ 2,72 | US$ 5,44 |
| Uma escola: 10 professores no mesmo ritmo | 1.600 | US$ 1,36 | US$ 27,20 | US$ 54,40 |
| **Erro de projeto:** gerar a cada aluno que abre o link (800 aulas × 35 alunos) | 28.000 | US$ 23,80 | US$ 476,00 | US$ 952,00 |

- **Hospedagem: US$ 0.** O plano gratuito do Workers aceita 100.000 requisições por dia, muito acima dos cenários. O plano pago custa a partir de US$ 5 por mês.
- **Entrada mínima:** a API da Claude não tem plano gratuito, e a menor compra de créditos é de US$ 5.
- **Na opção B, o projeto paga US$ 0.** O professor usa a cota do próprio plano ou, na API, os valores por geração da tabela.

O uso normal é barato. O custo que importa é o do **abuso** e o do tempo de manutenção. No nível inicial da API, o Haiku 5.5 aceita 2 milhões de tokens de entrada e 400 mil de saída por minuto. Um robô que use tudo gasta US$ 12 + US$ 12 = US$ 24 por hora e chega em cerca de 21 horas ao teto mensal desse nível, de US$ 500. No Sonnet 5.6, com os mesmos limites, são US$ 480 por hora.

## Limites de uso

Só a opção A precisa deles, todos no servidor e antes da chamada à IA:

| Limite | Valor inicial sugerido | Por quê |
|---|---|---|
| Acesso | Código por professor, que pode ser revogado | O site é público. O cabeçalho `Origin` não protege: é forjado fora do navegador |
| Entrada | 1.000 caracteres | Limita o custo e o uso como chat gratuito |
| Saída | 2.000 tokens (`max_tokens`) | Limita o custo de cada chamada |
| Por código | 20 gerações por dia | Cobre 4 aulas com folga |
| Total | 200 gerações por dia, contadas em um Durable Object | O limitador simples do Workers é aproximado e conta separado em cada local |
| Gasto | US$ 5 por mês, configurado no console da API | Última barreira: ao atingir, a API recusa as chamadas |

Com o teto diário esgotado, o mês custaria no máximo 200 × 30 × (0,0001 + 2.000 × 0,50 ÷ 1.000.000) = **US$ 6,60** no Haiku 5.5, considerando 1.000 tokens de entrada. O limite de US$ 5 cortaria antes.

Na opção B valem os limites do plano do professor e os do link: 100 caracteres por texto e início em até 25 horas.

## Privacidade

### O que a LGPD e o ECA Digital pedem

As salas podem ser abertas por alunos menores de idade.

- **Melhor interesse:** o tratamento de dados de crianças e adolescentes deve atender ao melhor interesse deles (LGPD, art. 14).
- **Base legal:** para crianças, o art. 14, § 1º, pede consentimento específico e em destaque de um dos pais ou do responsável, e o § 5º, esforço razoável para verificá-lo. O Enunciado CD/ANPD nº 1/2023 admite também as outras hipóteses dos arts. 7º e 11, desde que o melhor interesse prevaleça, avaliado caso a caso.
- **Só o necessário:** o uso do app não pode depender de dados além dos estritamente necessários (art. 14, § 4º), e a informação sobre o tratamento deve ser simples e acessível (§ 6º).
- **Envio ao exterior:** mandar dados pessoais a um provedor de IA fora do Brasil exige uma das hipóteses do art. 33, como cláusulas-padrão contratuais.
- **ECA Digital (Lei 15.211/2025):** em vigor desde 17/03/2026, alcança também serviços de "acesso provável" por menores e exige, por padrão, a configuração mais protetiva de privacidade (art. 7º). Se o projeto se enquadra é uma dúvida a levar a um jurista.

### O que isso significa em cada opção

| | A. Com backend | B. Sem backend |
|---|---|---|
| Aluno | Nenhum dado, se só o professor gerar. Gerar ao abrir a sala enviaria ao serviço o IP de cada aluno | Nenhum dado novo |
| Professor | Tema, agenda, código e IP passam pelo projeto, que provavelmente vira controlador: precisa de base legal, aviso de privacidade, prazo de descarte e canal para pedidos | Texto e agenda vão ao provedor que o professor já usa, na conta dele |
| Nome de aluno digitado na agenda | Chega ao projeto e ao provedor. Dá para avisar, não para impedir | Chega ao provedor do professor e, se ele aprovar, ao link |
| Retenção | A Anthropic apaga entradas e saídas da API em até 30 dias, ou em até 2 anos se forem sinalizadas por violar a política de uso | A do plano do professor. O link fica em históricos e registros |

Nas duas opções, o texto não deve ter nomes, notas nem informações sobre alunos. É a regra atual dos [links](url-parameters.md).

### Regras dos provedores

- **Anthropic:** os produtos próprios são só para maiores de 18 anos. Pela API, um produto em que menores interagem diretamente com o modelo deve ter salvaguardas, como verificação de idade, moderação e monitoramento, além de avisar que há uma IA. Manter o aluno só como leitor evita essa interação direta.
- **Google (Gemini API):** os termos proíbem o uso em aplicações dirigidas a menores de 18 anos ou com acesso provável por eles. Isso **descarta o Gemini** para a opção A, inclusive o plano gratuito, que ainda usa o conteúdo para melhorar produtos.
- Outros provedores não foram avaliados.

## Recomendação

**Seguir com a opção B e não criar backend.** Ela atende ao caso de uso sem chave, sem conta e sem dados novos no projeto. O preço da IA não é o motivo: no Haiku 5.5, uma escola custaria menos de US$ 2 por mês. O motivo é que o backend traz controle de abuso, obrigações de proteção de dados e manutenção permanente a um projeto que hoje é estático, antes de sabermos se alguém quer o recurso.

A limitação aceita é que só professores que já usam um agente têm o recurso.

### Se o mantenedor concordar

Novas issues, nesta ordem:

1. `feat`: a skill `prepare-room` sugere um subtítulo com curiosidade ou agenda, que o usuário aprova.
2. `feat`: um parâmetro do link leva textos curtos que a sala alterna. Abrir só se a primeira for usada e 100 caracteres forem pouco. Avaliar nela o uso do fragmento (`#`), que o navegador não envia ao servidor.

### O que mudaria a recomendação

O backend volta à mesa se **todas** estas condições forem verdadeiras:

- professores que não usam agente pedirem o recurso, com casos concretos;
- alguém assumir o custo, a operação e o papel de controlador dos dados, por exemplo uma instituição de ensino;
- a análise jurídica da LGPD e do ECA Digital for feita antes do código.

No sentido contrário, se o provedor de IA do professor não puder ser usado na escola, resta a lista curada, sem IA.

## Fontes

Consultadas em 25/12/2026.

- Claude: [preços](https://platform.claude.com/docs/en/about-claude/pricing), [limites de uso e de gasto](https://platform.claude.com/docs/en/api/rate-limits), [retenção](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), [produtos para menores](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) e [segurança infantil](https://support.claude.com/en/articles/15591275-child-safety-guidance-for-developers)
- Cloudflare Workers: [preços](https://developers.cloudflare.com/workers/platform/pricing/), [limites](https://developers.cloudflare.com/workers/platform/limits/) e [limitador de requisições](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- Gemini API: [termos, de 23/03/2026](https://aistudio.google.com/docs/terms)
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [Enunciado CD/ANPD nº 1/2023](https://bibliotecadigital.mj.gov.br/bitstream/1/10215/2/Enunciado_ANPD_2023_1.html)
- [ECA Digital, Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
