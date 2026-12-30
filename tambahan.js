// Pencarian Admin + Notif WA Noesantara
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let penerima=JSON.parse(localStorage.getItem("waPenerima")||"[]");
function simpan(){localStorage.setItem("waPenerima",JSON.stringify(penerima));gambar();}
function kirimWA(p,teks){fetch("https://api.callmebot.com/whatsapp.php?phone="+encodeURIComponent(p.nomor)+"&text="+encodeURIComponent(teks)+"&apikey="+encodeURIComponent(p.kode),{mode:"no-cors"});}
async function notifPesanan(teks){
  let daftar=penerima;
  try{const r=await fetch("penerima.json?t="+Date.now());if(r.ok)daftar=await r.json();}catch(e){}
  daftar.filter(p=>p.aktif&&p.kode).forEach(p=>kirimWA(p,teks));
}
// Tangkap pesanan yang terkirim ke database
const fetchAsli=window.fetch;
window.fetch=async function(...a){
  const hasil=await fetchAsli(...a);
  try{
    const url=String(a[0]&&a[0].url||a[0]||""),metode=(a[1]&&a[1].method||"GET").toUpperCase();
    if(metode==="POST"&&/pesan|order/i.test(url)&&hasil.ok){
      notifPesanan("🔔 PESANAN BARU NOESANTARA\nAda pesanan masuk, silakan cek Admin.");
    }
  }catch(e){}
  return hasil;
};
function gambar(){
  const kotak=$("#waDaftar");if(!kotak)return;
  kotak.innerHTML=penerima.length?"":"<small>Belum ada penerima.</small>";
  penerima.forEach((p,i)=>{
    const d=document.createElement("div");
    d.style.cssText="border:1px solid #c9a24b;border-radius:12px;padding:10px;margin:8px 0";
    d.innerHTML="<b>"+p.nama+"</b> "+p.nomor+"<br><small>"+(p.kode?"✅ Aktif":"⏳ Menunggu kode")+"</small><br>";
    const b1=document.createElement("button");b1.textContent="📩 Kirim Undangan";
    b1.onclick=()=>{const teks="Halo "+p.nama+", kamu ditambahkan sebagai penerima notif pesanan Noesantara. Buka https://www.callmebot.com/blog/free-api-whatsapp-messages/ simpan nomor botnya, lalu kirim pesan: I allow callmebot to send me messages . Bot akan balas kode API, teruskan kode itu ke admin ya.";
      window.open("https://wa.me/"+p.nomor.replace(/\D/g,"")+"?text="+encodeURIComponent(teks));};
    const b2=document.createElement("button");b2.textContent="🧪 Tes";
    b2.onclick=()=>{if(!p.kode)return alert("Kode API belum diisi");kirimWA(p,"🧪 Tes notif Noesantara, berhasil!");alert("Tes terkirim, cek WA "+p.nama);};
    const b3=document.createElement("button");b3.textContent="🗑️ Hapus";
    b3.onclick=()=>{if(confirm("Hapus "+p.nama+"?")){penerima.splice(i,1);simpan();}};
    [b1,b2,b3].forEach(b=>{b.style.cssText="margin:6px 4px 0 0;padding:8px 10px;border-radius:10px;border:0;background:#c9962e;font-weight:700";d.appendChild(b);});
    kotak.appendChild(d);
  });
}
function pasang(){
  if($("#kotakTambahan"))return;
  const judul=$$("h1,h2,h3,div").find(e=>e.children.length===0&&e.textContent.trim()==="Admin Menu Noesantara");
  if(!judul)return;
  let root=judul;for(let i=0;i<3&&root.parentElement;i++)root=root.parentElement;
  const kotak=document.createElement("div");kotak.id="kotakTambahan";
  kotak.style.cssText="margin:14px;padding:14px;border:2px solid #c9a24b;border-radius:16px";
  kotak.innerHTML=`<input id="cariAdmin" placeholder="🔍 Cari di Admin..." style="width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:0;font-size:16px">
  <h3>🔔 Notif WA Pesanan</h3>
  <input id="waNama" placeholder="Nama (mis. Zidni)" style="width:100%;box-sizing:border-box;padding:12px;margin:4px 0;border-radius:12px;border:0">
  <input id="waNomor" placeholder="Nomor WA (62812...)" style="width:100%;box-sizing:border-box;padding:12px;margin:4px 0;border-radius:12px;border:0">
  <input id="waKode" placeholder="Kode API dari bot (boleh kosong dulu)" style="width:100%;box-sizing:border-box;padding:12px;margin:4px 0;border-radius:12px;border:0">
  <button id="waTambah" style="width:100%;padding:14px;border:0;border-radius:14px;background:#c9962e;font-weight:800;font-size:16px">➕ Tambah Penerima</button>
  <div id="waDaftar"></div>
  <button id="waSalin" style="width:100%;padding:12px;border:0;border-radius:14px;background:#25d366;font-weight:800">📋 Salin Data Penerima</button>
  <small>Setelah tambah/ubah penerima, tap Salin lalu tempel ke file penerima.json di GitHub biar HP pelanggan bisa kirim notifnya.</small>`;
  judul.parentElement.insertAdjacentElement("afterend",kotak);
  $("#cariAdmin").addEventListener("input",e=>{
    const q=e.target.value.toLowerCase();
    [...root.children].forEach(el=>{if(el===kotak||el.contains(kotak))return;
      el.style.display=(!q||el.textContent.toLowerCase().includes(q))?"":"none";});
  });
  $("#waTambah").onclick=()=>{
    const nama=$("#waNama").value.trim(),nomor=$("#waNomor").value.replace(/\D/g,"").replace(/^0/,"62"),kode=$("#waKode").value.trim();
    if(!nama||!nomor)return alert("Isi nama dan nomor dulu");
    penerima.push({nama,nomor,kode,aktif:true});simpan();
    $("#waNama").value=$("#waNomor").value=$("#waKode").value="";
  };
  $("#waSalin").onclick=async()=>{await navigator.clipboard.writeText(JSON.stringify(penerima));alert("Tersalin. Tempel ke penerima.json di GitHub ya.");};
  gambar();
}
new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true});
pasang();
})();// Notif Telegram
(function(){
  const TOKEN = "9250273052:AAHXHM_nHyHd3n0dOf3YM3mduDa2c20yztE";
  const CHAT_ID = "-5325971660";
  const fetchAsli = window.fetch;
  window.fetch = async function(...a){
    const hasil = await fetchAsli(...a);
    try{
      const url = String(a[0]);
      const opt = a[1] || {};
      if((opt.method || "GET").toUpperCase() === "POST" && /pesan|order/i.test(url)){
        let isi = "";
        try{ isi = JSON.stringify(JSON.parse(opt.body), null, 2); }catch(e){ isi = String(opt.body || ""); } if(!isi) isi=document.body.innerText;
        fetchAsli("https://api.telegram.org/bot" + TOKEN + "/sendMessage", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({chat_id: CHAT_ID, text: "🔔 Pesanan baru masuk!\n" + isi.slice(0, 3000)})
        });
      }
    }catch(e){}
    return hasil;
  };
})();// Notif Telegram dari tombol WA
const TG2_TOKEN = "9250273052:AAHXHM_nHyHd3n0dOf3YM3mduDa2c20yztE";
const TG2_CHAT = "-5325971660";
function kirimTG2(teks) {
  try {
    fetch("https://api.telegram.org/bot" + TG2_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG2_CHAT, text: "🔔 Pesanan baru masuk!\n\n" + teks }),
      keepalive: true
    });
  } catch (e) {}
}
const bukaAsli = window.open;
window.open = function (url) {
  try {
    const u = String(url || "");
    if (u.includes("wa.me") || u.includes("whatsapp")) {
      const t = new URL(u).searchParams.get("text");
      kirimTG2(t ? decodeURIComponent(t) : "Ada pesanan baru, cek WA dapur/kasir ya.");
    }
  } catch (e) {}
  return bukaAsli.apply(this, arguments);
};
document.addEventListener("click", function (e) {
  const el = e.target.closest("a,button");
  if (!el) return;
  const href = el.href || "";
  if (href.includes("wa.me") || href.includes("whatsapp")) {
    try {
      const t = new URL(href).searchParams.get("text");
      if (t) kirimTG2(decodeURIComponent(t));
    } catch (err) {}
  }
}, true);
const TG3_TOKEN = "9250273052:AAHXHM_nHyHd3n0dOf3YM3mduDa2c20yztE";
false&&document.addEventListener("click", function (e) {
  const el = e.target.closest("a,button");
  if (!el) return;
  const tulisan = (el.innerText || el.textContent || "");
  if (!tulisan.toLowerCase().includes("whatsapp")) return;
  const isi = [];
  document.querySelectorAll("input,textarea,select").forEach(function (f) {
    if (f.value && f.value.trim()) isi.push(f.value.trim());
  });isi.push(document.body.innerText.slice(-2500));
  fetch("https://api.telegram.org/bot" + TG3_TOKEN + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: "-5325971660", text: "🔔 Pesanan baru masuk!\n\n" + isi.join("\n") }),
    keepalive: true
  });
}, true);
