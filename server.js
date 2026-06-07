import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config"

const mongoUrl = process.env.MONGO_URL || "mongodb://localhost/books"
mongoose.connect(mongoUrl)
mongoose.Promise = Promise

// Defines the port the app will run on. Defaults to 8080, but can be overridden
// when starting the server. Example command to overwrite PORT env variable value:
// PORT=9000 npm start
const port = process.env.PORT || 8080;
const app = express();

// Add middlewares to enable cors and json body parsing
app.use(cors());
app.use(express.json());


const Author = mongoose.model('Author', {
  name: String
})

const Book = mongoose.model('Book', {
  title: String,
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Author'
  }
})

if (process.env.RESET_DATABASE) {
  console.log('Resetting db!')
  const seedDatabase = async () => {
  await Author.deleteMany()
  const borges = new Author({ name: 'Jorge Luis Borges'})
  await borges.save()
  const paz = new Author({ name: 'Octavio Paz'})
  await paz.save()

  await new Book({ title: 'El Aleph', author: borges }).save()
  await new Book({ title: 'Luna silvestre', author: paz }).save()
  await new Book({ title: 'Nueve ensayos dantescos', author: borges }).save()
  await new Book({ title: 'Semillas para un himno', author: paz }).save()
  await new Book({ title: 'Ficciones', author: borges }).save()
  await new Book({ title: 'Libertad bajo palabra', author: paz }).save()
}

seedDatabase()
}


// Start defining your routes here
app.get("/", (req, res) => {
  res.send("Hello Technigo!");
});

app.get('/authors', async (req, res) => {
  const authors = await Author.find()
  res.json(authors)
})

app.get('/authors/:id', async (req, res) => {
  const author = await Author.findById(req.params.id)
  if (author) {
    res.json(author)
  } else {
    res.status(404).json({ error: 'Author not found' })
  }
})

app.get('/authors/:id/books', async (req, res) => {
  const author = await Author.findById(req.params.id)
  if (author) {
    const books = await Book.find({ 
      author: mongoose.Types.ObjectId.createFromHexString(author.id) 
    }) 
    res.json(books)
  } else {
    res.status(404).json({ error: 'Author not found' })
  }
})

app.get('/books', async (req, res) => {
  const books = await Book.find().populate('author')
  res.json(books)
})

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
