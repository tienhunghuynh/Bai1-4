let { User } = require('../models')
module.exports = {
    CreateAnUser: async function (username, password, email, roleId, 
        fullName, avatarUrl, status, loginCount) {
        let newUser = await User.create({
            username: username,
            password: password,
            email: email,
            fullName: fullName || '',
            avatarUrl: avatarUrl || 'https://i.sstatic.net/l60Hf.png',
            status: status || false,
            roleId: roleId,
            loginCount: loginCount || 0
        });
        return newUser;
    },
    GetAnUserByUsername: async function (username) {
        return await User.findOne({
            where: {
                isDeleted: false,
                username: username
            }
        })
    },
    GetAnUserById: async function (id) {
        return await User.findOne({
            where: {
                isDeleted: false,
                id: id
            },
            include: 'Role'
        })
    },
    GetAnUserByEmail: async function (email) {
        return await User.findOne({
            where: {
                isDeleted: false,
                email: email
            }
        })
    },
    GetAnUserByToken: async function (token) {
        let user = await User.findOne({
            where: {
                isDeleted: false,
                forgotPasswordToken: token
            }
        });
        
        if (user && user.forgotPasswordTokenExp && user.forgotPasswordTokenExp > Date.now()) {
            return user;
        }
        return false;
    }
}