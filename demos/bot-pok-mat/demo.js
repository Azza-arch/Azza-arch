{const $=i=>document.getElementById(i),n=(i,a,b)=>Math.min(b,Math.max(a,parseInt($(i).value)||a));
const kira=()=>{const d=n('d',1,12),k=n('k',0,11);$('d').value=d;$('k').value=k;const j=d*150+k*100;
$('hasil').textContent=d+k>12?'Satu bot muat 12 orang. Untuk '+(d+k)+' orang, perlu dua bot.':j>=1500?`Untuk ${d+k} orang, ambil satu bot: RM1,500.`:`Untuk ${d+k} orang: RM${j.toLocaleString('en-MY')}.`};
$('f').onsubmit=e=>{e.preventDefault();kira()};kira()}
