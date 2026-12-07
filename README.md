# Atlas Literário — Protótipo 0.1

Aplicação web inicial para organizar livros concluídos, autores e origens geográficas.

## Como executar no Replit (mais simples)

1. Crie uma conta em https://replit.com/.
2. Escolha **Create Repl** e procure a opção para importar/enviar um projeto ZIP (a interface pode variar).
3. Envie o arquivo `atlas-literario.zip`.
4. Se o Replit perguntar como executar, use `npm run dev -- --host 0.0.0.0`.
5. Abra a visualização da aplicação.

## Como executar no computador (VS Code)

É necessário ter Node.js instalado.

1. Extraia o ZIP.
2. Abra a pasta `atlas-literario` no VS Code.
3. Abra o terminal integrado.
4. Execute:

   ```bash
   npm install
   npm run dev
   ```

5. Abra no navegador o endereço local mostrado pelo Vite (normalmente `http://localhost:5173`).

## O que esta versão já faz

- Navegação entre Visão geral, Brasil, Internacional, Biblioteca e Autores.
- Cadastro manual de livros concluídos com etapa de conferência.
- Alternância entre visualização em capas e lista.
- Busca por título e autor.
- Contagem de livros e autores distintos.
- Salvamento local no navegador usando `localStorage`.
- Bloqueio de duplicatas por combinação de título e autor.

## O que ainda não faz

- Não consulta automaticamente bases bibliográficas.
- Não verifica automaticamente local de nascimento ou biografias.
- Os mapas são espaços reservados, ainda não são mapas geográficos reais.
- Os dados ficam no navegador e neste dispositivo; não existe conta nem sincronização na nuvem.
- As capas são representações temporárias.

## Próximas etapas sugeridas

1. Integrar uma fonte bibliográfica e permitir revisar os dados encontrados.
2. Adicionar perfis de autor com país/estado de nascimento e fontes.
3. Implementar mapas reais do Brasil e do mundo.
4. Migrar o armazenamento local para um banco de dados na nuvem, se desejado.
