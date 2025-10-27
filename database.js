// database.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// cria/abre o arquivo físico do banco (pdv.db) na raiz do projeto
const dbPath = path.resolve(__dirname, "pdv.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Erro ao conectar ao banco de dados:", err.message);
  } else {
    console.log("Banco conectado em:", dbPath);
  }
});

// cria tabelas básicas
db.serialize(() => {
  // tabela de produtos com grade (tamanho/cor)
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      size TEXT,
      color TEXT,
      stock INTEGER DEFAULT 0,
      price REAL NOT NULL
    )
  `);

  // tabela de vendas vinculada a produtos
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER,
      quantity INTEGER,
      total REAL,
      date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  // tabela de vendas no formato JSON (venda com múltiplos itens)
  db.run(`
    CREATE TABLE IF NOT EXISTS vendas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      items TEXT,
      total REAL,
      data TEXT
    )
  `);
});

// Função para registrar uma venda em formato JSON
function registrarVenda(items, total) {
  const stmt = db.prepare(
    "INSERT INTO vendas (items, total, data) VALUES (?, ?, ?)"
  );
  stmt.run(
    JSON.stringify(items),
    total,
    new Date().toISOString(),
    function (err) {
      if (err) {
        console.error("Erro ao registrar venda:", err.message);
      } else {
        console.log("Venda registrada com ID:", this.lastID);
      }
    }
  );
  stmt.finalize();
}

// Função para adicionar um produto no estoque
function adicionarProduto(name, size, color, stock, price) {
  const stmt = db.prepare(
    "INSERT INTO products (name, size, color, stock, price) VALUES (?, ?, ?, ?, ?)"
  );
  stmt.run(name, size, color, stock, price, function (err) {
    if (err) {
      console.error("Erro ao adicionar produto:", err.message);
    } else {
      console.log("Produto adicionado com ID:", this.lastID);
    }
  });
  stmt.finalize();
}

module.exports = {
  db,
  registrarVenda,
  adicionarProduto,
};
