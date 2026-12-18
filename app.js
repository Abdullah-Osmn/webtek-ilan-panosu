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
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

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

li.append(baslik, firma, bilgi, aciklama, dugme);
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
    const yanit = await fetch(ADRES);

    // TAMAMLAYIN 1: Yanıt başarılı değilse (örneğin 404) bir hata fırlatın.
    if (!yanit.ok) {
    throw new Error("HTTP hatası: " + yanit.status);
}
    // Hata mesajında yanıtın durum kodu yazsın.

    ilanlar = await yanit.json(); // TAMAMLAYIN 2: Yanıtın gövdesini JSON olarak okuyun.

    suz();
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

function suz() {
    const secilenAlan = $("#alan").value;
    const aranan = $("#arama").value.trim().toLocaleLowerCase("tr-TR");

    const sonuc = ilanlar.filter(function (ilan) {
        const alanUygun = secilenAlan === "" || ilan.alan === secilenAlan;

        const pozisyon = ilan.pozisyon.toLocaleLowerCase("tr-TR");
        const firma = ilan.firma.toLocaleLowerCase("tr-TR");

        const aramaUygun = pozisyon.includes(aranan) ||
                           firma.includes(aranan);

        return alanUygun && aramaUygun;
    });

    ciz(sonuc);
}

$("#alan").addEventListener("change", suz);
$("#arama").addEventListener("input", suz);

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
