const links = [...document.querySelectorAll('.project-nav a')];
const sections = links.map(a => document.querySelector(a.hash));
function markSection() {
  const index = sections.map(s => s.getBoundingClientRect().top <= innerHeight * .4).lastIndexOf(true);
  links.forEach((link,i) => link.classList.toggle('current', i === index));
}
addEventListener('scroll',markSection,{passive:true});
markSection();
const colorObserver = new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){
    entries[0].target.classList.add('in');
    colorObserver.disconnect();
  }
},{threshold:.45});
colorObserver.observe(document.querySelector('.swatches'));

const dialog = document.querySelector('dialog');
const viewer = dialog.querySelector('.viewer');
for(const button of document.querySelectorAll('[data-zoom]')){
  button.addEventListener('click',()=>{
    const flat = button.dataset.zoom === 'flat';
    dialog.classList.toggle('wide',flat);
    dialog.querySelector('h2').textContent = flat ? '단상자 전개도' : '무디타 상세페이지 · 가상 임상 수치 포함';
    viewer.replaceChildren();
    for(let i=0;i<(flat?1:8);i++){
      const image = new Image();
      image.width = flat?1400:860;
      image.height = flat?1212:i===7?2807:3000;
      image.alt = flat?'무디타 크림 패키지 전개도':'상세페이지 '+(i+1)+' / 8';
      image.src = flat?'assets/flat.webp':'assets/detail-'+i+'.webp';
      viewer.append(image);
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close()});
