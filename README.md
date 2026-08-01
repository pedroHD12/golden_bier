# Golden Bier

Site e cardápio digital responsivo da Golden Bier, com navegação por categorias,
carrinho de pedidos, reservas e integração com o WhatsApp.

## Páginas

- `index.html`: página inicial
- `menu-dia.html`: cardápio do dia
- `menu-noite.html`: cardápio da noite
- `menu-categoria.html`: itens filtrados por categoria
- `especiais.html`: ofertas e itens especiais
- `reservas.html`: informações de reservas

## Estrutura

```text
assets/             Imagens e recursos visuais
tests/              Validações automatizadas do site
app.js              Interface, navegação, carrinho e pedidos
menu-data.js        Categorias e itens do cardápio
styles.css          Estilos responsivos
service-worker.js   Cache e suporte de funcionamento offline
```

## Executar localmente

Na pasta do projeto, inicie um servidor HTTP:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Depois acesse `http://127.0.0.1:4173/`.

## Validar

Com Node.js instalado:

```powershell
npm test
```

O teste verifica as páginas, categorias e itens cadastrados.
