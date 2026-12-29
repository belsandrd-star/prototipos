# Cadastre seu pagamento: protótipo navegável

Protótipo em HTML, CSS e JS puro de uma proposta mais objetiva para a etapa de pagamento do checkout: três perguntas, com as opções à vista.

> **Dados e marcas fictícios.** Endereço, bancos, preços e a marca "operadora" são placeholders.

## Como abrir

Não precisa de build. Abra `index.html` no navegador ou publique a pasta no GitHub Pages.

## O que testar

- Nenhuma opção vem marcada.
- **Débito em conta** mostra os dados do banco. **Por correio** mostra o endereço. As próximas faturas aparecem depois da escolha do dia.
- **Por e-mail** mostra o e-mail informado nos dados pessoais, com **Editar** ao lado. Em edição, o campo vem preenchido e o botão vira **Salvar**. Esc cancela.
- O que já foi digitado continua lá se a pessoa trocar de opção e voltar.
- A agência só acusa erro ao sair do campo, nunca durante a digitação.
- **Avançar** fica disponível quando tudo o que é necessário está preenchido, e **Editar** volta com as escolhas mantidas.

## Cenários

Botão **Cenários**, no canto superior direito, ou pela URL: `?cenario=inicial`, `?cenario=debito`, `?cenario=boleto`, `?cenario=editar-email`.

## Ainda não desenhado

"Consulte regras" e o "Editar" do endereço mostram um aviso. O botão "Avançar" e o resumo da etapa concluída não estão no Figma: foram criados para o protótipo.
