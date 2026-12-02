# Following

Painel de estudos em HTML, CSS e JavaScript, publicado no GitHub Pages. O painel lê os registros do repositório privado `GabrielSpina/following-app-dados`. A chave de acesso fica no armazenamento local do navegador para restaurar o acesso em novas abas e visitas. O botão **Sair** remove a chave salva.

## Acesso

Gabriel pode gerar um [token fine-grained](https://github.com/settings/personal-access-tokens/new) restrito a `following-app-dados`, com permissão **Contents: Read**. Abra o painel e informe a chave.

Para vincular o segundo perfil, cadastre o login do GitHub da pessoa no campo `github` desse perfil, em `estudos.json`, e convide a conta como colaboradora do repositório privado. Após aceitar, ela pode usar um token próprio compatível com acesso de colaborador. O [GitHub documenta a limitação dos tokens fine-grained para colaboradores e o escopo mais amplo dos tokens classic](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

As duas contas com acesso ao repositório podem ler os dados compartilhados. O painel agrupa as trilhas por pessoa na mesma página. O cadastro de trilhas e as atualizações são feitos em estudos.json no repositório privado.

## Indicadores

- Progresso é a proporção de aulas ou etapas estudadas. A contagem de concluídas aparece à parte.
- A média diária divide por 30 os minutos da janela que começa no 30º dia útil contado para trás a partir de hoje, no fuso de São Paulo. O calendário exclui sábados, domingos e feriados nacionais brasileiros, incluindo a Sexta-feira da Paixão, conforme o calendário federal. Dias úteis sem estudo somam zero. Sessões de fim de semana somam minutos em dobro e sessões em feriados de segunda a sexta somam minutos com peso normal. Durações planejadas importadas são estimativas.
- Aproveitamento divide os pontos obtidos pelos pontos possíveis, usando o último exercício avaliado de cada aula.
- O cronograma inicial mostra os marcos recuperados. Após cada exercício final respondido, a sessão de estudo atualiza o progresso no repositório privado conforme o AGENTS.md de dados.

## Desenvolvimento

Sirva a pasta por HTTP, por exemplo com `python -m http.server 8000` e abra `http://localhost:8000`. O front local usa o mesmo repositório de dados.
