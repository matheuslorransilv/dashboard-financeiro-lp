# Imagens do produto

As telas da LP são prints reais do app [dashboard-financeiro](https://github.com/matheuslorransilv/dashboard-financeiro), com dados de exemplo, encaixados nas molduras dos aparelhos.

- `prints.js`: abre o app no Playwright com dados de exemplo e tira os prints (hero, dashboard, relatórios, perfis, importação, tablet e celular). Ajusta o saldo inicial para o card mostrar R$ 6.336,48, o mesmo número da LP.
- `compor.py`: encaixa os prints nas molduras de `molduras/` (MacBook, tablet e celular) e nas janelas arredondadas dos cards.
- `molduras/`: imagens originais usadas só pela moldura dos aparelhos.

Para regenerar (com o app clonado ao lado, em `../dashboard-financeiro`):

```bash
node design/prints.js ../dashboard-financeiro /tmp/prints
```

```bash
python3 design/compor.py /tmp/prints design/molduras assets/img
```

Depois, aumente o `?v=` das imagens no `index.html` para o navegador não mostrar a versão antiga.
