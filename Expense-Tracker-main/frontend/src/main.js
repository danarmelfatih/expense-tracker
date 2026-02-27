// ─── API ──────────────────────────────────────────────────────────────────────

async function getExpenses() {
  const data = await fetch("http://localhost:3000/api/expenses", { method: "GET" })
  const dataObj = await data.json()
  console.log(dataObj)
  return dataObj
}

// ─── State ────────────────────────────────────────────────────────────────────

let editingId = null      // null = mode tambah, ada isinya = mode edit
let deleteTargetId = null // id yang akan dihapus

// ─── Render list ──────────────────────────────────────────────────────────────

const listExpenses = document.getElementById("expense-list")

// Sebelumnya: li.textContent saja
// Sekarang: ditambah tombol Edit & Hapus di tiap item
function renderExpenseList(item) {
  const li = document.createElement("li")
  li.className = "expense-item"
  li.dataset.id = item.id

  // CATATAN: field dari backend pakai "deskripsi" dan "jumlah" (bukan description/amount)
  li.innerHTML = `
    <span class="expense-text">${item.deskripsi} | Rp ${Number(item.jumlah).toLocaleString("id-ID")}</span>
    <div class="expense-actions">
      <button class="btn-edit"   data-id="${item.id}">✏️ Edit</button>
      <button class="btn-delete" data-id="${item.id}" data-deskripsi="${item.deskripsi}">🗑️ Hapus</button>
    </div>
  `

  listExpenses.appendChild(li)
}

async function render() {
  listExpenses.innerHTML = "" // kosongkan dulu sebelum render ulang

  const listPengeluaranBE = await getExpenses()
  console.log("array", listPengeluaranBE.data.pengeluaran)

  for (let index = 0; index < listPengeluaranBE.data.pengeluaran.length; index++) {
    renderExpenseList(listPengeluaranBE.data.pengeluaran[index])
  }

  // Pasang event listener ke tombol setelah render selesai
  pasangEventTombol()
}

// ─── Event tombol Edit & Delete ───────────────────────────────────────────────

// Dipanggil setiap kali render() selesai karena tombol baru saja dibuat
function pasangEventTombol() {
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => openEditForm(btn.dataset.id))
  })

  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () =>
      openDeleteModal(btn.dataset.id, btn.dataset.deskripsi)
    )
  })
}

// ─── EDIT ─────────────────────────────────────────────────────────────────────

async function openEditForm(id) {
  // Ambil data item dari backend berdasarkan id
  const res = await fetch(`http://localhost:3000/api/expenses/${id}`)
  const result = await res.json()
  const item = result.data

  // Simpan id yang sedang diedit
  editingId = id

  // Isi form dengan data yang ada
  document.getElementById("input-deskripsi").value = item.deskripsi
  document.getElementById("input-jumlah").value    = item.jumlah
  document.getElementById("input-kategori").value  = item.kategori
  document.getElementById("input-tanggal").value   = item.tanggal.split("T")[0]

  // Ganti judul & tombol ke mode Edit
  document.getElementById("form-title").textContent        = "✏️ Edit Pengeluaran"
  document.getElementById("btn-submit").textContent        = "Update"
  document.getElementById("btn-cancel-edit").style.display = "inline-block"

  // Scroll ke form
  document.getElementById("form-title").scrollIntoView({ behavior: "smooth" })
}

function cancelEdit() {
  editingId = null

  // Kosongkan form
  document.getElementById("input-deskripsi").value = ""
  document.getElementById("input-jumlah").value    = ""
  document.getElementById("input-kategori").value  = ""
  document.getElementById("input-tanggal").value   = ""

  // Kembalikan ke mode Tambah
  document.getElementById("form-title").textContent        = "Tambah Pengeluaran"
  document.getElementById("btn-submit").textContent        = "Simpan"
  document.getElementById("btn-cancel-edit").style.display = "none"
}

// ─── SUBMIT (Tambah atau Update) ──────────────────────────────────────────────

async function handleSubmit() {
  const deskripsi = document.getElementById("input-deskripsi").value.trim()
  const jumlah    = parseInt(document.getElementById("input-jumlah").value)
  const kategori  = document.getElementById("input-kategori").value.trim()
  const tanggal   = document.getElementById("input-tanggal").value

  if (!deskripsi || !jumlah || !kategori || !tanggal) {
    alert("Semua field harus diisi!")
    return
  }

  const payload = { deskripsi, jumlah, kategori, tanggal }

  if (editingId) {
    // Mode EDIT → PUT
    await fetch(`http://localhost:3000/api/expenses/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    cancelEdit()
  } else {
    // Mode TAMBAH → POST
    await fetch("http://localhost:3000/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
  }

  render() // refresh list
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

function openDeleteModal(id, deskripsi) {
  deleteTargetId = id
  document.getElementById("delete-item-name").textContent = deskripsi
  document.getElementById("modal-delete").style.display   = "flex"
}

function closeDeleteModal() {
  deleteTargetId = null
  document.getElementById("modal-delete").style.display = "none"
}

async function confirmDelete() {
  await fetch(`http://localhost:3000/api/expenses/${deleteTargetId}`, {
    method: "DELETE",
  })
  closeDeleteModal()
  render()
}

// ─── Pasang event tombol form & modal ─────────────────────────────────────────

document.getElementById("btn-submit").addEventListener("click", handleSubmit)
document.getElementById("btn-cancel-edit").addEventListener("click", cancelEdit)
document.getElementById("btn-confirm-delete").addEventListener("click", confirmDelete)
document.getElementById("btn-cancel-modal").addEventListener("click", closeDeleteModal)

// ─── Jalankan pertama kali ────────────────────────────────────────────────────

render()