require('dotenv').config();

// routes/payments.js
const express = require("express");
const router = express.Router();
const mercadopago = require("mercadopago");

// Configuração Mercado Pago (SDK v1.5+)
mercadopago.configure({
  access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN
});


// Endpoint para criar checkout preference
router.post("/create_preference", async (req, res) => {
  try {
    const { items } = req.body;

    const preference = {
  items: items.map(item => ({
    title: item.name,
    quantity: item.qty,
    unit_price: item.price,
  })),
  back_urls: {
    success: "http://localhost:3000/success",
    failure: "http://localhost:3000/failure",
    pending: "http://localhost:3000/pending",
  },
  auto_return: "approved",
};


    const response = await mercadopago.preferences.create(preference);
    res.json({ id: response.body.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao criar preferência" });
  }
});

module.exports = router;
