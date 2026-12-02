# Following

Painel de estudos em HTML, CSS e JavaScript, publicado no GitHub Pages. Os registros são lidos e gravados no repositório privado `GabrielSpina/following-app-dados`. A chave de acesso fica no armazenamento de sessão do navegador para restaurar o acesso ao recarregar a aba. O botão **Sair** remove a chave salva.

## Acesso

Gabriel pode gerar um [token fine-grained](https://github.com/settings/personal-access-tokens/new) restrito a `following-app-dados`, com permissão **Contents: Read and write**. Abra o painel e informe a chave.

Para vincular o segundo perfil, cadastre o login do GitHub da pessoa no campo `github` desse perfil, em `estudos.json`, e convide a conta como colaboradora do repositório privado. Após aceitar, ela pode usar um token próprio compatível com acesso de colaborador. O [GitHub documenta a limitação dos tokens fine-grained para colaboradores e o escopo mais amplo dos tokens classic](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

As duas contas com acesso ao repositório podem ler os dados compartilhados. O painel permite adicionar trilhas no perfil da conta autenticada. A permissão de escrita no GitHub vale para o repositório inteiro.

## Indicadores

- Progresso é a proporção de aulas ou etapas estudadas. A contagem de concluídas aparece à parte.
- Tempo médio soma os minutos registrados e divide pelo número de datas com tempo registrado. As durações planejadas importadas aparecem como estimativas.
- Aproveitamento divide os pontos obtidos pelos pontos possíveis, usando o último exercício avaliado de cada aula.
- O cronograma inicial mostra os marcos recuperados. Após cada exercício final respondido, a sessão de estudo atualiza o progresso no repositório privado conforme o AGENTS.md de dados.

## Desenvolvimento

Sirva a pasta por HTTP, por exemplo com `python -m http.server 8000` e abra `http://localhost:8000`. O front local usa o mesmo repositório de dados.
