// controllers/paymentController.js
const axios = require('axios');
const Course = require('../models/Course');
const Discount = require('../models/coupon');
const Payment = require('../models/Payment');
const Enrollment = require('../models/Enrollments');
const dotenv = require('dotenv');
dotenv.config();

// الحصول على Access Token من PayPal
const getAccessToken = async () => {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');

  const { data } = await axios.post(
    `${process.env.PAYPAL_SANDBOX_URL}/v1/oauth2/token`,
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  return data.access_token;
};

// إنشاء الأوردر (Frontend يستدعي قبل الدفع)
const createOrder = async (req, res) => {
  try {
    const { userId, courseId, couponCode } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required.' });
    if (!courseId) return res.status(400).json({ message: 'courseId is required.' });

    let amount = 0, itemName = '', discountAmount = 0;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    amount = Number(course.price) || 0;
    itemName = course.title;

    // تطبيق الخصومات
    if (couponCode) {
      const coupon = await Discount.findOne({ code: couponCode });
      if (!coupon) return res.status(404).json({ message: 'Coupon not found' });

      const now = new Date();
      if (coupon.expiryDate && coupon.expiryDate < now) {
        return res.status(400).json({ message: 'Coupon has expired' });
      }
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({ message: 'Coupon usage limit reached' });
      }
      if (!coupon.courseIDs.some(id => id.toString() === courseId.toString())) {
        return res.status(400).json({ message: 'Coupon not valid for this course' });
      }
      if (coupon.minPrice && amount < coupon.minPrice) {
        return res.status(400).json({ message: `Minimum price to use coupon is ${coupon.minPrice}` });
      }

      // تطبيق الخصم
      if (coupon.percentage) {
        discountAmount = (amount * coupon.percentage) / 100;
      } else if (coupon.amount) {
        discountAmount = coupon.amount;
      }
    }

    const finalAmount = (amount - discountAmount).toFixed(2);

    // إنشاء أوردر في PayPal
    const accessToken = await getAccessToken();
    const { data } = await axios.post(
      `${process.env.PAYPAL_SANDBOX_URL}/v2/checkout/orders`,
      {
        intent: 'CAPTURE',
        purchase_units: [{
          description: itemName,
          amount: {
            currency_code: 'USD', // يمكن تغييره حسب الحاجة
            value: finalAmount
          }
        }]
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // حفظ الأوردر في قاعدة البيانات كـ Pending
    await Payment.create({
      userId,
      courseId,
      courseType: course.type,
      amount,
      discountAmount,
      couponCode: couponCode || null,
      status: 'PENDING',
      paypalOrderId: data.id
    });

    res.json({ orderID: data.id });
  } catch (error) {
    console.error('PayPal Order Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Error creating PayPal order' });
  }
};

// تنفيذ الدفع بعد موافقة العميل (Frontend ينادي onApprove)
const captureOrder = async (req, res) => {
  try {
    const { orderID } = req.body;
    if (!orderID) return res.status(400).json({ message: 'orderID is required' });

    const payment = await Payment.findOne({ paypalOrderId: orderID });
    if (!payment) return res.status(404).json({ message: 'Payment record not found' });
    if (payment.status !== 'PENDING') {
      return res.status(400).json({ message: 'Payment is not pending' });
    }

    const accessToken = await getAccessToken();
    const { data } = await axios.post(
      `${process.env.PAYPAL_SANDBOX_URL}/v2/checkout/orders/${orderID}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // تحقق من حالة الدفع
    if (!['COMPLETED', 'APPROVED'].includes(data.status)) {
      return res.status(400).json({ message: 'Payment not completed', paypalStatus: data.status });
    }

    // تحديث حالة الدفع
    payment.status = 'COMPLETED';
    payment.paidAt = new Date();
    await payment.save();

    // تحديث عدد استخدام الكوبون بطريقة atomic
    if (payment.couponCode) {
      await Discount.updateOne(
        { code: payment.couponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    // تسجيل المستخدم في الكورس
    const course = await Course.findById(payment.courseId);
    if (course.type === 'package' && Array.isArray(course.courses)) {
      for (const subCourseId of course.courses) {
        await Enrollment.create({
          userId: payment.userId,
          courseId: subCourseId,
          enrollmentDate: new Date()
        });
      }
    } else {
      await Enrollment.create({
        userId: payment.userId,
        courseId: payment.courseId,
        enrollmentDate: new Date()
      });
    }

    res.json({ message: 'Payment captured and enrollment successful' });
  } catch (error) {
    console.error('PayPal Capture Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Error capturing PayPal order' });
  }
};

module.exports = { createOrder, captureOrder };
