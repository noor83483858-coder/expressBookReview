const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// 1. Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body; // Destructured for clean code

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  // isValid checking if the user DOES NOT exist
  if (!isValid(username)) { 
    users.push({ "username": username, "password": password });
    return res.status(201).json({ message: "Customer successfully registered. Now you can login" });
  } else {
    return res.status(409).json({ message: "User already exists!" }); // 409 Conflict is better here   
  }
});

// 2. Get the book list available in the shop
public_users.get('/', function (req, res) {
  res.status(200).send(JSON.stringify({ books }, null, 4));
});

// 3. Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  
  if (book) {
    res.status(200).send(book);
  } else {
    res.status(404).json({ message: "Book not found for this ISBN" });
  }
});
  
// 4. Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.toLowerCase();
  let booksByAuthor = [];

  for (let isbn in books) {
    if (books[isbn].author.toLowerCase() === author) {
      booksByAuthor.push({
        "isbn": isbn,
        "author": books[isbn].author,
        "title": books[isbn].title,
        "reviews": books[isbn].reviews
      });
    }
  }

  if (booksByAuthor.length > 0) {
    res.status(200).send(JSON.stringify(booksByAuthor, null, 4));
  } else {
    res.status(404).json({ message: "No books found by this author" });
  }
});

// 5. Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  let booksByTitle = [];

  for (let isbn in books) {
    if (books[isbn].title.toLowerCase() === title) {
      booksByTitle.push({
        "isbn": isbn,
        "author": books[isbn].author,
        "title": books[isbn].title,
        "reviews": books[isbn].reviews
      });
    }
  }

  if (booksByTitle.length > 0) {
    res.status(200).send(JSON.stringify(booksByTitle, null, 4));
  } else {
    res.status(404).json({ message: "No books found with this title" });
  }
});

// 6. Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (book) {
    res.status(200).send(JSON.stringify({ reviews: book.reviews }, null, 4));
  } else {
    res.status(404).json({ message: "Book not found to get reviews" });
  }
});

module.exports.general = public_users;
