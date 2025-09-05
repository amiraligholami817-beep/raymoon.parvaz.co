
// Reservation flow: multi-step wizard
document.addEventListener('DOMContentLoaded', ()=>{
  const body = document.body;
  if(!body.classList.contains('reservation-page')) return;

  // parse tour from query
  function getParam(k){ const p = new URLSearchParams(location.search); return p.get(k); }
  const tour = getParam('tour') || 'custom-tour';
  document.getElementById('selectedTour').textContent = decodeURIComponent(tour);

  // step controls
  const stepEls = Array.from(document.querySelectorAll('.step'));
  let step = 0;
  function showStep(i){
    stepEls.forEach((el,idx)=> el.style.display = idx===i ? 'block' : 'none');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  showStep(step);

  // step1: passenger count
  const passengerCountInput = document.getElementById('passengerCount');
  document.getElementById('toStep2').addEventListener('click', ()=>{
    const c = parseInt(passengerCountInput.value)||1;
    buildPassengers(c);
    step = 1; showStep(step);
  });

  // build passenger inputs
  function buildPassengers(count){
    const wrap = document.getElementById('passengerWrap');
    wrap.innerHTML='';
    for(let i=0;i<count;i++){
      const id = `p_${i}`;
      const card = document.createElement('div');
      card.className='card';
      card.style.marginBottom='8px';
      card.innerHTML = `<div style="padding:10px">
        <h4>مسافر ${i+1}</h4>
        <label>نام و نام‌خانوادگی:<br><input class="inp name" data-i="${i}" placeholder="مثال: علی رضایی"></label><br>
        <label>تاریخ تولد:<br><input type="date" class="inp dob" data-i="${i}"></label><br>
        <div>سن: <span class="age" data-i="${i}">-</span></div>
      </div>`;
      wrap.appendChild(card);
    }
    // attach DOB listeners to compute age
    wrap.querySelectorAll('.dob').forEach(inp=>{
      inp.addEventListener('change', (e)=>{
        const idx = e.target.dataset.i;
        const ageSpan = document.querySelector(`.age[data-i="${idx}"]`);
        const dob = new Date(e.target.value);
        if(!isNaN(dob)) ageSpan.textContent = calcAge(dob);
      });
    });
  }
  function calcAge(dob){ const diff = Date.now()-dob.getTime(); const y = new Date(diff).getUTCFullYear()-1970; return y; }

  // to step3: select hotel
  document.getElementById('toStep3').addEventListener('click', ()=>{
    step=2; showStep(step);
    renderHotels();
    renderDateOptions();
  });

  // load hotels from localStorage or generate defaults
  function getHotels(){
    const raw = localStorage.getItem('hotels_v1');
    if(raw) return JSON.parse(raw);
    // fallback defaults: 20 hotels auto-generated
    const arr=[];
    for(let i=1;i<=20;i++){
      arr.push({id:'hotel'+i, name:`هتل ${i}`, address:`آدرس مثال ${i}`, img:`hotel/hotel${i}.jpg`, price: (500000 + i*20000)});
    }
    localStorage.setItem('hotels_v1', JSON.stringify(arr));
    return arr;
  }
  function renderHotels(){
    const hotels = getHotels();
    const wrap = document.getElementById('hotelList');
    wrap.innerHTML='';
    hotels.forEach(h=>{
      const el = document.createElement('div');
      el.className='hotel-card';
      el.innerHTML = `<img src="${h.img}" onerror="this.style.opacity=.35" /><div class="meta"><strong>${h.name}</strong><div>${h.address}</div><div>قیمت اتاق: ${formatNumber(h.price)} تومان</div><div style="margin-top:8px"><button class="btn" onclick="selectHotel('${h.id}')">انتخاب</button></div></div>`;
      wrap.appendChild(el);
    });
    window.selectHotel = function(hid){
      localStorage.setItem('selected_hotel', hid);
      alert('هتل انتخاب شد. اکنون تاریخ سفر را انتخاب کنید.');
    }
  }

  // generate date options (today -> today+30) and display in Jalali
  function renderDateOptions(){
    const sel = document.getElementById('dateSelect');
    sel.innerHTML='';
    const today = new Date();
    for(let i=0;i<=30;i++){
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate()+i);
      const j = gregorian_to_jalali(d.getFullYear(), d.getMonth()+1, d.getDate());
      const label = `${toPersianDigits(j[0])}/${toPersianDigits(String(j[1]).padStart(2,'0'))}/${toPersianDigits(String(j[2]).padStart(2,'0'))}`;
      const opt = document.createElement('option');
      opt.value = d.toISOString().slice(0,10);
      opt.textContent = label;
      sel.appendChild(opt);
    }
  }

  // summary and finalize
  document.getElementById('finalizeBtn').addEventListener('click', ()=>{
    // gather data
    const passengerNames = Array.from(document.querySelectorAll('.name')).map(n=>n.value||'بدون نام');
    const dobs = Array.from(document.querySelectorAll('.dob')).map(d=>d.value||null);
    const hotelId = localStorage.getItem('selected_hotel') || null;
    const date = document.getElementById('dateSelect').value;
    const tourId = tour;
    const booking = {id:'bk_'+Date.now(), tour:tourId, passengers:passengerNames.map((name,i)=>({name, dob:dobs[i], age: dobs[i] ? calcAge(new Date(dobs[i])) : null})), hotel:hotelId, date, created:new Date().toISOString()};
    // store into bookings list
    const arr = JSON.parse(localStorage.getItem('bookings_v1')||'[]');
    arr.push(booking);
    localStorage.setItem('bookings_v1', JSON.stringify(arr));
    alert('رزرو با موفقیت ثبت شد.');
    // redirect to index
    window.location.href = 'index.html';
  });

  // helpers
  function formatNumber(n){
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function toPersianDigits(s){ return s.toString().replace(/\d/g, d=>'٠١٢٣٤٥٦٧٨٩'.charAt(d)); }

  // Jalali conversion (gregorian -> jalaali)
  function gregorian_to_jalali(gy, gm, gd) {
    var g_days_in_month = [31,28,31,30,31,30,31,31,30,31,30,31];
    var j_days_in_month = [31,31,31,31,31,31,30,30,30,30,30,29];
    var gy2 = gy-1600;
    var gm2 = gm-1;
    var gd2 = gd-1;
    var g_day_no = 365*gy2 + Math.floor((gy2+3)/4) - Math.floor((gy2+99)/100) + Math.floor((gy2+399)/400);
    for (var i=0;i<gm2;++i) g_day_no += g_days_in_month[i];
    if (gm2>1 && ((gy%4==0 && gy%100!=0) || (gy%400==0))) g_day_no++;
    g_day_no += gd2;
    var j_day_no = g_day_no - 79;
    var j_np = Math.floor(j_day_no / 12053);
    j_day_no = j_day_no % 12053;
    var jy = 979 + 33*j_np + 4*Math.floor(j_day_no/1461);
    j_day_no = j_day_no % 1461;
    if (j_day_no >= 366) {
      jy += Math.floor((j_day_no-366)/365);
      j_day_no = (j_day_no-366)%365;
    }
    var jm=0; var jd=0;
    for (var i=0;i<11 && j_day_no >= j_days_in_month[i]; ++i) {
      j_day_no -= j_days_in_month[i];
    }
    jm = i+1;
    jd = j_day_no+1;
    return [jy, jm, jd];
  }

});
