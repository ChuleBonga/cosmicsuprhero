// The December 4 album landing page stands on its own.
// The unapproved game remains unlinked; preserve tracklist accessibility.
const $=(selector)=>document.querySelector(selector);
const dialog=$("#tracklist-dialog");
function openTracklist(){
  if(!dialog)return;
  if(typeof dialog.showModal==="function")dialog.showModal();
  else dialog.setAttribute("open","");
}
function closeTracklist(){
  if(!dialog)return;
  if(typeof dialog.close==="function")dialog.close();
  else dialog.removeAttribute("open");
}
$("#open-tracklist")?.addEventListener("click",openTracklist);
$("#open-tracklist-hero")?.addEventListener("click",openTracklist);
$("#open-tracklist-bottom")?.addEventListener("click",openTracklist);
$("#close-tracklist")?.addEventListener("click",closeTracklist);
dialog?.addEventListener("click",event=>{if(event.target===dialog)closeTracklist();});
$("#cover-image")?.addEventListener("error",()=>{
  $(".album-cover")?.classList.add("painting--image-error");
});


// The digital sleeve stays static and fully readable by default.
// A single editorial transition introduces the liner notes after the listener
// has moved past the album artwork. GSAP is fetched only near that section.
const linerNotes = $(".liner-notes");
const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
let linerTimeline;
let linerObserver;
let linerStarted = false;

function stopLinerMotion() {
  linerObserver?.disconnect();
  linerObserver = undefined;
  linerTimeline?.revert();
  linerTimeline = undefined;
}

function observeLinerNotes() {
  if (!linerNotes || linerStarted || !motionPreference.matches ||
      navigator.connection?.saveData || typeof IntersectionObserver !== "function") return;
  linerObserver?.disconnect();
  linerObserver = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting || linerStarted) return;
    linerStarted = true;
    linerObserver?.disconnect();
    try {
      const { default: gsap } = await import("gsap");
      if (!motionPreference.matches || document.hidden || dialog?.open) return;
      const bounds = linerNotes.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top < -80) return;
      const heading = linerNotes.querySelector(".liner-heading");
      const paragraphs = linerNotes.querySelectorAll(".liner-copy p");
      if (!heading || !paragraphs.length) return;
      linerTimeline = gsap.timeline({ defaults: { duration: 0.65, ease: "power2.out" } });
      linerTimeline
        .from(heading, { y: 10, opacity: 0.9, clearProps: "transform,opacity" })
        .from(paragraphs, { y: 6, opacity: 0.9, stagger: 0.07, clearProps: "transform,opacity" }, "-=0.35");
    } catch {
      // Animation is optional; the album and tracklist remain usable.
      linerTimeline?.revert();
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
  linerObserver.observe(linerNotes);
}

motionPreference.addEventListener("change", () => {
  if (motionPreference.matches) observeLinerNotes();
  else stopLinerMotion();
});
observeLinerNotes();
