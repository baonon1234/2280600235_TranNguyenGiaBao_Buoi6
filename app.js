var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
let mongoose = require('mongoose')

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
//localhost:3000/users
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/roles', require('./routes/roles'));
app.use('/api/v1/products', require('./routes/products'))
app.use('/api/v1/categories', require('./routes/categories'))
app.use('/api/v1/auth', require('./routes/auth'))


mongoose.connect('mongodb://localhost:27017/NNPTUD-C4');
mongoose.connection.on('connected', function () {
  console.log("connected");
})
mongoose.connection.on('disconnected', function () {
  console.log("disconnected");
})
mongoose.connection.on('disconnecting', function () {
  console.log("disconnecting");
})

function shouldReturnJson(req) {
  if (req.originalUrl && req.originalUrl.startsWith("/api/")) return true;
  let accept = req.headers.accept || "";
  return typeof accept === "string" && accept.includes("application/json");
}

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  if (shouldReturnJson(req)) {
    return res.status(404).send({ message: "not found" });
  }
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  if (shouldReturnJson(req)) {
    return res.status(err.status || 500).send({
      message: err.message || "error",
    });
  }
  res.status(err.status || 500).send(err.message || "error");
});

module.exports = app;
