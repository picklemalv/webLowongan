// Grafik garis + tabel perbandingan dalam MILISEKON.
// Data dari app.js masuk dalam mikrodetik, di sini diubah ke ms (dibagi 1000).
// Merah = Linear, biru = Binary
function gambarGrafik(idCanvas, judul, xs, linear, binary) {
  var c = document.getElementById(idCanvas);
  var tinggiGrafik = 300;
  c.height = tinggiGrafik + 100;          // tambah ruang untuk tabel di bawah grafik
  var g = c.getContext("2d");
  var kiri = 85, bawah = 40, atas = 30, kanan = 20;
  var lebar = c.width - kiri - kanan;
  var tinggi = tinggiGrafik - atas - bawah;

  // ubah mikrodetik -> milisekon
  var lin = [], bin = [];
  for (var i = 0; i < xs.length; i++) {
    lin.push(linear[i] / 1000);
    bin.push(binary[i] / 1000);
  }

  // cari nilai y terbesar
  var maks = 0;
  for (var i = 0; i < xs.length; i++) {
    if (lin[i] > maks) maks = lin[i];
    if (bin[i] > maks) maks = bin[i];
  }
  if (maks == 0) maks = 1;

  // latar putih
  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.font = "11px Arial";
  g.fillStyle = "black";
  g.textAlign = "center";
  g.fillText(judul, c.width / 2, 15);
  g.fillText("n (jumlah data)", kiri + lebar / 2, tinggiGrafik - 5);
  g.textAlign = "left";
  g.fillText("waktu (ms)", 5, 25);

  // garis bantu + label sumbu y (dalam ms)
  g.textAlign = "right";
  for (var t = 0; t <= 4; t++) {
    var nilai = maks / 4 * t;
    var py = atas + tinggi - nilai / maks * tinggi;
    g.strokeStyle = "#ddd";
    g.beginPath();
    g.moveTo(kiri, py);
    g.lineTo(kiri + lebar, py);
    g.stroke();
    g.fillStyle = "black";
    g.fillText(nilai.toFixed(5), kiri - 5, py + 4);
  }

  // sumbu
  g.strokeStyle = "black";
  g.beginPath();
  g.moveTo(kiri, atas);
  g.lineTo(kiri, atas + tinggi);
  g.lineTo(kiri + lebar, atas + tinggi);
  g.stroke();

  // label sumbu x
  var xMin = xs[0], xMax = xs[xs.length - 1];
  g.textAlign = "center";
  for (var i = 0; i < xs.length; i++) {
    var px = kiri + (xs[i] - xMin) / (xMax - xMin) * lebar;
    g.fillText(xs[i], px, atas + tinggi + 15);
  }

  // garis + titik data
  function garis(data, warna) {
    g.strokeStyle = warna;
    g.fillStyle = warna;
    g.beginPath();
    for (var i = 0; i < xs.length; i++) {
      var px = kiri + (xs[i] - xMin) / (xMax - xMin) * lebar;
      var py = atas + tinggi - data[i] / maks * tinggi;
      if (i == 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    for (var i = 0; i < xs.length; i++) {
      var px = kiri + (xs[i] - xMin) / (xMax - xMin) * lebar;
      var py = atas + tinggi - data[i] / maks * tinggi;
      g.fillRect(px - 2, py - 2, 4, 4);
    }
  }
  garis(lin, "red");
  garis(bin, "blue");

  g.textAlign = "left";
  g.fillStyle = "red";   g.fillText("Linear", kiri + 10, atas + 10);
  g.fillStyle = "blue";  g.fillText("Binary", kiri + 70, atas + 10);

  // ===== tabel perbandingan (ms) =====
  var y0 = tinggiGrafik + 5;               // atas tabel
  var tinggiBaris = 22;
  var kolomLabel = 85;
  var lebarKolom = (c.width - kolomLabel - 5) / xs.length;

  g.strokeStyle = "#999";
  for (var b = 0; b <= 4; b++) {           // garis horizontal
    g.beginPath();
    g.moveTo(5, y0 + b * tinggiBaris);
    g.lineTo(c.width - 5, y0 + b * tinggiBaris);
    g.stroke();
  }

  g.textAlign = "left";
  g.fillStyle = "black"; g.fillText("n", 10, y0 + 15);
  g.fillStyle = "red";   g.fillText("Linear (ms)", 10, y0 + tinggiBaris + 15);
  g.fillStyle = "blue";  g.fillText("Binary (ms)", 10, y0 + 2 * tinggiBaris + 15);
  g.fillStyle = "black"; g.fillText("Linear/Binary", 10, y0 + 3 * tinggiBaris + 15);

  g.textAlign = "center";
  for (var i = 0; i < xs.length; i++) {
    var tx = kolomLabel + lebarKolom * i + lebarKolom / 2;
    g.fillStyle = "black"; g.fillText(xs[i], tx, y0 + 15);
    g.fillStyle = "red";   g.fillText(lin[i].toFixed(5), tx, y0 + tinggiBaris + 15);
    g.fillStyle = "blue";  g.fillText(bin[i].toFixed(5), tx, y0 + 2 * tinggiBaris + 15);
    var banding = "-";
    if (bin[i] > 0) banding = (lin[i] / bin[i]).toFixed(1) + "x";
    g.fillStyle = "black"; g.fillText(banding, tx, y0 + 3 * tinggiBaris + 15);
  }
}

function ukur(algo, arr, ambilTarget) {
  var ulang = 5000;
  var mulai = performance.now();
  for (var i = 0; i < ulang; i++) algo(arr, ambilTarget(i));
  return (performance.now() - mulai) / ulang * 1000;
}

document.getElementById("tombolUji").onclick = function () {
  if (data.length < 1000) { alert("Data kurang dari 1000, upload CSV dulu"); return; }
  var ukuran = [100, 200, 400, 600, 800, 1000];
  var linBest = [], linAvg = [], linWorst = [];
  var binBest = [], binAvg = [], binWorst = [];

  for (var k = 0; k < ukuran.length; k++) {
    var n = ukuran[k];
    var acak = data.slice(0, n);
    var urut = acak;
    var tengah = urut[Math.floor((n - 1) / 2)].job_id;

    linBest.push(ukur(linearSearch, acak, function (i) { return acak[0].job_id; }));
    binBest.push(ukur(binarySearch, urut, function (i) { return tengah; }));

    linAvg.push(ukur(linearSearch, acak, function (i) { return acak[i % n].job_id; }));
    binAvg.push(ukur(binarySearch, urut, function (i) { return urut[i % n].job_id; }));

    linWorst.push(ukur(linearSearch, acak, function (i) { return -1; }));
    binWorst.push(ukur(binarySearch, urut, function (i) { return -1; }));
  }

  gambarGrafik("grafikBest", "Best case", ukuran, linBest, binBest);
  gambarGrafik("grafikAvg", "Average case", ukuran, linAvg, binAvg);
  gambarGrafik("grafikWorst", "Worst case", ukuran, linWorst, binWorst);
  document.getElementById("infoUji").textContent = "Selesai. Merah = Linear, biru = Binary.";
};