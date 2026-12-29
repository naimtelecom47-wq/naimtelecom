import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrderTrackingKey,
  calculateCartSummary,
  calculateDeliveryCharge,
  formatBDT,
  getDiscountPercent,
  getEffectivePrice,
  isValidBdPhone,
  normalizeBdPhone,
  normalizeOrderNumber,
  parseCsvOptions,
  slugify,
} from './commerce';

const defaultSettings = {
  insideDhakaCharge: 70,
  outsideDhakaCharge: 130,
  freeDeliveryThreshold: 5000,
};

test('formatBDT formats integer amounts with Taka symbol and commas', () => {
  assert.equal(formatBDT(1450), '৳1,450');
  assert.equal(formatBDT(0), '৳0');
  assert.equal(formatBDT(-50), '৳0');
});

test('getEffectivePrice and getDiscountPercent respect valid discounts only', () => {
  assert.equal(getEffectivePrice({ regularPrice: 2000, discountPrice: 1500 }), 1500);
  assert.equal(getEffectivePrice({ regularPrice: 2000, discountPrice: 2200 }), 2000);
  assert.equal(getEffectivePrice({ regularPrice: 2000, discountPrice: null }), 2000);
  assert.equal(getDiscountPercent(2000, 1500), 25);
  assert.equal(getDiscountPercent(2000, 2000), 0);
  assert.equal(getDiscountPercent(2000, 0), 0);
});

test('Bangladesh phone normalization and validation', () => {
  assert.equal(normalizeBdPhone('+880 1712-345678'), '01712345678');
  assert.equal(isValidBdPhone('01712345678'), true);
  assert.equal(isValidBdPhone('+8801911223344'), true);
  assert.equal(isValidBdPhone('01212345678'), false);
  assert.equal(isValidBdPhone('01712345'), false);
  assert.equal(isValidBdPhone(''), false);
});

test('calculateDeliveryCharge switches between inside Dhaka, outside Dhaka, and free threshold', () => {
  assert.equal(calculateDeliveryCharge(0, 'Dhaka', 'Dhaka', defaultSettings), 0);
  assert.equal(calculateDeliveryCharge(1500, 'Dhaka', 'Dhaka', defaultSettings), 70);
  assert.equal(calculateDeliveryCharge(1500, 'Dhaka', 'Gazipur', defaultSettings), 130);
  assert.equal(calculateDeliveryCharge(1500, 'Chattogram', 'Chattogram', defaultSettings), 130);
  assert.equal(calculateDeliveryCharge(5000, 'Sylhet', 'Sylhet', defaultSettings), 0);
});

test('calculateCartSummary computes item count, subtotal, delivery, total, and free shipping delta', () => {
  const summary = calculateCartSummary(
    [
      {
        productId: 'p1',
        slug: 'gan-65w',
        name: '65W GaN Charger',
        brand: 'Anker',
        price: 1850,
        regularPrice: 2200,
        quantity: 2,
        stock: 10,
      },
    ],
    'Chattogram',
    'Chattogram',
    defaultSettings
  );
  assert.equal(summary.itemCount, 2);
  assert.equal(summary.subtotal, 3700);
  assert.equal(summary.deliveryCharge, 130);
  assert.equal(summary.total, 3830);
  assert.equal(summary.amountToFreeDelivery, 1300);
});

test('slugify and parseCsvOptions handle clean storefront values', () => {
  assert.equal(slugify('65W GaN Fast Charger & Cable!'), '65w-gan-fast-charger-cable');
  assert.deepEqual(parseCsvOptions('Navy Blue, Matte White, Graphite '), [
    'Navy Blue',
    'Matte White',
    'Graphite',
  ]);
  assert.deepEqual(parseCsvOptions(''), []);
});

test('normalizeOrderNumber and buildOrderTrackingKey produce safe tracking keys', () => {
  assert.equal(normalizeOrderNumber(' nt-261226-1234! '), 'NT-261226-1234');
  assert.equal(
    buildOrderTrackingKey('nt-261226-1234', '+880 1712-345678'),
    'NT-261226-1234_01712345678'
  );
  assert.match(
    buildOrderTrackingKey('nt 261226-9999', '01712345678'),
    /^[a-zA-Z0-9_-]+$/
  );
});

