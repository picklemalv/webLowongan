var data = [];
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
    for (var i = 1; i < baris.length; i++) {
      var id = Number(baris[i][kId]);
      if (isNaN(id) || baris[i][kId] == "") continue;
      data.push({ job_id: id, title: baris[i][kJudul], company_name: baris[i][kPt] });
    }
    document.getElementById("infoData").textContent = "Jumlah lowongan: " + data.length;
  });
};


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
  var daftar = pilihan == "both" ? ["linear", "binary"] : [pilihan];

  var teksHasil = [];
  for (var k = 0; k < daftar.length; k++) {
    var nama = daftar[k];
    var index = algoritma[nama](data, id);        // hasil + isi variabel langkah
    var jumlahLangkah = langkah;                  // simpan sebelum ukur() menimpa
    var waktu = ukur(algoritma[nama], data, id);  // waktu rata-rata, aktual
    var info = nama + ": " + (index >= 0
      ? "Ditemukan " + data[index].title + " di " + data[index].company_name
      : "Tidak ditemukan");
    teksHasil.push(info + " | Iterasi: " + jumlahLangkah + " | waktu: " + waktu.toFixed(6) + " ms");
  }
  document.getElementById("hasil").innerHTML = teksHasil.join("<br>");
};








//===== SEARCH DAN GRAPHIC MASIH DI PISAH =======

/*



*/



// ====== YANG BAWAH INI PERCOBAAN DOANG VYN, PERCOBAAN OUTPUT RUNNING TIME GRAPHIC NYA BERDASARKAN JOB_ID YANG KITA SEARCH ========


// ================ !!!! KALO LU MAU HAPUS HAPUS AJA SOALNYA MASIH ADA BUG/TIDAK SESUAI KEINGINAN !!!. TAPI KALO BISA COBA AJA DULU HEHEHEHE THANKS VYN !!!===================== -->


//===== TAMBAHAN DI DRODOWN SEKARANG PUNYA OPSI BOTH =======

/*

document.getElementById("tombolCari").onclick = function () {
  if (data.length == 0) { alert("Upload CSV dulu"); return; }
  var pilihan = document.getElementById("algo").value;
  var id = Number(document.getElementById("jobId").value);

  var arr = data;
  var index = algoritma[pilihan](arr, id);

  var hasil = document.getElementById("hasil");
  if (index >= 0) {
    hasil.textContent = "Ditemukan: " + arr[index].title + " di " + arr[index].company_name + " | langkah: " + langkah;
  } else {
    hasil.textContent = "Tidak ditemukan | langkah: " + langkah;
  }
};

*/

// <!-- =====BATAS HAPUS ======= -->
