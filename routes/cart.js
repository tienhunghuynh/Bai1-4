let express = require('express');
let router = express.Router()
const { CheckLogin } = require('../utils/authHandler');
let { Cart, Inventory } = require('../models');

// GET cart
router.get('/', CheckLogin, async function (req, res, next) {
    try {
        let user = req.user;
        let cart = await Cart.findOne({
            where: { userId: user.id }
        })
        if (!cart) {
            return res.status(404).send({ message: "cart not found" });
        }
        res.send(cart.products || [])
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// ADD product to cart
router.post('/add', CheckLogin, async function (req, res, next) {
    try {
        let user = req.user;
        let cart = await Cart.findOne({
            where: { userId: user.id }
        })
        if (!cart) {
            return res.status(404).send({ message: "cart not found" });
        }

        let products = cart.products || [];
        let productID = req.body.product;
        
        let checkProduct = await Inventory.findOne({
            where: { productId: productID }
        })
        if (!checkProduct) {
            res.status(404).send({
                message: "san pham khong ton tai"
            })
            return;
        }
        
        let index = products.findIndex(function (p) {
            return p.product == productID
        })
        if (index < 0) {
            products.push({
                product: productID,
                quantity: 1
            })
        } else {
            products[index].quantity += 1
        }
        
        cart.products = products;
        await cart.save();
        res.send(cart)
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// REMOVE product from cart
router.post('/remove', CheckLogin, async function (req, res, next) {
    try {
        let user = req.user;
        let cart = await Cart.findOne({
            where: { userId: user.id }
        })
        if (!cart) {
            return res.status(404).send({ message: "cart not found" });
        }

        let products = cart.products || [];
        let productID = req.body.product;
        
        let checkProduct = await Inventory.findOne({
            where: { productId: productID }
        })
        if (!checkProduct) {
            res.status(404).send({
                message: "san pham khong ton tai"
            })
            return;
        }
        
        let index = products.findIndex(function (p) {
            return p.product == productID
        })
        if (index < 0) {
            res.status(404).send({
                message: "san pham khong ton tai trong gio hang"
            })
        } else {
            products.splice(index, 1)
        }
        
        cart.products = products;
        await cart.save();
        res.send(cart)
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// DECREASE quantity
router.post('/decrease', CheckLogin, async function (req, res, next) {
    try {
        let user = req.user;
        let cart = await Cart.findOne({
            where: { userId: user.id }
        })
        if (!cart) {
            return res.status(404).send({ message: "cart not found" });
        }

        let products = cart.products || [];
        let productID = req.body.product;
        
        let checkProduct = await Inventory.findOne({
            where: { productId: productID }
        })
        if (!checkProduct) {
            res.status(404).send({
                message: "san pham khong ton tai"
            })
            return;
        }
        
        let index = products.findIndex(function (p) {
            return p.product == productID
        })
        if (index < 0) {
            res.status(404).send({
                message: "san pham khong ton tai trong gio hang"
            })
        } else {
            if (products[index].quantity == 1) {
                products.splice(index, 1)
            } else {
                products[index].quantity -= 1
            }
        }
        
        cart.products = products;
        await cart.save();
        res.send(cart)
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

// MODIFY cart item quantity
router.post('/modify', CheckLogin, async function (req, res, next) {
    try {
        let user = req.user;
        let cart = await Cart.findOne({
            where: { userId: user.id }
        })
        if (!cart) {
            return res.status(404).send({ message: "cart not found" });
        }

        let products = cart.products || [];
        let productID = req.body.product;
        let quantity = req.body.quantity;
        
        let checkProduct = await Inventory.findOne({
            where: { productId: productID }
        })
        if (!checkProduct) {
            res.status(404).send({
                message: "san pham khong ton tai"
            })
            return;
        }
        
        let index = products.findIndex(function (p) {
            return p.product == productID
        })
        if (index < 0) {
            res.status(404).send({
                message: "san pham khong ton tai trong gio hang"
            })
        } else {
            if (quantity == 0) {
                products.splice(index, 1)
            } else {
                products[index].quantity = quantity;
            }
        }
        
        cart.products = products;
        await cart.save();
        res.send(cart)
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
})

module.exports = router