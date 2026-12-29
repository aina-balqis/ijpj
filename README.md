# Ruang Tatatertib

Versi bina semula menggunakan **React + Vite + shadcn/ui**, **Java Spring Boot** dan pangkalan data relasi. Aplikasi berjalan secara tempatan dengan data rekaan. Lihat [padanan lima borang](ANALISIS-BORANG.md).

## Cara paling mudah di Windows

1. Ekstrak ZIP. Buka folder yang ada `MULA.bat` dan `ruang-tatatertib.jar`.
2. Klik dua kali **MULA.bat**. Biarkan tetingkap terminal terbuka. Ia cuba guna `JAVA_HOME` dahulu, kemudian `java` daripada PATH. Java **21 atau lebih baharu** diperlukan.
3. Tunggu mesej Spring Boot bermula. Buka **http://127.0.0.1:3082** di Chrome atau Edge. Pilih **Isi contoh demo**, kemudian **Buka kes**. Database demo disimpan dalam folder `data` bersebelahan aplikasi.

Jika mahu mula melalui PowerShell, buka terminal di folder yang sama dan jalankan:

```powershell
java -jar ruang-tatatertib.jar
```

Gunakan alamat di atas walaupun demo Node.js terdahulu masih dibuka pada port 3080. Versi baharu mempunyai pangkalan data sendiri. Data daripada versi Node.js tidak dipindahkan secara automatik.

## Cuba aliran kes rekaan

1. Buka kes. Dalam **Fakta dan bukti**, masukkan kronologi seperti “Dua hari ketidakhadiran dilaporkan dalam kes latihan”. Klik **Simpan draf**.
2. Dalam **Kertas LTT P35** pilih laluan **P36**, isi nama pengerusi contoh, tarikh dan alasan. Klik **Rekod penentuan P35** dan sahkan.
3. Masukkan penemuan **Wujud**, tarikh selepas P35, alasan dan draf pertuduhan. Selepas disahkan, buka semula P35 dan cuba pilih Lampiran D dalam **Pratonton**.
4. Rekod rujukan pertuduhan, tarikh surat, tarikh diterima, teks dan rujukan akuan. Sahkan penyampaian.
5. Dalam **Representasi**, masukkan tarikh akhir, pilih **Diterima** dan isi tarikh serta ringkasan. Gunakan tarikh yang berurutan. Sahkan rekod.
6. Rekod keputusan yang disimulasikan dalam **Kertas Jatuh Hukuman P36**. Selepas itu, isi makluman keputusan serta susulan rayuan. Cuba **Pratonton** untuk cetak surat atau akuan penerimaan sebagai draf PDF.
7. Buka rekod rekaan lain dan cuba **P37**. Pilih **Tidak wujud** untuk menguji penutupan kes.

## Jika mahu edit kod

| Folder | Kandungan |
| --- | --- |
| `frontend` | React, Vite, CSS/Tailwind, komponen shadcn/ui dalam `src/components/ui`, borang dan pratonton |
| `backend` | Spring Boot, API, definisi medan dalam `forms.json`, pengesahan peringkat, pangkalan data dan sejarah |
| `data` | Fail H2 yang diwujudkan apabila JAR dijalankan |

Sediakan **Java 21+**, **Maven 3.9+**, **Node.js 24** dan capaian npm serta Maven Central untuk bina kod. VS Code atau IntelliJ boleh digunakan untuk edit.

Buka terminal pertama di `backend` dan jalankan:

```powershell
mvn.cmd spring-boot:run
```

Buka terminal kedua di `frontend`:

```powershell
npm.cmd ci
npm.cmd run dev
```

Gunakan URL yang dipaparkan oleh Vite. Permintaan `/api` diproksikan ke Spring Boot pada port 3082. Untuk bina JAR dengan frontend, jalankan `npm.cmd run build` di `frontend`, kemudian `mvn.cmd clean package` di `backend`. JAR dijana di `backend/target`.

## Profil PostgreSQL

H2 ialah pangkalan data lalai supaya demo berjalan tanpa pemasangan pelayan pangkalan data. Jika sudah ada PostgreSQL, cipta pangkalan data dan akaun yang dibenarkan mengurus jadual demo. Tetapkan tetapan berikut dalam PowerShell menggunakan nilai sebenar bagi persekitaran demo awak.

```powershell
$env:SPRING_PROFILES_ACTIVE = 'postgres'
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/tatatertib'
$env:DB_USER = 'tatatertib'
$env:DB_PASSWORD = Read-Host 'Kata laluan PostgreSQL'
java -jar ruang-tatatertib.jar
```

Penggunaan rasmi masih memerlukan kelulusan aliran dan templat, pengesahan identiti, kawalan akses mengikut kes, audit pengguna serta stor lampiran. Pratonton menggunakan salinan rekod peringkat yang telah disahkan, atau draf tersimpan jika masih dalam tindakan.

Rujukan binaan: [Spring Boot 3.5](https://docs.spring.io/spring-boot/3.5/system-requirements.html), [shadcn/ui untuk Vite](https://ui.shadcn.com/docs/installation/vite).

