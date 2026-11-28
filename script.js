document.addEventListener('DOMContentLoaded', () => {
    const openMenuBtn = document.getElementById('open-menu');
    const closeMenuBtn = document.getElementById('close-menu');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const logoHome = document.getElementById('logo-home');
    const btnGoMenu = document.getElementById('btn-go-menu');
    const btnHeaderSconti = document.getElementById('btn-header-sconti');
    const btnGameToMenu = document.getElementById('btn-game-to-menu');

    // ELEMENTOS DO MODAL
    const pizzaModal = document.getElementById('pizza-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalExtra = document.getElementById('modal-extra');
    const modalPrice = document.getElementById('modal-price');
    const modalDiscountBox = document.getElementById('modal-discount-box');
    const modalOldPrice = document.getElementById('modal-old-price');
    const modalDiscountBadge = document.getElementById('modal-discount-badge');
    const modalFinalPrice = document.getElementById('modal-final-price');
    const btnModalAddCart = document.getElementById('btn-modal-add-cart');
    const btnModalPayNow = document.getElementById('btn-modal-pay-now');
    const menuCards = document.querySelectorAll('.menu-card');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // ELEMENTOS DO CARRINHO E CHECKOUT
    const btnOpenCart = document.getElementById('btn-open-cart');
    const closeCartBtn = document.getElementById('close-cart');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBadge = document.getElementById('cart-badge');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartFooter = document.getElementById('cart-footer');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartDiscountLine = document.getElementById('cart-discount-line');
    const cartDiscountLabel = document.getElementById('cart-discount-label');
    const cartDiscountValue = document.getElementById('cart-discount-value');
    const cartTotalEl = document.getElementById('cart-total');
    const btnCartToCheckout = document.getElementById('btn-cart-to-checkout');
    const toastNotification = document.getElementById('toast-notification');

    const STORAGE_KEY = 'luigia_sconti_daily_v1';
    const CART_STORAGE_KEY = 'luigia_cart_items_v1';
    const MAX_ATTEMPTS = 3;

    let cart = [];
    try {
        const savedCart = JSON.parse(sessionStorage.getItem(CART_STORAGE_KEY) || '[]');
        if (Array.isArray(savedCart)) cart = savedCart;
    } catch (e) {
        cart = [];
    }

    let selectedPizza = null;

    function saveCartState() {
        try {
            sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch (e) {
            // Ignora erro caso storage esteja indisponível
        }
    }

    function formatCurrency(value) {
        return 'R$ ' + Number(value).toFixed(2).replace('.', ',');
    }

    function getTodayString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getActiveDiscount() {
        try {
            const today = getTodayString();
            const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (savedData && savedData.date === today && savedData.wonDiscount) {
                return Number(savedData.wonDiscount);
            }
        } catch (e) {
            return 0;
        }
        return 0;
    }

    function showToast(message) {
        if (!toastNotification) return;
        toastNotification.textContent = message;
        toastNotification.classList.add('show');
        setTimeout(() => {
            toastNotification.classList.remove('show');
        }, 2500);
    }

    // Atualiza os preços exibidos diretamente nos cards do cardápio
    function refreshMenuCardPrices() {
        const activeDiscount = getActiveDiscount();
        menuCards.forEach(card => {
            const basePrice = parseFloat(card.getAttribute('data-price'));
            const priceContainer = card.querySelector('.card-price-display');
            if (!priceContainer || isNaN(basePrice)) return;

            if (activeDiscount > 0) {
                const discounted = basePrice * (1 - activeDiscount / 100);
                priceContainer.innerHTML = `<span class="card-old-inline">${formatCurrency(basePrice)}</span> <span class="card-new-inline">${formatCurrency(discounted)}</span>`;
            } else {
                priceContainer.textContent = formatCurrency(basePrice);
            }
        });
    }

    // Filtros minimalistas do cardápio
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;

            menuCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // CONTROLE DO MENU LATERAL, MODAL E CARRINHO
    function openMenu() {
        if (cartDrawer) cartDrawer.classList.remove('active');
        if (pizzaModal) pizzaModal.classList.remove('active');
        if (sidebar) sidebar.classList.add('active');
        if (overlay) overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        if (sidebar) sidebar.classList.remove('active');
        checkOverlayClose();
    }

    function openCart() {
        if (sidebar) sidebar.classList.remove('active');
        if (pizzaModal) pizzaModal.classList.remove('active');
        renderCartDrawer();
        if (cartDrawer) cartDrawer.classList.add('active');
        if (overlay) overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        if (cartDrawer) cartDrawer.classList.remove('active');
        checkOverlayClose();
    }

    function closeModal() {
        if (pizzaModal) pizzaModal.classList.remove('active');
        checkOverlayClose();
    }

    function checkOverlayClose() {
        const menuOpen = sidebar && sidebar.classList.contains('active');
        const cartOpen = cartDrawer && cartDrawer.classList.contains('active');
        const modalOpen = pizzaModal && pizzaModal.classList.contains('active');

        if (!menuOpen && !cartOpen && !modalOpen) {
            if (overlay) overlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    if (openMenuBtn) openMenuBtn.addEventListener('click', openMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', closeMenu);
    if (btnOpenCart) {
        btnOpenCart.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openCart();
        });
    }
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

    if (overlay) {
        overlay.addEventListener('click', () => {
            if (sidebar) sidebar.classList.remove('active');
            if (cartDrawer) cartDrawer.classList.remove('active');
            if (pizzaModal) pizzaModal.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    }

    // TROCA DE ABAS
    function switchTab(targetTabId) {
        tabContents.forEach(tab => tab.classList.remove('active'));
        navItems.forEach(nav => nav.classList.remove('active'));

        const targetTab = document.getElementById(targetTabId);
        if (targetTab) {
            targetTab.classList.add('active');
        }

        const activeNav = document.querySelector(`.nav-item[data-tab="${targetTabId}"]`);
        if (activeNav) activeNav.classList.add('active');

        if (targetTabId === 'cardapio-tab') {
            refreshMenuCardPrices();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
        closeMenu();
        closeCart();
    }

    if (logoHome) logoHome.addEventListener('click', () => switchTab('home-tab'));

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab(item.getAttribute('data-tab'));
        });
    });

    if (btnGoMenu) {
        btnGoMenu.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab('cardapio-tab');
        });
    }

    if (btnHeaderSconti) {
        btnHeaderSconti.addEventListener('click', () => switchTab('sconti-tab'));
    }

    if (btnGameToMenu) {
        btnGameToMenu.addEventListener('click', () => switchTab('cardapio-tab'));
    }

    // ==========================================================================
    // GESTÃO DO CARRINHO
    // ==========================================================================
    function addToCart(pizza) {
        if (!pizza || !pizza.id) return;
        const existing = cart.find(item => item.id === pizza.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({
                id: pizza.id,
                title: pizza.title,
                price: Number(pizza.price),
                qty: 1
            });
        }
        saveCartState();
        updateCartBadge();
        renderCartDrawer();
    }

    function updateCartBadge() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        if (cartBadge) cartBadge.textContent = totalItems;
    }

    function calculateTotals() {
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const discountPercent = getActiveDiscount();
        const discountAmount = subtotal * (discountPercent / 100);
        const total = subtotal - discountAmount;
        return { subtotal, discountPercent, discountAmount, total };
    }

    function renderCartDrawer() {
        if (!cartItemsContainer) return;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Seu carrinho está vazio.<br>Escolha uma pizza no cardápio.</p>';
            if (cartFooter) cartFooter.classList.add('hidden');
            return;
        }

        if (cartFooter) cartFooter.classList.remove('hidden');
        cartItemsContainer.innerHTML = '';

        cart.forEach(item => {
            const row = document.createElement('div');
            row.classList.add('cart-item');
            row.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <span>${formatCurrency(item.price)} x ${item.qty}</span>
                </div>
                <div class="cart-item-controls">
                    <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
                    <span>${item.qty}</span>
                    <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });

        cartItemsContainer.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                const action = btn.dataset.action;
                const itemIndex = cart.findIndex(i => i.id === id);
                if (itemIndex === -1) return;

                if (action === 'inc') {
                    cart[itemIndex].qty += 1;
                } else if (action === 'dec') {
                    cart[itemIndex].qty -= 1;
                    if (cart[itemIndex].qty <= 0) {
                        cart.splice(itemIndex, 1);
                    }
                }
                saveCartState();
                updateCartBadge();
                renderCartDrawer();
            });
        });

        const { subtotal, discountPercent, discountAmount, total } = calculateTotals();
        if (cartSubtotalEl) cartSubtotalEl.textContent = formatCurrency(subtotal);

        if (cartDiscountLine) {
            if (discountPercent > 0) {
                cartDiscountLine.classList.remove('hidden');
                if (cartDiscountLabel) cartDiscountLabel.textContent = `Desconto (${discountPercent}%)`;
                if (cartDiscountValue) cartDiscountValue.textContent = `- ${formatCurrency(discountAmount)}`;
            } else {
                cartDiscountLine.classList.add('hidden');
            }
        }

        if (cartTotalEl) cartTotalEl.textContent = formatCurrency(total);
    }

    // MODAL DAS PIZZAS
    menuCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            const title = card.getAttribute('data-title');
            const desc = card.getAttribute('data-desc');
            const extra = card.getAttribute('data-extra') || '';
            const basePrice = parseFloat(card.getAttribute('data-price'));
            const activeDiscount = getActiveDiscount();

            selectedPizza = { id, title, price: basePrice };

            if (modalTitle) modalTitle.textContent = title;
            if (modalDesc) modalDesc.textContent = desc;
            if (modalExtra) modalExtra.textContent = extra;

            if (activeDiscount > 0) {
                const discountedPrice = basePrice * (1 - activeDiscount / 100);
                if (modalPrice) modalPrice.classList.add('hidden');
                if (modalDiscountBox) modalDiscountBox.classList.remove('hidden');
                if (modalOldPrice) modalOldPrice.textContent = formatCurrency(basePrice);
                if (modalDiscountBadge) modalDiscountBadge.textContent = `-${activeDiscount}% DESCONTO`;
                if (modalFinalPrice) modalFinalPrice.textContent = formatCurrency(discountedPrice);
            } else {
                if (modalDiscountBox) modalDiscountBox.classList.add('hidden');
                if (modalPrice) {
                    modalPrice.classList.remove('hidden');
                    modalPrice.textContent = formatCurrency(basePrice);
                }
            }

            if (pizzaModal) pizzaModal.classList.add('active');
            if (overlay) overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    if (btnModalAddCart) {
        btnModalAddCart.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!selectedPizza) return;
            addToCart(selectedPizza);
            closeModal();
            showToast(`${selectedPizza.title} adicionada ao carrinho`);
        });
    }

    if (btnModalPayNow) {
        btnModalPayNow.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!selectedPizza) return;
            addToCart(selectedPizza);
            closeModal();
            openCheckoutPage();
        });
    }

    if (btnCartToCheckout) {
        btnCartToCheckout.addEventListener('click', (e) => {
            e.preventDefault();
            if (cart.length === 0) return;
            openCheckoutPage();
        });
    }

    // ==========================================================================
    // PÁGINA DE PAGAMENTO (CHECKOUT)
    // ==========================================================================
    const checkoutMainGrid = document.getElementById('checkout-main-grid');
    const orderSuccessBox = document.getElementById('order-success-box');
    const checkoutItemsList = document.getElementById('checkout-items-list');
    const checkoutSubtotal = document.getElementById('checkout-subtotal');
    const checkoutDiscountRow = document.getElementById('checkout-discount-row');
    const checkoutDiscountLabel = document.getElementById('checkout-discount-label');
    const checkoutDiscountAmount = document.getElementById('checkout-discount-amount');
    const checkoutGrandTotal = document.getElementById('checkout-grand-total');
    const pixTotalDisplay = document.getElementById('pix-total-display');
    const btnBackToMenu = document.getElementById('btn-back-to-menu');
    const btnNewOrder = document.getElementById('btn-new-order');

    const deliveryTypeSelect = document.getElementById('delivery-type');
    const addressGroup = document.getElementById('address-group');
    const custAddressInput = document.getElementById('cust-address');

    const paymentOptions = document.querySelectorAll('.payment-option');
    const payDetailsPix = document.getElementById('pay-details-pix');
    const payDetailsCredit = document.getElementById('pay-details-credit');
    const payDetailsDebit = document.getElementById('pay-details-debit');
    const payDetailsCash = document.getElementById('pay-details-cash');
    const btnCopyPix = document.getElementById('btn-copy-pix');
    const checkoutForm = document.getElementById('checkout-form');

    function openCheckoutPage() {
        if (cart.length === 0) {
            showToast('Seu carrinho está vazio');
            switchTab('cardapio-tab');
            return;
        }

        if (checkoutMainGrid) checkoutMainGrid.classList.remove('hidden');
        if (orderSuccessBox) orderSuccessBox.classList.add('hidden');
        renderCheckoutSummary();
        switchTab('checkout-tab');
    }

    function renderCheckoutSummary() {
        if (!checkoutItemsList) return;
        checkoutItemsList.innerHTML = '';
        cart.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('checkout-summary-item');
            div.innerHTML = `
                <span>${item.qty}x ${item.title}</span>
                <strong>${formatCurrency(item.price * item.qty)}</strong>
            `;
            checkoutItemsList.appendChild(div);
        });

        const { subtotal, discountPercent, discountAmount, total } = calculateTotals();
        if (checkoutSubtotal) checkoutSubtotal.textContent = formatCurrency(subtotal);

        if (checkoutDiscountRow) {
            if (discountPercent > 0) {
                checkoutDiscountRow.classList.remove('hidden');
                if (checkoutDiscountLabel) checkoutDiscountLabel.textContent = `Desconto (${discountPercent}%)`;
                if (checkoutDiscountAmount) checkoutDiscountAmount.textContent = `- ${formatCurrency(discountAmount)}`;
            } else {
                checkoutDiscountRow.classList.add('hidden');
            }
        }

        if (checkoutGrandTotal) checkoutGrandTotal.textContent = formatCurrency(total);
        if (pixTotalDisplay) pixTotalDisplay.textContent = formatCurrency(total);
    }

    if (deliveryTypeSelect) {
        deliveryTypeSelect.addEventListener('change', () => {
            if (deliveryTypeSelect.value === 'Retirada na pizzaria') {
                if (addressGroup) addressGroup.classList.add('hidden');
                if (custAddressInput) custAddressInput.removeAttribute('required');
            } else {
                if (addressGroup) addressGroup.classList.remove('hidden');
                if (custAddressInput) custAddressInput.setAttribute('required', 'true');
            }
        });
    }

    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            paymentOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            const radio = option.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;

            const method = option.dataset.method;
            if (payDetailsPix) payDetailsPix.classList.add('hidden');
            if (payDetailsCredit) payDetailsCredit.classList.add('hidden');
            if (payDetailsDebit) payDetailsDebit.classList.add('hidden');
            if (payDetailsCash) payDetailsCash.classList.add('hidden');

            if (method === 'pix' && payDetailsPix) payDetailsPix.classList.remove('hidden');
            if (method === 'credit' && payDetailsCredit) payDetailsCredit.classList.remove('hidden');
            if (method === 'debit' && payDetailsDebit) payDetailsDebit.classList.remove('hidden');
            if (method === 'cash' && payDetailsCash) payDetailsCash.classList.remove('hidden');
        });
    });

    const cardNumberInput = document.getElementById('card-number');
    const cardExpiryInput = document.getElementById('card-expiry');

    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            val = val.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = val;
        });
    }

    if (cardExpiryInput) {
        cardExpiryInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 2) {
                val = val.slice(0, 2) + '/' + val.slice(2, 4);
            }
            e.target.value = val;
        });
    }

    if (btnCopyPix) {
        btnCopyPix.addEventListener('click', () => {
            const pixKey = document.getElementById('pix-key-text').textContent;
            navigator.clipboard.writeText(pixKey).then(() => {
                btnCopyPix.textContent = 'COPIADO';
                setTimeout(() => {
                    btnCopyPix.textContent = 'COPIAR PIX';
                }, 2000);
            });
        });
    }

    if (btnBackToMenu) {
        btnBackToMenu.addEventListener('click', () => switchTab('cardapio-tab'));
    }

    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const selectedMethodRadio = document.querySelector('input[name="payment-method"]:checked');
            const paymentMethod = selectedMethodRadio ? selectedMethodRadio.value : 'PIX';

            if (paymentMethod === 'Cartão de Crédito') {
                const cNum = document.getElementById('card-number').value.trim();
                const cHolder = document.getElementById('card-holder').value.trim();
                const cExp = document.getElementById('card-expiry').value.trim();
                const cCvv = document.getElementById('card-cvv').value.trim();
                if (cNum.length < 16 || !cHolder || cExp.length < 4 || cCvv.length < 3) {
                    showToast('Preencha corretamente os dados do cartão de crédito.');
                    return;
                }
            }

            const custName = document.getElementById('cust-name').value.trim();
            const custCity = document.getElementById('cust-city').value;
            const deliveryType = deliveryTypeSelect ? deliveryTypeSelect.value : 'Entrega em domicílio';
            const custAddress = custAddressInput ? custAddressInput.value.trim() : '';
            const { total } = calculateTotals();

            const orderNum = '#LG-' + Math.floor(1000 + Math.random() * 9000);
            const itemsSummary = cart.map(i => `${i.qty}x ${i.title}`).join(', ');

            document.getElementById('confirmed-order-id').textContent = orderNum;
            document.getElementById('confirmed-order-details').textContent =
                `Obrigado, ${custName}! Seu pedido na unidade de ${custCity} está em preparo.`;

            let deliveryLine = deliveryType === 'Entrega em domicílio'
                ? `<strong>Endereço:</strong> ${custAddress}<br>`
                : `<strong>Modalidade:</strong> Retirada na pizzaria (${custCity})<br>`;

            document.getElementById('confirmed-receipt').innerHTML = `
                <strong>Pizzas:</strong> ${itemsSummary}<br>
                ${deliveryLine}
                <strong>Pagamento:</strong> ${paymentMethod}<br>
                <strong>Total Pago:</strong> ${formatCurrency(total)}<br>
                <strong>Tempo estimado:</strong> 30 — 45 minutos
            `;

            cart = [];
            saveCartState();
            updateCartBadge();
            checkoutForm.reset();

            if (checkoutMainGrid) checkoutMainGrid.classList.add('hidden');
            if (orderSuccessBox) orderSuccessBox.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (btnNewOrder) {
        btnNewOrder.addEventListener('click', () => {
            switchTab('home-tab');
        });
    }

    // ==========================================================================
    // JOGO DE DESCONTOS (JOGO DA MEMÓRIA)
    // ==========================================================================
    const memoryBoard = document.getElementById('memory-board');
    const attemptsCountEl = document.getElementById('attempts-count');
    const resultBox = document.getElementById('game-result-box');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const couponContainer = document.getElementById('coupon-container');
    const couponCodeEl = document.getElementById('coupon-code');
    const copyCouponBtn = document.getElementById('copy-coupon-btn');

    function generateShuffledDeck() {
        const possibleDiscounts = [10, 15, 20, 25, 30, 35, 40, 50];
        const others = possibleDiscounts.filter(d => d !== 50).sort(() => Math.random() - 0.5).slice(0, 3);
        const chosen = [...others, 50];
        const deck = [...chosen, ...chosen];

        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }

    let attemptsLeft = MAX_ATTEMPTS;
    let flippedCards = [];
    let lockBoard = false;
    let gameOver = false;

    function initMemoryGame() {
        if (!memoryBoard) return;

        const today = getTodayString();
        let savedData = null;
        try {
            savedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        } catch (e) {
            savedData = null;
        }

        if (savedData && savedData.date === today && savedData.finished) {
            attemptsLeft = savedData.attemptsLeft;
            if (attemptsCountEl) attemptsCountEl.textContent = attemptsLeft;
            gameOver = true;
            lockBoard = true;

            renderBoard(savedData.deck || generateShuffledDeck(), true);

            if (savedData.wonDiscount) {
                showWinState(savedData.wonDiscount, true);
            } else {
                showLoseState(true);
            }
            return;
        }

        const deck = generateShuffledDeck();
        attemptsLeft = MAX_ATTEMPTS;
        if (attemptsCountEl) attemptsCountEl.textContent = attemptsLeft;
        gameOver = false;
        lockBoard = false;

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                date: today,
                attemptsLeft: attemptsLeft,
                finished: false,
                wonDiscount: null,
                deck: deck
            }));
        } catch (e) {
            // Ignora erro de storage
        }

        renderBoard(deck, false);
    }

    function renderBoard(deck, disabled) {
        memoryBoard.innerHTML = '';
        deck.forEach((discount, index) => {
            const card = document.createElement('div');
            card.classList.add('memory-card');
            if (disabled) card.style.opacity = '0.6';
            card.dataset.discount = discount;
            card.dataset.index = index;

            card.innerHTML = `
                <div class="memory-card-inner">
                    <div class="memory-card-front">
                        <span>LUIGIA</span>
                        <small>DESCONTO</small>
                    </div>
                    <div class="memory-card-back">
                        <strong>${discount}%</strong>
                        <span>DE DESCONTO</span>
                    </div>
                </div>
            `;

            if (!disabled) {
                card.addEventListener('click', () => handleCardClick(card));
            }
            memoryBoard.appendChild(card);
        });
    }

    function handleCardClick(card) {
        if (lockBoard || gameOver) return;
        if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            checkForMatch();
        }
    }

    function checkForMatch() {
        lockBoard = true;
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.discount === card2.dataset.discount;

        if (isMatch) {
            card1.classList.add('matched');
            card2.classList.add('matched');
            const wonDiscount = card1.dataset.discount;
            gameOver = true;

            saveDailyResult(true, wonDiscount);
            refreshMenuCardPrices();
            renderCartDrawer();
            setTimeout(() => showWinState(wonDiscount, false), 500);
        } else {
            attemptsLeft--;
            if (attemptsCountEl) attemptsCountEl.textContent = attemptsLeft;

            if (attemptsLeft <= 0) {
                gameOver = true;
                saveDailyResult(true, null);
                setTimeout(() => {
                    card1.classList.remove('flipped');
                    card2.classList.remove('flipped');
                    showLoseState(false);
                }, 900);
            } else {
                saveDailyResult(false, null);
                setTimeout(() => {
                    card1.classList.remove('flipped');
                    card2.classList.remove('flipped');
                    flippedCards = [];
                    lockBoard = false;
                }, 950);
            }
        }
    }

    function saveDailyResult(finished, wonDiscount) {
        try {
            const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            current.date = getTodayString();
            current.attemptsLeft = attemptsLeft;
            current.finished = finished;
            current.wonDiscount = wonDiscount;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
        } catch (e) {
            // Ignora erro de storage
        }
    }

    function showWinState(discount, alreadyPlayed) {
        if (resultBox) resultBox.classList.remove('hidden');
        if (couponContainer) couponContainer.classList.remove('hidden');
        if (resultTitle) {
            resultTitle.textContent = alreadyPlayed
                ? `Você já ganhou ${discount}% de desconto hoje`
                : `Parabéns! Você ganhou ${discount}% de desconto`;
        }
        if (resultMessage) {
            resultMessage.textContent = "O desconto já foi aplicado aos preços no cardápio e no carrinho.";
        }
        if (couponCodeEl) couponCodeEl.textContent = `LUIGIA${discount}`;
    }

    function showLoseState(alreadyPlayed) {
        if (resultBox) resultBox.classList.remove('hidden');
        if (couponContainer) couponContainer.classList.add('hidden');
        if (resultTitle) {
            resultTitle.textContent = alreadyPlayed
                ? "Tentativas esgotadas por hoje"
                : "Que pena, suas 3 tentativas acabaram";
        }
        if (resultMessage) {
            resultMessage.textContent = "Você não encontrou nenhum par hoje, mas nossa verdadeira pizza napolitana espera por você. Tente novamente amanhã.";
        }
    }

    if (copyCouponBtn) {
        copyCouponBtn.addEventListener('click', () => {
            const code = couponCodeEl.textContent;
            navigator.clipboard.writeText(code).then(() => {
                copyCouponBtn.textContent = 'COPIADO';
                setTimeout(() => {
                    copyCouponBtn.textContent = 'COPIAR';
                }, 2000);
            });
        });
    }

    updateCartBadge();
    renderCartDrawer();
    refreshMenuCardPrices();
    initMemoryGame();
});
