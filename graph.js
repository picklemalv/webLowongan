var SKENARIO = [
  { algo: "linear", kasus: "best",   nama: "Linear Best",   warna: "#f08080", dash: [] },
  { algo: "linear", kasus: "dicari", nama: "Linear Dicari", warna: "#e03030", dash: [] },
  { algo: "linear", kasus: "worst",  nama: "Linear Worst",  warna: "#8b0000", dash: [] },
  { algo: "binary", kasus: "best",   nama: "Binary Best",   warna: "#7fb2f0", dash: [6, 3] },
  { algo: "binary", kasus: "dicari", nama: "Binary Dicari", warna: "#2060e0", dash: [6, 3] },
  { algo: "binary", kasus: "worst",  nama: "Binary Worst",  warna: "#00008b", dash: [6, 3] }
];

// seri = [{nama, warna, dash, nilai:[ms,...]}, ...]
function gambarGrafik(idCanvas, judul, xs, seri) {
  var c = document.getElementById(idCanvas);
  var tinggiGrafik = 320;
  var tinggiBaris = 22;
  c.height = tinggiGrafik + (seri.length + 2) * tinggiBaris;
  var g = c.getContext("2d");
  var kiri = 90, bawah = 40, atas = 45, kanan = 20;
  var lebar = c.width - kiri - kanan;
  var tinggi = tinggiGrafik - atas - bawah;

  var maks = 0;
  for (var s = 0; s < seri.length; s++)
    for (var i = 0; i < xs.length; i++)
      if (seri[s].nilai[i] > maks) maks = seri[s].nilai[i];
  if (maks == 0) maks = 1;

  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.font = "11px Arial";
  g.fillStyle = "black";
  g.textAlign = "center";
  g.fillText(judul, c.width / 2, 15);
  g.fillText("n (jumlah data)", kiri + lebar / 2, tinggiGrafik - 5);
  g.textAlign = "left";
  g.fillText("waktu (ms)", 5, 25);

  g.textAlign = "right";
  for (var t = 0; t <= 4; t++) {
    var nilai = maks / 4 * t;
    var py = atas + tinggi - nilai / maks * tinggi;
    g.strokeStyle = "#ddd";
    g.beginPath(); g.moveTo(kiri, py); g.lineTo(kiri + lebar, py); g.stroke();
    g.fillStyle = "black";
    g.fillText(nilai.toFixed(6), kiri - 5, py + 4);
  }

  g.strokeStyle = "black";
  g.beginPath();
  g.moveTo(kiri, atas);
  g.lineTo(kiri, atas + tinggi);
  g.lineTo(kiri + lebar, atas + tinggi);
  g.stroke();

  var xMin = xs[0], xMax = xs[xs.length - 1];
  function posX(x) { return kiri + (x - xMin) / (xMax - xMin) * lebar; }

  g.textAlign = "center";
  g.fillStyle = "black";
  for (var i = 0; i < xs.length; i++) g.fillText(xs[i], posX(xs[i]), atas + tinggi + 15);

  for (var s = 0; s < seri.length; s++) {
    var d = seri[s];
    g.strokeStyle = d.warna;
    g.fillStyle = d.warna;
    g.lineWidth = 2;
    g.setLineDash(d.dash);
    g.beginPath();
    for (var i = 0; i < xs.length; i++) {
      var py = atas + tinggi - d.nilai[i] / maks * tinggi;
      if (i == 0) g.moveTo(posX(xs[i]), py); else g.lineTo(posX(xs[i]), py);
    }
    g.stroke();
    g.setLineDash([]);
    for (var i = 0; i < xs.length; i++) {
      var py = atas + tinggi - d.nilai[i] / maks * tinggi;
      g.fillRect(posX(xs[i]) - 3, py - 3, 6, 6);
    }
  }
  g.lineWidth = 1;

  g.textAlign = "left";
  var lx = kiri;
  for (var s = 0; s < seri.length; s++) {
    g.fillStyle = seri[s].warna;
    g.fillRect(lx, 25, 10, 10);
    g.fillText(seri[s].nama, lx + 14, 34);
    lx += 100;
  }

  var y0 = tinggiGrafik + 5;
  var kolomLabel = 100;
  var lebarKolom = (c.width - kolomLabel - 5) / xs.length;
  g.strokeStyle = "#999";
  for (var b = 0; b <= seri.length + 1; b++) {
    g.beginPath();
    g.moveTo(5, y0 + b * tinggiBaris);
    g.lineTo(c.width - 5, y0 + b * tinggiBaris);
    g.stroke();
  }
  g.textAlign = "left";
  g.fillStyle = "black"; g.fillText("n", 10, y0 + 15);
  for (var s = 0; s < seri.length; s++) {
    g.fillStyle = seri[s].warna;
    g.fillText(seri[s].nama + " (ms)", 10, y0 + (s + 1) * tinggiBaris + 15);
  }
  g.textAlign = "center";
  for (var i = 0; i < xs.length; i++) {
    var tx = kolomLabel + lebarKolom * i + lebarKolom / 2;
    g.fillStyle = "black"; g.fillText(xs[i], tx, y0 + 15);
    for (var s = 0; s < seri.length; s++) {
      g.fillStyle = seri[s].warna;
      g.fillText(seri[s].nilai[i].toFixed(6), tx, y0 + (s + 1) * tinggiBaris + 15);
    }
  }
}

// Rata-rata waktu per pencarian dalam MILISEKON.
// Ulangan dicari otomatis agar tiap putaran >= 10 ms (timer browser hanya akurat 0.1 ms),
// lalu diambil median dari 5 putaran.
function ukur(algo, arr, id) {
  for (var i = 0; i < 200; i++) algo(arr, id);          // pemanasan (JIT)

  var ulang = 1;
  while (true) {                                        // kalibrasi jumlah ulangan
    var t0 = performance.now();
    for (var i = 0; i < ulang; i++) algo(arr, id);
    if (performance.now() - t0 >= 10) break;
    ulang *= 2;
  }

  var putaran = [];
  for (var p = 0; p < 5; p++) {
    var mulai = performance.now();
    for (var i = 0; i < ulang; i++) algo(arr, id);
    putaran.push((performance.now() - mulai) / ulang);
  }
  putaran.sort(function (a, b) { return a - b; });      // sort hanya untuk median hasil ukur
  return putaran[2];
}
// Dijalankan setiap kali tombol Cari diklik (listener terpisah, app.js tidak diubah)
document.getElementById("tombolCari").addEventListener("click", function () {
  if (data.length == 0) return;                      // alert sudah ditampilkan app.js
  var teks = document.getElementById("jobId").value;
  var id = Number(teks);
  if (teks == "" || isNaN(id)) return;

  var pilihan = document.getElementById("algo").value;

  // posisi job_id yang dicari di dataset (-1 jika tidak ada)
  var posisi = -1;
  for (var i = 0; i < data.length; i++) {
    if (data[i].job_id == id) { posisi = i; break; }
  }

  var semua = [100, 200, 400, 600, 800, 1000];
  var ukuran = semua.filter(function (n) { return n <= data.length; });

  var aktif = SKENARIO.filter(function (s) {
    return pilihan == "both" || s.algo == pilihan;
  });
  var hasil = aktif.map(function (s) {
    return { nama: s.nama, warna: s.warna, dash: s.dash, nilai: [] };
  });

  for (var k = 0; k < ukuran.length; k++) {
    var n = ukuran[k];

    // potongan data (tetap urut) sebanyak n yang memuat job_id yang dicari
    var mulai = 0;
    if (posisi >= 0) {
      mulai = posisi - Math.floor(n / 2);
      if (mulai < 0) mulai = 0;
      if (mulai > data.length - n) mulai = data.length - n;
    }
    var arr = data.slice(mulai, mulai + n);
    var tengah = arr[Math.floor((n - 1) / 2)].job_id;

    for (var s = 0; s < aktif.length; s++) {
      var sk = aktif[s];
      var fungsi = sk.algo == "linear" ? linearSearch : binarySearch;
      var target;
      if (sk.kasus == "best") target = sk.algo == "linear" ? arr[0].job_id : tengah;
      else if (sk.kasus == "worst") target = -1;
      else target = id;                              // job_id yang diketik user
      hasil[s].nilai.push(ukur(fungsi, arr, target));
    }
  }

  var nama = pilihan == "linear" ? "Linear Search"
           : pilihan == "binary" ? "Binary Search"
           : "Linear vs Binary Search";
  var judul = "Running time " + nama + " untuk job_id " + teks;
  gambarGrafik("grafik", judul, ukuran, hasil);
  document.getElementById("infoUji").textContent = posisi >= 0
    ? "job_id " + teks + " ditemukan di data ke-" + (posisi + 1) + "."
    : "job_id " + teks + " tidak ada di dataset, jadi garis Dicari = kasus tidak ditemukan.";
});




// <!-- =====BATAS HAPUS ======= -->