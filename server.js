require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');
const bodyParser = require('body-parser');
const mercadopago = require('mercadopago');
const { registrarVenda, adicionarProduto } = require("./database");

// Configuração para lidar com JSON
app.use(bodyParser.json());

// Servir arquivos estáticos (CSS, JS, imagens)
app.use(express.static(path.join(__dirname, 'public')));

// Configuração Mercado Pago (SDK v1.5+)
mercadopago.configure({
  access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});


// Rota principal do PDV
app.get('/pdv', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'pdv.html'));
});

// Rota para checkout com Mercado Pago
app.post('/api/checkout', async (req, res) => {
  const { items } = req.body;

  try {
    const preference = {
      items: items.map(item => ({
        title: item.name,
        quantity: item.qty,
        unit_price: item.price,
      })),
      back_urls: {
        success: 'http://localhost:3000/success',
        failure: 'http://localhost:3000/failure',
        pending: 'http://localhost:3000/pending',
      },
      auto_return: 'approved',
      notification_url: 'http://localhost:3000/notifications',
    };

    const preferenceResult = await mercadopago.preferences.create(preference);
    res.json({
      init_point: preferenceResult.body.init_point, // ajuste: `body`
      id: preferenceResult.body.id,
    });
  } catch (error) {
    console.error('Erro ao criar sessão de pagamento:', error);
    res.status(500).json({ error: 'Erro ao criar sessão de pagamento' });
  }
});

// Rota fake para emissão de NF-e / NFC-e
app.post('/api/emit-nfce', (req, res) => {
  const sale = req.body;

  // Aqui integraria com Webmania, NFe.io, FocusNFe etc.
  setTimeout(() => {
    res.json({
      success: true,
      chave: '00000000000000000000000000000000000000000000'
    });
  }, 600);
});

// ⚡ Rotas de teste (opcional) → para não duplicar sempre no start
app.get('/api/test-produto', (req, res) => {
  adicionarProduto("Camiseta", "M", "Azul", 10, 59.9);
  res.json({ success: true, message: "Produto adicionado" });
});

app.get('/api/test-venda', (req, res) => {
  registrarVenda([{ id: 1, qtd: 2 }], 119.8);
  res.json({ success: true, message: "Venda registrada" });
});

// Iniciar servidor
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
