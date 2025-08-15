// Sort and filter
const Course = require('../models/Course');

const sort_and_filter = async (req, res) => {
    try {
        const {
            category,
            level,
            language,
            minRating,
            maxPrice,
            durationMin,
            durationMax,
            sort
        } = req.query;

        let filter = {};

        // تصفية حسب الفئة
        if (category) filter.categoryID = category;

        // تصفية حسب المستوى
        if (level) filter.level = level;

        // تصفية حسب اللغة
        if (language) filter.language = language;

        // تصفية حسب التقييم
        if (minRating) filter.rating = { $gte: Number(minRating) };
       // تصفية حسب السعر: مجاني أو أقل من maxPrice
        if (req.query.isFree === 'true' && maxPrice) {
            filter.$or = [
                { price: { $eq: 0 } },
                { price: { $lte: Number(maxPrice) } }
            ];
        } else if (req.query.isFree === 'true') {
            filter.price = { $eq: 0 };
        } else if (maxPrice) {
            filter.price = { $lte: Number(maxPrice) };
        }
        // تصفية حسب المدة
        if (durationMin || durationMax) {
            filter.duration = {};
            if (durationMin) filter.duration.$gte = Number(durationMin);
            if (durationMax) filter.duration.$lte = Number(durationMax);
        }

        // ترتيب
        let sortOption = {};
        switch (sort) {
            case 'highestRated':
                sortOption.rating = -1;
                break;
            case 'newest':
                sortOption.createdAt = -1;
                break;
            case 'priceLowHigh':
                sortOption.price = 1;
                break;
            case 'priceHighLow':
                sortOption.price = -1;
                break;
            default: // popular
                sortOption.popularity = -1;
        }

        // تنفيذ البحث
        const courses = await Course.find(filter).sort(sortOption).populate('instructorID', 'name');

        res.json({ success: true, count: courses.length, courses });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to fetch courses' });
    }
};

module.exports = {
    sort_and_filter
};
