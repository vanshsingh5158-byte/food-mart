

async function updateNavbar() {
  const authLinks = document.getElementById('auth-links');
  if (!authLinks) return;

  const { data: { session } } = await supabaseClient.auth.getSession();

  if (session) {
    authLinks.innerHTML = `
      <span class="nav-user">Hi, ${session.user.email.split('@')[0]}</span>
      <a href="cart.html" class="nav-link">Cart</a>
      <button id="logout-btn" class="btn btn-outline btn-sm">Logout</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
  } else {
    authLinks.innerHTML = `
      <a href="login.html" class="nav-link">Login</a>
      <a href="login.html" class="btn btn-primary btn-sm">Sign Up</a>
    `;
  }
}

async function handleLogout() {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
}



function initLoginPage() {
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const showSignup = document.getElementById('show-signup');
  const showLogin = document.getElementById('show-login');
  const loginSection = document.getElementById('login-section');
  const signupSection = document.getElementById('signup-section');
  const message = document.getElementById('auth-message');

  showSignup?.addEventListener('click', (e) => {
    e.preventDefault();
    loginSection.classList.add('hidden');
    signupSection.classList.remove('hidden');
    message.textContent = '';
  });

  showLogin?.addEventListener('click', (e) => {
    e.preventDefault();
    signupSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
    message.textContent = '';
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
      message.textContent = error.message;
      message.className = 'auth-message error';
    } else {
      message.textContent = 'Login successful! Redirecting...';
      message.className = 'auth-message success';
      setTimeout(() => window.location.href = 'products.html', 1000);
    }
  });

  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const { error } = await supabaseClient.auth.signUp({ email, password });

    if (error) {
      message.textContent = error.message;
      message.className = 'auth-message error';
    } else {
      message.textContent = 'Account created! Check your email to confirm, then log in.';
      message.className = 'auth-message success';
      signupSection.classList.add('hidden');
      loginSection.classList.remove('hidden');
    }
  });
}



async function loadProducts(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '<p class="loading">Loading products...</p>';

  const { data: products, error } = await supabaseClient
    .from('products')
    .select('*')
    .order('name');

  if (error) {
    container.innerHTML = `<p class="error-msg">Failed to load products: ${error.message}</p>`;
    return;
  }

  if (!products.length) {
    container.innerHTML = '<p class="empty-msg">No products found. Add some in Supabase!</p>';
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="product-card fade-in">
      <img src="${product.image_url}" alt="${product.name}" class="product-img">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">₹${Number(product.price).toFixed(2)}</p>
        <button class="btn btn-primary add-to-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
          Add to Cart
        </button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price, btn));
  });
}

async function addToCart(productId, productName, productPrice, button) {
  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    alert('Please log in to add items to your cart.');
    window.location.href = 'login.html';
    return;
  }

  const userId = session.user.id;

  const { data: existing } = await supabaseClient
    .from('cart_items')
    .select('*')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabaseClient
      .from('cart_items')
      .update({ quantity: existing.quantity + 1 })
      .eq('id', existing.id);

    if (error) {
      alert('Could not update cart: ' + error.message);
      return;
    }
  } else {
    const { error } = await supabaseClient
      .from('cart_items')
      .insert({ user_id: userId, product_id: productId, quantity: 1 });

    if (error) {
      alert('Could not add to cart: ' + error.message);
      return;
    }
  }

  const originalText = button.textContent;
  button.textContent = 'Added!';
  button.classList.add('btn-success');
  setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove('btn-success');
  }, 1500);
}



async function loadCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container) return;

  const { data: { session } } = await supabaseClient.auth.getSession();

  if (!session) {
    container.innerHTML = '<p class="empty-msg">Please <a href="login.html">log in</a> to view your cart.</p>';
    return;
  }

  container.innerHTML = '<p class="loading">Loading cart...</p>';

  const { data: items, error } = await supabaseClient
    .from('cart_items')
    .select(`
      id,
      quantity,
      products ( id, name, price, image_url )
    `)
    .eq('user_id', session.user.id);

  if (error) {
    container.innerHTML = `<p class="error-msg">Failed to load cart: ${error.message}</p>`;
    return;
  }

  if (!items.length) {
    container.innerHTML = '<p class="empty-msg">Your cart is empty. <a href="products.html">Browse products</a></p>';
    totalEl.textContent = '₹0.00';
    return;
  }

  let total = 0;

  container.innerHTML = items.map(item => {
    const product = item.products;
    const subtotal = product.price * item.quantity;
    total += subtotal;

    return `
      <div class="cart-item fade-in">
        <img src="${product.image_url}" alt="${product.name}" class="cart-item-img">
        <div class="cart-item-details">
          <h3>${product.name}</h3>
          <p class="cart-item-price">₹${Number(product.price).toFixed(2)} each</p>
          <div class="cart-item-controls">
            <button class="btn btn-outline btn-sm qty-btn" data-id="${item.id}" data-qty="${item.quantity - 1}">−</button>
            <span class="cart-qty">${item.quantity}</span>
            <button class="btn btn-outline btn-sm qty-btn" data-id="${item.id}" data-qty="${item.quantity + 1}">+</button>
            <button class="btn btn-danger btn-sm remove-btn" data-id="${item.id}">Remove</button>
          </div>
        </div>
        <p class="cart-item-subtotal">₹${subtotal.toFixed(2)}</p>
      </div>
    `;
  }).join('');

  totalEl.textContent = '₹' + total.toFixed(2);

  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => updateQuantity(btn.dataset.id, parseInt(btn.dataset.qty)));
  });

  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
  });
}

async function updateQuantity(cartItemId, newQty) {
  if (newQty < 1) {
    await removeFromCart(cartItemId);
    return;
  }

  await supabaseClient.from('cart_items').update({ quantity: newQty }).eq('id', cartItemId);
  loadCart();
}

async function removeFromCart(cartItemId) {
  await supabaseClient.from('cart_items').delete().eq('id', cartItemId);
  loadCart();
}



async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  const { data: products, error } = await supabaseClient
    .from('products')
    .select('*')
    .limit(4);

  if (error || !products?.length) {
    container.innerHTML = '<p class="empty-msg">Featured products coming soon!</p>';
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="product-card fade-in">
      <img src="${product.image_url}" alt="${product.name}" class="product-img">
      <div class="product-info">
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">₹${Number(product.price).toFixed(2)}</p>
      </div>
    </div>
  `).join('');
}



document.addEventListener('DOMContentLoaded', async () => {
  await updateNavbar();

  const page = document.body.dataset.page;

  if (page === 'login') initLoginPage();
  if (page === 'products') loadProducts('products-grid');
  if (page === 'cart') loadCart();
  if (page === 'home') loadFeaturedProducts();
});