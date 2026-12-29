const $ = id => document.getElementById(id);
const STORAGE_KEY = "remanent-glosowy-v1";
let products = load();
let editingId = null;
let recognition = null;
let deferredInstall = null;

function load(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []} }
function persist(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(products)); render(); }
function money(n){return Number(n||0).toLocaleString("pl-PL",{minimumFractionDigits:2,maximumFractionDigits:2})+" zł"}
function render(){
  $("productCount").textContent=products.length;
  $("totalValue").textContent=money(products.reduce((s,p)=>s+p.price*p.quantity,0));
  $("listInfo").textContent=products.length?`${products.length} pozycji`:"Brak produktów";
  $("empty").hidden=products.length>0;
  $("productList").innerHTML="";
  products.forEach(p=>{
    const el=document.createElement("article");el.className="product";
    const left=document.createElement("div");
    const name=document.createElement("div");name.className="product-name";name.textContent=p.name;
    const meta=document.createElement("div");meta.className="product-meta";meta.textContent=`${money(p.price)} / szt. × ${p.quantity} szt.`;
    left.append(name,meta);
    const right=document.createElement("div");
    const total=document.createElement("div");total.className="product-total";total.textContent=money(p.price*p.quantity);
    const actions=document.createElement("div");actions.className="item-actions";
    const edit=document.createElement("button");edit.textContent="Edytuj";edit.onclick=()=>editProduct(p.id);
    const del=document.createElement("button");del.textContent="Usuń";del.className="delete";del.onclick=()=>{if(confirm(`Usunąć: ${p.name}?`)){products=products.filter(x=>x.id!==p.id);persist()}};
    actions.append(edit,del);right.append(total,actions);el.append(left,right);$("productList").append(el);
  });
}
function parseNumber(s){
  if(!s)return null;
  let v=s.toLowerCase().replace(/\s/g,"").replace(",",".").replace(/[^\d.]/g,"");
  const n=Number(v);return Number.isFinite(n)?n:null;
}
function parseSpeech(raw){
  const t=raw.toLowerCase().replace(/,/g," ").replace(/\s+/g," ").trim();
  // Prefer explicit price and quantity markers.
  const priceMatch=t.match(/(?:netto|cena|po)\s*(?:netto)?\s*(?:wynosi)?\s*([0-9]+(?:[.,][0-9]+)?)/i)
    || t.match(/([0-9]+(?:[.,][0-9]+)?)\s*(?:zł|zlotych|złotych)/i);
  const qtyMatch=t.match(/(?:ilość|ilosc|sztuk|sztuki|sztuka|szt)\s*(?:to|wynosi)?\s*([0-9]+)/i)
    || t.match(/([0-9]+)\s*(?:sztuk|sztuki|sztuka|szt)\b/i);
  let price=priceMatch?parseNumber(priceMatch[1]):null;
  let qty=qtyMatch?parseInt(qtyMatch[1],10):null;
  // Common short format: "młotek 25 zł 4 sztuki"
  if(price===null){const nums=[...t.matchAll(/([0-9]+(?:[.,][0-9]+)?)/g)].map(m=>m[1]);if(nums.length>=2){price=parseNumber(nums[0]);qty=qty??parseInt(nums[1],10)}}
  if(qty===null){const nums=[...t.matchAll(/([0-9]+)/g)].map(m=>m[1]);if(nums.length>=2)qty=parseInt(nums[nums.length-1],10)}
  let name=t;
  name=name.replace(/(?:cena\s*)?netto\s*(?:wynosi)?\s*[0-9]+(?:[.,][0-9]+)?/ig," ");
  name=name.replace(/[0-9]+(?:[.,][0-9]+)?\s*(?:zł|zlotych|złotych)/ig," ");
  name=name.replace(/(?:ilość|ilosc|sztuk|sztuki|sztuka|szt)\s*(?:to|wynosi)?\s*[0-9]+/ig," ");
  name=name.replace(/[0-9]+(?:[.,][0-9]+)?/g," ").replace(/\b(cena|produkt|netto|brutto|ilość|ilosc|sztuk|sztuki|sztuka|szt|zł|zlotych|złotych|wynosi|to)\b/ig," ");
  name=name.replace(/[.():;-]/g," ").replace(/\s+/g," ").trim();
  if(!name && raw.trim()) name=raw.trim();
  return {name:name?name.charAt(0).toLocaleUpperCase("pl-PL")+name.slice(1):"",price,quantity:qty};
}
function fillForm(data){
  $("name").value=data.name||"";$("price").value=data.price??"";$("quantity").value=data.quantity??"";
  $("name").focus();
}
function resetForm(){editingId=null;$("productForm").reset();$("saveBtn").textContent="Dodaj do remanentu";$("cancelEdit").hidden=true}
function editProduct(id){const p=products.find(x=>x.id===id);if(!p)return;editingId=id;fillForm(p);$("saveBtn").textContent="Zapisz zmiany";$("cancelEdit").hidden=false;window.scrollTo({top:document.querySelector(".manual-card").offsetTop-10,behavior:"smooth"})}
$("productForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("name").value.trim(),price=parseNumber($("price").value),quantity=parseInt($("quantity").value,10);
  if(!name||price===null||price<0||!Number.isInteger(quantity)||quantity<0){alert("Sprawdź nazwę, cenę i ilość.");return}
  if(editingId){products=products.map(p=>p.id===editingId?{...p,name,price,quantity}:p)}
  else products.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,price,quantity});
  persist();resetForm();
});
$("cancelEdit").onclick=resetForm;
$("clearBtn").onclick=()=>{if(products.length&&confirm("Usunąć wszystkie pozycje remanentu? Tej operacji nie można cofnąć.")){products=[];persist();resetForm()}};

function setupSpeech(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$("recordBtn").disabled=true;$("voiceStatus").textContent="Ta przeglądarka nie obsługuje dyktowania. Otwórz aplikację w Chrome na Androidzie.";return}
  recognition=new SR();recognition.lang="pl-PL";recognition.interimResults=false;recognition.continuous=false;recognition.maxAlternatives=1;
  recognition.onstart=()=>{$("recordBtn").classList.add("listening");$("recordLabel").textContent="Słucham…";$("voiceStatus").textContent="Mów wyraźnie, np. „Młotek, netto 25 zł, ilość 4 sztuki”."};
  recognition.onerror=e=>{$("voiceStatus").textContent=e.error==="not-allowed"?"Brak zgody na mikrofon. Zezwól Chrome na dostęp do mikrofonu.":`Problem z rozpoznawaniem mowy: ${e.error}.`;};
  recognition.onend=()=>{$("recordBtn").classList.remove("listening");$("recordLabel").textContent="Naciśnij i mów"};
  recognition.onresult=e=>{
    const raw=e.results[0][0].transcript;const parsed=parseSpeech(raw);
    $("heardBox").hidden=false;$("heardText").textContent=raw;
    fillForm(parsed);
    const missing=[];if(!parsed.name)missing.push("nazwę");if(parsed.price===null)missing.push("cenę netto");if(parsed.quantity===null)missing.push("ilość");
    $("voiceStatus").textContent=missing.length?`Nie udało się pewnie odczytać: ${missing.join(", ")}. Uzupełnij pola i zapisz.`:"Sprawdź rozpoznane dane i naciśnij „Dodaj do remanentu”.";
  };
}
$("recordBtn").onclick=()=>{if(!recognition)return;try{recognition.start()}catch{}};
$("exportBtn").onclick=()=>{
  if(!products.length){alert("Najpierw dodaj przynajmniej jeden produkt.");return}
  const rows=[["Nazwa produktu","Cena netto / szt. (zł)","Ilość (szt.)","Suma netto (zł)"],...products.map(p=>[p.name,p.price.toFixed(2).replace(".",","),p.quantity,(p.price*p.quantity).toFixed(2).replace(".",",")])];
  rows.push(["","","ŁĄCZNIE",products.reduce((s,p)=>s+p.price*p.quantity,0).toFixed(2).replace(".",",")]);
  const csv="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="remanent.csv";a.click();URL.revokeObjectURL(url);
};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
setupSpeech();render();