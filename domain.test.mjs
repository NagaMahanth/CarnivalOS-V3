import test from 'node:test';
import assert from 'node:assert/strict';
import { freshState, changeQuantity, cartTotal, createOrder, transitionOrder, confirmPayment } from '../src/domain.js';

function placed() {
  const state = freshState();
  const cart = changeQuantity([], state.menu[0], 2);
  return createOrder(state, { name:'Alex', phone:'9876543210', cart }, 'one', '2026-12-18T10:00:00Z');
}
test('order totals and stock use current menu prices', () => {
  const state = placed();
  assert.equal(state.orders[0].total, 160);
  assert.equal(state.menu[0].stock, 38);
  assert.equal(state.orders[0].phone, '9876543210');
  assert.equal(cartTotal(state.orders[0].items), 160);
});
test('quantity limits and customer validation', () => {
  const state = freshState();
  assert.throws(() => changeQuantity([], state.menu[0], 41));
  assert.throws(() => createOrder(state, { name:'Alex', phone:'123', cart:changeQuantity([],state.menu[0],1) }, 'x','now'));
  assert.deepEqual(changeQuantity(changeQuantity([],state.menu[0],1),state.menu[0],-1), []);
});
test('decline restores stock once', () => {
  const state = transitionOrder(placed(), 'one', 'Declined');
  assert.equal(state.menu[0].stock, 40);
  assert.throws(() => transitionOrder(state, 'one', 'Declined'));
});
test('accept, prepare and complete', () => {
  let state = transitionOrder(placed(), 'one', 'Accepted');
  state = transitionOrder(state, 'one', 'Ready');
  state = transitionOrder(state, 'one', 'Completed');
  assert.equal(state.orders[0].status, 'Completed');
  assert.throws(() => transitionOrder(state, 'one', 'Pending'));
});
for (const method of ['Cash','UPI']) {
  test(method + ' confirmation is recorded once', () => {
    const state = transitionOrder(placed(), 'one', 'Accepted');
    const paid = confirmPayment(state, 'one', method, 'now');
    assert.equal(paid.orders[0].payment.amount, 160);
    assert.equal(paid.orders[0].payment.method, method);
    assert.throws(() => confirmPayment(paid, 'one', method, 'later'));
  });
}
