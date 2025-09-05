
// Simple admin panel - local only. Password is 'admin'
document.addEventListener('DOMContentLoaded', ()=>{
  if(!document.body.classList.contains('admin-page')) return;
  let ok = false;
  const pass = prompt('برای ورود به پنل مدیریتی رمز را وارد کنید:');
  if(pass !== 'admin'){ alert('رمز اشتباه است. دسترسی مسدود شد.'); window.location.href='index.html'; return; }
  // load UI
  const toursTab = document.getElementById('tabTours');
  const hotelsTab = document.getElementById('tabHotels');
  const bookingsTab = document.getElementById('tabBookings');
  const content = document.getElementById('adminContent');
  // simple tabs
  document.getElementById('navTours').addEventListener('click', ()=>{ show('tours'); });
  document.getElementById('navHotels').addEventListener('click', ()=>{ show('hotels'); });
  document.getElementById('navBookings').addEventListener('click', ()=>{ show('bookings'); });
  function show(k){
    document.querySelectorAll('.admin-pane').forEach(p=>p.style.display='none');
    document.getElementById(k).style.display='block';
    if(k==='tours') renderTours();
    if(k==='hotels') renderHotels();
    if(k==='bookings') renderBookings();
  }
  show('tours');

  // tours: simple data for 3 tours, store availability per date
  function getTours(){
    const raw = localStorage.getItem('tours_v1');
    if(raw) return JSON.parse(raw);
    const arr = [
      {id:'mashhad-train', title:'مشهد — قطار', basePrice:550000},
      {id:'tehran-bus', title:'تهران — اتوبوس', basePrice:220000},
      {id:'shiraz-plane', title:'شیراز — هواپیما', basePrice:1250000}
    ];
    localStorage.setItem('tours_v1', JSON.stringify(arr));
    return arr;
  }
  function renderTours(){
    const wrap = document.getElementById('tours');
    wrap.innerHTML='';
    const tours = getTours();
    tours.forEach(t=>{
      const el = document.createElement('div');
      el.className='card';
      el.style.marginBottom='8px';
      el.innerHTML = `<h4>${t.title}</h4><div>قیمت پایه: ${formatNumber(t.basePrice)} تومان</div><div style="margin-top:8px"><button class="btn" onclick="manageAvailability('${t.id}')">مدیریت موجودی تاریخ‌ها</button></div>`;
      wrap.appendChild(el);
    });
    window.manageAvailability = function(tid){
      const start = new Date(); const dates = [];
      for(let i=0;i<=30;i++){
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate()+i);
        dates.push(d.toISOString().slice(0,10));
      }
      const avail = JSON.parse(localStorage.getItem('availability_v1')||'{}');
      const box = document.getElementById('availabilityBox');
      box.innerHTML = `<h4>مدیریت موجودی برای ${tid}</h4>`;
      dates.forEach(dt=>{
        const current = (avail[tid] && avail[tid][dt]) ? avail[tid][dt] : 0;
        const row = document.createElement('div');
        row.style.marginBottom='6px';
        row.innerHTML = `<label style="display:flex;gap:8px;align-items:center"><div style="min-width:120px">${dt}</div><input type="number" min="0" value="${current}" data-date="${dt}" style="width:120px"/><button class="btn" style="margin-left:10px" onclick="saveAvail('${tid}')">ذخیره</button></label>`;
        box.appendChild(row);
      });
      window.saveAvail = function(tid2){
        const inputs = box.querySelectorAll('input[type="number"]');
        const cur = JSON.parse(localStorage.getItem('availability_v1')||'{}');
        if(!cur[tid2]) cur[tid2]={};
        inputs.forEach(inp=>{
          cur[tid2][inp.dataset.date] = parseInt(inp.value)||0;
        });
        localStorage.setItem('availability_v1', JSON.stringify(cur));
        alert('موجودی‌ها ذخیره شدند.');
      }
      // switch to availability view
      showPane('toursAvailability');
    }
  }

  function renderHotels(){
    const wrap = document.getElementById('hotels');
    wrap.innerHTML='';
    const hotels = JSON.parse(localStorage.getItem('hotels_v1')||'[]');
    hotels.forEach(h=>{
      const el = document.createElement('div');
      el.className='card';
      el.style.marginBottom='8px';
      el.innerHTML = `<div style="display:flex;gap:10px"><img src="${h.img}" style="width:80px;height:60px;object-fit:cover"/><div><strong>${h.name}</strong><div>${h.address}</div><div style="margin-top:6px"><button class="btn" onclick="editHotel('${h.id}')">ویرایش</button> <button class="btn ghost" onclick="deleteHotel('${h.id}')">حذف</button></div></div></div>`;
      wrap.appendChild(el);
    });
    // add new hotel form
    const add = document.createElement('div');
    add.className='card';
    add.innerHTML = `<h4>افزودن هتل جدید</h4><label>نام: <input id="newHotelName"></label><br><label>آدرس: <input id="newHotelAddr"></label><br><label>آدرس تصویر (مثال: hotel/hotel1.jpg): <input id="newHotelImg"></label><br><label>قیمت اتاق: <input id="newHotelPrice" type="number"></label><br><button class="btn" id="createHotelBtn">ایجاد</button>`;
    wrap.appendChild(add);
    document.getElementById('createHotelBtn').addEventListener('click', ()=>{
      const name = document.getElementById('newHotelName').value || 'هتل جدید';
      const addr = document.getElementById('newHotelAddr').value || 'آدرس';
      const img = document.getElementById('newHotelImg').value || 'hotel/hotel1.jpg';
      const price = parseInt(document.getElementById('newHotelPrice').value) || 500000;
      const hotelsArr = JSON.parse(localStorage.getItem('hotels_v1')||'[]');
      const id = 'hotel'+(Date.now()%100000);
      hotelsArr.push({id,name,address:addr,img,price});
      localStorage.setItem('hotels_v1', JSON.stringify(hotelsArr));
      alert('هتل افزوده شد.');
      renderHotels();
    });
    window.editHotel = function(id){
      const hotelsArr = JSON.parse(localStorage.getItem('hotels_v1')||'[]');
      const h = hotelsArr.find(x=>x.id===id);
      if(!h) return alert('هتل پیدا نشد');
      const n = prompt('نام هتل', h.name);
      const a = prompt('آدرس', h.address);
      const im = prompt('آدرس تصویر', h.img);
      const p = prompt('قیمت', h.price);
      h.name = n; h.address = a; h.img = im; h.price = parseInt(p)||h.price;
      localStorage.setItem('hotels_v1', JSON.stringify(hotelsArr));
      renderHotels();
    }
    window.deleteHotel = function(id){
      if(!confirm('آیا مطمئن هستید؟')) return;
      let hotelsArr = JSON.parse(localStorage.getItem('hotels_v1')||'[]');
      hotelsArr = hotelsArr.filter(x=>x.id!==id);
      localStorage.setItem('hotels_v1', JSON.stringify(hotelsArr));
      renderHotels();
    }
  }

  function renderBookings(){
    const wrap = document.getElementById('bookings');
    wrap.innerHTML='';
    const bookings = JSON.parse(localStorage.getItem('bookings_v1')||'[]');
    if(bookings.length===0) wrap.innerHTML = '<div>هیچ رزروی ثبت نشده است.</div>';
    bookings.forEach(b=>{
      const el = document.createElement('div');
      el.className='card';
      el.style.marginBottom='8px';
      el.innerHTML = `<h4>رزرو: ${b.id}</h4><div>تور: ${b.tour}</div><div>تاریخ: ${b.date}</div><div>مسافران: ${b.passengers.map(p=>p.name).join(', ')}</div><div style="margin-top:8px"><button class="btn" onclick="deleteBooking('${b.id}')">حذف</button></div>`;
      wrap.appendChild(el);
    });
    window.deleteBooking = function(id){
      if(!confirm('حذف شود؟')) return;
      let arr = JSON.parse(localStorage.getItem('bookings_v1')||'[]');
      arr = arr.filter(x=>x.id!==id);
      localStorage.setItem('bookings_v1', JSON.stringify(arr));
      renderBookings();
    }
  }

  function formatNumber(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function showPane(id){ document.querySelectorAll('.admin-pane').forEach(p=>p.style.display='none'); document.getElementById(id).style.display='block'; }
});
