// prisma/seed.js
// Seed completo com dados de exemplo para hamburgueria

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // ── ADMIN ────────────────────────────────────────────────
  const senhaHash = await bcrypt.hash('admin@123', 12);
  await prisma.usuario.upsert({
    where: { email: 'admin@burgerhouse.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@burgerhouse.com',
      senha: senhaHash,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin criado: admin@burgerhouse.com / admin@123');

  // ── CONFIGURAÇÕES ────────────────────────────────────────
  await prisma.configuracao.upsert({
    where: { id: 'config-principal' },
    update: {},
    create: {
      id: 'config-principal',
      nomeEstabelecimento: 'Burger House',
      whatsappLoja: '5511999999999',
      taxaEntregaPadrao: 6.0,
      pedidoMinimo: 25.0,
      tempoPreparo: 30,
      horarioAbre: '11:00',
      horarioFecha: '23:00',
      diasFuncionamento: '1,2,3,4,5,6,0',
      aceitaEntrega: true,
      aceitaRetirada: true,
      aceitaPix: true,
      aceitaDinheiro: true,
      aceitaCartao: true,
      pixChave: 'pix@burgerhouse.com',
      pixTitular: 'Burger House Ltda',
      enderecoCompleto: 'Rua das Burgers, 123 - Centro',
      corPrimaria: '#E63946',
      corSecundaria: '#1D1D1D',
    },
  });

  // ── CATEGORIAS ───────────────────────────────────────────
  const categorias = [
    { id: 'cat-burgers',    nome: 'Hambúrgueres', icone: '🍔', ordem: 1 },
    { id: 'cat-combos',     nome: 'Combos',       icone: '🍟', ordem: 2 },
    { id: 'cat-porcoes',    nome: 'Porções',      icone: '🧅', ordem: 3 },
    { id: 'cat-bebidas',    nome: 'Bebidas',      icone: '🥤', ordem: 4 },
    { id: 'cat-sobremesas', nome: 'Sobremesas',   icone: '🍨', ordem: 5 },
  ];

  for (const cat of categorias) {
    await prisma.categoria.upsert({
      where: { nome: cat.nome },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Categorias criadas');

  // ── ADICIONAIS ───────────────────────────────────────────
  const adicionais = [
    { id: 'add-bacon',         nome: 'Bacon Crocante',     preco: 4.0,  categoria: 'bacon'  },
    { id: 'add-bacon-duplo',   nome: 'Bacon Duplo',        preco: 7.0,  categoria: 'bacon'  },
    { id: 'add-cheddar',       nome: 'Cheddar Cremoso',    preco: 3.5,  categoria: 'queijo' },
    { id: 'add-queijo-extra',  nome: 'Queijo Extra',       preco: 3.0,  categoria: 'queijo' },
    { id: 'add-brie',          nome: 'Queijo Brie',        preco: 5.0,  categoria: 'queijo' },
    { id: 'add-catupiry',      nome: 'Catupiry',           preco: 4.0,  categoria: 'queijo' },
    { id: 'add-molho-especial',nome: 'Molho Especial',     preco: 2.0,  categoria: 'molho'  },
    { id: 'add-barbecue',      nome: 'Barbecue',           preco: 2.0,  categoria: 'molho'  },
    { id: 'add-aioli',         nome: 'Aioli',              preco: 2.5,  categoria: 'molho'  },
    { id: 'add-picante',       nome: 'Molho Picante',      preco: 2.0,  categoria: 'molho'  },
    { id: 'add-ovo',           nome: 'Ovo Frito',          preco: 3.0,  categoria: 'extra'  },
    { id: 'add-cogumelo',      nome: 'Cogumelos',          preco: 4.5,  categoria: 'extra'  },
    { id: 'add-cebola-caram',  nome: 'Cebola Caramelizada',preco: 3.5,  categoria: 'extra'  },
    { id: 'add-anaheim',       nome: 'Pimenta Anaheim',    preco: 3.0,  categoria: 'extra'  },
    { id: 'add-abacate',       nome: 'Guacamole',          preco: 5.0,  categoria: 'extra'  },
  ];

  for (const ad of adicionais) {
    await prisma.adicional.upsert({
      where: { id: ad.id },
      update: {},
      create: ad,
    });
  }
  console.log('✅ Adicionais criados');

  // ── PRODUTOS ─────────────────────────────────────────────
  const produtos = [
    // HAMBÚRGUERES
    {
      id: 'prod-smash-classic',
      categoriaId: 'cat-burgers',
      nome: 'Smash Classic',
      descricao: 'Dois smash burgers de 90g, queijo americano derretido, alface americana, tomate, cebola roxa, picles e molho especial da casa no pão brioche tostado.',
      ingredientes: 'Carne smash 90g x2, queijo americano, alface, tomate, cebola roxa, picles, molho especial, pão brioche',
      preco: 32.90,
      destaque: true,
      maisVendido: true,
      totalVendas: 342,
      tempoPreparoMin: 12,
      tempoPreparoMax: 18,
      calorias: 680,
      imagem: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    },
    {
      id: 'prod-bacon-monster',
      categoriaId: 'cat-burgers',
      nome: 'Bacon Monster',
      descricao: 'Blend artesanal de 180g, duplo bacon crocante, cheddar cremoso, cebola caramelizada, molho barbecue defumado e maionese de alho no pão brioche tostado.',
      ingredientes: 'Blend 180g, duplo bacon, cheddar, cebola caramelizada, barbecue, maionese de alho, pão brioche',
      preco: 42.90,
      precoPromocional: 38.90,
      destaque: true,
      maisVendido: true,
      totalVendas: 289,
      tempoPreparoMin: 15,
      tempoPreparoMax: 22,
      calorias: 920,
      imagem: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800',
    },
    {
      id: 'prod-truffle-luxe',
      categoriaId: 'cat-burgers',
      nome: 'Truffle Luxe',
      descricao: 'Blend premium de 180g, queijo brie, cogumelos salteados no azeite, rúcula, tomate cereja, aioli de trufas e mel escuro no pão de fermentação natural.',
      ingredientes: 'Blend premium 180g, brie, cogumelos, rúcula, tomate cereja, aioli de trufas, mel, pão artesanal',
      preco: 54.90,
      destaque: true,
      totalVendas: 156,
      tempoPreparoMin: 18,
      tempoPreparoMax: 25,
      calorias: 780,
      imagem: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800',
    },
    {
      id: 'prod-texano',
      categoriaId: 'cat-burgers',
      nome: 'Texano',
      descricao: 'Blend 180g, cheddar derretido, jalapeños, bacon crocante, cebola crispy, molho ranch texano e alface no pão potato.',
      ingredientes: 'Blend 180g, cheddar, jalapeño, bacon, cebola crispy, ranch, alface, pão potato',
      preco: 39.90,
      totalVendas: 198,
      tempoPreparoMin: 15,
      tempoPreparoMax: 20,
      calorias: 850,
      imagem: 'https://images.unsplash.com/photo-1586816001966-79b736744398?w=800',
    },
    {
      id: 'prod-veggie-gourmet',
      categoriaId: 'cat-burgers',
      nome: 'Veggie Gourmet',
      descricao: 'Blend de grão-de-bico e beterraba 150g, catupiry, rúcula, tomate seco, cebola caramelizada e aioli de ervas no pão integral.',
      ingredientes: 'Blend veggie 150g, catupiry, rúcula, tomate seco, cebola caramelizada, aioli de ervas, pão integral',
      preco: 35.90,
      totalVendas: 87,
      tempoPreparoMin: 12,
      tempoPreparoMax: 18,
      calorias: 540,
      imagem: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800',
    },
    {
      id: 'prod-double-smash',
      categoriaId: 'cat-burgers',
      nome: 'Double Smash',
      descricao: 'Quatro smash burgers de 90g intercalados com queijo americano, picles especial, cebola e molho secreto da casa.',
      ingredientes: 'Carne smash 90g x4, queijo americano x3, picles, cebola, molho secreto',
      preco: 48.90,
      destaque: true,
      totalVendas: 203,
      tempoPreparoMin: 15,
      tempoPreparoMax: 25,
      calorias: 1120,
      imagem: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800',
    },

    // COMBOS
    {
      id: 'prod-combo-classic',
      categoriaId: 'cat-combos',
      nome: 'Combo Classic',
      descricao: 'Smash Classic + Batata Frita Média + Refrigerante Lata. Economize R$ 8,00.',
      ingredientes: 'Smash Classic, batata frita média, refrigerante lata 350ml',
      preco: 49.90,
      precoPromocional: 44.90,
      destaque: true,
      totalVendas: 412,
      tempoPreparoMin: 20,
      tempoPreparoMax: 30,
      imagem: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800',
    },
    {
      id: 'prod-combo-monster',
      categoriaId: 'cat-combos',
      nome: 'Combo Monster',
      descricao: 'Bacon Monster + Batata Frita Grande + Milk Shake 400ml. O combo mais vendido!',
      ingredientes: 'Bacon Monster, batata frita grande, milk shake 400ml',
      preco: 64.90,
      precoPromocional: 58.90,
      maisVendido: true,
      totalVendas: 356,
      tempoPreparoMin: 20,
      tempoPreparoMax: 30,
      imagem: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800',
    },
    {
      id: 'prod-combo-duplo',
      categoriaId: 'cat-combos',
      nome: 'Combo do Casal',
      descricao: '2 Smash Classic + 2 Batatas Médias + 2 Refrigerantes Lata. Perfeito para compartilhar!',
      ingredientes: '2x Smash Classic, 2x batata frita média, 2x refrigerante lata',
      preco: 89.90,
      precoPromocional: 79.90,
      destaque: true,
      totalVendas: 178,
      tempoPreparoMin: 20,
      tempoPreparoMax: 30,
      imagem: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=800',
    },

    // PORÇÕES
    {
      id: 'prod-batata-classica',
      categoriaId: 'cat-porcoes',
      nome: 'Batata Frita Clássica',
      descricao: 'Batata palito crocante temperada com sal grosso e ervas. Disponível em P, M e G.',
      ingredientes: 'Batata palito, sal grosso, ervas finas',
      preco: 18.90,
      totalVendas: 589,
      tempoPreparoMin: 8,
      tempoPreparoMax: 12,
      calorias: 380,
      imagem: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800',
    },
    {
      id: 'prod-onion-rings',
      categoriaId: 'cat-porcoes',
      nome: 'Onion Rings',
      descricao: 'Anéis de cebola empanados no panko crocante servidos com molho barbecue artesanal.',
      ingredientes: 'Cebola, panko, ovos, temperos, molho barbecue',
      preco: 22.90,
      totalVendas: 234,
      tempoPreparoMin: 10,
      tempoPreparoMax: 15,
      calorias: 420,
      imagem: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=800',
    },
    {
      id: 'prod-batata-cheddar',
      categoriaId: 'cat-porcoes',
      nome: 'Batata com Cheddar e Bacon',
      descricao: 'Batata frita coberta com generoso cheddar cremoso quente e bacon crocante picado.',
      ingredientes: 'Batata palito, cheddar cremoso, bacon, cebolinha',
      preco: 28.90,
      maisVendido: true,
      totalVendas: 445,
      tempoPreparoMin: 10,
      tempoPreparoMax: 15,
      calorias: 620,
      imagem: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=800',
    },

    // BEBIDAS
    {
      id: 'prod-refri-lata',
      categoriaId: 'cat-bebidas',
      nome: 'Refrigerante Lata',
      descricao: 'Coca-Cola, Guaraná, Sprite, Fanta ou Schweppes. Gelado na hora.',
      ingredientes: 'Refrigerante 350ml',
      preco: 6.90,
      totalVendas: 987,
      tempoPreparoMin: 1,
      tempoPreparoMax: 2,
      calorias: 140,
      imagem: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800',
    },
    {
      id: 'prod-milkshake',
      categoriaId: 'cat-bebidas',
      nome: 'Milk Shake Artesanal',
      descricao: 'Milk shake cremoso batido na hora. Sabores: Chocolate Belga, Morango, Baunilha, Ovomaltine ou Doce de Leite.',
      ingredientes: 'Sorvete artesanal, leite, coberturas',
      preco: 22.90,
      destaque: true,
      maisVendido: true,
      totalVendas: 523,
      tempoPreparoMin: 5,
      tempoPreparoMax: 8,
      calorias: 580,
      imagem: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    },
    {
      id: 'prod-suco',
      categoriaId: 'cat-bebidas',
      nome: 'Suco Natural',
      descricao: 'Sucos naturais feitos na hora. Laranja, Limão, Maracujá ou Abacaxi com Hortelã. 400ml.',
      ingredientes: 'Frutas frescas, água ou leite, açúcar',
      preco: 12.90,
      totalVendas: 267,
      tempoPreparoMin: 3,
      tempoPreparoMax: 5,
      calorias: 180,
      imagem: 'https://images.unsplash.com/photo-1534353473418-4cfa0c0a6a22?w=800',
    },
    {
      id: 'prod-agua',
      categoriaId: 'cat-bebidas',
      nome: 'Água Mineral',
      descricao: 'Água mineral gelada com ou sem gás. 500ml.',
      ingredientes: 'Água mineral 500ml',
      preco: 4.00,
      totalVendas: 432,
      tempoPreparoMin: 1,
      tempoPreparoMax: 1,
      calorias: 0,
      imagem: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=800',
    },

    // SOBREMESAS
    {
      id: 'prod-brownie',
      categoriaId: 'cat-sobremesas',
      nome: 'Brownie com Sorvete',
      descricao: 'Brownie de chocolate belga quente servido com sorvete de creme artesanal e calda de chocolate.',
      ingredientes: 'Brownie chocolate belga, sorvete de creme, calda chocolate, açúcar de confeiteiro',
      preco: 22.90,
      destaque: true,
      totalVendas: 198,
      tempoPreparoMin: 8,
      tempoPreparoMax: 12,
      calorias: 520,
      imagem: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800',
    },
    {
      id: 'prod-churros',
      categoriaId: 'cat-sobremesas',
      nome: 'Churros Artesanal',
      descricao: 'Churros frito na hora recheado com doce de leite, empanado em canela e açúcar. Servido com calda de chocolate.',
      ingredientes: 'Massa de churros, doce de leite, canela, açúcar, calda chocolate',
      preco: 16.90,
      totalVendas: 167,
      tempoPreparoMin: 10,
      tempoPreparoMax: 15,
      calorias: 460,
      imagem: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800',
    },
  ];

  for (const produto of produtos) {
    await prisma.produto.upsert({
      where: { id: produto.id },
      update: {},
      create: produto,
    });
  }
  console.log(`✅ ${produtos.length} produtos criados`);

  // ── CUPONS ───────────────────────────────────────────────
  await prisma.cupom.upsert({
    where: { codigo: 'BEMVINDO10' },
    update: {},
    create: {
      codigo: 'BEMVINDO10',
      descricao: '10% de desconto para novos clientes',
      tipo: 'PERCENTUAL',
      valor: 10,
      valorMinimo: 30,
      usoMaximo: 1000,
      dataFim: new Date('2025-12-31'),
    },
  });

  await prisma.cupom.upsert({
    where: { codigo: 'FRETEOFF' },
    update: {},
    create: {
      codigo: 'FRETEOFF',
      descricao: 'Frete grátis em pedidos acima de R$ 50',
      tipo: 'FRETE_GRATIS',
      valor: 0,
      valorMinimo: 50,
      usoMaximo: 500,
      dataFim: new Date('2025-12-31'),
    },
  });

  await prisma.cupom.upsert({
    where: { codigo: 'BURGER15' },
    update: {},
    create: {
      codigo: 'BURGER15',
      descricao: 'R$ 15 off em pedidos acima de R$ 70',
      tipo: 'FIXO',
      valor: 15,
      valorMinimo: 70,
      usoMaximo: 200,
      dataFim: new Date('2025-12-31'),
    },
  });

  console.log('✅ Cupons criados');
  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Admin: admin@burgerhouse.com');
  console.log('🔑 Senha: admin@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
