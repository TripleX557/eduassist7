// Shared script for EduAssist booking flow
const CONFIG = {
  businessName: 'EduAssist',
  whatsappNumber: '2347010050875',
  telegramUsername: 'EllenWilliams5577',
  bank: { name: 'OPay', accountName: 'Munachim Daniel Uzoma', accountNo: '7010050875' },
  bookingFee: 1500
};

function $id(id){ return document.getElementById(id); }

function initContacts(){
  const wa = `https://wa.me/${CONFIG.whatsappNumber}`;
  const tg = `https://t.me/${CONFIG.telegramUsername}`;
  document.querySelectorAll('[data-wa]').forEach(el=> el.href = wa);
  document.querySelectorAll('[data-tg]').forEach(el=> el.href = tg);
  const bankEls = document.querySelectorAll('[data-bank-name]');
  bankEls.forEach(el=>{
    el.querySelector('[data-bank]').textContent = CONFIG.bank.name;
    el.querySelector('[data-acct-name]').textContent = CONFIG.bank.accountName;
    el.querySelector('[data-acct-no]').textContent = CONFIG.bank.accountNo;
    el.querySelector('[data-fee]').textContent = CONFIG.bookingFee.toLocaleString();
  });
}

function toast(msg){
  alert(msg);
}

// Booking helper used on booking page
function buildSummary(data){
  const lines = [
    `Name: ${data.name || 'Anonymous'}`,
    `Service: ${data.service}`,
    `Amount: ₦${Number(data.amount).toLocaleString()}`,
    `Date: ${data.date || '—'}`,
    `Time: ${data.time || '—'}`,
    `Notes: ${data.notes || '—'}`
  ];
  return lines.join('\n');
}

function buildWhatsAppMessage(data){
  const lines = [
    'Hello, I want to book EduAssist.',
    '',
    `Name: ${data.name || 'Anonymous'}`,
    `Service: ${data.service}`,
    `Amount: ₦${data.amount}`,
    `Date: ${data.date || ''}`,
    `Time: ${data.time || ''}`,
    '',
    'I have made the transfer and attached the payment screenshot.'
  ];
  return `https://wa.me/${CONFIG.whatsappNumber}?text=` + encodeURIComponent(lines.join('\n'));
}

// Simple form handler for booking page
function setupBookingForm(){
  const form = $id('bookingForm');
  if(!form) return;

  // prefill amount
  const serviceSelect = $id('service');
  const amountInput = $id('amount');
  serviceSelect.addEventListener('change', ()=>{
    const opt = serviceSelect.selectedOptions[0];
    const amt = Number(opt?.dataset?.amount || CONFIG.bookingFee);
    amountInput.value = amt;
  });

  // quick choose buttons
  document.querySelectorAll('[data-service-card]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const svc = btn.dataset.serviceCard;
      const amt = Number(btn.dataset.amountCard) || CONFIG.bookingFee;
      serviceSelect.value = svc;
      amountInput.value = amt;
      window.location = 'booking.html#booking';
    });
  });

  // proof preview
  const proofInput = $id('proof');
  const previewImg = $id('proofPreview');
  const previewBtn = $id('previewProofBtn');
  let proofSelected = false;
  if(proofInput){
    proofInput.addEventListener('change', ()=>{
      proofSelected = proofInput.files && proofInput.files.length>0;
    });
  }
  if(previewBtn){
    previewBtn.addEventListener('click', ()=>{
      if(!proofInput.files || proofInput.files.length===0){ toast('Select an image to preview.'); return; }
      const file = proofInput.files[0];
      if(!file.type.startsWith('image/')){ toast('Only upload images.'); return; }
      previewImg.src = URL.createObjectURL(file);
      previewImg.style.display = 'block';
    });
  }

  // submit booking
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = {
      name: $id('name').value.trim(),
      service: $id('service').value,
      amount: $id('amount').value,
      date: $id('date').value,
      time: $id('time').value,
      notes: $id('notes').value.trim()
    };
    if(!data.service){ toast('Select a service.'); return; }
    if(!data.amount || Number(data.amount) < CONFIG.bookingFee){ toast(`Booking fee is ₦${CONFIG.bookingFee}`); return; }
    // show summary
    $id('summary').classList.remove('hidden');
    $id('summaryContent').innerText = buildSummary(data);
    // prepare link
    const waHref = buildWhatsAppMessage(data);
    $id('whatsappContinue').onclick = ()=>{
      if(!proofInput.files || proofInput.files.length===0){ toast('Upload payment screenshot first.'); return; }
      window.open(waHref, '_blank');
    };
    // save booking to session for later
    sessionStorage.setItem('eduassist_booking', JSON.stringify(data));
    toast('Booking saved. Transfer ₦' + CONFIG.bookingFee + ' and upload proof, then continue to WhatsApp.');
  });
}

// Init on each page
document.addEventListener('DOMContentLoaded', ()=>{
  initContacts();
  setupBookingForm();
});