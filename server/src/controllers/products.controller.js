const prisma = require('../config/db');
const fs = require('fs');
const path = require('path');

const list = async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: { stock: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: products });
  } catch (e) { next(e); }
};

const search = async (req, res, next) => {
  try {
    const q = req.query.q || '';
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { barcode: { contains: q, mode: 'insensitive' } },
        ],
      },
      include: { stock: true },
    });
    res.json({ success: true, data: products });
  } catch (e) { next(e); }
};

const getOne = async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
      include: { stock: true },
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (e) { next(e); }
};

const create = async (req, res, next) => {
  try {
    const { name, description, barcode, unit, costPrice, sellingPrice, marginPct, initialStock } = req.body;
    const imagePath = req.file ? req.file.filename : null;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        barcode: barcode || null,
        unit: unit || 'pcs',
        costPrice: parseFloat(costPrice),
        sellingPrice: parseFloat(sellingPrice),
        marginPct: parseFloat(marginPct || 0),
        imagePath,
        stock: {
          create: { quantity: parseInt(initialStock || 0) },
        },
      },
      include: { stock: true },
    });
    res.status(201).json({ success: true, data: product });
  } catch (e) { next(e); }
};

const update = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, description, barcode, unit, costPrice, sellingPrice, marginPct } = req.body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Product not found' });

    const imagePath = req.file ? req.file.filename : existing.imagePath;

    if (req.file && existing.imagePath) {
      const oldPath = path.join(__dirname, '../uploads', existing.imagePath);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        barcode: barcode || null,
        unit: unit || 'pcs',
        costPrice: parseFloat(costPrice),
        sellingPrice: parseFloat(sellingPrice),
        marginPct: parseFloat(marginPct || 0),
        imagePath,
      },
      include: { stock: true },
    });
    res.json({ success: true, data: product });
  } catch (e) { next(e); }
};

const remove = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    res.json({ success: true, message: 'Product removed' });
  } catch (e) { next(e); }
};

module.exports = { list, search, getOne, create, update, remove };
