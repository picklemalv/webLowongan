// Menggambar grafik garis sederhana: merah = Linear, biru = Binary
function gambarGrafik(idCanvas, judul, xs, linear, binary) {
  var c = document.getElementById(idCanvas);
  var g = c.getContext("2d");
  var kiri = 60, bawah = 40, atas = 30, kanan = 20;
  var lebar = c.width - kiri - kanan;
  var tinggi = c.height - atas - bawah;

  // cari nilai y terbesar (pakai loop sendiri)
  var maks = 0;
  for (var i = 0; i < xs.length; i++) {
    if (linear[i] > maks) maks = linear[i];
    if (binary[i] > maks) maks = binary[i];
  }
  if (maks == 0) maks = 1;

  g.fillStyle = "white";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "black";
  g.fillText(judul, c.width / 2 - 70, 15);
  g.fillText("waktu (mikrodetik)", 2, 25);
  g.fillText("n", c.width / 2, c.height - 5);

  // sumbu
  g.beginPath();
  g.moveTo(kiri, atas);
  g.lineTo(kiri, atas + tinggi);
  g.lineTo(kiri + lebar, atas + tinggi);
  g.stroke();

  // label sumbu x
  var xMin = xs[0], xMax = xs[xs.length - 1];
  for (var i = 0; i < xs.length; i++) {
    var px = kiri + (xs[i] - xMin) / (xMax - xMin) * lebar;
    g.fillText(xs[i], px - 10, atas + tinggi + 15);
  }
  // label sumbu y
  g.fillText(maks.toFixed(2), 5, atas + 5);
  g.fillText("0", 40, atas + tinggi);

  function garis(data, warna) {
    g.strokeStyle = warna;
    g.beginPath();
    for (var i = 0; i < xs.length; i++) {
      var px = kiri + (xs[i] - xMin) / (xMax - xMin) * lebar;
      var py = atas + tinggi - data[i] / maks * tinggi;
      if (i == 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  garis(linear, "red");
  garis(binary, "blue");

  g.fillStyle = "red";   g.fillText("Linear", kiri + 10, atas + 10);
  g.fillStyle = "blue";  g.fillText("Binary", kiri + 70, atas + 10);
}
