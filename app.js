// file: app.js
// Mini Resto App - vanilla JS
// fitur: tambah menu, render menu, tambah ke pesanan, ubah jumlah, hapus, checkout (reset)

'use strict';

// contoh data awal supaya langsung nampak
let daftarMenu = [
  {
    id: 1,
    nama: "Nasi Goreng Spesial",
    harga: 20000,
    deskripsi: "Nasi goreng dengan telur, ayam, dan sambal.",
    foto: "img/nasgor.jpg"
  },
  {
    id: 2,
    nama: "Mie Ayam",
    harga: 15000,
    deskripsi: "Mie ayam pangsit, porsi sedang.",
    foto: "img/mie.jpg"
  }
];


let daftarPesanan = [];

// DOM nodes
const formMenu = document.getElementById('formMenu');
const inputNama = document.getElementById('nama');
const inputHarga = document.getElementById('harga');
const inputDeskripsi = document.getElementById('deskripsi');
const inputFoto = document.getElementById('foto');

const menuList = document.getElementById('menuList');
const orderList = document.getElementById('orderList');
const totalHarga = document.getElementById('totalHarga');
const checkoutBtn = document.getElementById('checkoutBtn');

// render daftar menu
function renderMenu(){
  menuList.innerHTML = '';

  if(daftarMenu.length === 0){
    menuList.innerHTML = '<p class="text-gray-500">Belum ada menu. Tambah menu dulu ya!</p>';
    return;
  }

  daftarMenu.forEach(m => {
    const card = document.createElement('div');
    card.className = 'menu-card bg-white rounded-lg shadow overflow-hidden flex flex-col';

    card.innerHTML = `
      <img src="${m.foto}" alt="${escapeHtml(m.nama)}" />
      <div class="p-3 flex-1 flex flex-col">
        <div class="flex justify-between items-start">
          <h3 class="font-semibold text-lg">${escapeHtml(m.nama)}</h3>
          <p class="font-bold text-sky-600">Rp ${numberFormat(m.harga)}</p>
        </div>
        <p class="text-sm text-gray-500 mt-2 flex-1">${escapeHtml(m.deskripsi || '-')}</p>
        <div class="mt-3">
          <button data-id="${m.id}" class="addBtn w-full py-2 rounded text-white" style="background-color:#10b981">Tambah ke Pesanan</button>
        </div>
      </div>
    `;

    menuList.appendChild(card);
  });

  // pasang listener untuk semua tombol "Tambah ke Pesanan"
  document.querySelectorAll('.addBtn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(e.currentTarget.dataset.id);
      const menu = daftarMenu.find(x => x.id === id);
      if(menu) tambahPesanan(menu);
    });
  });
}

// render pesanan
function renderPesanan(){
  orderList.innerHTML = '';

  if(daftarPesanan.length === 0){
    orderList.innerHTML = '<li class="py-2 text-gray-500">Belum ada pesanan.</li>';
    totalHarga.textContent = '';
    return;
  }

  let total = 0;

  daftarPesanan.forEach(item => {
    const li = document.createElement('li');
    li.className = 'py-3 flex justify-between items-center';

    li.innerHTML = `
      <div>
        <p class="font-semibold">${escapeHtml(item.nama)}</p>
        <p class="text-sm text-gray-500">Rp ${numberFormat(item.harga)} × ${item.jumlah}</p>
      </div>
      <div class="flex gap-2 items-center">
        <button data-id="${item.id}" data-action="decrease" class="px-2 py-1 rounded border">-</button>
        <button data-id="${item.id}" data-action="increase" class="px-2 py-1 rounded border">+</button>
        <button data-id="${item.id}" data-action="delete" class="px-2 py-1 rounded border text-red-600">Hapus</button>
      </div>
    `;

    orderList.appendChild(li);

    total += item.harga * item.jumlah;
  });

  // pasang listener pada tombol di list pesanan (event delegation lebih efisien,
  // tapi untuk sederhana kita pilih menambahkan event per tombol)
  orderList.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = Number(e.currentTarget.dataset.id);
      const action = e.currentTarget.dataset.action;
      if(action === 'increase') ubahJumlah(id, 1);
      if(action === 'decrease') ubahJumlah(id, -1);
      if(action === 'delete') hapusPesanan(id);
    });
  });

  totalHarga.textContent = `Total: Rp ${numberFormat(total)}`;
}

// tambah pesanan (jika sudah ada -> tambah jumlah)
function tambahPesanan(menu){
  const found = daftarPesanan.find(p => p.id === menu.id);
  if(found){
    found.jumlah += 1;
  } else {
    daftarPesanan.push({ id: menu.id, nama: menu.nama, harga: menu.harga, jumlah: 1 });
  }
  renderPesanan();
}

// ubah jumlah
function ubahJumlah(id, delta){
  const p = daftarPesanan.find(x => x.id === id);
  if(!p) return;
  p.jumlah += delta;
  if(p.jumlah <= 0){
    hapusPesanan(id);
  } else {
    renderPesanan();
  }
}

// hapus pesanan
function hapusPesanan(id){
  daftarPesanan = daftarPesanan.filter(x => x.id !== id);
  renderPesanan();
}

// event submit form tambah menu
formMenu.addEventListener('submit', function(e){
  e.preventDefault();

  const nama = inputNama.value.trim();
  const harga = parseInt(inputHarga.value, 10);
  const deskripsi = inputDeskripsi.value.trim();
  const foto = inputFoto.value.trim() || 'https://via.placeholder.com/600x400?text=No+Image';

  if(!nama || isNaN(harga) || harga <= 0){
    alert('Nama dan harga harus diisi dengan benar!');
    return;
  }

  const newMenu = {
    id: generateId(),
    nama,
    harga,
    deskripsi,
    foto
  };

  daftarMenu.push(newMenu);
  formMenu.reset();
  renderMenu();
});

// checkout -> contoh sederhana: tampil alert dan reset pesanan
checkoutBtn.addEventListener('click', function(){
  if(daftarPesanan.length === 0){
    alert('Belum ada pesanan untuk di-checkout.');
    return;
  }
  const total = daftarPesanan.reduce((s, p) => s + p.harga * p.jumlah, 0);
  alert(`Terima kasih! Total pembelian: Rp ${numberFormat(total)}.\nPesanan akan diproses.`);
  daftarPesanan = [];
  renderPesanan();
});

// util: format number
function numberFormat(num){
  return Number(num).toLocaleString('id-ID');
}

// util: escape html simple
function escapeHtml(str){
  if(!str) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;');
}

// util: generate id sederhana
function generateId(){
  return Date.now() + Math.floor(Math.random() * 1000);
}

// initial render
renderMenu();
renderPesanan();
