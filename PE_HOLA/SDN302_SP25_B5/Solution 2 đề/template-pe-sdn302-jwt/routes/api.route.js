const express = require("express");
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcryptjs = require("bcryptjs");
const verifyToken = require("../middlewares/verifyToken");

const ApiRouter = express.Router();

// ======================= Đăng ký tài khoản =======================
ApiRouter.post("/api/users/register", async (req, res) => {
  try {
    // Nhận dữ liệu từ client gửi lên (email, password, name)
    const { email, password, name } = req.body;

    // Nếu không muốn cho phép trùng email, bỏ comment phần sau
    // const user = await db.User.findOne({ email });
    // if (user) return res.status(400).send({ message: "User already exists" });

    // Mã hóa mật khẩu bằng bcrypt để tránh lưu plain text
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Tạo người dùng mới theo model đã định nghĩa
    const newUser = new db.User({
      name,
      email,
      passwordHash: hashedPassword,
    });

    // Lưu user vào database
    await newUser.save();

    // Lấy user mới tạo, loại bỏ thông tin nhạy cảm (passwordHash, __v, role)
    const result = await db.User.findById(newUser._id).select(
      "-passwordHash -__v -role"
    );

    res.status(201).send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Đăng nhập =======================
ApiRouter.post("/api/users/login", async (req, res) => {
  try {
    // Nhận email và password từ client
    const { email, password } = req.body;

    // Tìm user trong database
    const user = await db.User.findOne({ email });
    if (!user) return res.status(404).send({ message: "User not found" });

    // Kiểm tra mật khẩu có khớp không
    const isPasswordValid = await bcryptjs.compare(password, user.passwordHash);
    if (!isPasswordValid)
      return res.status(401).send({ message: "Invalid password" });

    // Tạo token chứa userId để client dùng gọi API
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // ==================== IN RA TOKEN ====================
    res.status(200).send({ token }); // <-- Đây là nơi token được trả về client
    // ==================== IN RA TOKEN ====================
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Route bảo vệ =======================
// Dùng middleware verifyToken để kiểm tra token có hợp lệ không
ApiRouter.get("/protected", verifyToken, async (req, res) => {
  res.status(200).json({
    message: "This is a protected route",
    user: {
      userId: req.userId,
      role: req.role,
    },
  });
});

// ======================= Lấy danh sách tất cả sách =======================
ApiRouter.get("/api/books", async (req, res) => {
  try {
    // Lấy danh sách sách, populate để lấy thông tin tác giả và thể loại chi tiết
    const books = await db.Book.find()
      .populate("author", "_id name bio") // chỉ lấy _id, name, bio của author
      .populate("genres", "_id name") // chỉ lấy _id, name của genre
      .sort({ title: 1 }); // sắp xếp theo title tăng dần

    // Chuyển kết quả về dạng mong muốn
    const result = books.map((book) => ({
      _id: book._id,
      title: book.title,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies,
      author: book.author,
      genres: book.genres,
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Thêm sách mới =======================
ApiRouter.post("/api/books", async (req, res) => {
  try {
    const { title, author, genres, publishedYear, availableCopies } = req.body;

    // Tạo book mới với dữ liệu từ client
    const newBook = new db.Book({
      title,
      author,
      genres,
      publishedYear,
      availableCopies,
    });

    await newBook.save(); // lưu vào DB

    const book = await db.Book.findById(newBook._id); // lấy lại book vừa thêm

    res.status(201).json({
      _id: book._id,
      title: book.title,
      author: book.author,
      genres: book.genres,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Mượn sách =======================
ApiRouter.post("/api/borrow/borrow", verifyToken, async (req, res) => {
  try {
    const { bookId, dueDate } = req.body;
    const userId = req.userId; // lấy từ verifyToken

    // Tạo bản ghi mượn
    const borrow = new db.Borrow({
      book: bookId,
      user: userId,
      dueDate,
    });

    // Kiểm tra sách có tồn tại và còn bản sao không
    const book = await db.Book.findById(bookId);
    if (!book) return res.status(404).send({ message: "Book not found" });

    if (book.availableCopies <= 0) {
      return res
        .status(400)
        .send({ message: "No available copies for this book" });
    }

    // Trừ 1 bản sao và lưu lại
    book.availableCopies--;
    await book.save();

    await borrow.save(); // lưu bản ghi mượn

    const borrowedBook = await db.Borrow.findById(borrow._id);

    res.status(201).json({
      _id: borrowedBook._id,
      user: borrowedBook.user,
      book: borrowedBook.book,
      borrowDate: borrowedBook.borrowDate,
      dueDate: borrowedBook.dueDate,
      returned: borrowedBook.returned,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Trả sách =======================
ApiRouter.get("/api/borrow/return/:id", verifyToken, async (req, res) => {
  try {
    // C1: req.params.id hoặc C2: const { id } = req.params
    const { id } = req.params;

    const borrow = await db.Borrow.findById(id).populate("book");
    if (!borrow)
      return res.status(404).send({ message: "Borrow record not found" });

    // Đánh dấu là đã trả
    borrow.returned = true;
    await borrow.save();

    // Tăng lại số lượng bản sao của sách
    const book = await db.Book.findById(borrow.book._id);
    book.availableCopies++;
    await book.save();

    res.status(200).json({
      message: "Book returned successfully",
      returnDate: new Date(),
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Lấy sách theo thể loại =======================
ApiRouter.get("/api/books/by-genre", async (req, res) => {
  try {
    const genreName = req.query.name;

    // Tìm thể loại theo tên
    const genre = await db.Genre.findOne({ name: genreName });
    if (!genre) return res.status(404).send({ message: "Genre not found" });

    // Lấy tất cả sách thuộc thể loại đó
    const books = await db.Book.find({ genres: genre._id })
      .populate("author", "_id name bio")
      .populate("genres", "_id name")
      .sort({ title: 1 });

    const result = books.map((book) => ({
      _id: book._id,
      title: book.title,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies,
      author: book.author,
      genres: book.genres,
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Cập nhật thông tin sách =======================
ApiRouter.put("/api/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, genres, publishedYear, availableCopies } = req.body;

    // Cập nhật sách theo id, trả về bản ghi mới
    const book = await db.Book.findByIdAndUpdate(
      id,
      {
        title,
        author,
        genres,
        publishedYear,
        availableCopies,
      },
      { new: true }
    );

    if (!book) return res.status(404).send({ message: "Book not found" });

    res.status(200).json({
      _id: book._id,
      title: book.title,
      author: book.author,
      genres: book.genres,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = ApiRouter;

// ======================= Cập nhật thông tin sách theo title =======================
ApiRouter.put("/api/books/by-title/:title", async (req, res) => {
  try {
    const { title } = req.params;
    const { author, genres, publishedYear, availableCopies } = req.body;

    // Tìm và cập nhật sách theo title, trả về bản ghi mới nhất
    const book = await db.Book.findOneAndUpdate(
      { title }, // điều kiện tìm kiếm
      {
        author,
        genres,
        publishedYear,
        availableCopies,
      },
      { new: true } // trả về document đã cập nhật
    );

    if (!book)
      return res
        .status(404)
        .send({ message: "Book not found with given title" });

    res.status(200).json({
      _id: book._id,
      title: book.title,
      author: book.author,
      genres: book.genres,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies,
    });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// ======================= Tìm sách có chứa từ khóa trong title =======================
//GET /api/books/search?keyword=pot

ApiRouter.get("/api/books/search", async (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword)
      return res.status(400).send({ message: "Keyword is required" });

    const books = await db.Book.find({
      title: { $regex: keyword, $options: "i" }, // 'i' = ignore case
    });

    res.status(200).json(books);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

/*
const express = require("express");
const db = require("../models");
const jwt = require("jsonwebtoken");
const bcryptjs = require("bcryptjs");
const verifyToken = require("../middlewares/verifyToken");

const ApiRouter = express.Router();

//register
ApiRouter.post('/api/users/register', async (req, res) => {
    try {
        // Xem data sample yêu cầu truyền gì vào body (email, password, name)
        const { email, password, name } = req.body;
        
        // const user = await db.User.findOne({ email });
        // if (user) {
        //     return res.status(400).send({ message: "User already exists" });
        // }

        //Băm password trước khi lưu vào database
        const hashedPassword = await bcryptjs.hash(password, 10);
        //sắp theo đúng thứ tự trong schema
        const newUser = new db.User({
            name,
            email,
            passwordHash: hashedPassword
        });

        await newUser.save();
        const result = await db.User.findById(newUser._id).select("-passwordHash -__v -role");
        res.status(201).send(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});


//login
ApiRouter.post('/api/users/login', async (req, res) => {
    try {
        // Cần truyền email và password vào body
        const { email, password } = req.body;

        const user = await db.User.findOne({ email });
        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }

        const isPasswordValid = await bcryptjs.compare(password, user.passwordHash);

        if (!isPasswordValid) {
            return res.status(401).send({ message: "Invalid password" });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
            expiresIn: "1h"
        });

        res.status(200).send({ token });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

ApiRouter.get('/protected', verifyToken, async (req, res) => {
    res.status(200).json({
        message: 'This is a protected route',
        user: {
            userId: req.userId,
            role: req.role
        }

    });
});

// Get all books
ApiRouter.get('/api/books', async (req, res) => {
    try {
        // Get all books and sort by title (ascending order, decending order would be { title: -1 })
        // Populate author (chỉ lấy: _id, name, and bio) and genres (chỉ lấy: _id and name)
        const books = await db.Book.find().populate('author', "_id name bio").populate('genres', "_id name").sort({ title: 1 });
        const result = books.map(book => ({
            _id: book._id,
            title: book.title,
            publishedYear: book.publishedYear,
            availableCopies: book.availableCopies,
            author: book.author,
            //nếu chỉ populate('author') sẽ lấy toàn bộ thông tin của author nên cần format lại như sau và tương tự với genres:
            // author: {
            //     _id: book.author._id,
            //     name: book.author.name,
            //     bio: book.author.bio,
            // },
            genres: book.genres
            // genres: book.genres.map(genre => ({
            //     _id: genre._id,
            //     name: genre.name
            // }))
        }));
        res.status(200).json(result);

    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});


//Add a new book
ApiRouter.post('/api/books', async (req, res) => {
    try {
        const { title, author, genres, publishedYear, availableCopies } = req.body;
        console.log(req.body);

        const newBook = new db.Book({
            title,
            author,
            genres,
            publishedYear,
            availableCopies
        });

        await newBook.save();

        const book = await db.Book.findById(newBook._id)

        const result = {
            _id: book._id,
            title: book.title,
            author: book.author,
            genres: book.genres,
            publishedYear: book.publishedYear,
            availableCopies: book.availableCopies,
        }

        res.status(201).json(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});


// Borrow a book
ApiRouter.post('/api/borrow/borrow', verifyToken, async (req, res) => {
    try {
        const { bookId, dueDate } = req.body;
        console.log(req.body);
        // Lấy userId từ token đã được xác thực
        const userId = req.userId;

        // Tạo một bản ghi mượn sách mới với thông tin bookId, userId và dueDate
        const borrow = new db.Borrow({
            book: bookId,
            user: userId,
            dueDate
        });

        const book = await db.Book.findById(bookId);
        if (!book) {
            return res.status(404).send({ message: "Book not found" });
        }
        //check xem sách có còn bản sao nào khả dụng không
        if (book.availableCopies <= 0) {
            return res.status(400).send({ message: "No available copies for this book" });
        }

        // sách trừ đi một bản sao
        book.availableCopies--;
        
        // Lưu bản ghi mượn sách và cập nhật số lượng bản sao khả dụng của sách
        await book.save();

        // Lưu bản ghi mượn sách
        await borrow.save();

        //in ra thông tin bản ghi mượn sách
        const borrowedBook = await db.Borrow.findById(borrow._id)

        const result ={
            _id: borrowedBook._id,
            user: borrowedBook.user,
            book: borrowedBook.book,
            borrowDate: borrowedBook.borrowDate,
            dueDate: borrowedBook.dueDate,
            returned: borrowedBook.returned
        }

        res.status(201).json(result);

    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});


// Return a book
ApiRouter.get('/api/borrow/return/:id', verifyToken, async (req, res) => {
    try {
        //C1: Lấy borrowId từ params
        //const borrowId = req.params.id;
        
        //C2: Lấy borrowId từ query
        const { id } = req.params;

        const borrow = await db.Borrow.findById(id).populate('book');

        if (!borrow) {
            return res.status(404).send({ message: "Borrow record not found" });
        }
        borrow.returned = true;
        await borrow.save();

        const book = await db.Book.findById(borrow.book._id);

        book.availableCopies++;
        await book.save();

        res.status(200).json({
            message: "Book returned successfully",
            returnDate: new Date(),
        });

    }
    catch (error) {
        res.status(500).send({ message: error.message });
    }
});  


//Retreve all book by genre name 
ApiRouter.get('/api/books/by-genre', async (req, res) => {
    try{ 
        const genreName = req.query.name;

        const genre = await db.Genre.findOne({ name: genreName });
  
        if (!genre) {
            return res.status(404).send({ message: "Genre not found" });
        }

        const books = await db.Book.find({ genres: genre._id }).populate('author', "_id name bio").populate('genres', "_id name").sort({ title: 1 });
        const result = books.map(book => ({
            _id: book._id,
            title: book.title,
            publishedYear: book.publishedYear,
            availableCopies: book.availableCopies,
            author: book.author,
            genres: book.genres
        }));
        res.status(200).json(result);
    
    }catch (error) {
        res.status(500).send({ message: error.message });
    }
    
})


//Update book by id
ApiRouter.put('/api/books/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, author, genres, publishedYear, availableCopies } = req.body;

        const book = await db.Book.findByIdAndUpdate(id, {
            title,
            author,
            genres,
            publishedYear,
            availableCopies
        }, { new: true });

        if (!book) {
            return res.status(404).send({ message: "Book not found" });
        }

        const result = {
            _id: book._id,
            title: book.title,
            author: book.author,
            genres: book.genres,
            publishedYear: book.publishedYear,
            availableCopies: book.availableCopies,
        }

        res.status(200).json(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
}) */
