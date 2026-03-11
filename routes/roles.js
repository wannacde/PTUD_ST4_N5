var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles')

// GET all roles
router.get('/', async function (req, res, next) {
  let data = await roleModel.find({ isDeleted: false })
  res.send(data);
});

// GET role by id
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.find({ isDeleted: false, _id: id })
    if (result.length > 0) {
      res.send(result[0])
    } else {
      res.status(404).send("ID NOT FOUND")
    }
  } catch (error) {
    res.status(404).send(error.message)
  }
});

// GET all users by role id
let userModel = require('../schemas/users')
router.get('/:id/users', async function (req, res, next) {
  try {
    let id = req.params.id;
    let data = await userModel.find({
      isDeleted: false,
      role: id
    }).populate({ path: 'role', select: 'name description' })
    res.send(data)
  } catch (error) {
    res.status(404).send(error.message)
  }
});

// POST create role
router.post('/', async function (req, res, next) {
  let newRole = new roleModel({
    name: req.body.name,
    description: req.body.description
  })
  await newRole.save();
  res.send(newRole)
});

// PUT update role
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findByIdAndUpdate(id, req.body, { new: true })
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
});

// DELETE soft delete role
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id)
    result.isDeleted = true;
    await result.save()
    res.send(result)
  } catch (error) {
    res.status(404).send(error.message)
  }
});

module.exports = router;