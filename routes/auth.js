let express = require('express');
let router = express.Router()
let userController = require('../controllers/users')
let bcrypt = require('bcrypt');
const { CheckLogin } = require('../utils/authHandler');
let jwt = require('jsonwebtoken');
const { ChangePasswordValidator, validatedResult } = require('../utils/validator');
let crypto = require('crypto')
let { sendMail } = require('../utils/mailHandler')
let { User, Cart, Role, sequelize } = require('../models');

router.post('/register', async function (req, res, next) {
    const t = await sequelize.transaction();
    try {
        let { username, password, email } = req.body;
        
        // Get default role (USER role)
        let defaultRole = await Role.findOne({
            where: { name: 'USER' }
        });
        
        if (!defaultRole) {
            await t.rollback();
            return res.status(400).send({ message: "Role not found" });
        }
        
        let newUser = await User.create({
            username,
            password,
            email,
            roleId: defaultRole.id,
            status: false
        }, { transaction: t });
        
        let newCart = await Cart.create({
            userId: newUser.id,
            products: []
        }, { transaction: t });
        
        await t.commit();
        
        let result = await Cart.findByPk(newCart.id, {
            include: { model: User }
        });
        res.send(result)
    } catch (error) {
        await t.rollback();
        res.status(400).send({
            message: error.message
        })
    }
})

router.post('/login', async function (req, res, next) {
    try {
        let { username, password } = req.body;
        let user = await User.findOne({
            where: { username }
        });
        
        if (!user) {
            res.status(404).send({
                message: "thong tin dang nhap khong dung"
            })
            return;
        }
        
        if (user.lockTime && user.lockTime > Date.now()) {
            res.status(404).send({
                message: "ban dang bi ban"
            })
            return;
        }
        
        if (bcrypt.compareSync(password, user.password)) {
            await user.update({ loginCount: 0 });
            
            let token = jwt.sign({
                id: user.id
            }, 'secret', {
                expiresIn: '1d'
            })
            
            res.cookie("TOKEN_LOGIN_NNPTUD_C4", token, {
                maxAge: 30 * 3600 * 24 * 1000,
                httpOnly: true,
                secure: false
            })
            res.send(token)
        } else {
            let loginCount = user.loginCount + 1;
            let updates = { loginCount };
            
            if (loginCount >= 3) {
                updates.loginCount = 0;
                updates.lockTime = new Date(Date.now() + 3600 * 1000);
            }
            
            await user.update(updates);
            res.status(404).send({
                message: "thong tin dang nhap khong dung"
            })
        }
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
})

router.get('/me', CheckLogin, function (req, res, next) {
    res.send(req.user)
})

router.post('/changepassword', CheckLogin, ChangePasswordValidator, validatedResult, async function (req, res, next) {
    try {
        let { oldpassword, newpassword } = req.body;
        let user = req.user;
        
        if (bcrypt.compareSync(oldpassword, user.password)) {
            await user.update({ password: newpassword });
            res.send({ message: "Password updated" })
        } else {
            res.status(400).send({ message: "Old password is incorrect" })
        }
    } catch (err) {
        res.status(400).send({ message: err.message })
    }
})

router.post('/logout', CheckLogin, function (req, res, next) {
    res.cookie("TOKEN_LOGIN_NNPTUD_C4", null, {
        maxAge: 0,
        httpOnly: true,
        secure: false
    })
    res.send({
        message: "da logout"
    })
})

router.post('/forgotpassword', async function (req, res, next) {
    try {
        let email = req.body.email;
        let user = await User.findOne({
            where: { email }
        });
        
        if (user) {
            let token = crypto.randomBytes(32).toString('base64url');
            await user.update({
                forgotPasswordToken: token,
                forgotPasswordTokenExp: new Date(Date.now() + 600_000)
            });
            
            let url = "http://localhost:3000/api/v1/auth/resetpassword/" + token
            await sendMail(user.email, url)
        }
        
        res.send({
            message: "check mail"
        })
    } catch (err) {
        res.status(400).send({ message: err.message })
    }
})

router.post('/resetpassword/:token', async function (req, res, next) {
    try {
        let token = req.params.token;
        let user = await User.findOne({
            where: { 
                forgotPasswordToken: token,
                forgotPasswordTokenExp: {
                    [require('sequelize').Op.gt]: new Date()
                }
            }
        });
        
        if (user) {
            await user.update({
                password: req.body.password,
                forgotPasswordToken: null,
                forgotPasswordTokenExp: null
            });
            
            res.send({
                message: "Password reset successful"
            })
        } else {
            res.status(400).send({
                message: "invalid token"
            })
        }
    } catch (err) {
        res.status(400).send({ message: err.message })
    }
})

module.exports = router