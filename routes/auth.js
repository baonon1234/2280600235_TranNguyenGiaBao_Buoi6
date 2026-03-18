let express = require('express');
let router = express.Router()
let userController = require('../controllers/users')
let bcrypt = require('bcrypt')
let { body } = require('express-validator')
let { validatedResult } = require('../utils/validator')
let authRequired = require('../middlewares/auth')
let { signAccessToken } = require('../utils/jwt')

router.post('/register', async function (req, res, next) {
    try {
        let { username, password, email } = req.body;
        let newUser = await userController.CreateAnUser(username, password, email,
            "69b1265c33c5468d1c85aad8"
        )
        res.send(newUser)
    } catch (error) {
        res.status(404).send({
            message: error.message
        })
    }
})
router.post('/login', async function (req, res, next) {
    try {
        let { username, password } = req.body;
        let user = await userController.GetAnUserByUsername(username);
        if (!user) {
            res.status(404).send({
                message: "thong tin dang nhap khong dung"
            })
            return;
        }
        if (user.lockTime > Date.now()) {
            res.status(404).send({
                message: "ban dang bi ban"
            })
            return;
        }
        if (bcrypt.compareSync(password, user.password)) {
            user.loginCount = 0;
            await user.save()
            let token = signAccessToken({
                sub: user._id.toString(),
                username: user.username
            })
            res.send({
                id: user._id,
                token: token
            })
        } else {
            user.loginCount++;
            if (user.loginCount == 3) {
                user.loginCount = 0;
                user.lockTime = Date.now() + 3600 * 1000;
            }
            await user.save()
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

router.get('/me', authRequired, async function (req, res, next) {
    try {
        let user = req.user.toObject()
        delete user.password
        res.send(user)
    } catch (error) {
        res.status(404).send({ message: error.message })
    }
})

router.post(
    '/change-password',
    authRequired,
    [
        body('oldpassword').notEmpty().withMessage("oldpassword khong duoc de trong"),
        body('newpassword').notEmpty().withMessage("newpassword khong duoc de trong").bail().isStrongPassword({
            minLength: 8,
            minLowercase: 1,
            minNumbers: 1,
            minSymbols: 1,
            minUppercase: 1
        }).withMessage("newpassword phai co it nhat 8 ki tu trong do co it nhat: 1 ki tu hoa, 1 ki tu thuong, 1 ki tu dac biet va 1 ki tu so"),
    ],
    validatedResult,
    async function (req, res, next) {
        try {
            let { oldpassword, newpassword } = req.body

            if (!bcrypt.compareSync(oldpassword, req.user.password)) {
                return res.status(404).send({ message: "oldpassword khong dung" })
            }
            if (oldpassword === newpassword) {
                return res.status(404).send({ message: "newpassword khong duoc giong oldpassword" })
            }

            req.user.password = newpassword
            await req.user.save()
            res.send({ message: "doi mat khau thanh cong" })
        } catch (error) {
            res.status(404).send({ message: error.message })
        }
    }
)

module.exports = router