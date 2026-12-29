const MIN_QUANTITY = 1;

const quantityEl = document.getElementById("quantity");
const decreaseButton = document.getElementById("decrease");
const increaseButton = document.getElementById("increase");

let quantity = MIN_QUANTITY;

function render() {
  quantityEl.textContent = quantity;
  decreaseButton.disabled = quantity <= MIN_QUANTITY;
}

decreaseButton.addEventListener("click", function () {
  if (quantity > MIN_QUANTITY) {
    quantity -= 1;
    render();
  }
});

increaseButton.addEventListener("click", function () {
  quantity += 1;
  render();
});

render();
