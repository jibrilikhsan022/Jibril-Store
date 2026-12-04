const STORAGE_KEY = 'jibril_store_cart';

function ambilKeranjang() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function simpanKeranjang(keranjang) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keranjang));
    updateTampilanKeranjang();
}

function formatRupiah(angka) {
    return 'Rp' + angka.toLocaleString('id-ID');
}

function tampilkanToast(pesan) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = pesan;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2600);
}

function tambahKeKeranjang(namaProduk, harga) {
    const keranjang = ambilKeranjang();
    const indeks = keranjang.findIndex(item => item.nama === namaProduk);

    if (indeks !== -1) {
        keranjang[indeks].jumlah += 1;
    } else {
        keranjang.push({ nama: namaProduk, harga: harga, jumlah: 1 });
    }

    simpanKeranjang(keranjang);
    tampilkanToast(`✅ ${namaProduk} ditambahkan ke keranjang!`);
}

function ubahJumlah(indeks, perubahan) {
    const keranjang = ambilKeranjang();
    if (!keranjang[indeks]) return;

    keranjang[indeks].jumlah += perubahan;
    if (keranjang[indeks].jumlah <= 0) {
        keranjang.splice(indeks, 1);
    }

    simpanKeranjang(keranjang);
}

function resetKeranjang() {
    localStorage.removeItem(STORAGE_KEY);
    updateTampilanKeranjang();
    tampilkanToast('🗑️ Keranjang berhasil dikosongkan.');
}

function updateTampilanKeranjang() {
    const keranjang = ambilKeranjang();
    let totalItem = 0;
    let totalHarga = 0;

    keranjang.forEach(item => {
        totalItem += item.jumlah;
        totalHarga += item.harga * item.jumlah;
    });

    // Update badge navbar
    const navBadge = document.getElementById('nav-cart-badge');
    if (navBadge) navBadge.textContent = totalItem;

    // Update bar ringkasan di Produk.html
    const cartCount = document.getElementById('cart-count');
    const cartTotalPreview = document.getElementById('cart-total-preview');
    if (cartCount) cartCount.textContent = totalItem;
    if (cartTotalPreview) cartTotalPreview.textContent = formatRupiah(totalHarga);

    // Update daftar checkout di Kontak.html
    const checkoutList = document.getElementById('checkout-cart-list');
    const checkoutTotal = document.getElementById('checkout-total-price');

    if (checkoutList && checkoutTotal) {
        checkoutTotal.textContent = formatRupiah(totalHarga);

        if (keranjang.length === 0) {
            checkoutList.innerHTML = '<p class="empty-cart-msg">Keranjang masih kosong. Silakan pilih produk di halaman Produk terlebih dahulu.</p>';
        } else {
            checkoutList.innerHTML = keranjang.map((item, idx) => `
                <div class="cart-row">
                    <div class="cart-row-info">
                        <h4>${item.nama}</h4>
                        <span>${formatRupiah(item.harga)} x ${item.jumlah} = <strong>${formatRupiah(item.harga * item.jumlah)}</strong></span>
                    </div>
                    <div class="qty-controls">
                        <button type="button" class="qty-btn" onclick="ubahJumlah(${idx}, -1)">-</button>
                        <strong>${item.jumlah}</strong>
                        <button type="button" class="qty-btn" onclick="ubahJumlah(${idx}, 1)">+</button>
                    </div>
                </div>
            `).join('');
        }
    }
}

function prosesPesanan(event) {
    event.preventDefault();
    const keranjang = ambilKeranjang();

    if (keranjang.length === 0) {
        alert('Keranjang belanja masih kosong! Silakan pilih produk di halaman Produk terlebih dahulu.');
        return;
    }

    const nama = document.getElementById('nama').value.trim();
    const telepon = document.getElementById('telepon').value.trim();
    const motor = document.getElementById('motor').value.trim();
    const alamat = document.getElementById('alamat').value.trim();
    const pembayaran = document.getElementById('pembayaran').value;

    let totalBayar = 0;
    const rincianProduk = keranjang.map(item => {
        const subtotal = item.harga * item.jumlah;
        totalBayar += subtotal;
        return `<li>${item.nama} (${item.jumlah}x) - ${formatRupiah(subtotal)}</li>`;
    }).join('');

    const receiptBox = document.getElementById('order-receipt');
    receiptBox.style.display = 'block';
    receiptBox.innerHTML = `
        <h3>✅ Pesanan Berhasil Diterima!</h3>
        <p style="margin: 0.5rem 0;">Terima kasih, <strong>${nama}</strong>. Pesanan sparepart untuk motor <strong>${motor}</strong> sedang diproses.</p>
        <ul style="margin: 0.5rem 0 0.75rem 1.25rem;">${rincianProduk}</ul>
        <p><strong>Total Pembayaran:</strong> ${formatRupiah(totalBayar)} (${pembayaran})</p>
        <p><strong>No. WA:</strong> ${telepon} | <strong>Alamat:</strong> ${alamat}</p>
    `;

    localStorage.removeItem(STORAGE_KEY);
    updateTampilanKeranjang();
    document.getElementById('order-form').reset();
    tampilkanToast('🎉 Pesanan berhasil dikirim!');
}

document.addEventListener('DOMContentLoaded', updateTampilanKeranjang);
