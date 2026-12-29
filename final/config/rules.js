// Numbers derived from roll number FA24-BCS-052
const N = 52; // last two digits of the roll number

module.exports = {
  N,
  P: (N % 5) + 8, // products to seed: 10
  Q: (N % 5) + 3, // largest quantity of one product in a cart: 5
  T: N * 100,     // free shipping from Rs. 5200
  SHIPPING: 200   // shipping fee in Rs.
};
