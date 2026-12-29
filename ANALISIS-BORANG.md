# Padanan borang dan aliran kes

Analisis ini berdasarkan lima templat Word dan e-mel sumber bertarikh 6 Mac 2024. E-mel menyenaraikan versi templat yang dihantar pada masa itu dan mengesahkan nama **Kertas Wujud Kesalahan P36**. Permintaan demo dan penghantaran URL dalam e-mel ialah konteks komunikasi asal.

## Lima kertas sumber

| Borang | Tujuan, pihak dan isi utama | Bila digunakan dalam aplikasi |
| --- | --- | --- |
| **KERTAS LTT P35.docx** | Pengerusi LTT No. 2 menentukan jenis pelanggaran. Kertas merangkumi profil, fakta, bukti, ulasan dan perakuan. Lampiran C merekod pemilihan laluan. Lampiran D ialah ruang penemuan wujud atau tidak wujud kesalahan bagi laluan P36. | Semua kes bermula di **Kertas LTT P35**. Sahkannya untuk memilih satu laluan. Lampiran D tersedia dalam pratonton P35 selepas penemuan P36 disahkan. Ia mengambil keputusan P36 yang sama. |
| **KERTAS WUJUD KESALAHAN P36.docx** | Pengerusi LTT No. 2 mempertimbangkan wujud atau tidak wujud satu kesalahan tatatertib. Kertas merujuk penentuan P35 dan mengandungi keputusan, draf surat pertuduhan dan akuan penerimaan. | Apabila laluan P36 dipilih. Selepas penemuan wujud disahkan, draf teks dibawa ke tab **Surat pertuduhan**. Penemuan tidak wujud menutup kes dalam demo. |
| **KERTAS PF P37.docx** | Pengerusi LTT No. 1 mempertimbangkan wujud atau tidak wujud kes prima facie, dengan keputusan, draf pertuduhan dan akuan penerimaan. | Apabila laluan P37 dipilih. Selepas penemuan wujud disahkan, tab **Surat pertuduhan** dibuka. Penemuan tidak wujud menutup kes dalam demo. |
| **KERTAS JATUH HUKUMAN P36.docx** | LTT No. 2 menimbang pertuduhan, representasi, ulasan serta perakuan dan merekod keputusan. Pakej templat termasuk surat keputusan dan akuan penerimaan keputusan. | Selepas pertuduhan dan penerimaan disahkan, diikuti semakan representasi. Kertas menggunakan fakta dan rekod terdahulu. Surat keputusan dan rayuan direkodkan selepas keputusan LTT. |
| **KERTAS JATUH HUKUMAN P37.docx** | Tujuan dan struktur sama seperti kertas hukuman P36. Tajuk, borang keputusan serta surat keputusan merujuk LTT No. 1. Perenggan 4.1 menyebut LTT No. 2. | Laluan sama pada peringkat penyampaian dan representasi, dengan kertas serta pratonton berlabel P37 dan LTT No. 1. Rujukan bercanggah dalam perenggan 4.1 perlu disahkan dengan pemilik templat. |

## Urutan yang diuji

```text
Maklumat pegawai + fakta dan bukti
                   |
Penentuan P35 oleh Pengerusi LTT No. 2, Lampiran C
    |                                     |
P36 · LTT No. 2                      P37 · LTT No. 1
Wujud kesalahan?                     Wujud prima facie?
    |                                     |
    +---- Tidak wujud → ditutup dalam demo
    |
    +---- Wujud → surat pertuduhan → bukti penerimaan
                           ↓
                  Sahkan status representasi
                           ↓
            Kertas Jatuh Hukuman ikut laluan
                           ↓
             Surat keputusan dan akuan terima
                           ↓
                  Rekod susulan rayuan
```

### Data dan peralihan

- **P35** memerlukan fakta kes dan rekod laluan, pengerusi, tarikh serta alasan. Ulasan dan perakuan disimpan bersama kertas.
- **Penemuan** memerlukan hasil, pengerusi, tarikh dan alasan. Keputusan P36 juga menjadi sumber Lampiran D. Selepas penemuan wujud, draf pertuduhan dibawa ke rekod penyampaian.
- **Pertuduhan** menyimpan rujukan, teks, tarikh surat, tarikh penerimaan dan bukti akuan. Tarikh penerimaan mendahului pengesahan peringkat representasi.
- **Representasi** menyimpan tarikh akhir yang disahkan, status dan ulasan. Jika diterima, tarikh serta ringkasan diperlukan. Jika tiada selepas tempoh yang disahkan, sistem semak bahawa tarikh akhir yang dimasukkan telah berlalu. Ulasan Ketua Bahagian dan Ketua Jabatan boleh diisi jika ada.
- **Keputusan LTT** menyimpan keputusan, alasan dan butiran hukuman jika berkenaan. **Makluman dan rayuan** menyimpan rujukan surat, tarikh keluaran dan penerimaan, bukti akuan serta susulan rayuan. Keputusan LTT disimpan sebelum bahagian ini dibuka.
- **Lampiran** A biasanya kenyataan perkhidmatan, B dan B1–B5 laporan serta bukti. C/D berubah mengikut kertas. P35 menggunakan C bagi penentuan dan D bagi penemuan P36. Kertas penemuan merujuk C bagi ulasan dan D bagi penentuan P35. Kertas hukuman merujuk C/D bagi pertuduhan/akuan, E bagi representasi dan F/G bagi ulasan. Aplikasi merakam kod dan rujukan dokumen.

### Perkara untuk disahkan bagi penggunaan rasmi

1. **Lampiran D dan kertas P36.** Versi ini menggunakan satu keputusan dengan dua paparan. Sahkan sama ada proses sebenar memerlukan dokumen diluluskan secara berasingan.
2. **Perenggan 4.1 P37.** Sahkan rujukan pihak berkuasa, sebab tajuk, borang keputusan dan surat P37 menyebut No. 1. Uji pemilihan panel untuk persekitaran organisasi sebenar.
3. **Tempoh dan jenis keputusan.** Templat menyebut 21 hari representasi dan 14 hari rayuan daripada penerimaan surat yang berkenaan. Aplikasi menyimpan tarikh akhir yang disahkan pengguna. Kandungan templat juga memaparkan senarai hukuman pada kedua-dua laluan. Dapatkan aturan semasa yang diluluskan sebelum mengautomasikan tempoh, pengecualian atau pilihan hukuman.
4. **Dokumen dan bukti rasmi.** Pratonton ialah draf HTML, termasuk akuan penerimaan dan Lampiran D. Sahkan templat Word, tandatangan, nombor fail rasmi, keperluan stor dokumen dan variasi bagi setiap hasil. Sejarah di demo merekod peralihan peringkat, tanpa identiti pengguna atau jejak audit formal.

