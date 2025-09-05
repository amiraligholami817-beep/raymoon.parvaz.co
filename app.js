
// Main JS for index, gallery, contact button, and tours
document.addEventListener('DOMContentLoaded',()=>{
  // splash control
  const splash = document.querySelector('.splash-overlay');
  if(splash){
    // show 1s then fade for 2.5s then hide
    setTimeout(()=>{
      splash.classList.add('hidden');
      setTimeout(()=>{ splash.style.display='none'; }, 2600);
    }, 1000);
  }

  // gallery preload up to 20 images
  const galleryImg = document.querySelector('.gallery .img');
  if(galleryImg){
    const found = [];
    let attempts = 20;
    let loaded = 0;
    for(let i=1;i<=attempts;i++){
      const img = new Image();
      img.src = `images/${i}.jpg`;
      img.onload = ()=>{ found.push(img.src); loaded++; if(loaded===attempts) startGallery(found); };
      img.onerror = ()=>{ loaded++; if(loaded===attempts) startGallery(found); };
    }
    function startGallery(images){
      if(images.length===0){
        // fallback placeholder
        galleryImg.style.backgroundImage = "linear-gradient(135deg,#222,#444)";
        galleryImg.textContent = "هیچ تصویری در پوشه images وجود ندارد. (images/1.jpg ... images/20.jpg)";
        return;
      }
      let idx = 0;
      galleryImg.style.backgroundImage = `url(${images[0]})`;
      setInterval(()=>{
        idx = (idx+1) % images.length;
        galleryImg.style.opacity = 0;
        setTimeout(()=>{
          galleryImg.style.backgroundImage = `url(${images[idx]})`;
          galleryImg.style.opacity = 1;
        },300);
      }, 2000); // change every 2 seconds
    }
  }

  // contact button modal
  const contactBtn = document.querySelector('.contact-circle');
  const contactModal = document.querySelector('.contact-modal');
  if(contactBtn && contactModal){
    contactBtn.addEventListener('click', ()=>{
      // small click ripple (using scale)
      contactBtn.animate([{transform:'scale(1)'},{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:220});
      contactModal.classList.toggle('show');
    });
  }

  // build recommended tours (three cards)
  const toursContainer = document.getElementById('toursContainer');
  if(toursContainer){
    const toursData = [
      {id:'mashhad-train', title:'مشهد — قطار', price:550000, type:'قطار', desc:'سفر یک‌روزه به مشهد با قطار راحت و ایمن'},
      {id:'tehran-bus', title:'تهران — اتوبوس عادی', price:220000, type:'اتوبوس', desc:'سفر اقتصادی با اتوبوس بین‌شهری'},
      {id:'shiraz-plane', title:'شیراز — هواپیما', price:1250000, type:'هواپیما', desc:'پرواز سریع به شیراز با امکانات خوب'}
    ];
    toursContainer.innerHTML = '';
    toursData.forEach(t=>{
      const div = document.createElement('div');
      div.className='card';
      div.innerHTML = `<div class="badge-reserve">تور</div>
        <h3>${t.title}</h3>
        <p>${t.desc}</p>
        <p>نوع: <strong>${t.type}</strong></p>
        <p>قیمت هر نفر: <strong>${formatNumber(t.price)} تومان</strong></p>
        <button class="btn" data-tour="${t.id}" onclick="startReserve('${t.id}')">رزرو</button>`;
      toursContainer.appendChild(div);
    });
    // expose to window
    window.startReserve = function(tourId){
      // navigate to reservation page with query param
      const url = new URL(window.location.href);
      const base = url.pathname.split('/').slice(0,-1).join('/') || '.';
      window.location.href = `${base}/reservation.html?tour=${encodeURIComponent(tourId)}`;
    }
  }

  // helper for persian thousand separator
  function formatNumber(n){
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
});
