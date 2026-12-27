(() => {
const API="/api/data";
let token=sessionStorage.getItem("mrdfw_admin_token")||"";
const $=id=>document.getElementById(id);
const call=async(body,admin=false)=>{const r=await fetch(API,{method:"POST",headers:{"content-type":"application/json",...(admin?{authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||"Request failed");return d};
const get=async()=>{const r=await fetch(API,{cache:"no-store"});if(!r.ok)throw Error("Could not load website data");return r.json()};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function imageData(input){const f=input.files?.[0];if(!f)return "";if(!f.type.startsWith("image/"))throw Error("Choose an image file");if(f.size>1200000)throw Error("Please use an image under 1.2 MB");return await new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(rd.result);rd.onerror=rej;rd.readAsDataURL(f)})}
function render(data){
 const pg=$("productGrid");if(pg)pg.innerHTML=data.products.length?data.products.map(x=>`<article class="product-card"><img src="${esc(x.image)}" alt="${esc(x.name)}"><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><div class="product-price">${esc(x.price||"Ask for price")}</div><button class="btn gold" data-order="${esc(x.name)}">Order on WhatsApp ↗</button></article>`).join(""):'<p>Products will be added soon. WhatsApp us for details.</p>';
 pg?.querySelectorAll("[data-order]").forEach(b=>b.onclick=()=>window.open("https://wa.me/917022525181?text="+encodeURIComponent("Hello! I would like to order "+b.dataset.order)," _blank"));
 const gg=$("galleryGrid");if(gg){gg.innerHTML=data.gallery.map(x=>`<img src="${esc(x.image)}" alt="${esc(x.caption||"Gallery photo")}">`).join("")||"<p>Gallery photos coming soon.</p>"}
 const rg=$("reviewGrid");if(rg){rg.innerHTML=data.reviews.map(x=>`<article class="review-card"><div class="stars">${"★".repeat(x.rating)}</div><p>${esc(x.text)}</p><small>${esc(x.name)}</small></article>`).join("")||'<article class="review-card"><p>Be our first reviewer / ಮೊದಲ ವಿಮರ್ಶೆ ನಿಮ್ಮದಾಗಲಿ.</p></article>'}
}
async function refresh(){try{render(await get())}catch(e){console.warn(e)}}
refresh();
const oldEnquiry=$("enquiry");
oldEnquiry?.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(oldEnquiry);const payload={action:"order",name:f.get("name"),phone:f.get("phone"),product:f.get("service"),message:f.get("message")};try{await call(payload);alert("Enquiry saved! We will contact you.");window.open("https://wa.me/917022525181?text="+encodeURIComponent(`New enquiry\nName: ${payload.name}\nPhone: ${payload.phone}\nService: ${payload.product}\nMessage: ${payload.message}`),"_blank")}catch(err){alert("Could not save enquiry: "+err.message)}});
$("reviewForm")?.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await call({action:"review",name:f.get("reviewer"),rating:f.get("rating"),text:f.get("review")});alert("Review submitted for admin approval.");e.currentTarget.reset()}catch(err){alert(err.message)}});
const panel=$("adminPanel");
const open=()=>{panel.style.display="block";panel.setAttribute("aria-hidden","false");if(token)loadAdmin()};
document.querySelector(".admin-link")?.addEventListener("click",e=>{e.preventDefault();open()});
$("closeAdmin")?.addEventListener("click",()=>{panel.style.display="none";panel.setAttribute("aria-hidden","true")});
function loginUI(){ $("adminLogin").hidden=false;$("adminTools").hidden=true;$("loginMessage").textContent="Enter your Netlify admin password.";$("loginButton").textContent="Login";$("passwordLabel").innerHTML='Admin Password<input id="adminPassword" type="password" autocomplete="current-password" placeholder="Enter admin password">';}
$("loginButton")?.addEventListener("click",async()=>{try{const d=await call({action:"login",password:$("adminPassword").value});token=d.token;sessionStorage.setItem("mrdfw_admin_token",token);await loadAdmin()}catch(e){$("loginMessage").textContent=e.message}});
async function loadAdmin(){try{const d=await get();$("adminLogin").hidden=true;$("adminTools").hidden=false;adminLists(d)}catch(e){token="";sessionStorage.removeItem("mrdfw_admin_token");loginUI()}}
async function act(body){await call(body,true);await refresh();adminLists(await get())}
function adminLists(d){
 $("productAdminList").innerHTML=d.products.map(x=>`<div class="admin-item"><span>${esc(x.name)} · ${esc(x.price)}</span><span><button data-edit="${esc(x.id)}">Edit</button><button class="danger" data-delprod="${esc(x.id)}">Delete</button></span></div>`).join("")||"No products yet";
 $("galleryAdminList").innerHTML=d.gallery.map(x=>`<div class="admin-item"><span>${esc(x.caption||"Gallery photo")}</span><button class="danger" data-delgal="${esc(x.id)}">Delete</button></div>`).join("")||"No gallery photos yet";
 $("reviewAdminList").innerHTML=d.reviews.map(x=>`<div class="admin-item"><span>${esc(x.name)} · ${x.rating}/5 · ${x.approved?"Approved":"Pending"}</span><span><button data-approve="${esc(x.id)}" data-value="${!x.approved}">${x.approved?"Hide":"Approve"}</button><button class="danger" data-delrev="${esc(x.id)}">Delete</button></span></div>`).join("")||"No reviews yet";
 $("orderAdminList").innerHTML=d.orders.map(x=>`<div class="admin-item"><span><b>${esc(x.name)}</b> · ${esc(x.phone)}<br>${esc(x.product)} · ${esc(x.message)}<br>Status: ${esc(x.status)}</span><span><button data-orderdone="${esc(x.id)}">Done</button><button class="danger" data-delorder="${esc(x.id)}">Delete</button></span></div>`).join("")||"No orders yet";
 document.querySelectorAll("[data-delprod]").forEach(b=>b.onclick=()=>act({action:"deleteProduct",id:b.dataset.delprod}));
 document.querySelectorAll("[data-delgal]").forEach(b=>b.onclick=()=>act({action:"deleteGallery",id:b.dataset.delgal}));
 document.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>act({action:"approveReview",id:b.dataset.approve,approved:b.dataset.value==="true"}));
 document.querySelectorAll("[data-delrev]").forEach(b=>b.onclick=()=>act({action:"deleteReview",id:b.dataset.delrev}));
 document.querySelectorAll("[data-orderdone]").forEach(b=>b.onclick=()=>act({action:"updateOrder",id:b.dataset.orderdone,status:"Completed"}));
 document.querySelectorAll("[data-delorder]").forEach(b=>b.onclick=()=>act({action:"deleteOrder",id:b.dataset.delorder}));
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{const x=d.products.find(x=>x.id===b.dataset.edit);$("prodName").value=x.name;$("prodPrice").value=x.price;$("prodDesc").value=x.desc;$("prodId").value=x.id;$("prodExistingImage").value=x.image||"";$("saveProduct").textContent="Update Product"});
}
$("saveProduct")?.addEventListener("click",async()=>{try{const image=await imageData($("prodImage"));await act({action:"saveProduct",id:$("prodId").value,name:$("prodName").value,price:$("prodPrice").value,desc:$("prodDesc").value,image:image||$("prodExistingImage").value});["prodName","prodPrice","prodDesc","prodId","prodImage","prodExistingImage"].forEach(id=>$(id).value="");$("saveProduct").textContent="Save Product"}catch(e){alert(e.message)}});
$("addGallery")?.addEventListener("click",async()=>{try{const image=await imageData($("galleryImage"));if(!image)throw Error("Choose a photo");await act({action:"saveGallery",caption:$("galleryCaption").value,image});$("galleryCaption").value="";$("galleryImage").value=""}catch(e){alert(e.message)}});
$("logoutButton")?.addEventListener("click",()=>{token="";sessionStorage.removeItem("mrdfw_admin_token");loginUI()});
if(panel && location.hash==="#admin")open();
})();
