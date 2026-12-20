// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.
import { ilanlariGetir } from "./veri.js";

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let basvuracaklarim = JSON.parse(
    localStorage.getItem("basvuracaklarim") || "[]"
);

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · Son başvuru: ${ilan.sonBasvuru}`;
  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const dugme = document.createElement("button");
dugme.type = "button";
dugme.className = "basvur";
dugme.dataset.id = ilan.id;

if (basvuracaklarim.includes(ilan.id)) {
    dugme.textContent = "Listemden çıkar";
    dugme.classList.add("secili");
} else {
    dugme.textContent = "Listeme ekle";
}

const etiket = document.createElement("span");
etiket.className = "ilan-turu " + ilan.tur;
etiket.textContent = ilan.tur === "staj" ? "STAJ" : "İŞ";

li.append(etiket, baslik, firma, bilgi, aciklama, dugme);
  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    ilanlar = await ilanlariGetir(ADRES);
    suz();
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

function suz() {
    const secilenAlan = $("#alan").value;
    const aranan = $("#arama").value.trim().toLocaleLowerCase("tr-TR");
    const sadeceListem = $("#sadece-listem").checked;

    const sonuc = ilanlar.filter(function (ilan) {
        const alanUygun = secilenAlan === "" || ilan.alan === secilenAlan;

        const pozisyon = ilan.pozisyon.toLocaleLowerCase("tr-TR");
        const firma = ilan.firma.toLocaleLowerCase("tr-TR");

        const aramaUygun = pozisyon.includes(aranan) ||
                           firma.includes(aranan);

        return alanUygun && aramaUygun &&
       (!sadeceListem || basvuracaklarim.includes(ilan.id));
    });
const siralama = $("#siralama").value;

if (siralama === "tarih") {
    sonuc.sort((a, b) =>
        a.sonBasvuru.localeCompare(b.sonBasvuru)
    );
} else if (siralama === "alfabetik") {
    sonuc.sort((a, b) =>
        a.pozisyon.localeCompare(b.pozisyon, "tr")
    );
}
    ciz(sonuc);
}

$("#alan").addEventListener("change", suz);
$("#arama").addEventListener("input", suz);
$("#sadece-listem").addEventListener("change", suz);
$("#siralama").addEventListener("change", suz);
$("#filtre-temizle").addEventListener("click", function () {
    $("#alan").value = "";
    $("#arama").value = "";
    $("#siralama").value = "";
    $("#sadece-listem").checked = false;

    suz();
});

function sayaciGuncelle() {
    $("#liste-sayisi").textContent =
        "Başvuracaklarım: " + basvuracaklarim.length;
}

$("#ilanlar").addEventListener("click", function (olay) {
    const dugme = olay.target.closest(".basvur");

    if (!dugme) return;

    const id = Number(dugme.dataset.id);

    if (basvuracaklarim.includes(id)) {
        basvuracaklarim = basvuracaklarim.filter(
            numara => numara !== id
        );
    } else {
        basvuracaklarim.push(id);
    }

    localStorage.setItem(
        "basvuracaklarim",
        JSON.stringify(basvuracaklarim)
    );

    sayaciGuncelle();
    suz();
});

sayaciGuncelle();
baslat();
