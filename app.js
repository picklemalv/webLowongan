var data = [];       
var dataUrut = [];   
var langkah = 0;     


function bacaCSV(teks) {
  var baris = [], row = [], sel = "", kutip = false;
  for (var i = 0; i < teks.length; i++) {
    var c = teks[i];
    if (kutip) {
      if (c == '"') {
        if (teks[i + 1] == '"') { sel += '"'; i++; } else { kutip = false; }
      } else { sel += c; }
    } else if (c == '"') { kutip = true; }
    else if (c == ",") { row.push(sel); sel = ""; }
    else if (c == "\n") { row.push(sel); baris.push(row); row = []; sel = ""; }
    else if (c != "\r") { sel += c; }
  }
  if (sel != "" || row.length > 0) { row.push(sel); baris.push(row); }
  return baris;
}

document.getElementById("fileCsv").onchange = function (e) {
  e.target.files[0].text().then(function (teks) {
    var baris = bacaCSV(teks);
    var kId = 0, kJudul = 0, kPt = 0;
    for (var i = 0; i < baris[0].length; i++) {
      if (baris[0][i] == "job_id") kId = i;
      if (baris[0][i] == "title") kJudul = i;
      if (baris[0][i] == "company_name") kPt = i;
    }
    data = [];
    dataUrut = [];
    for (var i = 1; i < baris.length; i++) {
      var id = Number(baris[i][kId]);
      if (isNaN(id) || baris[i][kId] == "") continue;
      data.push({ job_id: id, title: baris[i][kJudul], company_name: baris[i][kPt] });
    }
    document.getElementById("infoData").textContent = "Jumlah lowongan: " + data.length;
  });
};


function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  var tengah = Math.floor(arr.length / 2);
  var kiri = mergeSort(arr.slice(0, tengah));
  var kanan = mergeSort(arr.slice(tengah));
  var hasil = [];
  var i = 0, j = 0;
  while (i < kiri.length && j < kanan.length) {
    if (kiri[i].job_id <= kanan[j].job_id) { hasil.push(kiri[i]); i++; }
    else { hasil.push(kanan[j]); j++; }
  }
  while (i < kiri.length) { hasil.push(kiri[i]); i++; }
  while (j < kanan.length) { hasil.push(kanan[j]); j++; }
  return hasil;
}


function linearSearch(arr, id) {
  langkah = 0;
  for (var i = 0; i < arr.length; i++) {
    langkah++;
    if (arr[i].job_id == id) return i;
  }
  return -1;
}


function binarySearch(arr, id, kiri, kanan) {
  if (kiri == undefined) {   
    kiri = 0;
    kanan = arr.length - 1;
    langkah = 0;
  }
  if (kiri > kanan) return -1;
  langkah++;
  var tengah = Math.floor((kiri + kanan) / 2);
  if (arr[tengah].job_id == id) return tengah;
  if (id < arr[tengah].job_id) return binarySearch(arr, id, kiri, tengah - 1);
  return binarySearch(arr, id, tengah + 1, kanan);
}


var algoritma = { linear: linearSearch, binary: binarySearch };


document.getElementById("tombolCari").onclick = function () {
  if (data.length == 0) { alert("Upload CSV dulu"); return; }
  var pilihan = document.getElementById("algo").value;
  var id = Number(document.getElementById("jobId").value);

  var arr = data;
  if (pilihan == "binary") {
    if (dataUrut.length == 0) dataUrut = mergeSort(data);
    arr = dataUrut;
  }

  var index = algoritma[pilihan](arr, id);

  var hasil = document.getElementById("hasil");
  if (index >= 0) {
    hasil.textContent = "Ditemukan: " + arr[index].title + " di " + arr[index].company_name + " | langkah: " + langkah;
  } else {
    hasil.textContent = "Tidak ditemukan | langkah: " + langkah;
  }
};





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
    var urut = mergeSort(acak);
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
