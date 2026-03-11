var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users')

// GET all users (query by username includes)
router.get('/', async function (req, res, next) {
  let queries = req.query;
  let usernameQ = queries.username ? queries.username : '';
  let data = await userModel.find({
    isDeleted: false,
    username: new RegExp(usernameQ, 'i')
  }).populate({ path: 'role', select: 'name description' })
  res.send(data);
});

// GET user by id
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.find({ isDeleted: false, _id: id })
      .populate({ path: 'role', select: 'name description' })
    if (result.length > 0) {
      res.send(result[0])
    } else {
      res.status(404).send("ID NOT FOUND")
    }
  } catch (error) {
    res.status(404).send(error.message)
  }
});

// POST create user
router.post('/', async function (req, res, next) {
  let newUser = new userModel({
    username: req.body.username,
    password: req.body.password,
    email: req.body.email,
    fullName: req.body.fullName,
    avatarUrl: req.body.avatarUrl,
    role: req.body.role
  })
  await newUser.save();
  res.send(newUser)
});

// POST enable user (status = true)
router.post('/enable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    let user = await userModel.findOne({ email: email, username: username, isDeleted: false })
    if (user) {
      user.status = true;
      await user.save();
      res.send(user)
    } else {
      res.status(404).send("User not found")
    }
  } catch (error) {
    res.status(500).send(error.message)
  }
});

// POST disable user (status = false)
router.post('/disable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    let user = await userModel.findOne({ email: email, username: username, isDeleted: false })
    if (user) {
      user.status = false;
      await user.save();
      res.send(user)
    } else {
      res.status(404).send("User not found")
    }
  } catch (error) {
    res.status(500).send(error.message)
  }
});

// PUT update user
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findByIdAndUpdate(id, req.body, { new: true })
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
});

// DELETE soft delete user
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id)
    result.isDeleted = true;
    await result.save()
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
});

module.exports = router;
