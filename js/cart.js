/**
 * Foodie Cart Management
 */

function addToCart(button) {
  const name = button.dataset.name;
  const price = Number(button.dataset.price);
  
  let img = '';
  const boxImg = button.closest('.box')?.querySelector('img');
  if (boxImg) {
    img = boxImg.src;
  }

  let cart = JSON.parse(localStorage.getItem('foodieCart')) || [];
  let existingItem = cart.find(item => item.name === name);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      name: name,
      price: price,
      image: img,
      quantity: 1
    });
  }

  localStorage.setItem('foodieCart', JSON.stringify(cart));
  updateCartCount();

  if (typeof showToast === 'function') {
    showToast(`${name} added to cart!`, 'success');
  } else {
    alert(`${name} added to cart!`);
  }
}

function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem('foodieCart')) || [];
  let totalCount = 0;
  cart.forEach(item => {
    totalCount += item.quantity;
  });

  let cartBadge = document.getElementById('cartCount');
  if (cartBadge) {
    cartBadge.textContent = totalCount;
  }
}

function getCartItems() {
  return JSON.parse(localStorage.getItem('foodieCart')) || [];
}

function clearCart() {
  localStorage.removeItem('foodieCart');
  updateCartCount();
}

document.addEventListener('DOMContentLoaded', updateCartCount);