// Mengambil data keranjang dari localStorage agar tersimpan antarhalaman
let keranjang = JSON.parse(localStorage.getItem('keranjangJibrilStore')) || [];

// Format angka ke Rupiah
function formatRupiah(angka) {
    return 'Rp' + angka.toLocaleString('id-ID');
}

// Menampilkan notifikasi toast modern di pojok kanan bawah
function tampilkanToast(pesan) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = pesan;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

// 1. Tombol Beli: Menambahkan produk ke keranjang
function tambahKeKeranjang(namaProduk, harga) {
    const itemAda = keranjang.find(item => item.nama === namaProduk);
    
    if (itemAda) {
        itemAda.jumlah += 1;
    } else {
        keranjang.push({
            nama: namaProduk,
            harga: harga,
            jumlah: 1
        });
    }

    simpanDanUpdateUI();
    tampilkanToast(`🛒 "${namaProduk}" ditambahkan ke keranjang!`);
}

// Reset seluruh isi keranjang
function resetKeranjang() {
    keranjang = [];
    simpanDanUpdateUI();
    tampilkanToast('🗑️ Keranjang belanja dikosongkan.');
}

// Simpan ke localStorage dan perbarui tampilan UI
function simpanDanUpdateUI() {
    localStorage.setItem('keranjangJibrilStore', JSON.stringify(keranjang));
    updateTampilanKeranjang();
    if (document.getElementById('orderForm')) {
        hitungTotalForm();
    }
}

// 2. Jumlah Keranjang & Preview Total
function updateTampilanKeranjang() {
    const totalItem = keranjang.reduce((total, item) => total + item.jumlah, 0);
    const totalHargaKeranjang = keranjang.reduce((total, item) => total + (item.harga * item.jumlah), 0);

    // Update badge pada navigasi di semua halaman
    const navBadge = document.getElementById('nav-cart-badge');
    if (navBadge) {
        navBadge.textContent = totalItem;
    }

    // Update jumlah item
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = totalItem;
    }

    // Update total sementara di halaman produk
    const cartTotalPreview = document.getElementById('cart-total-preview');
    if (cartTotalPreview) {
        cartTotalPreview.textContent = formatRupiah(totalHargaKeranjang);
    }

    // Update rincian item di halaman kontak
    const cartItemsList = document.getElementById('cart-items-list');
    if (cartItemsList) {
        if (keranjang.length === 0) {
            cartItemsList.innerHTML = '<li>Belum ada produk dipilih dari katalog.</li>';
        } else {
            cartItemsList.innerHTML = keranjang.map(item => 
                `<li>${item.nama} (${item.jumlah}x) — <strong>${formatRupiah(item.harga * item.jumlah)}</strong></li>`
            ).join('');
        }
    }
}

// 3. Total Harga: Menghitung gabungan keranjang + pilihan langsung di form
function hitungTotalForm() {
    const selectProduk = document.getElementById('pilihProduk');
    const inputJumlah = document.getElementById('jumlahBeli');
    const displayTotal = document.getElementById('totalHargaDisplay');

    if (!selectProduk || !inputJumlah || !displayTotal) return 0;

    const hargaSatuanForm = parseInt(selectProduk.value) || 0;
    const jumlahForm = parseInt(inputJumlah.value) || 0;
    const subtotalForm = hargaSatuanForm * jumlahForm;

    const subtotalKeranjang = keranjang.reduce((total, item) => total + (item.harga * item.jumlah), 0);
    const grandTotal = subtotalKeranjang + subtotalForm;

    displayTotal.textContent = formatRupiah(grandTotal);
    return grandTotal;
}

// 4. Validasi Form & 5. Notifikasi Konfirmasi Pesanan
document.addEventListener('DOMContentLoaded', () => {
    updateTampilanKeranjang();
    hitungTotalForm();

    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function(event) {
            event.preventDefault();

            const nama = document.getElementById('namaPembeli').value.trim();
            const nomorHp = document.getElementById('nomorHp').value.trim();
            const alamat = document.getElementById('alamatPengiriman').value.trim();
            const selectProduk = document.getElementById('pilihProduk');
            const hargaProdukForm = parseInt(selectProduk.value) || 0;
            const namaProdukForm = selectProduk.options[selectProduk.selectedIndex].getAttribute('data-nama');
            const jumlahForm = parseInt(document.getElementById('jumlahBeli').value) || 0;
            const totalBayar = hitungTotalForm();

            // Validasi input wajib
            if (nama === '') {
                alert('⚠️ Nama pembeli tidak boleh kosong!');
                document.getElementById('namaPembeli').focus();
                return;
            }

            if (nomorHp === '') {
                alert('⚠️ Nomor HP tidak boleh kosong!');
                document.getElementById('nomorHp').focus();
                return;
            }

            if (alamat === '') {
                alert('⚠️ Alamat pengiriman tidak boleh kosong!');
                document.getElementById('alamatPengiriman').focus();
                return;
            }

            if (totalBayar <= 0) {
                alert('⚠️ Silakan pilih minimal 1 produk terlebih dahulu!');
                return;
            }

            // Susun daftar produk yang dipesan
            let daftarPesanan = keranjang.map(item => `${item.nama} (${item.jumlah}x)`);
            if (hargaProdukForm > 0 && jumlahForm > 0) {
                daftarPesanan.push(`${namaProdukForm} (${jumlahForm}x)`);
            }

            // Tampilkan kotak notifikasi konfirmasi pesanan
            const notifBox = document.getElementById('notifikasiPesanan');
            notifBox.style.display = 'block';
            notifBox.innerHTML = `
                <strong>✅ Pesanan Berhasil Dikonfirmasi — JIBRIL STORE</strong><br><br>
                Terima kasih, <strong>${nama}</strong> (${nomorHp}).<br>
                <strong>Produk Dipesan:</strong> ${daftarPesanan.join(', ')}<br>
                <strong>Alamat Pengiriman:</strong> ${alamat}<br>
                <strong>Total Pembayaran:</strong> ${formatRupiah(totalBayar)}<br><br>
                <em>Pesanan Anda telah dicatat dan sedang diproses oleh tim JIBRIL STORE.</em>
            `;

            tampilkanToast('🎉 Pesanan berhasil dikonfirmasi!');

            // Bersihkan form dan keranjang setelah checkout
            orderForm.reset();
            keranjang = [];
            simpanDanUpdateUI();
        });
    }
});
