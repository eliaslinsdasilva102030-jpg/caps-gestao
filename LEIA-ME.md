# CAPS Gestão — versão 0.1
Projeto educacional de Elias Lins | Recepção do CAPS de Mirassol d'Oeste – MT

## 1. Comece pelo tablet Galaxy Tab S9 FE+
1. Baixe o ZIP e abra o aplicativo Meus Arquivos do Samsung.
2. Extraia o ZIP (não edite o arquivo compactado). Você terá uma pasta CAPS-Gestao.
3. Instale o editor Acode pela Play Store, se ainda não estiver instalado.
4. No Acode, use o explorador de arquivos para abrir a pasta extraída. Permita o acesso à pasta quando o Android pedir.
5. Abra index.html e use a função de pré-visualização HTML do editor. O nome/ícone da função pode variar conforme a versão. Caso necessário, abra a prévia no navegador.
6. Mantenha index.html, style.css e script.js na mesma pasta. Salve os arquivos antes de atualizar a prévia.
7. Use somente os usuários fictícios. O protótipo funciona sem internet após ser extraído, sem bibliotecas remotas.

No Windows: extraia o ZIP, abra index.html em um navegador moderno ou use um editor de código. O armazenamento de páginas abertas diretamente pelo sistema de arquivos pode variar por navegador. Se a prévia do Acode usa um servidor local, mantenha o mesmo endereço e porta para conservar os dados.

## 2. O que cada arquivo faz
- index.html: estrutura do documento, menu, cabeçalho, área principal, formulário em janela e área de impressão. A tag link carrega o CSS; script com defer carrega o JavaScript após a leitura do HTML.
- style.css: paleta de cores (variáveis em :root), botões, tabelas, cartões, calendários e regras @media que adaptam a tela e a impressão.
- script.js: exemplos fictícios, armazenamento local, funções de renderização, formulários e ações. Comece pela função seed(), depois explore views, edit(), actions e os eventos ao final.

## 3. Sua primeira aula prática (20 minutos)
### Exercício 1 — HTML (5 minutos)
No index.html, encontre o texto CAPS Gestão dentro da tag strong do cabeçalho lateral. Troque-o por CAPS Gestão — Elias. Salve e atualize a prévia. Você alterou o conteúdo da página.
### Exercício 2 — CSS (5 minutos)
No style.css, procure --green:#17675b e troque por --green:#175b83. Salve e atualize. Observe como a mesma variável muda botões e outros elementos. Restaure a cor se preferir.
### Exercício 3 — JavaScript (10 minutos)
No script.js, encontre a linha que registra a ação monthToday. Observe que ela define o mês e a data selecionada e usa render() para atualizar a tela. Depois procure o texto Bom dia, Elias e troque por Olá, Elias. Salve e veja a alteração.
Experimente criar uma ata fictícia. A função minuteEditor() recebe os campos, put() adiciona/atualiza a lista e commit() salva e atualiza a tela.

## 4. Roteiro para conferir o sistema
- Usuários: cadastre Usuário Demo 007. Marque vínculo médico e uma data de reavaliação.
- Acompanhamento: filtre Somente médico (exclui outros vínculos e participação em grupos).
- Agenda: selecione um dia útil, agende uma consulta e altere o funcionamento para feriado. A consulta vai para Remarcar, sem apagar o registro. Abra a consulta e escolha uma data disponível; altere o status para Agendado.
- Grupos: abra Participantes e selecione usuários fictícios ativos. Os grupos de exemplo usam horários anteriormente descritos pelo Elias e devem ser conferidos antes de qualquer proposta institucional.
- Frequência: selecione um grupo e uma data aberta, inicie a chamada, marque presentes ou faltas justificadas. Finalize para transformar apenas pendentes em faltas. Uma chamada reaberta converte faltas em pendentes para conferência. A frequência individual é editada na lista de consultas.
- Encaminhamentos: registre destino, data e situação. Atualize para Respondido quando simular um retorno.
- Documentos: escolha um modelo, substitua os campos entre colchetes por informações fictícias, salve o rascunho e use Imprimir/PDF. Se o navegador oferecer a opção, selecione Salvar como PDF.
- Atas: cadastre título, data, participantes, pauta, decisões, responsável e prazo. Uma ata tem uma situação geral de pendência; não é ainda um gerenciador de várias tarefas independentes.
- Fluxogramas: crie ou edite etapas, uma por linha. São exemplos, não protocolos oficiais.
- Relatórios: escolha um período e confira as contagens de consultas e chamadas de grupos finalizadas.
- Configurações: restaure a demonstração para voltar ao início (apaga as alterações locais).

## 5. Segurança e limitações
Esta versão é uma demonstração, não um software oficial nem um prontuário. Não cadastre nomes reais, CPF, CNS, contatos, diagnósticos ou informações de saúde. Não carregue documentos reais.
- Não há servidor, login, controle de acesso, auditoria, backups, criptografia de aplicação ou sincronização.
- As alterações pertencem ao navegador/origem, com localStorage; limpar dados, mudar de origem, usar modo privado ou revogar acesso pode perdê-las. Se o armazenamento falhar, o sistema avisa.
- Os computadores da equipe não compartilham automaticamente dados. Copiar a pasta copia o código e os exemplos iniciais, não os registros alterados.
- A agenda usa categorias profissionais (não profissionais individuais), uma consulta por categoria/horário, e não registra duração ou recorrência. Feriados são configurados manualmente. Fins de semana ficam bloqueados por padrão.
- Os documentos são rascunhos não oficiais, sem assinatura eletrônica. Não há upload de anexos.
- Os fluxogramas são sequências lineares simples. As decisões clínicas e datas de reavaliação são responsabilidade da equipe assistencial.
- Para uma futura implantação, a gestão municipal e a TI precisam autorizar e avaliar proteção de dados, perfis, autenticação, backups, registro de alterações, retenção, ambiente institucional e requisitos aplicáveis da LGPD. Não substitua os registros oficiais.
- A versão foi validada com checagem de sintaxe JavaScript e testes de lógica em ambiente DOM simulado. O navegador gráfico de testes não estava disponível; a aparência, impressão e comportamento no Acode/Android ainda precisam ser conferidos no tablet.

## 6. Próximas versões propostas
0.2: profissionais individuais, duração das consultas, disponibilidade semanal, recorrência e calendário de feriados.
0.3: tarefas individuais por ata, modelos/documentos aprovados, filtros e indicadores adicionais.
0.4: testes e melhorias de acessibilidade.
Futuramente: backend, banco institucional e permissões, somente após avaliação e autorização. Não considere o armazenamento local uma solução segura de compartilhamento.
