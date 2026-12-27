/* CARDÁPIO: é só mexer aqui.

   Cada bloco { nome: '...', itens: [...] } é uma aba. Cada linha é um produto:
     id     apelido único, sem espaço nem acento
     nome   como aparece no site e no pedido
     preco  só o número (39 ou 39.9)
     de     preço antigo, riscado (opcional)
     foto   arquivo que está em assets/menu, sem o .webp no fim
     desc   os ingredientes

   Para usar a sua foto: salve como quadrada (640 x 640), em .webp, dentro de assets/menu.
   "lista: true" mostra a aba como lista simples, sem foto. "aviso" é a frase no topo da aba.
   Nomes, preços e fotos abaixo são exemplos. */
const CARDAPIO = [
  { nome: 'Hambúrgueres', itens: [
    { id: 'fogareu', nome: 'Fogaréu', preco: 40, foto: 'fogareu', desc: 'Carne 180g, queijo derretido, abacaxi na chapa com mel, tiras de bacon crocante e rúcula.' },
    { id: 'crocante', nome: 'Crocante', preco: 40, foto: 'crocante', desc: 'Carne 180g, queijo empanado, cebola caramelizada e queijo derretido.' },
    { id: 'casa', nome: 'Da Casa', preco: 35, foto: 'casa', desc: 'Carne 180g, queijo, bacon, tomate, alface, cebola, picles e barbecue.' },
    { id: 'classico', nome: 'Clássico', preco: 30, foto: 'classico', desc: 'Carne 180g, cheddar, tomate, picles, alface crespa e maionese da casa.' },
    { id: 'smash', nome: 'Smash Duplo', preco: 35, foto: 'smash', desc: 'Duas carnes de 90g prensadas na chapa, cheddar em dobro, picles e molho especial.' },
    { id: 'bacon', nome: 'Bacon Duplo', preco: 45, foto: 'bacon', desc: 'Duas carnes de 120g, cheddar em dobro, fatias de bacon, tomate, alface e maionese da casa.' },
    { id: 'prensado', nome: 'Prensado', preco: 35, foto: 'prensado', desc: 'Duas carnes de 90g, cheddar, picles, cebola, tomate e maionese da casa.' },
    { id: 'molho', nome: 'Molho Especial', preco: 35, foto: 'molho', desc: 'Duas carnes de 90g, cheddar, picles, tomate, cebola, alface e muito molho especial.' },
    { id: 'triplo', nome: 'Pesado', preco: 45, foto: 'triplo', desc: 'Duas carnes de 180g, cheddar, bacon, tomate seco, picles e molho de mostarda.' },
    { id: 'cebola', nome: 'Cebola na Chapa', preco: 40, foto: 'cebola', desc: 'Duas carnes de 120g, cheddar em dobro, cebola caramelizada, tomate e alface.' },
    { id: 'chefe', nome: 'Do Chefe', preco: 40, foto: 'chefe', desc: 'Carne 180g, cheddar, geleia de bacon, fatias de bacon, picles e maionese da casa.' },
    { id: 'roxa', nome: 'Defumado', preco: 40, foto: 'roxa', desc: 'Carne 180g, queijo, bacon defumado, cebola roxa, relish de picles, tomate e alface.' },
    { id: 'barbecue', nome: 'Barbecue', preco: 40, foto: 'barbecue', desc: 'Carne 180g, cheddar, bacon no barbecue, tomate e alface.' },
    { id: 'frango', nome: 'Frango Crocante', preco: 35, foto: 'frango2', desc: 'Frango empanado bem crocante, cheddar, cebola roxa e maionese da casa.' },
    { id: 'salada', nome: 'Salada', preco: 30, foto: 'salada', desc: 'Carne 120g, queijo, tomate, cebola roxa, picles e alface em dobro.' },
    { id: 'aneis-burguer', nome: 'Anéis de Cebola', preco: 35, foto: 'veg', desc: 'Carne 120g, anéis de cebola empanados, picles, cebola roxa e alface.' }
  ] },
  { nome: 'Lançamentos', itens: [
    { id: 'desfiado', nome: 'Desfiado', preco: 40, foto: 'frango', desc: 'Carne 120g, queijo, carne desfiada na cerveja e maionese da casa.' },
    { id: 'cremoso', nome: 'Cremoso', preco: 35, foto: 'gergelim', desc: 'Carne 180g, creme de queijo, tomate, alface crespa e pão com gergelim.' }
  ] },
  { nome: 'Promoção do dia', aviso: 'Exemplo de promoção: toda terça, de R$ 35 por R$ 30.', itens: [
    { id: 'promo-smash', nome: 'Smash Duplo', preco: 30, de: 35, foto: 'smash', desc: 'Duas carnes de 90g prensadas na chapa, cheddar em dobro, picles e molho especial.' },
    { id: 'promo-casa', nome: 'Da Casa', preco: 30, de: 35, foto: 'casa', desc: 'Carne 180g, queijo, bacon, tomate, alface, cebola, picles e barbecue.' }
  ] },
  { nome: 'Combos', itens: [
    { id: 'combo-casa', nome: 'Combo da Casa', preco: 50, foto: 'combo1', desc: 'Um hambúrguer, batata frita 200g e um refrigerante lata.' },
    { id: 'combo-duplo', nome: 'Combo Duplo', preco: 60, foto: 'combo2', desc: 'Um hambúrguer com duas carnes, batata frita 200g e um refrigerante lata.' },
    { id: 'combo-frango', nome: 'Combo Frango', preco: 50, foto: 'combo4', desc: 'Um hambúrguer de frango crocante, batata frita 200g e um refrigerante lata.' }
  ] },
  { nome: 'Batatas e porções', aviso: 'Os fritos ficam melhores na hora. Na entrega, vão em embalagem com respiro.', itens: [
    { id: 'batata-g', nome: 'Batata G', preco: 25, foto: 'batata', desc: '400g de batata frita sequinha.' },
    { id: 'batata-p', nome: 'Batata P', preco: 15, foto: 'batata', desc: '200g de batata frita sequinha.' },
    { id: 'batata-paprica', nome: 'Batata com páprica', preco: 20, foto: 'paprica', desc: '300g de batata rústica com páprica defumada.' },
    { id: 'aneis', nome: 'Porção de anéis', preco: 25, foto: 'aneis', desc: 'Anéis de cebola empanados com molho da casa.' },
    { id: 'croquete', nome: 'Croquete de costela', preco: 30, foto: 'bolinho', desc: '10 unidades.' },
    { id: 'bolinho-queijo', nome: 'Bolinho de queijo', preco: 30, foto: 'bolinho2', desc: '10 unidades.' }
  ] },
  { nome: 'Bebidas', lista: true, itens: [
    { id: 'suco-maracuja', nome: 'Suco de maracujá 500ml', preco: 15 }, { id: 'suco-laranja', nome: 'Suco de laranja 500ml', preco: 15 },
    { id: 'refri-600', nome: 'Refrigerante 600ml', preco: 10 }, { id: 'refri-lata', nome: 'Refrigerante lata 350ml', preco: 8 },
    { id: 'refri-zero', nome: 'Refrigerante zero lata 350ml', preco: 8 }, { id: 'cha', nome: 'Chá gelado 300ml', preco: 8 },
    { id: 'agua', nome: 'Água sem gás 500ml', preco: 5 }, { id: 'agua-gas', nome: 'Água com gás 500ml', preco: 5 }
  ] }
];
