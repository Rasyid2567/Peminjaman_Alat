const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./db.js");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "frontend")));

// ALAT
app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM alat');
        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data alat' });
    }
});

app.get('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID alat harus berupa bilangan bulat positif' });

    try {
        const result = await pool.query('SELECT * FROM alat WHERE id_alat = $1', [id]);
        if (!result.rows.length)
            return res.status(404).json({ message: 'alat tidak ditemukan' });

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data alat' });
    }
});

app.post('/api/alat', async (req, res) => {
    const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
    if (!nama_alat || !kondisi || !stok || !lokasi)
        return res.status(400).json({ message: 'Data alat tidak valid' });

    try {
        const result = await pool.query(
            `INSERT INTO alat (id_kategori, nama_alat, kondisi, stok, lokasi)
            VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [id_kategori, nama_alat.trim(), kondisi.trim(), stok, lokasi.trim()]
        );
        res.status(201).json({ message: 'alat berhasil ditambahkan', data: result.rows[0] });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat menambahkan alat' });
    }
});

app.put('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID alat tidak valid' });

    try {
        const result = await pool.query(
            `UPDATE alat SET id_kategori=$1, nama_alat=$2, kondisi=$3, stok=$4, lokasi=$5
            WHERE id_alat=$6 RETURNING *`,
            [id_kategori, nama_alat.trim(), kondisi.trim(), stok, lokasi.trim(), id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'alat tidak ditemukan' });

        res.status(200).json({ message: 'alat berhasil diperbarui', data: result.rows[0] });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat memperbarui alat' });
    }
});

app.delete('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID alat tidak valid' });

    try {
        const result = await pool.query(
            'DELETE FROM alat WHERE id_alat=$1 RETURNING *', [id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'Alat tidak ditemukan' });

        res.status(200).json({ message: 'Alat berhasil dihapus' });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat menghapus alat! Alat masih berada dalam peminjaman' });
    }
});

// KATEGORI
app.get('/api/kategori', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM kategori_alat');
        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data kategori' });
    }
});

app.get('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID kategori harus berupa bilangan bulat positif' });

    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat WHERE id_kategori=$1', [id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'kategori tidak ditemukan' });

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data kategori' });
    }
});

app.post('/api/kategori', async (req, res) => {
    const { nama_kategori, deskripsi } = req.body;
    if (!nama_kategori)
        return res.status(400).json({ message: 'Nama kategori harus diisi' });

    try {
        const result = await pool.query(
            `INSERT INTO kategori_alat (nama_kategori, deskripsi)
            VALUES ($1, $2) RETURNING *`,
            [nama_kategori.trim(), deskripsi || '']
        );
        res.status(201).json({ message: 'Kategori berhasil ditambahkan', data: result.rows[0] });
    } catch (error) {
        console.error(error.message); 
        res.status(500).json({ message: 'Terjadi kesalahan saat menambahkan kategori' });
    }
});

app.put('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { nama_kategori, deskripsi } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID kategori tidak valid' });

    if (!nama_kategori)
        return res.status(400).json({ message: 'Nama kategori harus diisi' });

    try {
        const result = await pool.query(
            `UPDATE kategori_alat SET nama_kategori=$1, deskripsi=$2
            WHERE id_kategori=$3 RETURNING *`,
            [nama_kategori.trim(), deskripsi || '', id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'Kategori tidak ditemukan' });

        res.status(200).json({ message: 'Kategori berhasil diperbarui', data: result.rows[0] });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengedit kategori' });
    }
});

app.delete('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID kategori tidak valid' });

    try {
        const result = await pool.query(
            'DELETE FROM kategori_alat WHERE id_kategori=$1 RETURNING *', [id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'Kategori tidak ditemukan' });

        res.status(200).json({ message: 'Kategori berhasil dihapus' });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat menghapus kategori' });
    }
});

// PEMINJAMAN
app.get('/api/peminjaman', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                peminjaman.*,
                alat.nama_alat
            FROM peminjaman
            LEFT JOIN alat 
                ON peminjaman.id_alat = alat.id_alat
            ORDER BY peminjaman.id_peminjaman ASC
        `);

        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data peminjaman'
        });
    }
});

app.get('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID peminjaman harus berupa bilangan bulat positif' });

    try {
        const result = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman=$1', [id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'peminjaman tidak ditemukan' });

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data peminjaman' });
    }
});

app.post('/api/peminjaman', async (req, res) => {
    const {
        id_alat,
        nama_peminjam,
        kelas,
        tanggal_pinjam,
        tanggal_kembali,
        jumlah,
        status
    } = req.body;

    // Validasi data
    const idAlat = Number(id_alat);
    const jumlahPinjam = Number(jumlah);

    if (
        !Number.isSafeInteger(idAlat) || idAlat <= 0 ||
        !nama_peminjam ||
        !kelas ||
        !tanggal_pinjam ||
        !Number.isSafeInteger(jumlahPinjam) || jumlahPinjam <= 0 ||
        !status
    ) {
        return res.status(400).json({
            message: 'Data pinjaman tidak valid'
        });
    }

    try {
        // Periksa apakah ID alat tersedia
        const cekAlat = await pool.query(
            'SELECT id_alat FROM alat WHERE id_alat = $1',
            [idAlat]
        );

        if (cekAlat.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }

        // Simpan data peminjaman
        const result = await pool.query(
            `INSERT INTO peminjaman
            (id_alat, nama_peminjam, kelas, tanggal_pinjam,
            tanggal_kembali, jumlah, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                idAlat,
                nama_peminjam.trim(),
                kelas.trim(),
                tanggal_pinjam,
                tanggal_kembali || null,
                jumlahPinjam,
                status
            ]
        );

        res.status(201).json({
            message: 'Peminjaman berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('GAGAL MENAMBAHKAN PEMINJAMAN:', error.message);

        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan peminjaman'
        });
    }
});

app.put('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0)
        return res.status(400).json({ message: 'ID peminjaman tidak valid' });

    try {
        const result = await pool.query(
            `UPDATE peminjaman SET id_alat=$1, nama_peminjam=$2, kelas=$3,
            tanggal_pinjam=$4, tanggal_kembali=$5, jumlah=$6, status=$7
            WHERE id_peminjaman=$8 RETURNING *`,
            [id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status, id]
        );

        if (!result.rows.length)
            return res.status(404).json({ message: 'peminjaman tidak ditemukan' });

        res.status(200).json({ message: 'peminjaman berhasil diperbarui', data: result.rows[0] });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Terjadi kesalahan saat memperbarui peminjam' });
    }
});

// MENJALANKAN SERVER
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});
