# Food Fitness — Sistema de pedidos

Protótipo responsivo de pedidos online para marmitas fitness de 500 ml.

## Como testar
Abra o site publicado ou abra o arquivo `index.html` em um navegador. Não há dependências externas para o protótipo.

## Personalizar cardápio
Edite `cardapio.js`: pratos de segunda a sexta, ingredientes, preço e limite. Os pratos e o preço atuais são demonstrativos.

## Horários previstos
- Pedidos para o dia atual: até 14h.
- Cardápio do próximo dia útil: abre às 15h do dia anterior.
- Domingo às 15h abre o cardápio de segunda.
- O horário é lido do relógio local do navegador; use horário de Brasília.

## Estado atual — demonstração
O carrinho e o formulário funcionam. Os pedidos ficam salvos somente no armazenamento local do navegador e são registrados no console. Ainda não são enviados ao Telegram; não há pagamento real, banco de dados nem painel administrativo multiusuário.

## Próxima etapa para produção
Adicionar uma função de servidor segura com token do bot do Telegram em variável de ambiente, persistência de pedidos e validação de horário/estoque no servidor. Nunca coloque o token do Telegram no JavaScript público.
