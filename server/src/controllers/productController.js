
const Product = require("../models/Product");
const { z } = require("zod");

// Generate URL-friendly slug
const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

// Validation schema
const productSchema = z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(5).max(3000),
    brand: z.string().trim().min(1),
    category: z.string().trim().min(1),
    priceInPaise: z.number().int().positive(),
    stock: z.number().int().min(0),
    sku: z.string().trim().min(2),
    images: z.array(z.string().url()).optional()
});

// CREATE PRODUCT
const createProduct = async (req, res) => {
    try {
        const validation = productSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid product data",
                errors: validation.error.issues
            });
        }

        const productData = validation.data;

        const product = await Product.create({
            ...productData,
            slug: generateSlug(productData.name)
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Product slug or SKU already exists"
            });
        }

        console.error("Create product error:", error);

        res.status(500).json({
            success: false,
            message: "Could not create product"
        });
    }
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
    try {
        const {
            search,
            category,
            brand,
            minPrice,
            maxPrice,
            sort = "newest",
            page = 1,
            limit = 12
        } = req.query;

        // Build database query
        const filter = {
            isActive: true
        };

        // Search by product name, brand or description
        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { name: { $regex: escapedSearch, $options: "i" } },
                { brand: { $regex: escapedSearch, $options: "i" } },
                { description: { $regex: escapedSearch, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = category;
        }

        if (brand) {
            filter.brand = brand;
        }

        // Price filtering
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.priceInPaise = {};

            if (minPrice !== undefined) {
                filter.priceInPaise.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.priceInPaise.$lte = Number(maxPrice);
            }
        }

        // Sorting
        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            priceLow: { priceInPaise: 1 },
            priceHigh: { priceInPaise: -1 },
            name: { name: 1 }
        };

        const sortBy = sortOptions[sort];

        if (!sortBy) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting option"
            });
        }

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const skip = (pageNumber - 1) * limitNumber;

        // Fetch products and total count
        const [products, totalProducts] = await Promise.all([
            Product.find(filter)
                .sort(sortBy)
                .skip(skip)
                .limit(limitNumber)
                .lean(),

            Product.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            products,
            pagination: {
                currentPage: pageNumber,
                totalPages: Math.ceil(totalProducts / limitNumber),
                totalProducts,
                limit: limitNumber
            }
        });

    } catch (error) {
        console.error("Get products error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch products"
        });
    }
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Could not fetch product"
        });
    }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
    try {
        const updateSchema = productSchema.partial().strict();

        const validation = updateSchema.safeParse(req.body);

        if (!validation.success || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid update data",
                errors: validation.success
                    ? []
                    : validation.error.issues
            });
        }

        const updates = validation.data;

        // Regenerate slug if product name changes
        if (updates.name) {
            updates.slug = generateSlug(updates.name);
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Product slug or SKU already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Could not update product"
        });
    }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
    try {
        // Soft delete: hide product instead of removing it
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product removed from store"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not delete product"
        });
    }
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
