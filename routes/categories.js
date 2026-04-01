var express = require('express');
var router = express.Router();
const slugify = require('slugify');
let { Category, Product } = require('../models');

/* GET categories listing. */
router.get('/', async function (req, res, next) {
  try {
    let dataCategories = await Category.findAll({
      where: { isDeleted: false }
    });
    res.send(dataCategories);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

/* GET category by id */
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await Category.findByPk(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

/* GET products by category */
router.get('/:id/products', async function (req, res, next) {
  try {
    let id = req.params.id;
    let category = await Category.findByPk(id);
    if (!category || category.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
      return;
    }
    let result = await Product.findAll({
      where: {
        categoryId: id,
        isDeleted: false
      }
    });
    res.send(result);
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

/* POST create new category */
router.post('/', async function (req, res, next) {
  try {
    let newCate = await Category.create({
      name: req.body.name,
      slug: slugify(req.body.name, {
        replacement: '-',
        remove: undefined,
        lower: true
      }),
      image: req.body.image
    });
    res.send(newCate);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

/* PUT update category */
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let category = await Category.findByPk(id);
    if (!category) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
      return;
    }
    await category.update(req.body);
    res.send(category);
  } catch (error) {
    res.status(404).send(error);
  }
});

/* DELETE category */
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let category = await Category.findByPk(id);
    if (!category || category.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      await category.update({ isDeleted: true });
      res.send(category);
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

module.exports = router;