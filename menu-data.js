(function () {
  "use strict";

  const photos = {
    restaurant: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85",
    family: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1800&q=85",
    steak: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=82",
    chicken: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1200&q=82",
    picanha: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=82",
    fish: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&q=82",
    pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=82",
    pizza: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=82",
    burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=82",
    portions: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=82",
    salad: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=82",
    drinks: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=82",
    beer: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=82",
    dessert: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=82",
    lunch: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1600&q=84",
    music: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=82"
  };

  const commonTwoPeople = "Acompanha arroz, salada mista e batata palito.";
  const fishSides = "Acompanha arroz, salada mista e batata dorê.";
  const pizzaSizes = [
    { label: "Brotinho · 20 cm · 1 sabor", price: 54 },
    { label: "Pequena · 30 cm · até 2 sabores", price: 65 },
    { label: "Média · 35 cm · até 3 sabores", price: 70 },
    { label: "Grande · 39 cm · até 3 sabores", price: 77 }
  ];
  const pizzaBorders = [
    { label: "Sem borda recheada", price: 0 },
    { label: "Chocolate branco ou preto", price: 18 },
    { label: "Frango com catupiry", price: 18 },
    { label: "Catupiry", price: 18 },
    { label: "Cheddar", price: 18 },
    { label: "Calabresa", price: 18 }
  ];

  function pizza(code, name, description) {
    return { code, name, description, type: "pizza", priceOptions: pizzaSizes, addons: pizzaBorders };
  }

  const nightCategories = [
    {
      id: "pratos-especiais", name: "Pratos especiais", image: photos.fish,
      description: "Receitas especiais de salmão e camarão para duas pessoas.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "355", name: "Salmão Grelhado com Alcaparras", price: 149, description: fishSides },
        { code: "507", name: "Salmão Du Cheff", price: 154, description: "Salmão, molho branco, legumes refogados e queijo. " + fishSides },
        { code: "317", name: "Camarão Du Cheff", price: 181, description: "Camarão, molho branco, legumes refogados e queijo. " + fishSides },
        { code: "506", name: "Salmão Golden Bier", price: 159, description: "Salmão, cenoura caramelizada e vagem refogada. " + fishSides }
      ]
    },
    {
      id: "file-mignon", name: "Filé mignon", image: photos.steak,
      description: "Cortes de filé mignon com molhos e acompanhamentos da casa.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "018", name: "Golden Bier ao Molho Madeira", price: 144, description: commonTwoPeople },
        { code: "019", name: "Parmegiana", price: 144, description: commonTwoPeople },
        { code: "020", name: "Grelhado", price: 144, description: commonTwoPeople },
        { code: "457", name: "Ao Molho de Palmito", price: 144, description: commonTwoPeople },
        { code: "022", name: "Ao Molho Quatro Queijos", price: 148, description: commonTwoPeople },
        { code: "023", name: "Du Cheff à Milanesa", price: 149, description: "Coberto com legumes, molho branco e queijo. " + commonTwoPeople },
        { code: "250", name: "Cubana Grelhado", price: 144, description: "Com purê de batata e banana à milanesa. " + commonTwoPeople },
        { code: "339", name: "Da Casa", price: 147, description: "Grelhado com legumes refogados na manteiga. " + commonTwoPeople },
        { code: "360", name: "Ao Molho de Mostarda", price: 146, description: commonTwoPeople },
        { code: "354", name: "Filé na Manteiga com Ervas Finas", price: 149, description: "Filé mignon com corte especial, ervas finas e champignon na manteiga." }
      ]
    },
    {
      id: "frango", name: "Frango", image: photos.chicken,
      description: "Pratos de frango grelhado, à milanesa ou à parmegiana.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "409", name: "Milanesa", price: 87, description: commonTwoPeople },
        { code: "410", name: "Parmegiana", price: 94, description: commonTwoPeople },
        { code: "009", name: "Du Cheff à Milanesa", price: 95, description: "Coberto com legumes, molho branco e queijo. " + commonTwoPeople },
        { code: "436", name: "Grelhado", price: 87, description: commonTwoPeople }
      ]
    },
    {
      id: "picanha", name: "Picanha", image: photos.picanha,
      description: "Picanha preparada de diferentes maneiras para compartilhar.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "223", name: "Tábua de Picanha com Mandioca Cozida", price: 158 },
        { code: "012", name: "Acebolada", price: 146, description: commonTwoPeople },
        { code: "013", name: "Grelhada", price: 144, description: commonTwoPeople },
        { code: "014", name: "Alho e Óleo", price: 147, description: commonTwoPeople }
      ]
    },
    {
      id: "peixes", name: "Peixes", image: photos.fish,
      description: "Tilápias grelhadas, à milanesa e receitas especiais.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "024", name: "Tilápia à Milanesa", price: 107, description: fishSides },
        { code: "254", name: "Tilápia Grelhada", price: 107, description: fishSides },
        { code: "625", name: "Tilápia Grelhada com Alcaparras", price: 110, description: fishSides },
        { code: "192", name: "Tilápia à Moda da Casa", price: 114, description: "Milanesa com champignon, palmito, molho branco e queijo." },
        { code: "518", name: "Tilápia ao Forno", price: 115, description: "Filé de tilápia, molho rosé, queijo e batata palha." }
      ]
    },
    {
      id: "lasanhas", name: "Lasanhas", image: photos.pasta,
      description: "Lasanhas tradicionais e receitas cremosas da casa.", serves: "Jantar para 2 pessoas",
      items: [
        { code: "036", name: "Lasanha de Frango", price: 71 },
        { code: "037", name: "Lasanha à Bolonhesa", price: 71 },
        { code: "038", name: "Lasanha Fiorentina", price: 72, description: "Molho branco com presunto." },
        { code: "305", name: "Lasanha 4 Queijos", price: 78 },
        { code: "306", name: "Lasanha Parisiense", price: 71, description: "Frango, ervilha e presunto." }
      ]
    },
    {
      id: "complementos", name: "Saladas e complementos", image: photos.salad,
      description: "Saladas e acompanhamentos para completar o pedido.", serves: "Porções para compartilhar",
      items: [
        { code: "028", name: "Salada Mista", price: 32 },
        { code: "030", name: "Salada Mista com Palmito", price: 40 },
        { code: "032", name: "Repolho Roxo", price: 42, description: "Ao creme com batatas douradas." },
        { code: "396", name: "Salada Verde", price: 40, description: "Alface, escarola, champignon, alcaparras e queijo." },
        { code: "441", name: "Salada Golden", price: 42, description: "Folhas verdes com peito de peru." }
      ]
    },
    {
      id: "individuais", name: "Pratos individuais", image: photos.lunch,
      description: "Refeições completas para uma pessoa.", serves: "Porção individual",
      items: [
        { code: "", name: "Canja de Frango com Legumes", price: 35 },
        { code: "264", name: "Eisbein", price: 65, description: "Joelho de porco, salsichão, creme de ervilha, chucrute, repolho roxo ao creme, batata dourada, abacaxi, laranja e pão." },
        { code: "", name: "Caldo de Quenga", price: 40, description: "Caldo à base de mandioca, bacon e calabresa." },
        { code: "212", name: "Espaguete à Carbonara com Mignon", price: 58, description: "Presunto, bacon e champignon." },
        { code: "", name: "Espaguete ao Molho de Vinho com Peito de Frango Grelhado", price: 54 }
      ]
    },
    {
      id: "kids", name: "Kids", image: photos.lunch,
      description: "Pratos pensados para os pequenos.", serves: "Porção infantil",
      items: [
        { code: "260", name: "Branca de Neve", price: 39, description: "Arroz, batata palito, purê de batatas e picadinho de frango." },
        { code: "261", name: "Brasileirinho", price: 39, description: "Arroz, batata palito, picadinho de bife e ovo." }
      ]
    },
    {
      id: "expresso", name: "Expresso no prato", image: photos.lunch,
      description: "Prato completo com arroz, batata palito, alface e tomate.", serves: "Porção individual",
      items: [
        { code: "066", name: "Peito de Frango", price: 39 },
        { code: "216", name: "Filé Mignon", price: 61 },
        { code: "065", name: "Bife", price: 45 },
        { code: "205", name: "Filé de Tilápia", price: 47 },
        { code: "067", name: "Picanha", price: 61 }
      ]
    },
    {
      id: "massas", name: "Massas", image: photos.pasta,
      description: "Espaguetes com molhos clássicos e receitas da casa.", serves: "Porção individual",
      items: [
        { code: "415", name: "Espaguete à Carbonara", price: 54, description: "Presunto, bacon e champignon." },
        { code: "416", name: "Espaguete à Parisiense", price: 53, description: "Frango, presunto e ervilhas." },
        { code: "417", name: "Espaguete ao Alho e Óleo", price: 49 },
        { code: "418", name: "Espaguete à Bolonhesa", price: 52 },
        { code: "213", name: "Espaguete 4 Queijos", price: 54 },
        { code: "215", name: "Espaguete La Leon", price: 54, description: "Rúcula, tomate seco, bacon e queijo." }
      ]
    },
    {
      id: "lanches", name: "Lanches", image: photos.burger,
      description: "Hambúrgueres, sanduíches e o X-Golden da casa.", serves: "Porção individual",
      items: [
        { code: "394", name: "X-Golden", price: 44, description: "Pão de X, 2 hambúrgueres, queijo prato e cheddar, rúcula, tomate, pepino e fritas." },
        { code: "070", name: "X-Salada", price: 25 }, { code: "075", name: "X-Bife", price: 32 },
        { code: "186", name: "X-Frango", price: 28 }, { code: "073", name: "X-Calabresa", price: 28 },
        { code: "077", name: "X-Mignon", price: 40 }, { code: "076", name: "X-Picanha", price: 40 },
        { code: "080", name: "X-Burguer", price: 24 }, { code: "072", name: "X-Egg", price: 28 },
        { code: "074", name: "X-Bacon", price: 28 }, { code: "078", name: "X-Tudo", price: 35 },
        { code: "071", name: "X-Portuguesa com Cebola e Ovo", price: 30 },
        { code: "079", name: "Bauru / Misto-quente / Frio", price: 12 },
        { code: "443", name: "Omelete com Presunto e Queijo", price: 26 },
        { code: "459", name: "X-4 Queijos", price: 31 }, { code: "217", name: "X-Coração", price: 31 },
        { code: "528", name: "X-Peperoni", price: 36 }
      ]
    },
    {
      id: "pizzas-salgadas", name: "Pizzas salgadas", image: photos.pizza,
      description: "Brotinho, pequena, média ou grande, com borda recheada opcional.", serves: "Até 3 sabores conforme o tamanho",
      items: [
        pizza("", "Alemão", "Mussarela, rodelas de salsichão, tomate e cebola."),
        pizza("", "Alho e Óleo", "Mussarela, alho e óleo."), pizza("", "Americana", "Mussarela, frango e milho."),
        pizza("", "Atum", "Mussarela, atum e ovos."), pizza("", "Aurelius", "Mussarela, lombinho, bacon e catupiry."),
        pizza("", "Bacon", "Mussarela e bacon."), pizza("", "Bacon com Champignon", "Mussarela, bacon e champignon."),
        pizza("", "Baiana", "Mussarela, calabresa, cebola, alho e molho de pimenta."),
        pizza("", "Brócolis", "Brócolis, cheddar, bacon e mussarela."), pizza("", "Calabresa", "Mussarela e calabresa."),
        pizza("", "Caribe", "Mussarela, calabresa, cebola e bacon."), pizza("", "Carijó", "Mussarela, calabresa e milho."),
        pizza("", "Catu-Filé", "Carne bovina, catupiry e mussarela."),
        pizza("", "Catupalha", "Carne moída refogada, queijo catupiry e batata palha."),
        pizza("", "Coração", "Mussarela e coração de frango."), pizza("", "Corn Bacon", "Milho, bacon e mussarela."),
        pizza("", "Diplomata", "Bacon, abacaxi e queijo."), pizza("", "Escarola", "Escarola, bacon e mussarela."),
        pizza("", "Filé com Alho", "Mussarela, picadinho de carne e alho."),
        pizza("", "Filé na Mostarda", "Mussarela, picadinho de carne e mostarda."),
        pizza("", "Francesa", "Mussarela, cebola, alho, presunto e alcaparras."), pizza("", "Frango", "Mussarela e frango."),
        pizza("", "Frango Califórnia", "Mussarela, frango e frutas em calda."),
        pizza("", "Frango Catupiry", "Mussarela, frango desfiado e queijo catupiry."),
        pizza("", "Frango Cheddar", "Mussarela, frango desfiado e cheddar."),
        pizza("", "Gaúcha", "Carne acebolada, cheddar e mussarela."), pizza("", "Golden Bier", "Mussarela, atum e calabresa."),
        pizza("", "Italiana", "Mussarela, calabresa e cebola."), pizza("", "La Beth", "Mussarela, calabresa, cebola e queijo catupiry."),
        pizza("", "La Datsh", "Mussarela, frango, cebola, bacon, tomate e queijo catupiry."),
        pizza("", "La Leon", "Filé mignon, mandioca, mussarela e catupiry."),
        pizza("", "La Lipe", "Peperoni, calabresa, catupiry e mussarela."),
        pizza("", "La Paola", "Mussarela, milho, ervilha, atum, palmito, tomate e ovos."),
        pizza("", "Lombinho", "Mussarela e lombinho."), pizza("", "Lombo com Cheddar", "Lombinho, cheddar e mussarela."),
        pizza("", "Macedônia", "Mussarela, bacon, ovo e azeitonas."),
        pizza("", "Marechal", "Calabresa, bacon, ovo e cebola."), pizza("", "Margarita", "Mussarela, tomate e manjericão."),
        pizza("", "Mercosul", "Presunto, bacon, cebola, pimentão, azeitonas e mussarela."), pizza("", "Milho", "Mussarela e milho."),
        pizza("", "Mineira", "Mussarela, calabresa e alho."), pizza("", "Mista", "Mussarela, frango, milho, ervilha, tomate, ovos e pimentão."),
        pizza("", "Moda da Casa", "Mussarela, frango, calabresa, ervilha, milho, tomate, ovos e palmito."),
        pizza("", "Mussarela", "Mussarela e tomate."),
        pizza("", "Nachos", "Carne bovina com molho especial apimentado, queijo, cheddar e Doritos."),
        pizza("", "Napolitana", "Mussarela, calabresa e tomate."), pizza("", "Palmito", "Mussarela, presunto e palmito."),
        pizza("", "Paulista", "Mussarela, milho, ervilha e palmito."), pizza("", "Pepperoni", "Mussarela, pepperoni e tomate."),
        pizza("", "Peito de Peru", "Peito de peru, mussarela, alcaparras e catupiry."),
        pizza("", "Polaka", "Batata cozida, mussarela, bacon e catupiry."),
        pizza("", "Portuguesa", "Mussarela, presunto, cebola, ovo e azeitonas."),
        pizza("", "Quatro Queijos", "Mussarela, queijo prato, provolone e catupiry."),
        pizza("", "Romanesca", "Mussarela, creme de leite, milho, ervilha e bacon."),
        pizza("", "Salame Italiano", "Salame italiano e mussarela."),
        pizza("", "Siciliana", "Mussarela, bacon, champignon e pimentão."),
        pizza("", "Strogonoff Carne", "Mussarela, strogonoff de carne bovina e batata palha."),
        pizza("", "Strogonoff Frango", "Mussarela, strogonoff de frango e batata palha."),
        pizza("", "Sueca", "Carne moída, cebola, pimentão, azeitona e mussarela."),
        pizza("", "Tomate Seco", "Mussarela, tomate seco e rúcula."),
        pizza("", "Tropeira", "Escarola, queijo, alho e óleo."),
        pizza("", "Vegetariana", "Mussarela, milho, ervilha, tomate, cebola, azeitonas e pimentão.")
      ]
    },
    {
      id: "pizzas-doces", name: "Pizzas doces", image: photos.dessert,
      description: "Sabores doces preparados nos mesmos tamanhos das pizzas salgadas.", serves: "Escolha o tamanho",
      items: [
        pizza("", "Abacaxi com Canela", "Abacaxi, canela, leite condensado e mussarela."),
        pizza("", "Abacaxi Nevado", "Abacaxi, chocolate branco e mussarela."),
        pizza("", "Abacaxi Trufado", "Abacaxi, chocolate preto e mussarela."),
        pizza("", "Banana com Canela", "Banana, canela e leite condensado."),
        pizza("", "Banana Nevada", "Banana e chocolate branco."), pizza("", "Brigadeiro", "Chocolate preto e granulado."),
        pizza("", "Califórnia", "Mussarela e frutas em calda."), pizza("", "Chocolate Branco", "Chocolate branco."),
        pizza("", "Chocolate Preto", "Chocolate preto."), pizza("", "Chocolate Mesclado", "Chocolate preto e chocolate branco."),
        pizza("", "Choquito", "Chocolate preto, flocos e mussarela."), pizza("", "Confete", "Chocolate preto e confete."),
        pizza("", "Crocante", "Amendoim e açúcar caramelizado."), pizza("", "Doce Mineiro", "Amendoim torrado e doce de leite."),
        pizza("", "Fondue", "Frutas com chocolate preto."), pizza("", "Prestígio", "Chocolate e coco."),
        pizza("", "Romeu e Julieta", "Mussarela, goiabada e leite condensado."),
        pizza("", "Sensação", "Chocolate preto e morangos."), pizza("", "Sedução", "Chocolate branco e morangos.")
      ]
    },
    {
      id: "porcoes", name: "Porções", image: photos.portions,
      description: "Petiscos, carnes e acompanhamentos para dividir.", serves: "Diversos tamanhos",
      items: [
        { code: "106", name: "Camarão à Milanesa", price: 110, description: "500 gramas." },
        { code: "081", name: "Nuggets de Frango", price: 17, description: "10 unidades." },
        { code: "082", name: "Frango à Passarinho", price: 29, description: "675 gramas." },
        { code: "083", name: "Frango tipo Chicken In", price: 31, description: "675 gramas." },
        { code: "084", name: "Frango Alho e Óleo", price: 31, description: "675 gramas." },
        { code: "085", name: "Coração de Frango", price: 39, description: "300 gramas." },
        { code: "086", name: "Picadinho de Carne Acebolada", price: 47, description: "300 gramas." },
        { code: "335", name: "Picadinho de Picanha", price: 69, description: "300 gramas." },
        { code: "087", name: "Picadinho de Filé Mignon", price: 69, description: "300 gramas." },
        { code: "088", name: "Picadinho de Peito de Frango Grelhado", price: 42, description: "300 gramas." },
        { code: "101", name: "Picadinho de Filé de Tilápia", price: 49, description: "300 gramas." },
        { code: "495", name: "Mandioca Frita", price: 32, description: "300 gramas." },
        { code: "094", name: "Batata Frita", price: 25, description: "350 gramas." },
        { code: "095", name: "Polenta Preparada com Calabresa Moída", price: 37, description: "600 gramas." },
        { code: "097", name: "Calafritas", price: 40, description: "150 g de calabresa e 300 g de batata frita." },
        { code: "099", name: "Picadinho Completo", price: 67, description: "Fritas, picadinho de carne, frango e pernil." },
        { code: "324", name: "Torradas com Molho Tártaro", price: 15 },
        { code: "341", name: "Tomate Seco e Torradas", price: 23 },
        { code: "508", name: "Iscas de Frango à Milanesa", price: 47, description: "300 gramas." },
        { code: "095-C", name: "Costelinha de Porco com Mandioca", price: 62, description: "650 g de costelinha e 350 g de mandioca." },
        { code: "204", name: "Cebola à Milanesa", price: 25, description: "300 gramas." },
        { code: "093", name: "Batata Frita com Cheddar e Bacon", price: 45 },
        { code: "336", name: "Tábua de Frios", price: 60, description: "Salame italiano, presunto cozido, ovo de codorna, azeitonas, queijo e pepino." }
      ]
    },
    {
      id: "porcoes-familia", name: "Porções família", image: photos.portions,
      description: "Combinações maiores para compartilhar em família.", serves: "Porção família",
      items: [
        { code: "211", name: "Golden", price: 107, description: "Frango à passarinho, tilápia e fritas." },
        { code: "193", name: "Bigode", price: 135, description: "Picadinho de carne acebolada, coração de frango e provolone à milanesa." },
        { code: "570", name: "Dona Noeli", price: 155, description: "Picadinho de picanha, frango com cheddar, calafritas e provolone à milanesa." }
      ]
    },
    {
      id: "porcoes-casal", name: "Porções casal", image: photos.portions,
      description: "Combinações de petiscos para duas pessoas.", serves: "Porção casal",
      items: [
        { code: "092", name: "Eins", price: 75, description: "Isca de frango e fritas com cheddar." },
        { code: "091", name: "Zwei", price: 84, description: "Carne acebolada e calafritas." },
        { code: "089", name: "Drei", price: 80, description: "Frango à passarinho e tilápia." }
      ]
    },
    {
      id: "bebidas", name: "Refrigerantes e sucos", image: photos.drinks,
      description: "Refrigerantes, águas e sucos naturais ou de polpa.", serves: "Bebidas sem álcool",
      items: [
        { code: "", name: "Refrigerante Lata 350 ml", price: 7.5, optionPrompt: "Qual sabor?" },
        { code: "", name: "Refrigerante Garrafa 290 ml", price: 6.5, optionPrompt: "Qual sabor?" },
        { code: "", name: "Água de Sabor", price: 7.5, optionPrompt: "Qual sabor?" },
        { code: "", name: "Água com Gás", price: 5 }, { code: "", name: "Água sem Gás", price: 4 },
        { code: "", name: "Água Tônica", price: 7.75 },
        { code: "", name: "Suco Verde", price: 11.9, description: "Couve, laranja, hortelã e gengibre." },
        { code: "", name: "Suco de Frutas Vermelhas", price: 11.9, description: "Frutas, limão e gengibre." },
        { code: "", name: "Suco Natural", price: 8, optionPrompt: "Escolha: abacaxi, morango, laranja, limão ou mamão" },
        { code: "", name: "Suco de Polpa", price: 8, optionPrompt: "Escolha: abacaxi com hortelã, acerola, açaí, caju, coco, cupuaçu, graviola, maracujá, pêssego ou uva" }
      ]
    },
    {
      id: "cervejas", name: "Cervejas", image: photos.beer,
      description: "Cervejas tradicionais e artesanais.", serves: "Garrafas e long necks",
      items: [
        { code: "", name: "Heineken 600 ml", price: 19 }, { code: "", name: "Amstel 600 ml", price: 14 },
        { code: "", name: "Serra Malte 600 ml", price: 18 }, { code: "", name: "Stella Artois 550 ml", price: null },
        { code: "", name: "Budweiser 500 ml", price: null }, { code: "", name: "Original 600 ml", price: 18 },
        { code: "", name: "Skol 600 ml", price: 14 }, { code: "", name: "Brahma Duplo Malte 600 ml", price: null },
        { code: "", name: "Therezópolis 600 ml", price: null }, { code: "", name: "Estrella Galicia 600 ml", price: 15 },
        { code: "", name: "Eisenbahn 600 ml", price: 14 },
        { code: "", name: "Baden Baden Golden Ale", price: 23 },
        { code: "", name: "Baden Baden American IPA", price: 23 },
        { code: "", name: "Baden Baden Witbier", price: 23 }
      ]
    },
    {
      id: "chopp", name: "Chopp", image: photos.beer,
      description: "Canecas e garrafas de chopp em diferentes estilos.", serves: "Consulte disponibilidade",
      items: [
        { code: "", name: "Heineken · Caneca", price: 14 }, { code: "", name: "Promalcer · Caneca", price: 11 },
        { code: "", name: "Vinho · Caneca", price: 12 }, { code: "", name: "Escuro · Caneca", price: 11 },
        { code: "", name: "Trigo · Garrafa", price: 16 }, { code: "", name: "Escuro · Garrafa", price: 14 },
        { code: "", name: "Vinho · Garrafa", price: 16 }, { code: "", name: "Promalcer Garrafa 600 ml", price: 17 },
        { code: "", name: "Chopp IPA Garrafa 600 ml", price: null }
      ]
    },
    {
      id: "caipiras", name: "Caipiras e aperitivos", image: photos.drinks,
      description: "Caipiras, destilados, licores e coquetéis.", serves: "Bebidas alcoólicas",
      items: [
        { code: "", name: "Caipira Tradicional · Vodka com Limão", price: 18 },
        { code: "", name: "Caipira Tropical com Frutas", price: 22, description: "Morango ou maracujá." },
        { code: "", name: "Caipira com Cachaça", price: 18 }, { code: "", name: "Caipira com Steinhaeger", price: 25 },
        { code: "", name: "Caipira com Vinho", price: 23 }, { code: "", name: "Gin com Tônica", price: 25 },
        { code: "", name: "Energético", price: 13 }, { code: "", name: "Jack Daniel's", price: 22 },
        { code: "", name: "Conhaque", price: 11 }, { code: "", name: "Steinhaeger", price: 14 },
        { code: "", name: "Amarula", price: 19 }, { code: "", name: "Vodka Absolut", price: 16 },
        { code: "", name: "Batida de Coco ou Maracujá", price: 14 }, { code: "", name: "Underberg", price: 15 },
        { code: "", name: "Tequila José Cuervo Especial", price: 20 },
        { code: "", name: "Marlon Brando", price: 20, description: "Coca-Cola com Underberg." },
        { code: "", name: "Martini", price: 14 }, { code: "", name: "Drury's", price: 13 },
        { code: "", name: "Alexander", price: 15 }, { code: "", name: "Campari", price: 20 },
        { code: "", name: "Jägermeister", price: 24 },
        { code: "", name: "Taça de Vinho", price: 12.5, description: "Tinto seco, branco seco, tinto suave ou branco suave." }
      ]
    },
    {
      id: "sobremesas", name: "Sobremesas", image: photos.dessert,
      description: "Doces clássicos para finalizar a refeição.", serves: "Porção individual",
      items: [
        { code: "164", name: "Cartola", price: 19, description: "Banana flambada, queijo, açúcar e canela." },
        { code: "190", name: "Sobremesa Golden Bier", price: 20, description: "Frutas em calda com sorvete de creme." },
        { code: "407", name: "Petit Gateau", price: 26, description: "Com sorvete de creme." }
      ]
    }
  ];

  nightCategories.forEach(function (category) {
    category.items.forEach(function (item, index) {
      item.id = category.id + "-" + (item.code || String(index + 1).padStart(3, "0"));
      item.categoryId = category.id;
      item.categoryName = category.name;
    });
  });

  window.GOLDEN_BIER_DATA = {
    version: "2026-07-19-1",
    restaurant: {
      name: "Golden Bier Restaurante",
      phoneDisplay: "(45) 3254-4388",
      whatsapp: "554532544388",
      instagram: "@goldenbiermarechal",
      address: "Avenida Maripá, 796 · Centro · Marechal Cândido Rondon/PR",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Golden+Bier+Restaurante+Marechal+Candido+Rondon",
      coverCharge: 5,
      schedule: {
        0: [],
        1: [["11:00", "13:30"], ["17:30", "23:30"]],
        2: [["11:00", "13:30"], ["17:30", "23:30"]],
        3: [["11:00", "13:30"], ["17:30", "23:30"]],
        4: [["11:00", "13:30"], ["17:30", "23:30"]],
        5: [["11:00", "13:30"], ["17:30", "23:30"]],
        6: [["11:00", "13:30"], ["17:30", "23:30"]]
      }
    },
    photos,
    nightCategories,
    dayMenu: [
      { day: 1, label: "Segunda-feira", title: "Marmita de segunda-feira", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null },
      { day: 2, label: "Terça-feira", title: "Marmita de terça-feira", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null },
      { day: 3, label: "Quarta-feira", title: "Marmita de quarta-feira", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null },
      { day: 4, label: "Quinta-feira", title: "Marmita de quinta-feira", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null },
      { day: 5, label: "Sexta-feira", title: "Marmita de sexta-feira", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null },
      { day: 6, label: "Sábado", title: "Marmita de sábado", description: "O cardápio completo deste dia será informado pelo restaurante.", dish: "A confirmar", meat: "A confirmar", sides: "A confirmar", price: null }
    ],
    specials: [
      { id: "especial-pastel-caldo", name: "Pastel com Caldo de Cana", description: "Especial ocasional. Sabores, datas e valores são confirmados pelo WhatsApp.", price: null, image: photos.portions },
      { id: "especial-semana", name: "Especial da Semana", description: "A Golden Bier prepara novidades em datas selecionadas. Consulte a disponibilidade.", price: null, image: photos.lunch }
    ]
  };
})();
