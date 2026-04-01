var express = require("express");
var router = express.Router();
let { uploadImage, uploadExcel } = require('../utils/uploadHandler');
let exceljs = require('exceljs');
let path = require('path');
let slugify = require('slugify');

// Gọi các model của Sequelize và đối tượng sequelize để dùng Transaction
const { sequelize, Category, Product, Inventory } = require('../models');

// client -> upload -> save

router.post('/one_file', uploadImage.single('file'), function (req, res, next) {
    if (!req.file) {
        res.status(404).send({
            message: "file khong duoc de trong"
        });
    } else {
        res.send({
            filename: req.file.filename,
            path: req.file.path,
            size: req.file.size
        });
    }
});

router.get('/:filename', function (req, res, next) {
    let pathFile = path.join(__dirname, '../uploads', req.params.filename);
    res.sendFile(pathFile);
});

router.post('/multiple_files', uploadImage.array('files'), function (req, res, next) {
    if (!req.files) {
        res.status(404).send({
            message: "file khong duoc de trong"
        });
    } else {
        res.send(req.files.map(f => {
            return {
                filename: f.filename,
                path: f.path,
                size: f.size
            };
        }));
    }
});

router.post('/excel', uploadExcel.single('file'), async function (req, res, next) {
    if (!req.file) {
        return res.status(404).send({
            message: "file khong duoc de trong"
        });
    } 

    try {
        // workbook -> worksheet -> row/column -> cell
        let workbook = new exceljs.Workbook();
        let pathFile = path.join(__dirname, '../uploads', req.file.filename);
        await workbook.xlsx.readFile(pathFile);
        let worksheet = workbook.worksheets[0];

        // Lấy danh sách Categories bằng Sequelize
        let categories = await Category.findAll({
            where: { isDeleted: false }
        });
        let categoriesMap = new Map();
        for (const category of categories) {
            categoriesMap.set(category.name, category.id); // Đổi _id thành id
        }

        // Lấy danh sách Products bằng Sequelize
        let products = await Product.findAll({
            where: { isDeleted: false }
        });
        let getTitle = products.map(p => p.title);
        let getSku = products.map(p => p.sku);

        let result = [];

        for (let rowIndex = 2; rowIndex <= worksheet.rowCount; rowIndex++) {
            let errorsInRow = [];
            const row = worksheet.getRow(rowIndex);
            
            // .toString() để đảm bảo parse đúng string từ excel
            let sku = row.getCell(1).value?.toString();
            let title = row.getCell(2).value?.toString();
            let categoryName = row.getCell(3).value?.toString();
            let price = Number.parseInt(row.getCell(4).value);
            let stock = Number.parseInt(row.getCell(5).value);

            if (price < 0 || isNaN(price)) {
                errorsInRow.push("price la so duong");
            }
            if (stock < 0 || isNaN(stock)) {
                errorsInRow.push("stock la so duong");
            }
            if (!categoriesMap.has(categoryName)) {
                errorsInRow.push("category khong hop le");
            }
            if (getTitle.includes(title)) {
                errorsInRow.push("title khong duoc trung");
            }
            if (getSku.includes(sku)) {
                errorsInRow.push("sku khong duoc trung");
            }
            
            if (errorsInRow.length > 0) {
                result.push({ row: rowIndex, errors: errorsInRow });
                continue;
            }

            // Mở Transaction của Sequelize
            const t = await sequelize.transaction();
            try {
                let newProduct = await Product.create({
                    sku: sku,
                    title: title,
                    slug: slugify(title, {
                        replacement: '-',
                        remove: undefined,
                        lower: true
                    }),
                    price: price,
                    description: title,
                    categoryId: categoriesMap.get(categoryName) // Chuẩn Sequelize FK
                }, { transaction: t });

                let newInventory = await Inventory.create({
                    productId: newProduct.id, // Chuẩn Sequelize FK
                    stock: stock
                }, { transaction: t });

                // Commit nếu thành công
                await t.commit();
                
                getTitle.push(title);
                getSku.push(sku);
                result.push({ row: rowIndex, status: "success", product: newProduct });
            } catch (error) {
                // Rollback nếu có lỗi
                await t.rollback();
                result.push({ row: rowIndex, error: error.message });
            }
        }
        res.send(result);
    } catch (error) {
        console.error("Lỗi xử lý file Excel:", error);
        res.status(500).send({ message: "Lỗi xử lý file Excel", error: error.message });
    }
});

module.exports = router;