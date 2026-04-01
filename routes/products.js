//inventory
//cart
//reservation
//payments
var express = require('express');
var router = express.Router();
const slugify = require('slugify');
let { Product, Inventory, Category } = require('../models');
const { sequelize } = require('../models');

/* GET products listing. */
router.get('/', async function (req, res, next) {
  try {
    let queries = req.query;
    let titleQ = queries.title ? queries.title : "";
    let minPrice = queries.min ? queries.min : 0;
    let maxPrice = queries.max ? queries.max : 10000000;
    
    let result = await Product.findAll({
      where: {
        isDeleted: false,
        title: {
          [require('sequelize').Op.like]: `%${titleQ}%`
        },
        price: {
          [require('sequelize').Op.gte]: minPrice,
          [require('sequelize').Op.lte]: maxPrice
        }
      },
      include: {
        model: Category,
        attributes: ['id', 'name']
      }
    });
    res.send(result);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

/* GET product by id */
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await Product.findByPk(id, {
      include: { model: Category }
    });
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      res.send(result)
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

/* POST create new product */
router.post('/', async function (req, res, next) {
  const t = await sequelize.transaction();
  try {
    let newProduct = await Product.create({
      title: req.body.title,
      sku: req.body.sku || `SKU-${Date.now()}`,
      slug: slugify(req.body.title, {
        replacement: '-',
        remove: undefined,
        lower: true
      }),
      price: req.body.price,
      description: req.body.description,
      images: req.body.images,
      categoryId: req.body.categoryId
    }, { transaction: t });

    let newInventory = await Inventory.create({
      productId: newProduct.id,
      stock: 0
    }, { transaction: t });

    await t.commit();
    
    let result = await Inventory.findByPk(newInventory.id, {
      include: { model: Product }
    });
    res.send(result);
  } catch (error) {
    await t.rollback();
    res.status(400).send({ message: error.message })
  }
})

/* PUT update product */
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let product = await Product.findByPk(id);
    if (!product || product.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      await product.update(req.body);
      res.send(product)
    }
  } catch (error) {
    res.status(404).send({ message: error.message })
  }
})

/* DELETE product (soft delete) */
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let product = await Product.findByPk(id);
    if (!product || product.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      await product.update({ isDeleted: true });
      res.send(product)
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
})
module.exports = router;

