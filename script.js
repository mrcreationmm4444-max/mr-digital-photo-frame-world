const WA="917022525181";
const menuButton=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');
menuButton.addEventListener('click',()=>{nav.classList.toggle('open');menuButton.textContent=nav.classList.contains('open')?'✕':'☰'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.textContent='☰'}));
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{const s=document.querySelector('select[name="service"]');s.value=link.dataset.service}));
document.querySelector('#enquiry').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const msg=[`Hello MR DIGITAL PHOTO FRAME WORLD!`,`Name: ${d.get('name')}`,`Phone: ${d.get('phone')}`,`Service: ${d.get('service')}`,`Message: ${d.get('message')||'Please contact me.'}`].join('\n');window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank','noopener')});
document.querySelector('#reviewForm').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const msg=`Customer review for MR DIGITAL PHOTO FRAME WORLD\nName: ${d.get('reviewer')}\nRating: ${d.get('rating')}/5\nReview: ${d.get('review')}\nPlease confirm permission before publishing.`;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`,'_blank','noopener');e.currentTarget.reset()});
