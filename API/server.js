import express from "express"
import cors from "cors"
import mysql from "mysql2"

const app = express()

app.use(cors())
app.use(express.json())

// Conexão com banco
const database = mysql.createPool({
  host: "benserverplex.ddns.net",
  user: "alunos",
  password: "senhaAlunos",
  database: "web_03ta",
  connectionLimit: 10
})

const port = 3000

// ===============================
// GET - Buscar todos
// ===============================
app.get("/produtos", (req, res) => {

  const selectCommand = `
    SELECT * FROM MoviesAndSeries
  `

  database.query(selectCommand, (error, results) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ erro: "Erro ao buscar dados" })
    }

    res.json(results)
  })
})


// ===============================
// GET - Buscar por ID
// ===============================
app.get("/produtos/:id", (req, res) => {

  const { id } = req.params

  const selectCommand = `
    SELECT * FROM MoviesAndSeries WHERE id = ?
  `

  database.query(selectCommand, [id], (error, results) => {

    if (error) {
      console.log(error)
      return res.status(500).json({ erro: "Erro ao buscar produto" })
    }

    if (results.length === 0) {
      return res.status(404).json({ erro: "Produto não encontrado" })
    }

    res.json(results[0])
  })
})


// ===============================
// POST - Inserir
// ===============================
app.post("/produtos", (req, res) => {

  const { titulo, ano_lancamento, categoria, sinopse } = req.body

  if (!titulo || !ano_lancamento || !categoria || !sinopse) {
    return res.status(400).json({ erro: "Todos os campos são obrigatórios" })
  }

  const insertCommand = `
    INSERT INTO MoviesAndSeries
    (titulo, ano_lancamento, categoria, sinopse, created_at)
    VALUES (?, ?, ?, ?, NOW())
  `

  database.query(
    insertCommand,
    [titulo, ano_lancamento, categoria, sinopse],
    (error, result) => {

      if (error) {
        console.log(error)
        return res.status(500).json({ erro: "Erro ao inserir dados" })
      }

      res.status(201).json({
        mensagem: "Inserido com sucesso",
        id: result.insertId
      })
    }
  )
})


// ===============================
// PUT - Atualizar
// ===============================
app.put("/produtos/:id", (req, res) => {

  const { id } = req.params
  const { titulo, ano_lancamento, categoria, sinopse } = req.body

  const updateCommand = `
    UPDATE MoviesAndSeries
    SET titulo = ?, ano_lancamento = ?, categoria = ?, sinopse = ?
    WHERE id = ?
  `

  database.query(
    updateCommand,
    [titulo, ano_lancamento, categoria, sinopse, id],
    (error, result) => {

      if (error) {
        console.log(error)
        return res.status(500).json({ erro: "Erro ao atualizar" })
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ erro: "Produto não encontrado" })
      }

      res.json({ mensagem: "Atualizado com sucesso" })
    }
  )
})


// ===============================
// DELETE
// ===============================
app.delete("/produtos/:id", (req, res) => {

  const { id } = req.params

  const deleteCommand = `
    DELETE FROM MoviesAndSeries WHERE id = ?
  `

  database.query(deleteCommand, [id], (error, result) => {

    if (error) {
      console.log(error)
      return res.status(500).json({ erro: "Erro ao deletar" })
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ erro: "Produto não encontrado" })
    }

    res.json({ mensagem: "Deletado com sucesso" })
  })
})

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`)
})
