'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const requiredFiles = [
  'index.html',
  'menu-dia.html',
  'menu-noite.html',
  'menu-categoria.html',
  'especiais.html',
  'reservas.html',
  'styles.css',
  'menu-data.js',
  'app.js',
  'service-worker.js',
  'assets/logo-golden-bier.png'
];

requiredFiles.forEach((file) => {
  assert.ok(fs.existsSync(path.join(root, file)), 'Arquivo obrigatório ausente: ' + file);
});

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'menu-data.js'), 'utf8'), context);
const data = context.window.GOLDEN_BIER_DATA;

assert.ok(data, 'Os dados do cardápio não foram carregados.');
assert.ok(data.nightCategories.length >= 20, 'O cardápio precisa manter todas as categorias principais.');
const items = data.nightCategories.flatMap((category) => category.items);
assert.ok(items.length >= 180, 'O cardápio noturno parece incompleto.');
assert.equal(new Set(items.map((item) => item.id)).size, items.length, 'Há IDs repetidos no cardápio.');
assert.equal(data.dayMenu.map((entry) => entry.day).join(','), '1,2,3,4,5,6', 'O Menu do Dia deve exibir de segunda a sábado.');

items.forEach((item) => {
  assert.ok(item.name && item.categoryId && item.categoryName, 'Item incompleto: ' + JSON.stringify(item));
  if (item.price != null) assert.ok(Number.isFinite(item.price) && item.price >= 0, 'Preço inválido: ' + item.name);
  if (item.priceOptions) {
    assert.ok(item.priceOptions.length > 0, 'Pizza sem tamanhos: ' + item.name);
    item.priceOptions.forEach((option) => assert.ok(option.label && option.price > 0, 'Opção inválida: ' + item.name));
  }
});

const htmlFiles = requiredFiles.filter((file) => file.endsWith('.html'));
htmlFiles.forEach((file) => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert.match(html, /<html lang="pt-BR">/, file + ' não define o idioma.');
  assert.match(html, /id="main-content"/, file + ' não tem conteúdo principal acessível.');
  assert.match(html, /menu-data\.js/, file + ' não carrega os dados.');
  assert.match(html, /app\.js/, file + ' não carrega a aplicação.');
  assert.match(html, /viewport/, file + ' não está preparado para celular.');
  assert.match(html, /styles\.css\?v=9/, file + ' não carrega a identidade visual mais recente.');
  assert.match(html, /app\.js\?v=9/, file + ' não carrega as interações mais recentes.');
});

const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
assert.match(app, /localStorage/, 'O carrinho local não foi implementado.');
assert.match(app, /sessionStorage\.setItem\('golden-bier-delivery-address'/, 'O endereço temporário não usa armazenamento de sessão.');
assert.doesNotMatch(app, /localStorage\.setItem\([^)]*delivery-address/, 'O endereço não pode ser salvo permanentemente.');
assert.match(app, /Você enviou a mensagem\?/, 'Falta a confirmação após retornar do WhatsApp.');
assert.match(app, /data-repeat-previous/, 'Falta o pedido anterior.');
assert.match(app, /data-remove-item/, 'Falta a remoção de itens.');
assert.match(app, /Desfazer/, 'Falta desfazer remoção.');
assert.match(app, /Ver opções/, 'Falta a chamada clara para expansão dos pratos.');
assert.match(app, /data-copy-cart/, 'Falta a opção de copiar o pedido.');
assert.match(app, /weekday-menu-section/, 'O Menu do Dia deve mostrar todos os dias em sequência.');
assert.match(app, /data-add-daily[^\n]+Pedir Marmita/, 'Falta o botão para pedir marmita em cada dia.');
assert.doesNotMatch(app, /Reserve sem pagamento online/, 'O antigo bloco de reserva ainda aparece no Menu do Dia.');
assert.match(app, /category-grid/, 'As categorias da noite não estão em uma grade completa.');
assert.match(app, /menu-categoria\.html\?categoria=/, 'Os cards da noite não abrem uma página própria.');
assert.match(app, /category-back/, 'Falta uma ação evidente para voltar às categorias.');
assert.match(app, /function isPizzaCategory/, 'Falta limitar o novo layout às categorias de pizza.');
assert.match(app, /pizza-size-showcase/, 'Falta o painel de tamanhos e preços das pizzas.');
assert.match(app, /pizza-menu-columns/, 'Faltam as duas colunas do novo cardápio de pizzas.');
assert.match(app, /pizza-flavor-number/, 'Falta a numeração dos sabores de pizza.');
assert.match(app, /data-configure-item/, 'Falta a ação para configurar uma pizza antes de adicionar.');
assert.match(app, /if \(details\) details\.open = false;/, 'O formulário em janela deve funcionar sem depender de um elemento details.');
assert.match(app, /Um lugar para <span>reunir quem importa\.<\/span>/, 'Falta a frase principal aprovada para o Bem-vindo.');
assert.match(app, /signature-pizza[\s\S]*signature-portions[\s\S]*signature-feijoada/, 'Faltam os três pratos-assinatura da Golden Bier.');
assert.match(app, /reservation-photo/, 'Falta a fotografia acolhedora ao lado da reserva.');
assert.match(app, /golden-ring[\s\S]*celestial[\s\S]*specials-spotlight[\s\S]*reservation-card/, 'Faltam as transições específicas aprovadas.');
assert.match(app, /cart-journey/, 'Falta o percurso do item até o carrinho.');
assert.match(app, /data-pizza-size-preview/, 'Falta a prévia visual de tamanhos de pizza.');
assert.match(app, /data-pizza-tray/, 'Falta a bandeja expansível das pizzas.');
assert.match(app, /has-choice-glider/, 'Falta a seleção deslizante das reservas.');

const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const openBraces = (css.match(/{/g) || []).length;
const closeBraces = (css.match(/}/g) || []).length;
assert.equal(openBraces, closeBraces, 'O CSS tem chaves desequilibradas.');
assert.match(css, /@media \(max-width: 600px\)/, 'Falta o ajuste para celulares.');
assert.match(css, /prefers-reduced-motion/, 'Falta respeitar a preferência de movimento reduzido.');
assert.match(css, /\.pizza-menu-columns\s*\{[^}]*grid-template-columns:\s*repeat\(2,/s, 'O cardápio de pizzas deve mostrar duas listas no desktop.');
assert.match(css, /\.pizza-flavor-row\s*\{[^}]*min-height:\s*73px/s, 'As linhas de sabores devem permanecer compactas.');
assert.match(css, /\.pizza-menu-masthead/, 'Falta o cabeçalho clássico do cardápio de pizzas.');
assert.match(css, /\.pizza-flavor-row\.is-red \.pizza-flavor-number[^}]*#[eE]3423d/s, 'Falta o destaque vermelho alternado dos sabores.');
assert.match(css, /\.pizza-flavor-row\.is-gold \.pizza-flavor-number[^}]*#[eE]8b13e/s, 'Falta o destaque amarelo alternado dos sabores.');
['Rye', 'IBM Plex Sans', 'IBM Plex Mono', 'Sora', 'Young Serif', 'Josefin Sans', 'Kalam'].forEach((font) => {
  assert.ok(css.includes(font), 'Falta a fonte aprovada: ' + font);
});
['#F3E5C8', '#F7E8CC', '#160F13', '#221713', '#F1E4D4'].forEach((color) => {
  assert.ok(css.includes(color), 'Falta uma paleta aprovada: ' + color);
});
assert.match(css, /\.brand-small::after/, 'Falta o Anel Golden segmentado na navegação.');
assert.match(css, /body\[data-page="day-menu"\] \.weekday-menu-list::before/, 'Falta o trilho visual do Menu do Dia.');
assert.match(css, /body\[data-page="night-menu"\] \.category-grid/, 'Falta a composição assimétrica do Menu da Noite.');
assert.match(css, /body\[data-page="specials"\] \.special-card::before/, 'Falta a moldura dupla dos Especiais.');

console.log('OK: ' + htmlFiles.length + ' páginas, ' + data.nightCategories.length + ' categorias e ' + items.length + ' itens verificados.');
